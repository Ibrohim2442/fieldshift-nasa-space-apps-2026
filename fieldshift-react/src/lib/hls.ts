export type HlsPointSample =
  | { available: true; ndvi: number; ndmi: number; observedAt: string; cloudCoverPct: number; scene: string; observations: HlsObservation[]; searchedScenes: number; failedScenes: number; noValidPixelScenes: number; failedCatalogs: number; source: string; resolutionMeters: 30 }
  | { available: false; reason: 'no-scenes' | 'no-clear-pixel' | 'sampling-incomplete'; observations: []; searchedScenes: number; failedScenes: number; noValidPixelScenes: number; failedCatalogs: number; source: string }

export type HlsObservation = { ndvi: number; ndmi: number; observedAt: string; cloudCoverPct: number; scene: string }

const validIndex = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value >= -1 && value <= 1
const validDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
const validScene = (value: unknown): value is string => typeof value === 'string' && /^HLS\.[SL]30\.[A-Z0-9]{6}\.\d{7}T\d{6}\.v2$/.test(value)

function validCounts(body: Record<string, unknown>) {
  const counts = [body.searchedScenes, body.failedScenes, body.noValidPixelScenes, body.failedCatalogs]
  if (!counts.every((value): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0)) return false
  const [searched, failed, noValid, catalogFailures] = counts as number[]
  const validObservations = body.available === true && Array.isArray(body.observations) ? body.observations.length : 0
  return searched <= 4 && failed <= searched && noValid <= searched && failed + noValid + validObservations === searched
    && catalogFailures <= 2
}

/** Get a paired, cloud-screened HLS L30 + S30 NDVI/NDMI history through the server proxy. */
export async function fetchHlsPointSample(latitude: number, longitude: number, signal?: AbortSignal): Promise<HlsPointSample> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before sampling NASA HLS.')
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) })
  const response = await fetch(`/api/hls-sample?${query}`, { signal })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error || 'NASA HLS point sampling is unavailable.')
  if (body.available === false && (body.reason === 'no-scenes' || body.reason === 'no-clear-pixel' || body.reason === 'sampling-incomplete')
    && validCounts(body) && typeof body.source === 'string' && Array.isArray(body.observations) && body.observations.length === 0) return body as HlsPointSample
  if (body.available !== true || !validIndex(body.ndvi) || !validIndex(body.ndmi)
    || !validDate(body.observedAt)
    || typeof body.cloudCoverPct !== 'number' || !Number.isFinite(body.cloudCoverPct) || body.cloudCoverPct < 0 || body.cloudCoverPct > 100
    || !validScene(body.scene) || body.resolutionMeters !== 30 || !validCounts(body)
    || !Array.isArray(body.observations) || body.observations.length > 4
    || body.observations.some((item: HlsObservation) => !item || !validIndex(item.ndvi) || !validIndex(item.ndmi)
      || !validDate(item.observedAt)
      || typeof item.cloudCoverPct !== 'number' || !Number.isFinite(item.cloudCoverPct) || item.cloudCoverPct < 0 || item.cloudCoverPct > 100
      || !validScene(item.scene))) {
    throw new Error('NASA HLS returned an invalid point sample.')
  }
  return body as HlsPointSample
}
