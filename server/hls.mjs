import { consumeRateLimit, guardedFetch, requestClientKey, sendUpstreamCapacity } from './upstream-gate.mjs'
import { discoverHlsScenes, hlsServices } from './hls-scene-discovery.mjs'
import { parseHlsPixelValue } from './hls-values.mjs'

const cache = new Map()
const requestWindows = new Map()
const cacheTtlMs = 6 * 60 * 60_000
const maxCacheEntries = 2_000

function cacheResult(key, value) {
  cache.delete(key); cache.set(key, { savedAt: Date.now(), value })
  while (cache.size > maxCacheEntries) {
    const oldest = cache.keys().next().value
    if (oldest === undefined) break
    cache.delete(oldest)
  }
}

function limited(req) {
  return consumeRateLimit(requestWindows, requestClientKey(req), { limit: 10, windowMs: 10 * 60_000, maxKeys: 500 })
}

async function requestIdentify(service, params, signal) {
  const query = new URLSearchParams({ ...params, f: 'json' })
  const response = await guardedFetch(`${service}/identify?${query}`, { signal, headers: { Accept: 'application/json' } })
  if (!response.ok) throw new Error(`NASA HLS image service returned ${response.status}.`)
  const result = await response.json()
  if (result.error) throw new Error('NASA HLS image service could not process this point.')
  return result
}

async function sampleScene(item, geometry, signal) {
  const sceneController = new AbortController()
  const timeout = setTimeout(() => sceneController.abort(), 14_000)
  const abortWithRequest = () => sceneController.abort()
  signal.addEventListener('abort', abortWithRequest, { once: true })
  const service = item.name?.includes('.L30.') ? hlsServices.L30 : hlsServices.S30
  const mosaicRule = JSON.stringify({ mosaicMethod: 'esriMosaicLockRaster', lockRasterIds: [item.objectid] })
  try {
    const sample = await requestIdentify(service, {
      geometry, geometryType: 'esriGeometryPoint', returnGeometry: 'false', returnCatalogItems: 'false',
      mosaicRule, renderingRules: JSON.stringify([
        { rasterFunction: 'NDVI Raw with Cloud Mask' },
        { rasterFunction: 'BandArithmetic', rasterFunctionArguments: { Method: 27, BandIndexes: '5 6' } },
      ]),
      }, sceneController.signal)
    const values = Array.isArray(sample.processedValues) ? sample.processedValues : []
    const ndvi = parseHlsPixelValue(values[0]), ndmi = parseHlsPixelValue(values[1])
    // Keep the custom NDMI only when the same locked scene produced a valid cloud-masked NDVI pixel.
    if (!Number.isFinite(ndvi) || ndvi < -1 || ndvi > 1 || !Number.isFinite(ndmi) || ndmi < -1 || ndmi > 1) return null
    return {
      ndvi, ndmi,
      observedAt: new Date(item.acquisitiondate).toISOString().slice(0, 10),
      cloudCoverPct: item.cloudcover,
      scene: item.name,
    }
  } finally {
    clearTimeout(timeout)
    signal.removeEventListener('abort', abortWithRequest)
  }
}

async function sampleScenes(items, geometry, signal) {
  const results = [], errors = []
  let next = 0
  async function worker() {
    while (next < items.length) {
      const item = items[next++]
      try {
        const result = await sampleScene(item, geometry, signal)
        if (result) results.push(result)
      } catch (error) {
        if (error?.name === 'AbortError' && signal.aborted) throw error
        errors.push(error)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(2, items.length) }, worker))
  return { observations: results.sort((a, b) => a.observedAt.localeCompare(b.observedAt)), errors }
}

export async function handleHlsSample(req, res) {
  const send = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }
  if (req.method !== 'GET') return send(405, { error: 'Use GET to request an HLS point sample.' })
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
  const cached = cache.get(key)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(key); cache.set(key,cached)
    return send(200, cached.value)
  }
  if (cached) cache.delete(key)
  if (limited(req)) return send(429, { error: 'HLS sample limit reached for this network. Try again later.' })

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 45_000)
  let stage = 'scene discovery'
  const startedAt = Date.now()
  try {
    const geometry = JSON.stringify({ x: longitude, y: latitude, spatialReference: { wkid: 4326 } })
    const { scenes: ordered, failedCatalogs } = await discoverHlsScenes({
      spatial: { type: 'point', latitude, longitude },
      maxScenes: 4,
      candidatesPerSensor: 4,
      signal: controller.signal,
    })
    if (!ordered.length) {
      if (failedCatalogs > 0) throw new Error('NASA HLS scene catalogs returned only partial results.')
      const value = { available: false, reason: 'no-scenes', observations: [], searchedScenes: 0, failedScenes: 0, noValidPixelScenes: 0, failedCatalogs, source: 'NASA LP DAAC HLS v2 · L30 + S30' }
      cacheResult(key, value); return send(200, value)
    }
    stage = `pixel sampling (${ordered.length} scenes)`
    const { observations, errors } = await sampleScenes(ordered, geometry, controller.signal)
    if (!observations.length && errors.length === ordered.length) throw errors[0]
    const latest = observations.at(-1)
    if (latest) {
      const value = {
        available: true,
        ...latest,
        observations,
        searchedScenes: ordered.length,
        failedScenes: errors.length,
        noValidPixelScenes: ordered.length - observations.length - errors.length,
        failedCatalogs,
        source: 'NASA LP DAAC HLS v2 · Landsat L30 + Sentinel-2 S30 · cloud-screened NDVI + derived NDMI',
        resolutionMeters: 30,
      }
      if (errors.length === 0 && failedCatalogs === 0) cacheResult(key, value)
      return send(200, value)
    }
    const incomplete = errors.length > 0 || failedCatalogs > 0
    const value = {
      available: false,
      reason: incomplete ? 'sampling-incomplete' : 'no-clear-pixel',
      observations: [], searchedScenes: ordered.length, failedScenes: errors.length,
      noValidPixelScenes: ordered.length - errors.length, failedCatalogs,
      source: 'NASA LP DAAC HLS v2 · L30 + S30',
    }
    if (!incomplete) cacheResult(key, value)
    return send(200, value)
  } catch (error) {
    if (error?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY') return sendUpstreamCapacity(res, 'NASA HLS capacity is busy. Retry this request shortly.')
    if (error?.name === 'AbortError') {
      console.warn(`FieldShift HLS point request timed out during ${stage} after ${Date.now() - startedAt} ms.`)
      return send(504, { error: 'NASA HLS point sampling timed out.' })
    }
    console.error('FieldShift HLS sample error:', error?.message || 'unknown')
    return send(502, { error: 'NASA HLS point sampling is temporarily unavailable.' })
  } finally { clearTimeout(timeout) }
}
