import { consumeRateLimit, guardedFetch, requestClientKey, sendUpstreamCapacity } from './upstream-gate.mjs'
import { gzipSync, gunzipSync } from 'node:zlib'

const cacheTtlMs = 6 * 60 * 60_000
const maxCacheEntries = 100
const maxCacheBytes = 16 * 1024 * 1024
const cache = new Map()
const inFlight = new Map()
const requestWindows = new Map()
let cacheBytes = 0

function removeCached(key) {
  const entry = cache.get(key)
  if (!entry) return
  cache.delete(key)
  cacheBytes = Math.max(0, cacheBytes - entry.byteSize)
}

function rememberCached(key, entry) {
  removeCached(key)
  if (entry.byteSize > maxCacheBytes) return
  while (cache.size >= maxCacheEntries || cacheBytes + entry.byteSize > maxCacheBytes) {
    const oldest = cache.keys().next().value
    if (oldest === undefined) break
    removeCached(oldest)
  }
  cache.set(key, entry)
  cacheBytes += entry.byteSize
}

function acceptsGzip(value) {
  return typeof value === 'string' && value.split(',').some(encoding => {
    const [name, ...parameters] = encoding.trim().split(';')
    if (name.toLowerCase() !== 'gzip') return false
    const quality = parameters.map(parameter => parameter.trim()).find(parameter => /^q=/i.test(parameter))
    return !quality || Number(quality.slice(2)) > 0
  })
}

function validCoordinate(value, limit) {
  return Number.isFinite(value) && Math.abs(value) <= limit
}

function validMonthRange(start, end) {
  if (!/^\d{8}$/.test(start) || !/^\d{8}$/.test(end)) return false
  const sy = Number(start.slice(0, 4)), sm = Number(start.slice(4, 6)), sd = Number(start.slice(6, 8))
  const ey = Number(end.slice(0, 4)), em = Number(end.slice(4, 6)), ed = Number(end.slice(6, 8))
  if (![sy, sm, sd, ey, em, ed].every(Number.isInteger) || sy < 1981 || ey > new Date().getUTCFullYear()
    || sm < 1 || sm > 12 || em < 1 || em > 12 || sd < 1 || sd > 31 || ed < 1 || ed > 31) return false
  const startDate = new Date(Date.UTC(sy, sm - 1, sd))
  const endDate = new Date(Date.UTC(ey, em - 1, ed))
  if (startDate.toISOString().slice(0, 10) !== `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`
    || endDate.toISOString().slice(0, 10) !== `${end.slice(0, 4)}-${end.slice(4, 6)}-${end.slice(6, 8)}`) return false
  const monthSpan = (ey - sy) * 12 + em - sm
  const finalDay = new Date(Date.UTC(ey, em, 0)).getUTCDate()
  return sd === 1 && ed === finalDay && monthSpan === 11 && endDate.getTime() < Date.now()
}

function clientIsLimited(req) {
  return consumeRateLimit(requestWindows, requestClientKey(req), { limit: 30, windowMs: 10 * 60_000, maxKeys: 1_000 })
}

async function fetchPowerJsonText(url, signal, validate = () => true) {
  const response = await guardedFetch(url, {
    signal,
    headers: { Accept: 'application/json' },
    maxResponseBytes: 2_000_000,
  })
  if (!response.ok) {
    const error = new Error(`NASA POWER returned HTTP ${response.status}.`)
    error.upstreamStatus = response.status
    error.retryAfter = response.headers.get('retry-after')
    throw error
  }
  const text = await response.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    throw new Error('NASA POWER returned invalid JSON.')
  }
  if (!body || typeof body !== 'object' || Array.isArray(body) || !validate(body)) {
    throw new Error('NASA POWER returned an invalid climate response.')
  }
  return text
}

async function loadPowerClimate(key, dailyUrl, normalUrl) {
  const dailyController = new AbortController()
  const normalController = new AbortController()
  const dailyTimeout = setTimeout(() => dailyController.abort(), 25_000)
  const normalTimeout = setTimeout(() => normalController.abort(), 15_000)
  try {
    const [dailyText, normalText] = await Promise.all([
      fetchPowerJsonText(dailyUrl, dailyController.signal, daily => daily.parameters?.PRECTOTCORR?.units === 'mm/day'
        && daily.parameters?.T2M?.units === 'C' && daily.properties?.parameter
        && typeof daily.properties.parameter === 'object'),
      fetchPowerJsonText(normalUrl, normalController.signal).catch(() => null),
    ])
    const json = `{"daily":${dailyText},"normal":${normalText ?? 'null'}}`
    const gzip = gzipSync(json)
    const entry = { savedAt: Date.now(), gzip, byteSize: gzip.byteLength }
    rememberCached(key, entry)
    return entry
  } finally {
    clearTimeout(dailyTimeout)
    clearTimeout(normalTimeout)
  }
}

function sharePowerClimate(key, dailyUrl, normalUrl) {
  let shared = inFlight.get(key)
  if (!shared) {
    shared = Promise.resolve().then(() => loadPowerClimate(key, dailyUrl, normalUrl))
    inFlight.set(key, shared)
    const clear = () => { if (inFlight.get(key) === shared) inFlight.delete(key) }
    shared.then(clear, clear)
  }
  return shared
}

export async function handlePowerClimate(req, res) {
  const send = (status, body, cacheControl = 'no-store', extraHeaders = {}, serialized = null) => {
    const headers = {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    }
    if (serialized) headers.Vary = 'Accept-Encoding'
    if (serialized && acceptsGzip(req.headers?.['accept-encoding'])) {
      headers['Content-Encoding'] = 'gzip'
      res.writeHead(status, headers)
      return res.end(serialized.gzip)
    }
    res.writeHead(status, headers)
    res.end(serialized ? gunzipSync(serialized.gzip) : JSON.stringify(body))
  }

  if (req.method !== 'GET') return send(405, { error: 'Use GET for NASA POWER current climate data.' })
  const query = new URL(req.url || '/', 'http://localhost').searchParams
  const latitudeText = query.get('latitude')
  const longitudeText = query.get('longitude')
  const start = query.get('start') || ''
  const end = query.get('end') || ''
  if (latitudeText === null || latitudeText.trim() === '' || longitudeText === null || longitudeText.trim() === '') {
    return send(400, { error: 'Provide valid latitude and longitude coordinates.' })
  }
  const latitude = Number(latitudeText)
  const longitude = Number(longitudeText)
  if (!validCoordinate(latitude, 90) || !validCoordinate(longitude, 180)) {
    return send(400, { error: 'Provide valid latitude and longitude coordinates.' })
  }
  if (!validMonthRange(start, end)) return send(400, { error: 'Provide a complete 12-month calendar range.' })

  const key = `${latitude.toFixed(6)},${longitude.toFixed(6)},${start}-${end}`
  const cached = cache.get(key)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(key)
    cache.set(key, cached)
    return send(200, null, 'private, max-age=21600, stale-while-revalidate=86400', {}, cached)
  }
  if (cached) removeCached(key)
  if (!inFlight.has(key) && clientIsLimited(req)) return send(429, { error: 'NASA POWER refresh limit reached. Try again later.' })

  const params = new URLSearchParams({
    community: 'AG', longitude: String(longitude), latitude: String(latitude), format: 'JSON', 'time-standard': 'UTC',
  })
  const parameters = 'PRECTOTCORR,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN,PS,GWETROOT'
  const dailyUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=${parameters}&${params}&start=${start}&end=${end}`
  const normalParams = new URLSearchParams({
    parameters: 'PRECTOTCORR,T2M,GWETROOT', ...Object.fromEntries(params.entries()),
  })
  const normalUrl = `https://power.larc.nasa.gov/api/temporal/climatology/point?${normalParams}`

  try {
    const entry = await sharePowerClimate(key, dailyUrl, normalUrl)
    return send(200, null, 'private, max-age=21600, stale-while-revalidate=86400', {}, entry)
  } catch (error) {
    if (error?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY') return sendUpstreamCapacity(res, 'NASA data capacity is busy. Retry this request shortly.')
    if (error?.name === 'AbortError') return send(504, { error: 'NASA POWER daily data timed out. Try again shortly.' })
    if (error?.upstreamStatus === 429) {
      const retryAfter = /^\d{1,3}$/.test(error.retryAfter || '') ? error.retryAfter : '30'
      return send(503, { error: 'NASA POWER is rate limiting requests. Retry after the indicated delay.' }, 'no-store', { 'Retry-After': retryAfter })
    }
    console.error('FieldShift POWER daily data error:', error?.message || 'unknown')
    return send(502, { error: 'NASA POWER daily data are temporarily unavailable.' })
  }
}
