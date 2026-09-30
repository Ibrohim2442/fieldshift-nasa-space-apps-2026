import { fromArrayBuffer } from 'geotiff'
import { consumeRateLimit, guardedFetch, requestClientKey, sendUpstreamCapacity } from './upstream-gate.mjs'

const scenarios = [
  { id: 'ssp245', label: 'SSP2-4.5', url: 'https://nex-gddp-cmip6-cog.s3.us-west-2.amazonaws.com/crossing/tas_CrossingYear_CMIP6_ssp245.tif' },
  { id: 'ssp585', label: 'SSP5-8.5', url: 'https://nex-gddp-cmip6-cog.s3.us-west-2.amazonaws.com/crossing/tas_CrossingYear_CMIP6_ssp585.tif' },
]
const crossingModels = ['GFDL-CM4', 'GISS-E2-1-G']
const rasterImages = new Map()
const pointCache = new Map()
const requestWindows = new Map()
const cacheTtlMs = 6 * 60 * 60_000
const maxCacheEntries = 2_000

function limited(req) {
  return consumeRateLimit(requestWindows, requestClientKey(req), { limit: 10, windowMs: 10 * 60_000, maxKeys: 500 })
}

function abortError() {
  const error = new Error('The request was cancelled.')
  error.name = 'AbortError'
  return error
}

function waitForSharedImage(promise, signal) {
  if (!signal) return promise
  if (signal.aborted) return Promise.reject(abortError())
  return new Promise((resolve, reject) => {
    const cleanup = () => signal.removeEventListener('abort', onAbort)
    const onAbort = () => { cleanup(); reject(abortError()) }
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(value => { cleanup(); resolve(value) }, error => { cleanup(); reject(error) })
  })
}

async function getImage(scenario, signal) {
  if (!rasterImages.has(scenario.id)) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 15_000)
    const pending = (async () => {
      const response = await guardedFetch(scenario.url, { signal: controller.signal, headers: { Accept: 'image/tiff, application/octet-stream' } })
      if (!response.ok) throw new Error(`NASA NEX raster returned ${response.status}.`)
      const bytes = await response.arrayBuffer()
      if (bytes.byteLength > 2_000_000) throw new Error('NASA NEX crossing raster exceeded the expected size.')
      const tiff = await fromArrayBuffer(bytes)
      return tiff.getImage(0)
    })().finally(() => clearTimeout(timeout))
    rasterImages.set(scenario.id, pending)
    pending.catch(() => { if (rasterImages.get(scenario.id) === pending) rasterImages.delete(scenario.id) })
  }
  return waitForSharedImage(rasterImages.get(scenario.id), signal)
}

async function sampleScenario(scenario, latitude, longitude, signal) {
  const image = await getImage(scenario, signal)
  const [west, , , north] = image.getBoundingBox()
  const [resX, resY] = image.getResolution()
  const column = Math.floor(((longitude === 180 ? -180 : longitude) - west) / resX)
  const row = Math.floor((latitude - north) / resY)
  if (column < 0 || row < 0 || column >= image.getWidth() || row >= image.getHeight()) return { id: scenario.id, label: scenario.label, crossingYear: null }
  const [pixels] = await image.readRasters({ window: [column, row, column + 1, row + 1], samples: [0] })
  const year = Number(pixels[0])
  return {
    id: scenario.id,
    label: scenario.label,
    crossingYear: Number.isInteger(year) && year >= 1950 && year <= 2150 ? year : null,
  }
}

export async function handleNexClimateHorizon(req, res) {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }
  if (req.method !== 'GET') return send(405, { error: 'Use GET to request a NASA NEX climate scenario sample.' })
  const url = new URL(req.url || '/', 'http://localhost')
  const latitudeText = url.searchParams.get('latitude')
  const longitudeText = url.searchParams.get('longitude')
  if (latitudeText === null || longitudeText === null || !latitudeText.trim() || !longitudeText.trim()) {
    return send(400, { error: 'Latitude and longitude are required.' })
  }
  const latitude = Number(latitudeText)
  const longitude = Number(longitudeText)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    return send(400, { error: 'Enter valid latitude and longitude coordinates.' })
  }
  const key = `${latitude.toFixed(6)},${longitude.toFixed(6)}`
  const cached = pointCache.get(key)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    pointCache.delete(key); pointCache.set(key, cached)
    return send(200, cached.value)
  }
  if (cached) pointCache.delete(key)
  if (limited(req)) return send(429, { error: 'NASA climate scenario limit reached for this network. Try again later.' })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 18_000)
  try {
    const values = await Promise.all(scenarios.map(scenario => sampleScenario(scenario, latitude, longitude, controller.signal)))
    const valid = values.filter(item => item.crossingYear !== null)
    const image = await getImage(scenarios[0], controller.signal)
    const [west, , , north] = image.getBoundingBox(), [resX, resY] = image.getResolution()
    const rasterLongitude = longitude === 180 ? -180 : longitude
    const column = Math.floor((rasterLongitude - west) / resX), row = Math.floor((latitude - north) / resY)
    const value = {
      available: valid.length > 0,
      scenarios: values,
      baseline: '1950–1979',
      gridResolutionDegrees: 0.25,
      gridCellCenter: { latitude: north + (row + 0.5) * resY, longitude: west + (column + 0.5) * resX },
      models: crossingModels,
      source: 'NASA NEX-GDDP-CMIP6 · AWS crossing GeoTIFF · two-model subset',
    }
    pointCache.set(key, { savedAt: Date.now(), value })
    while (pointCache.size > maxCacheEntries) {
      const oldest = pointCache.keys().next().value
      if (oldest === undefined) break
      pointCache.delete(oldest)
    }
    return send(200, value)
  } catch (error) {
    if (error?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY') return sendUpstreamCapacity(res, 'NASA scenario-data capacity is busy. Retry this request shortly.')
    if (error?.name === 'AbortError') return send(504, { error: 'NASA climate scenario sampling timed out.' })
    console.error('FieldShift NASA NEX error:', error?.message || 'unknown')
    return send(502, { error: 'NASA climate scenario data is temporarily unavailable.' })
  } finally { clearTimeout(timeout) }
}
