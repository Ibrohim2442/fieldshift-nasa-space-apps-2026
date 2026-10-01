import { fetchJsonWithTimeout } from './http'
import { cmrClientHeaders } from './cmrClient'

export type HlsCatalogScene = {
  title: string
  conceptId: string
  observedAt: string
  updatedAt: string | null
  sensor: 'L30' | 'S30'
  tileId: string
}

export type HlsCatalog = {
  scenes: HlsCatalogScene[]
  imageServerLatest: { L30: string | null; S30: string | null }
  partial: boolean
}

type CmrGranule = { id?: unknown; title?: unknown; time_start?: unknown; updated?: unknown }
type CmrBody = { feed?: { entry?: CmrGranule[] } }
type ImageServiceBody = { timeInfo?: { timeExtent?: unknown[] } }

const cmr = 'https://cmr.earthdata.nasa.gov/search/granules.json'
const services = {
  L30: 'https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer',
  S30: 'https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer',
} as const
const cache = new Map<string, { savedAt: number; value: HlsCatalog }>()
const cacheTtlMs = 15 * 60_000

/** Compare recent CMR tile coverage with the older public numeric ImageServer catalog. */
export async function fetchHlsCatalog(latitude: number, longitude: number, signal?: AbortSignal): Promise<HlsCatalog> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before checking NASA HLS catalog availability.')
  }
  const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    cache.delete(cacheKey); cache.set(cacheKey, cached)
    return cached.value
  }
  if (cached) cache.delete(cacheKey)

  const queryLatestScene = async (sensor: 'L30' | 'S30'): Promise<HlsCatalogScene | null> => {
    const query = new URLSearchParams({
      short_name: sensor === 'L30' ? 'HLSL30' : 'HLSS30',
      version: '2.0',
      point: `${longitude},${latitude}`,
      temporal: `${new Date(Date.now() - 365 * 24 * 60 * 60_000).toISOString()},`,
      sort_key: '-start_date',
      page_size: '1',
    })
    const { response, body } = await fetchJsonWithTimeout(`${cmr}?${query}`, { signal, headers: cmrClientHeaders() }, 12_000, 'NASA CMR HLS catalog timed out.')
    if (!response.ok) throw new Error(`NASA CMR ${sensor} catalog returned ${response.status}.`)
    const entry = (body as CmrBody).feed?.entry?.[0]
    if (!entry) return null
    if (typeof entry.id !== 'string' || !/^G\d+-LPCLOUD$/.test(entry.id)
      || typeof entry.title !== 'string' || !new RegExp(`^HLS\\.${sensor}\\.T[A-Z0-9]{5}\\.\\d{7}T\\d{6}\\.v2\\.0$`).test(entry.title)
      || typeof entry.time_start !== 'string' || !Number.isFinite(Date.parse(entry.time_start))) return null
    const observedTime = Date.parse(entry.time_start)
    const updatedTime = typeof entry.updated === 'string' ? Date.parse(entry.updated) : Number.NaN
    const tileId = entry.title.split('.')[2].slice(1)
    return {
      title: entry.title,
      conceptId: entry.id,
      observedAt: new Date(observedTime).toISOString().slice(0, 10),
      updatedAt: Number.isFinite(updatedTime) ? new Date(updatedTime).toISOString().slice(0, 10) : null,
      sensor,
      tileId,
    }
  }

  const queryImageServiceLatest = async (sensor: 'L30' | 'S30'): Promise<string | null> => {
    const { response, body } = await fetchJsonWithTimeout(`${services[sensor]}?f=json`, { signal }, 12_000, 'NASA HLS ImageServer metadata timed out.')
    if (!response.ok) throw new Error(`NASA HLS ${sensor} ImageServer returned ${response.status}.`)
    const end = (body as ImageServiceBody).timeInfo?.timeExtent?.[1]
    if (typeof end !== 'number' || !Number.isFinite(end) || end <= 0) return null
    return new Date(end).toISOString().slice(0, 10)
  }

  const [l30, s30, l30Service, s30Service] = await Promise.allSettled([
    queryLatestScene('L30'), queryLatestScene('S30'), queryImageServiceLatest('L30'), queryImageServiceLatest('S30'),
  ])
  const cmrSuccesses = [l30, s30].filter(result => result.status === 'fulfilled').length
  if (!cmrSuccesses) throw new Error('NASA CMR HLS catalogs are temporarily unavailable.')
  const value: HlsCatalog = {
    scenes: [
      ...(l30.status === 'fulfilled' && l30.value ? [l30.value] : []),
      ...(s30.status === 'fulfilled' && s30.value ? [s30.value] : []),
    ].sort((a, b) => b.observedAt.localeCompare(a.observedAt)),
    imageServerLatest: {
      L30: l30Service.status === 'fulfilled' ? l30Service.value : null,
      S30: s30Service.status === 'fulfilled' ? s30Service.value : null,
    },
    partial: cmrSuccesses < 2 || l30Service.status === 'rejected' || s30Service.status === 'rejected',
  }
  cache.set(cacheKey, { savedAt: Date.now(), value })
  while (cache.size > 100) cache.delete(cache.keys().next().value!)
  return value
}
