import { fetchJsonWithTimeout } from './http'
import { cmrClientHeaders } from './cmrClient'

export type NisarSoilMoistureCoverage = {
  available: boolean
  observedAt: string | null
  granuleId: string | null
  dataUrl: string | null
}

type CmrGranule = {
  title?: unknown
  producer_granule_id?: unknown
  time_start?: unknown
  links?: { rel?: unknown; title?: unknown; href?: unknown }[]
}

const emptyResult: NisarSoilMoistureCoverage = {
  available: false,
  observedAt: null,
  granuleId: null,
  dataUrl: null,
}
const coverageCache = new Map<string, { savedAt: number; value: NisarSoilMoistureCoverage }>()
const cacheTtlMs = 15 * 60_000

/** Find the newest provisional NISAR soil-moisture granule whose CMR footprint intersects the map point. */
export async function fetchNisarSoilMoistureCoverage(latitude: number, longitude: number, signal?: AbortSignal): Promise<NisarSoilMoistureCoverage> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before searching the NISAR archive.')
  }
  const cacheKey = `${latitude},${longitude}`
  const cached = coverageCache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    coverageCache.delete(cacheKey); coverageCache.set(cacheKey, cached)
    return cached.value
  }
  if (cached) coverageCache.delete(cacheKey)
  const query = new URLSearchParams({
    short_name: 'NISAR_L3_SME2_PROVISIONAL_V1',
    version: '1',
    point: `${longitude},${latitude}`,
    page_size: '1',
    sort_key: '-start_date',
  })
  const { response, body: responseBody } = await fetchJsonWithTimeout(
    `https://cmr.earthdata.nasa.gov/search/granules.json?${query}`,
    { signal, headers: cmrClientHeaders() },
    15_000,
    'NASA CMR NISAR search timed out.',
  )
  if (!response.ok) throw new Error('NASA CMR NISAR search is temporarily unavailable.')

  const body = responseBody as { feed?: { entry?: CmrGranule[] } }
  const granule = body.feed?.entry?.[0]
  if (!granule) return cacheResult(cacheKey, emptyResult)

  const granuleId = typeof granule.producer_granule_id === 'string'
    ? granule.producer_granule_id
    : typeof granule.title === 'string' ? granule.title : null
  const observedAt = typeof granule.time_start === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(granule.time_start)
    ? granule.time_start.slice(0, 10)
    : null
  const dataUrl = granule.links?.find(link =>
    link.rel === 'http://esipfed.org/ns/fedsearch/1.1/data#'
    && typeof link.href === 'string'
    && link.href.startsWith('https://nisar.asf.earthdatacloud.nasa.gov/NISAR/')
    && link.href.endsWith('.h5')
    && !(typeof link.title === 'string' && link.title.includes('restricted')),
  )?.href

  if (!granuleId || !observedAt) return cacheResult(cacheKey, emptyResult)
  return cacheResult(cacheKey, { available: true, observedAt, granuleId, dataUrl: typeof dataUrl === 'string' ? dataUrl : null })
}

function cacheResult(key: string, value: NisarSoilMoistureCoverage) {
  coverageCache.set(key, { savedAt: Date.now(), value })
  while (coverageCache.size > 100) {
    const oldest = coverageCache.keys().next().value
    if (oldest === undefined) break
    coverageCache.delete(oldest)
  }
  return value
}
