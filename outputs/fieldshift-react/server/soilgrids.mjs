import { fromArrayBuffer } from 'geotiff'
import { consumeRateLimit, guardedFetch, requestClientKey, sendUpstreamCapacity } from './upstream-gate.mjs'

const service = 'https://maps.isric.org/mapserv'
const layers = [
  { key: 'phWater', map: 'phh2o', coverage: 'phh2o_0-5cm_Q0.5', scale: 10, maximum: 140 },
  { key: 'organicCarbon', map: 'soc', coverage: 'soc_0-5cm_Q0.5', scale: 10, maximum: 2000 },
  { key: 'clayPct', map: 'clay', coverage: 'clay_0-5cm_Q0.5', scale: 10, maximum: 1000 },
]
const cache = new Map()
const requestWindows = new Map()
const cacheTtlMs = 12 * 60 * 60_000
const maxCacheEntries = 2_000

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

function limited(req) {
  return consumeRateLimit(requestWindows, requestClientKey(req), { limit: 6, windowMs: 10 * 60_000, maxKeys: 500 })
}

function median(values) {
  if (!values.length) return null
  values.sort((a, b) => a - b)
  const middle = Math.floor(values.length / 2)
  return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2
}

function distanceMeters(latitudeA, longitudeA, latitudeB, longitudeB) {
  const radians = value => value * Math.PI / 180
  const deltaLat = radians(latitudeB - latitudeA), deltaLon = radians(longitudeB - longitudeA)
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(radians(latitudeA)) * Math.cos(radians(latitudeB)) * Math.sin(deltaLon / 2) ** 2
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function buildCoverageUrl(layer, latitude, longitude) {
  const radiusLatitude = 1_000 / 111_320
  const radiusLongitude = Math.min(1, radiusLatitude / Math.max(Math.cos(latitude * Math.PI / 180), 0.05))
  const south = Math.max(-90, latitude - radiusLatitude), north = Math.min(90, latitude + radiusLatitude)
  const west = Math.max(-180, longitude - radiusLongitude), east = Math.min(180, longitude + radiusLongitude)
  const params = new URLSearchParams({
    map: `/map/${layer.map}.map`, SERVICE: 'WCS', VERSION: '2.0.1', REQUEST: 'GetCoverage',
    COVERAGEID: layer.coverage, FORMAT: 'GEOTIFF_INT16',
    SUBSETTINGCRS: 'http://www.opengis.net/def/crs/EPSG/0/4326',
    OUTPUTCRS: 'http://www.opengis.net/def/crs/EPSG/0/4326',
  })
  params.append('SUBSET', `Long(${west},${east})`)
  params.append('SUBSET', `Lat(${south},${north})`)
  return `${service}?${params}`
}

async function sampleLayer(layer, latitude, longitude, signal) {
  const response = await guardedFetch(buildCoverageUrl(layer, latitude, longitude), {
    signal,
    headers: { Accept: 'image/tiff' },
  })
  const contentType = response.headers.get('content-type') || ''
  if (!response.ok || !contentType.toLowerCase().includes('tiff')) throw new Error(`ISRIC WCS ${layer.map} layer returned ${response.status}.`)
  const bytes = await response.arrayBuffer()
  if (bytes.byteLength < 100 || bytes.byteLength > 2_000_000) throw new Error('SoilGrids returned an unexpected raster size.')
  const tiff = await fromArrayBuffer(bytes)
  const image = await tiff.getImage(0)
  const width = image.getWidth(), height = image.getHeight()
  if (width < 1 || height < 1 || width > 128 || height > 128) throw new Error('SoilGrids raster dimensions were outside the requested area.')

  const [west, south, east, north] = image.getBoundingBox()
  const pixels = await image.readRasters({ interleave: true })
  const valid = []
  for (let row = 0; row < height; row++) for (let column = 0; column < width; column++) {
    const raw = Number(pixels[row * width + column])
    if (!Number.isFinite(raw) || raw <= 0 || raw > layer.maximum) continue
    const cellLongitude = west + (column + 0.5) * (east - west) / width
    const cellLatitude = north - (row + 0.5) * (north - south) / height
    if (distanceMeters(latitude, longitude, cellLatitude, cellLongitude) <= 1_250) valid.push(raw)
  }
  return { median: median(valid), validCells: valid.length, unitScale: layer.scale }
}

export async function handleSoilGridsContext(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET to request regional SoilGrids context.' })
  const url = new URL(req.url || '/', 'http://localhost')
  const latitudeText = url.searchParams.get('latitude'), longitudeText = url.searchParams.get('longitude')
  if (latitudeText === null || longitudeText === null || !latitudeText.trim() || !longitudeText.trim()) return send(res, 400, { error: 'Latitude and longitude are required.' })
  const latitude = Number(latitudeText), longitude = Number(longitudeText)
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return send(res, 400, { error: 'Enter valid latitude and longitude coordinates.' })

  const cacheKey = `${latitude},${longitude}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(cacheKey); cache.set(cacheKey, cached)
    return send(res, 200, cached.value)
  }
  if (cached) cache.delete(cacheKey)
  if (limited(req)) return send(res, 429, { error: 'Soil context limit reached for this network. Try again later.' })

  const controller = new AbortController()
  let timedOut = false
  const timeout = setTimeout(() => { timedOut = true; controller.abort() }, 18_000)
  const onClose = () => { if (!res.writableEnded) controller.abort() }
  res.once('close', onClose)
  try {
    const results = await Promise.allSettled(layers.map(layer => sampleLayer(layer, latitude, longitude, controller.signal)))
    if (controller.signal.aborted) {
      if (timedOut && !res.destroyed) return send(res, 504, { error: 'SoilGrids took too long to return this neighborhood.' })
      return
    }
    if (results.every(result => result.status === 'rejected' && result.reason?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY')) {
      return sendUpstreamCapacity(res, 'Soil-data capacity is busy. Retry this request shortly.')
    }
    const values = {}
    const validCells = {}
    results.forEach((result, index) => {
      const layer = layers[index]
      const value = result.status === 'fulfilled' ? result.value : null
      values[layer.key] = value?.median === null || !value ? null : value.median / layer.scale
      validCells[layer.key] = value?.validCells ?? 0
    })
    const available = Object.values(values).some(value => typeof value === 'number')
    if (!available && results.every(result => result.status === 'rejected')) return send(res, 502, { error: 'ISRIC SoilGrids WCS is unavailable right now.' })

    const body = {
      available, values, validCells,
      depthCm: '0–5', pixelResolutionMeters: 250, neighborhoodRadiusMeters: 1_000,
      prediction: 'Q0.5 median', source: 'ISRIC SoilGrids 2.0 WCS',
    }
    cache.set(cacheKey, { savedAt: Date.now(), value: body })
    while (cache.size > maxCacheEntries) cache.delete(cache.keys().next().value)
    return send(res, 200, body)
  } catch (error) {
    if (error?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY') return sendUpstreamCapacity(res, 'Soil-data capacity is busy. Retry this request shortly.')
    if (controller.signal.aborted) {
      if (timedOut && !res.destroyed) return send(res, 504, { error: 'SoilGrids took too long to return this neighborhood.' })
      return
    }
    console.error('FieldShift SoilGrids request error:', error?.message || 'unknown')
    return send(res, 502, { error: 'Could not read the SoilGrids neighborhood sample.' })
  } finally {
    clearTimeout(timeout)
    res.removeListener('close', onClose)
  }
}
