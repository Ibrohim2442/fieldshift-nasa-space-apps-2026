import { fetchJsonWithTimeout } from './http'

export type RegionalEvent = { id: string; title: string; category: string }

type EonetEvent = { id?: unknown; title?: unknown; categories?: { title?: unknown }[] }
const eventCache = new Map<string, { savedAt:number; events:RegionalEvent[] }>()
const eventCacheTtlMs = 10 * 60_000

/** Fetch curated open NASA EONET events from a broad region around a coordinate. */
export async function fetchRegionalEvents(latitude: number, longitude: number, signal?: AbortSignal): Promise<RegionalEvent[]> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before loading regional events.')
  }
  const latitudeSpan = 1
  const longitudeSpan = Math.min(2, 1 / Math.max(0.25, Math.cos(latitude * Math.PI / 180)))
  const bounds = [
    Math.max(-180, longitude - longitudeSpan),
    Math.min(90, latitude + latitudeSpan),
    Math.min(180, longitude + longitudeSpan),
    Math.max(-90, latitude - latitudeSpan),
  ].join(',')
  const key = bounds.split(',').map(value=>Number(value).toFixed(3)).join(',')
  const cached = eventCache.get(key)
  if (cached && Date.now()-cached.savedAt<eventCacheTtlMs) {
    eventCache.delete(key); eventCache.set(key,cached)
    return cached.events
  }
  if (cached) eventCache.delete(key)
  const query = new URLSearchParams({
    status: 'open', days: '30', limit: '100', category: 'wildfires,severeStorms,drought,floods', bbox: bounds,
  })
  const {response,body:responseBody} = await fetchJsonWithTimeout(`https://eonet.gsfc.nasa.gov/api/v3/events?${query}`,{signal},12_000,'NASA EONET request timed out.')
  if (!response.ok) throw new Error('NASA EONET is temporarily unavailable.')
  const body = responseBody as { events?: unknown }
  if (!Array.isArray(body.events)) throw new Error('NASA EONET returned an incomplete event list.')
  const events = (body.events as unknown[]).slice(0, 4).flatMap(value => {
    if (!value || typeof value !== 'object') return []
    const event = value as EonetEvent
    if (typeof event.id !== 'string' || typeof event.title !== 'string') return []
    const categories = Array.isArray(event.categories) ? event.categories : []
    const category = categories.find(item => item && typeof item.title === 'string')?.title
    return [{ id: event.id, title: event.title, category: typeof category === 'string' ? category : 'Natural event' }]
  })
  eventCache.set(key,{savedAt:Date.now(),events})
  while(eventCache.size>50) {
    const oldest=eventCache.keys().next().value
    if(oldest===undefined) break
    eventCache.delete(oldest)
  }
  return events
}
