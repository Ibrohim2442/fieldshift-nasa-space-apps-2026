import { consumeRateLimit, guardedFetch, requestClientKey, sendUpstreamCapacity } from './upstream-gate.mjs'
import { discoverHlsScenes, hlsServices } from './hls-scene-discovery.mjs'
import { parseHlsPixelValue } from './hls-values.mjs'

const cache = new Map()
const requestWindows = new Map()
const cacheTtlMs = 6 * 60 * 60_000
const maxCacheEntries = 500
const maxPoints = 12
const maxScenes = 4
const source = 'NASA LP DAAC HLS v2 · paired cloud-screened 30 m sample sites · NDVI + derived NDMI'

function cacheResult(key, value) {
  cache.delete(key)
  cache.set(key, { savedAt: Date.now(), value })
  while (cache.size > maxCacheEntries) {
    const oldest = cache.keys().next().value
    if (oldest === undefined) break
    cache.delete(oldest)
  }
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

function limited(req) {
  return consumeRateLimit(requestWindows, requestClientKey(req), { limit: 5, windowMs: 10 * 60_000, maxKeys: 500 })
}

function readJson(req, limit = 12_000) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0, tooLarge = false
    req.on('data', chunk => {
      size += chunk.length
      if (size > limit) { tooLarge = true; chunks.length = 0; return }
      if (!tooLarge) chunks.push(chunk)
    })
    req.on('end', () => {
      if (tooLarge) return reject(new Error('request-too-large'))
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))) } catch { reject(new Error('invalid-json')) }
    })
    req.on('error', reject)
  })
}

function validPoints(value) {
  if (!Array.isArray(value) || value.length < 3 || value.length > maxPoints) return false
  const keys = new Set()
  const points = []
  for (const item of value) {
    if (!item || typeof item !== 'object' || !Number.isFinite(item.latitude) || !Number.isFinite(item.longitude)
      || Math.abs(item.latitude) > 90 || Math.abs(item.longitude) > 180) return false
    const key = `${item.latitude.toFixed(6)},${item.longitude.toFixed(6)}`
    if (keys.has(key)) return false
    keys.add(key); points.push(item)
  }
  const toRadians = degrees => degrees * Math.PI / 180
  for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
    const dLat = toRadians(points[j].latitude - points[i].latitude)
    const dLon = toRadians(points[j].longitude - points[i].longitude)
    const lat1 = toRadians(points[i].latitude), lat2 = toRadians(points[j].latitude)
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
    if (6_371 * 2 * Math.asin(Math.sqrt(a)) > 20) return false
  }
  return true
}

async function requestJson(url, signal, label) {
  const response = await guardedFetch(url, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`${label} returned ${response.status}.`)
  const body = await response.json()
  if (body.error) throw new Error(`${label} could not process the field sample.`)
  return body
}

function sceneDate(item) {
  return new Date(item.acquisitiondate).toISOString().slice(0, 10)
}

function quantile(values, q) {
  const sorted = values.slice().sort((a, b) => a - b)
  const index = (sorted.length - 1) * q, low = Math.floor(index), high = Math.ceil(index)
  return sorted[low] + (sorted[high] - sorted[low]) * (index - low)
}

function range(values) {
  return {
    minimum: Number(Math.min(...values).toFixed(4)),
    lowerQuartile: Number(quantile(values, 0.25).toFixed(4)),
    median: Number(quantile(values, 0.5).toFixed(4)),
    upperQuartile: Number(quantile(values, 0.75).toFixed(4)),
    maximum: Number(Math.max(...values).toFixed(4)),
  }
}

async function sampleScene(item, points, signal) {
  const sceneController = new AbortController()
  const timeout = setTimeout(() => sceneController.abort(), 18_000)
  const abortWithRequest = () => sceneController.abort()
  signal.addEventListener('abort', abortWithRequest, { once: true })
  const service = item.name.includes('.L30.') ? hlsServices.L30 : hlsServices.S30
  const mosaicRule = JSON.stringify({ mosaicMethod: 'esriMosaicLockRaster', lockRasterIds: [item.objectid] })
  const geometry = JSON.stringify({
    points: points.map(point => [point.longitude, point.latitude]),
    spatialReference: { wkid: 4326 },
  })
  const query = new URLSearchParams({
    geometry, geometryType: 'esriGeometryMultipoint', inSR: '4326',
    returnGeometry: 'false', returnCatalogItems: 'false', mosaicRule,
    renderingRules: JSON.stringify([
      { rasterFunction: 'NDVI Raw with Cloud Mask' },
      { rasterFunction: 'BandArithmetic', rasterFunctionArguments: { Method: 27, BandIndexes: '5 6' } },
    ]),
    f: 'json',
  })
  try {
    const result = await requestJson(`${service}/identify?${query}`, sceneController.signal, 'NASA HLS ImageServer')
    const items = Array.isArray(result.results) ? result.results : []
    const siteSamples = points.map((point, index) => ({
      siteNumber: index + 1, latitude: point.latitude, longitude: point.longitude, ndvi: null, ndmi: null,
    }))
    const mappedSites = new Set()
    for (const itemResult of items) {
      const values = Array.isArray(itemResult.processedValues) ? itemResult.processedValues : []
      const ndvi = parseHlsPixelValue(values[0])
      const ndmi = parseHlsPixelValue(values[1])
      const paired = ndvi !== null && ndvi >= -1 && ndvi <= 1 && ndmi !== null && ndmi >= -1 && ndmi <= 1
      const location = itemResult.location
      const siteIndex = location && Number.isFinite(location.x) && Number.isFinite(location.y)
        ? points.findIndex(point => Math.abs(point.longitude - location.x) <= 1e-7 && Math.abs(point.latitude - location.y) <= 1e-7)
        : -1
      if (siteIndex < 0) {
        if (paired) throw new Error('NASA HLS returned a valid pixel without a matching sample-site location.')
        continue
      }
      if (mappedSites.has(siteIndex)) {
        if (paired) throw new Error('NASA HLS returned more than one valid pixel for the same sample site.')
        continue
      }
      mappedSites.add(siteIndex)
      if (paired) {
        siteSamples[siteIndex].ndvi = ndvi
        siteSamples[siteIndex].ndmi = ndmi
      }
    }
    const pairedSamples = siteSamples.filter(sample => sample.ndvi !== null && sample.ndmi !== null)
    const ndviValues = pairedSamples.map(sample => sample.ndvi)
    const ndmiValues = pairedSamples.map(sample => sample.ndmi)
    if (!ndviValues.length) return null
    return {
      scene: item.name, observedAt: sceneDate(item), cloudCoverPct: item.cloudcover,
      requestedSamples: points.length, validSamples: ndviValues.length,
      ndvi: range(ndviValues), ndmi: range(ndmiValues), samples: siteSamples,
    }
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener('abort', abortWithRequest)
  }
}

async function sampleScenes(items, points, signal) {
  const observations = [], errors = []
  let next = 0
  async function worker() {
    while (next < items.length) {
      const item = items[next++]
      try {
        const observation = await sampleScene(item, points, signal)
        if (observation) observations.push(observation)
      } catch (error) {
        if (error?.name === 'AbortError' && signal.aborted) throw error
        errors.push(error)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(2, items.length) }, worker))
  return { observations: observations.sort((a, b) => a.observedAt.localeCompare(b.observedAt)), errors }
}

export async function handleHlsFieldSample(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST to request an HLS field sample.' })
  let body
  try { body = await readJson(req) } catch (error) {
    return send(res, error.message === 'request-too-large' ? 413 : 400, {
      error: error.message === 'request-too-large' ? 'The field sample request is too large.' : 'Could not read the field sample request.',
    })
  }
  if (!body || !validPoints(body.points)) return send(res, 400, { error: 'Provide three to twelve distinct, valid sample sites inside one farm field under 20 km across.' })

  const points = body.points.map(({ latitude, longitude }) => ({ latitude, longitude }))
  // Keep request order in the cache key because each response carries a site number.
  const key = points.map(point => `${point.latitude.toFixed(6)},${point.longitude.toFixed(6)}`).join('|')
  const cached = cache.get(key)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(key); cache.set(key, cached)
    return send(res, 200, cached.value)
  }
  if (cached) cache.delete(key)
  if (limited(req)) return send(res, 429, { error: 'HLS field sampling is limited to five uncached requests per network every ten minutes.' })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 55_000)
  try {
    const lons = points.map(point => point.longitude), lats = points.map(point => point.latitude)
    const { scenes: ordered, failedCatalogs: catalogFailures } = await discoverHlsScenes({
      spatial: { type: 'points', points },
      maxScenes,
      candidatesPerSensor: maxScenes,
      signal: controller.signal,
    })
    if (!ordered.length) {
      if (catalogFailures > 0) throw new Error('NASA HLS scene catalogs returned only partial results.')
      const value = { available: false, reason: 'no-scenes', sampleCount: points.length, searchedScenes: 0, failedScenes: 0, noValidPixelScenes: 0, failedCatalogs: catalogFailures, observations: [], source }
      cacheResult(key, value)
      return send(res, 200, value)
    }

    const { observations, errors } = await sampleScenes(ordered, points, controller.signal)
    if (!observations.length && ordered.length && errors.length === ordered.length) throw errors[0]
    const value = observations.length ? {
      available: true, sampleCount: points.length, searchedScenes: ordered.length,
      failedScenes: errors.length, noValidPixelScenes: ordered.length - observations.length - errors.length,
      failedCatalogs: catalogFailures, observations, source, resolutionMeters: 30,
    } : {
      available: false, reason: errors.length > 0 || catalogFailures > 0 ? 'sampling-incomplete' : 'no-clear-pixel', sampleCount: points.length,
      searchedScenes: ordered.length, failedScenes: errors.length,
      noValidPixelScenes: ordered.length - errors.length, failedCatalogs: catalogFailures,
      observations: [], source,
    }
    if (errors.length === 0 && catalogFailures === 0) {
      cacheResult(key, value)
    }
    return send(res, 200, value)
  } catch (error) {
    if (error?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY') return sendUpstreamCapacity(res, 'NASA HLS field-sampling capacity is busy. Retry this request shortly.')
    if (error?.name === 'AbortError') return send(res, 504, { error: 'NASA HLS field sampling timed out. Try a smaller boundary or retry later.' })
    console.error('FieldShift HLS field sample error:', error?.message || 'unknown')
    return send(res, 502, { error: 'NASA HLS field sampling is temporarily unavailable.' })
  } finally { clearTimeout(timeout) }
}
