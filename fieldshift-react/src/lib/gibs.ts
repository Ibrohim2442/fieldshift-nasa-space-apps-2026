const domainsUrl = 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi'
const ndviLayer = 'MODIS_Terra_NDVI_8Day'
const matrixSet = 'GoogleMapsCompatible_Level9'
const latestDateCache = new Map<string, { savedAt:number; date:string }>()
const latestDateTtlMs = 30 * 60 * 1000

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10)
}

/** Resolve a layer's most recent globally cataloged GIBS date instead of guessing its latency. */
export async function fetchLatestGibsDate(layer: string, tileMatrixSet: string, signal?: AbortSignal): Promise<string> {
  const key = `${layer}:${tileMatrixSet}`
  const cached = latestDateCache.get(key)
  if (cached && Date.now() - cached.savedAt < latestDateTtlMs) return cached.date
  if (cached) latestDateCache.delete(key)

  const end = new Date()
  const start = new Date(end.getTime() - 90 * 86_400_000)
  const url = new URL(domainsUrl)
  // GIBS KVP DescribeDomains requires a literal slash between interval dates.
  url.search = `SERVICE=WMTS&REQUEST=DescribeDomains&VERSION=1.0.0&LAYER=${encodeURIComponent(layer)}&TILEMATRIXSET=${encodeURIComponent(tileMatrixSet)}&TIME=${isoDate(start)}/${isoDate(end)}`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12_000)
  const abortFromCaller = () => controller.abort(signal?.reason)
  if (signal?.aborted) abortFromCaller()
  else signal?.addEventListener('abort', abortFromCaller, { once:true })

  try {
    const response = await fetch(url, { signal:controller.signal, headers:{ Accept:'application/xml, text/xml' } })
    if (!response.ok) throw new Error(`NASA GIBS date catalog returned ${response.status}.`)
    const document = new DOMParser().parseFromString(await response.text(), 'application/xml')
    if (document.querySelector('parsererror')) throw new Error('NASA GIBS returned an invalid date catalog.')
    const domain = document.getElementsByTagName('Domain').item(0)?.textContent?.trim()
    if (!domain) throw new Error('NASA GIBS did not list dates for this map layer.')

    const startDate = isoDate(start), endDate = isoDate(end)
    const dates = domain.split(',').flatMap(period => {
      const values = period.trim().match(/\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z)?/g)
      if (!values?.length) return []
      const candidate = values[values.length - 1].slice(0, 10)
      return candidate >= startDate && candidate <= endDate ? [candidate] : []
    })
    const latest = dates.sort().at(-1)
    if (!latest) throw new Error('NASA GIBS has no cataloged dates in the recent 90-day window.')
    latestDateCache.set(key, { savedAt:Date.now(), date:latest })
    while (latestDateCache.size > 32) latestDateCache.delete(latestDateCache.keys().next().value!)
    return latest
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}

/** Return the latest available MODIS NDVI map date in each of the last 12 months. */
export async function fetchNdviMonthDates(signal?: AbortSignal): Promise<string[]> {
  const end = new Date()
  end.setUTCDate(end.getUTCDate() - 10) // GIBS NDVI layer metadata documents a 240-hour latency.
  const start = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11, 1))

  const url = new URL(domainsUrl)
  // GIBS expects a literal slash between interval dates in its KVP TIME value.
  url.search = `SERVICE=WMTS&REQUEST=DescribeDomains&VERSION=1.0.0&LAYER=${ndviLayer}&TILEMATRIXSET=${matrixSet}&TIME=${isoDate(start)}/${isoDate(end)}`

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 12_000)
  const abortFromCaller = () => controller.abort(signal?.reason)
  if (signal?.aborted) abortFromCaller()
  else signal?.addEventListener('abort', abortFromCaller, { once: true })

  try {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/xml, text/xml' } })
    if (!response.ok) throw new Error(`NASA GIBS date catalog returned ${response.status}.`)
    const document = new DOMParser().parseFromString(await response.text(), 'application/xml')
    if (document.querySelector('parsererror')) throw new Error('NASA GIBS returned an invalid date catalog.')
    const domain = document.getElementsByTagName('Domain').item(0)?.textContent?.trim()
    if (!domain) throw new Error('NASA GIBS did not list dates for the MODIS NDVI layer.')

    const monthlyLatest = new Map<string, string>()
    for (const period of domain.split(',')) {
      const match = period.trim().match(/^(\d{4}-\d{2}-\d{2})\/(\d{4}-\d{2}-\d{2})\/P(\d+)D$/)
      if (!match) continue
      const [, first, last, stepText] = match
      const stepDays = Number(stepText)
      if (!stepDays || stepDays > 31) continue
      const stop = Date.parse(`${last}T00:00:00Z`)
      for (let time = Date.parse(`${first}T00:00:00Z`); time <= stop; time += stepDays * 86_400_000) {
        const date = new Date(time).toISOString().slice(0, 10)
        const month = date.slice(0, 7)
        if (date > (monthlyLatest.get(month) ?? '')) monthlyLatest.set(month, date)
      }
    }

    const dates = [...monthlyLatest.values()].sort()
    if (dates.length < 2) throw new Error('NASA GIBS listed too few monthly MODIS NDVI dates.')
    return dates
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', abortFromCaller)
  }
}
