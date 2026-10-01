import { fetchJsonWithTimeout } from './http'
import { cmrClientHeaders } from './cmrClient'

export type NasaCollection = { id: string; version: string; title: string }

type CollectionEntry = { id?: unknown; version_id?: unknown; title?: unknown }

/** Resolve the collection lineage shown by the SMAP L4 GIBS analysis-update layer. */
export async function fetchSmapAnalysisUpdate(signal?: AbortSignal): Promise<NasaCollection | null> {
  const query = new URLSearchParams({ short_name: 'SPL4SMAU', page_size: '1' })
  const {response,body:responseBody} = await fetchJsonWithTimeout(`https://cmr.earthdata.nasa.gov/search/collections.json?${query}`,{signal,headers:cmrClientHeaders()},12_000,'NASA CMR metadata request timed out.')
  if (!response.ok) throw new Error('NASA CMR metadata is temporarily unavailable.')
  const body = responseBody as { feed?: { entry?: CollectionEntry[] } }
  const entry = body.feed?.entry?.[0]
  if (!entry || typeof entry.id !== 'string' || typeof entry.version_id !== 'string' || typeof entry.title !== 'string') return null
  return { id: entry.id, version: entry.version_id, title: entry.title }
}
