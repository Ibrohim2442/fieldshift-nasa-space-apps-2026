export type FieldPosition = [longitude: number, latitude: number]
export type FieldRing = FieldPosition[]
export type FieldBoundary = FieldRing[]
export type HlsFieldPoint = { longitude: number; latitude: number }
export type HlsFieldSiteSample = HlsFieldPoint & { siteNumber: number; ndvi: number | null; ndmi: number | null }
export type HlsFieldRange = { minimum: number; lowerQuartile: number; median: number; upperQuartile: number; maximum: number }
export type HlsFieldObservation = {
  scene: string
  observedAt: string
  cloudCoverPct: number
  requestedSamples: number
  validSamples: number
  ndvi: HlsFieldRange
  ndmi: HlsFieldRange
  samples: HlsFieldSiteSample[]
}
export type HlsFieldSample = {
  available: true
  sampleCount: number
  searchedScenes: number
  failedScenes: number
  noValidPixelScenes: number
  failedCatalogs: number
  observations: HlsFieldObservation[]
  source: string
  resolutionMeters: 30
} | {
  available: false
  reason: 'no-scenes' | 'no-clear-pixel' | 'sampling-incomplete'
  sampleCount: number
  searchedScenes: number
  failedScenes: number
  noValidPixelScenes: number
  failedCatalogs: number
  observations: []
  source: string
}

const maxRingPositions = 251
const maxBoundaryDiameterKm = 20
const maxSamplePoints = 12
const scenePattern = /^HLS\.[SL]30\.[A-Z0-9]{6}\.\d{7}T\d{6}\.v2$/

function isPosition(value: unknown): value is FieldPosition {
  return Array.isArray(value) && value.length >= 2 && Number.isFinite(value[0]) && Number.isFinite(value[1])
    && value[0] >= -180 && value[0] <= 180 && value[1] >= -90 && value[1] <= 90
}

function samePosition(a: FieldPosition, b: FieldPosition) {
  return a[0] === b[0] && a[1] === b[1]
}

function orientation(a: FieldPosition, b: FieldPosition, c: FieldPosition) {
  return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
}

function segmentsIntersect(a: FieldPosition, b: FieldPosition, c: FieldPosition, d: FieldPosition) {
  const abC = orientation(a, b, c), abD = orientation(a, b, d)
  const cdA = orientation(c, d, a), cdB = orientation(c, d, b)
  return abC * abD < 0 && cdA * cdB < 0
}

function validateRing(value: unknown): FieldRing {
  if (!Array.isArray(value) || value.length < 4 || value.length > maxRingPositions || !value.every(isPosition)) {
    throw new Error('Each GeoJSON boundary ring must contain valid WGS 84 [longitude, latitude] positions.')
  }
  const ring = value.map(([longitude, latitude]) => [longitude, latitude] as FieldPosition)
  if (!samePosition(ring[0], ring.at(-1)!)) throw new Error('Close each GeoJSON ring by repeating its first coordinate at the end.')
  if (new Set(ring.slice(0, -1).map(position => position.join(','))).size < 3) throw new Error('A field boundary needs at least three distinct corners.')
  const open = ring.slice(0, -1)
  for (let i = 0; i < open.length; i++) {
    const nextI = (i + 1) % open.length
    for (let j = i + 1; j < open.length; j++) {
      const nextJ = (j + 1) % open.length
      if (i === j || nextI === j || nextJ === i) continue
      if (segmentsIntersect(open[i], open[nextI], open[j], open[nextJ])) throw new Error('Self-intersecting field boundaries are not supported.')
    }
  }
  return ring
}

function pointInRing(point: FieldPosition, ring: FieldRing) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    const crosses = (yi > point[1]) !== (yj > point[1])
      && point[0] < (xj - xi) * (point[1] - yi) / (yj - yi) + xi
    if (crosses) inside = !inside
  }
  return inside
}

function insideBoundary(point: FieldPosition, rings: FieldBoundary) {
  return pointInRing(point, rings[0]) && !rings.slice(1).some(hole => pointInRing(point, hole))
}

function checkBoundarySize(rings: FieldBoundary) {
  const positions = rings[0]
  const longitudes = positions.map(position => position[0])
  const latitudes = positions.map(position => position[1])
  const meanLatitude = latitudes.reduce((total, latitude) => total + latitude, 0) / latitudes.length
  const widthKm = (Math.max(...longitudes) - Math.min(...longitudes)) * 111.32 * Math.cos(meanLatitude * Math.PI / 180)
  const heightKm = (Math.max(...latitudes) - Math.min(...latitudes)) * 111.32
  if (!Number.isFinite(widthKm) || !Number.isFinite(heightKm) || Math.hypot(widthKm, heightKm) > maxBoundaryDiameterKm) {
    throw new Error(`For this demo, keep one field boundary within about ${maxBoundaryDiameterKm} km across.`)
  }
}

function getGeometry(value: unknown): unknown {
  if (!value || typeof value !== 'object') throw new Error('Choose a GeoJSON Polygon or Feature containing one Polygon.')
  const record = value as Record<string, unknown>
  if (record.type === 'Feature') return getGeometry(record.geometry)
  if (record.type === 'FeatureCollection') {
    const features = record.features
    if (!Array.isArray(features) || features.length !== 1) throw new Error('Import one field Polygon at a time.')
    return getGeometry(features[0])
  }
  if (record.type !== 'Polygon') throw new Error('Only one GeoJSON Polygon is supported; MultiPolygon and other geometries need to be split first.')
  return record
}

export function parseFieldBoundaryGeoJSON(text: string): FieldBoundary {
  if (text.length > 1_000_000) throw new Error('The GeoJSON file must be smaller than 1 MB.')
  let parsed: unknown
  try { parsed = JSON.parse(text) } catch { throw new Error('The selected file is not valid GeoJSON.') }
  const geometry = getGeometry(parsed) as Record<string, unknown>
  if (!Array.isArray(geometry.coordinates) || geometry.coordinates.length < 1 || geometry.coordinates.length > 6) {
    throw new Error('This Polygon must have one outside ring and no more than five interior holes.')
  }
  const rings = geometry.coordinates.map(validateRing)
  checkBoundarySize(rings)
  return rings
}

export function validateDrawnBoundary(positions: FieldPosition[]): FieldBoundary {
  const open = positions.length > 1 && samePosition(positions[0], positions.at(-1)!) ? positions.slice(0, -1) : positions
  const ring = validateRing([...open, open[0]])
  const boundary = [ring]
  checkBoundarySize(boundary)
  return boundary
}

export function samplePointsInsideBoundary(rings: FieldBoundary): HlsFieldPoint[] {
  checkBoundarySize(rings)
  const outside = rings[0]
  const longitudes = outside.map(position => position[0])
  const latitudes = outside.map(position => position[1])
  const minLon = Math.min(...longitudes), maxLon = Math.max(...longitudes)
  const minLat = Math.min(...latitudes), maxLat = Math.max(...latitudes)
  const meanLatitude = (minLat + maxLat) / 2
  const widthKm = Math.max(0.05, (maxLon - minLon) * 111.32 * Math.cos(meanLatitude * Math.PI / 180))
  const heightKm = Math.max(0.05, (maxLat - minLat) * 111.32)
  const cols = Math.min(96, Math.max(12, Math.ceil(36 * Math.sqrt(widthKm / heightKm))))
  const rows = Math.min(96, Math.max(12, Math.ceil(36 * Math.sqrt(heightKm / widthKm))))
  const candidates: FieldPosition[] = []
  for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
    const point: FieldPosition = [minLon + (col + 0.5) / cols * (maxLon - minLon), minLat + (row + 0.5) / rows * (maxLat - minLat)]
    if (insideBoundary(point, rings)) candidates.push(point)
  }
  if (candidates.length < 3) throw new Error('The field is too small or narrow to place three distinct HLS sample sites. Edit the boundary or import a larger GeoJSON Polygon.')

  const selected: FieldPosition[] = []
  let next = candidates.reduce((best, point) => Math.hypot(point[0] - (minLon + maxLon) / 2, point[1] - (minLat + maxLat) / 2)
    < Math.hypot(best[0] - (minLon + maxLon) / 2, best[1] - (minLat + maxLat) / 2) ? point : best)
  selected.push(next)
  while (selected.length < Math.min(maxSamplePoints, candidates.length)) {
    let farthest = candidates[0], farthestDistance = -1
    for (const point of candidates) {
      const distance = Math.min(...selected.map(chosen => {
        const dx = (point[0] - chosen[0]) * Math.cos(meanLatitude * Math.PI / 180)
        const dy = point[1] - chosen[1]
        return dx * dx + dy * dy
      }))
      if (distance > farthestDistance) { farthest = point; farthestDistance = distance }
    }
    if (selected.includes(farthest)) break
    selected.push(farthest)
  }
  return selected.map(([longitude, latitude]) => ({ longitude: Number(longitude.toFixed(6)), latitude: Number(latitude.toFixed(6)) }))
}

function isRange(value: unknown): value is HlsFieldRange {
  if (!value || typeof value !== 'object') return false
  const range = value as Record<string, unknown>
  const numbers = [range.minimum, range.lowerQuartile, range.median, range.upperQuartile, range.maximum]
  if (!numbers.every((item): item is number => typeof item === 'number' && Number.isFinite(item) && item >= -1 && item <= 1)) return false
  return numbers[0] <= numbers[1]
    && numbers[0] <= numbers[1] && numbers[1] <= numbers[2] && numbers[2] <= numbers[3] && numbers[3] <= numbers[4]
}

function validateResponse(value: unknown): HlsFieldSample {
  if (!value || typeof value !== 'object') throw new Error('NASA HLS returned an invalid field sample.')
  const body = value as Record<string, unknown>
  if (body.available === false) {
    const noObservations = Array.isArray(body.observations) && body.observations.length === 0
    const counts = [body.searchedScenes, body.failedScenes, body.noValidPixelScenes, body.failedCatalogs]
    const validCounts = counts.every((count): count is number => typeof count === 'number' && Number.isInteger(count) && count >= 0)
    const [searched = -1, failed = -1, noValid = -1, catalogFailures = -1] = counts as number[]
    if ((body.reason === 'no-scenes' || body.reason === 'no-clear-pixel' || body.reason === 'sampling-incomplete')
      && noObservations && validCounts && typeof body.sampleCount === 'number' && body.sampleCount >= 3 && body.sampleCount <= maxSamplePoints
      && typeof body.source === 'string' && searched <= 8 && failed <= searched && noValid <= searched
      && failed + noValid === searched && catalogFailures <= 2) return body as HlsFieldSample
    throw new Error('NASA HLS returned an invalid field sample.')
  }
  if (body.available !== true || typeof body.sampleCount !== 'number' || body.sampleCount < 3 || body.sampleCount > maxSamplePoints
    || typeof body.searchedScenes !== 'number' || !Number.isInteger(body.searchedScenes) || body.searchedScenes < 1 || body.searchedScenes > 24
    || typeof body.failedScenes !== 'number' || !Number.isInteger(body.failedScenes) || body.failedScenes < 0 || body.failedScenes > body.searchedScenes
    || typeof body.noValidPixelScenes !== 'number' || !Number.isInteger(body.noValidPixelScenes) || body.noValidPixelScenes < 0 || body.noValidPixelScenes > body.searchedScenes
    || body.failedScenes + body.noValidPixelScenes + (Array.isArray(body.observations) ? body.observations.length : 0) !== body.searchedScenes
    || typeof body.failedCatalogs !== 'number' || !Number.isInteger(body.failedCatalogs) || body.failedCatalogs < 0 || body.failedCatalogs > 2
    || body.resolutionMeters !== 30 || typeof body.source !== 'string' || !Array.isArray(body.observations) || body.observations.length > 24) {
    throw new Error('NASA HLS returned an invalid field sample.')
  }
  for (const item of body.observations) {
    if (!item || typeof item !== 'object') throw new Error('NASA HLS returned an invalid field observation.')
    const observation = item as Record<string, unknown>
    if (typeof observation.scene !== 'string' || !scenePattern.test(observation.scene)
      || typeof observation.observedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(observation.observedAt)
      || typeof observation.cloudCoverPct !== 'number' || observation.cloudCoverPct < 0 || observation.cloudCoverPct > 100
      || observation.requestedSamples !== body.sampleCount || typeof observation.validSamples !== 'number'
      || observation.validSamples < 1 || observation.validSamples > observation.requestedSamples
      || !Array.isArray(observation.samples) || observation.samples.length !== observation.requestedSamples
      || !isRange(observation.ndvi) || !isRange(observation.ndmi)) throw new Error('NASA HLS returned an invalid field observation.')
    const siteNumbers = new Set<number>()
    let pairedCount = 0
    for (const site of observation.samples) {
      if (!site || typeof site !== 'object') throw new Error('NASA HLS returned an invalid field sample site.')
      const sample = site as Record<string, unknown>
      const siteNumber = sample.siteNumber
      const ndvi = sample.ndvi, ndmi = sample.ndmi
      const bothMissing = ndvi === null && ndmi === null
      const bothValid = typeof ndvi === 'number' && Number.isFinite(ndvi) && ndvi >= -1 && ndvi <= 1
        && typeof ndmi === 'number' && Number.isFinite(ndmi) && ndmi >= -1 && ndmi <= 1
      if (typeof siteNumber !== 'number' || !Number.isInteger(siteNumber) || siteNumber < 1 || siteNumber > observation.requestedSamples
        || siteNumbers.has(siteNumber)
        || typeof sample.latitude !== 'number' || !Number.isFinite(sample.latitude) || Math.abs(sample.latitude) > 90
        || typeof sample.longitude !== 'number' || !Number.isFinite(sample.longitude) || Math.abs(sample.longitude) > 180
        || (!bothMissing && !bothValid)) throw new Error('NASA HLS returned an invalid field sample site.')
      siteNumbers.add(siteNumber)
      if (bothValid) pairedCount++
    }
    if (siteNumbers.size !== observation.requestedSamples || pairedCount !== observation.validSamples) {
      throw new Error('NASA HLS site counts do not match its paired field sample summary.')
    }
  }
  return body as HlsFieldSample
}

/** Retrieve per-scene paired NDVI/NDMI from systematic in-boundary sample points. */
export async function fetchHlsFieldSample(points: HlsFieldPoint[], signal?: AbortSignal): Promise<HlsFieldSample> {
  if (points.length < 3 || points.length > maxSamplePoints || points.some(point => !Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)
    || Math.abs(point.latitude) > 90 || Math.abs(point.longitude) > 180)) throw new Error('Provide three to twelve valid sample sites inside the field boundary.')
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 58_000)
  const abort = () => controller.abort()
  signal?.addEventListener('abort', abort, { once: true })
  try {
    const response = await fetch('/api/hls-field-sample', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ points }), signal: controller.signal,
    })
    const body = await response.json()
    if (!response.ok) throw new Error(body.error || 'NASA HLS field sampling is unavailable.')
    return validateResponse(body)
  } catch (error) {
    if (controller.signal.aborted && !signal?.aborted) throw new Error('NASA HLS field sampling timed out.')
    throw error
  } finally {
    window.clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}
