import { fetchJsonWithTimeout } from './http'
import { cmrClientHeaders } from './cmrClient'

export type EcostressCoverage = {
  available: boolean
  observedAt: string | null
  granuleId: string | null
  version: '003'
}

type CmrGranule = {
  producer_granule_id?: unknown
  time_start?: unknown
}

const emptyResult: EcostressCoverage = { available: false, observedAt: null, granuleId: null, version: '003' }
const coverageCache = new Map<string, { savedAt: number; value: EcostressCoverage }>()
const cacheTtlMs = 15 * 60_000

/** Find the latest global 70 m ECOSTRESS ESI tile footprint matching a point. This reads CMR metadata only. */
export async function fetchEcostressEsiCoverage(latitude: number, longitude: number, signal?: AbortSignal): Promise<EcostressCoverage> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before searching the ECOSTRESS archive.')
  }
  const cacheKey = latitude.toFixed(4) + ',' + longitude.toFixed(4)
  const cached = coverageCache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    coverageCache.delete(cacheKey); coverageCache.set(cacheKey, cached)
    return cached.value
  }
  if (cached) coverageCache.delete(cacheKey)

  const query = new URLSearchParams({
    short_name: 'ECO_L4T_ESI',
    version: '003',
    point: longitude + ',' + latitude,
    page_size: '1',
    sort_key: '-start_date',
  })
  const { response, body: responseBody } = await fetchJsonWithTimeout(
    'https://cmr.earthdata.nasa.gov/search/granules.json?' + query,
    { signal, headers: cmrClientHeaders() },
    15_000,
    'NASA CMR ECOSTRESS search timed out.',
  )
  if (!response.ok) throw new Error('NASA CMR ECOSTRESS search is temporarily unavailable.')

  const body = responseBody as { feed?: { entry?: CmrGranule[] } }
  const granule = body.feed?.entry?.[0]
  if (!granule) return cacheResult(cacheKey, emptyResult)

  const granuleId = typeof granule.producer_granule_id === 'string' && /^ECOv003_L4T_ESI_[A-Z0-9_]{20,160}$/.test(granule.producer_granule_id)
    ? granule.producer_granule_id
    : null
  const observedAt = typeof granule.time_start === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(granule.time_start)
    ? granule.time_start.slice(0, 10)
    : null
  if (!granuleId || !observedAt) return cacheResult(cacheKey, emptyResult)
  return cacheResult(cacheKey, { available: true, observedAt, granuleId, version: '003' })
}

function cacheResult(key: string, value: EcostressCoverage) {
  coverageCache.set(key, { savedAt: Date.now(), value })
  while (coverageCache.size > 100) {
    const oldest = coverageCache.keys().next().value
    if (oldest === undefined) break
    coverageCache.delete(oldest)
  }
  return value
}
