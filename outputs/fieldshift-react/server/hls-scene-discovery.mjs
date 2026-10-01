import { guardedFetch } from './upstream-gate.mjs'

export const hlsServices = {
  S30: 'https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer',
  L30: 'https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer',
}

const cmrGranules = 'https://cmr.earthdata.nasa.gov/search/granules.json'
const cmrHeaders = { Accept: 'application/json', 'Client-Id': 'FieldShift/SpaceApps2026' }
const maxAgeMs = 365 * 24 * 60 * 60_000
const scenePattern = /^HLS\.([SL]30)\.([A-Z0-9]{6})\.(\d{7}T\d{6})\.v2$/
const cmrScenePattern = /^HLS\.([SL]30)\.T[A-Z0-9]{5}\.\d{7}T\d{6}\.v2\.0$/

function spatialQuery(spatial) {
  if (spatial.type === 'point') return { point: `${spatial.longitude},${spatial.latitude}` }
  const longitudes = spatial.points.map(point => point.longitude)
  const latitudes = spatial.points.map(point => point.latitude)
  return { bounding_box: `${Math.min(...longitudes)},${Math.min(...latitudes)},${Math.max(...longitudes)},${Math.max(...latitudes)}` }
}

async function requestCmrSceneNames(sensor, spatial, signal) {
  const query = new URLSearchParams({
    short_name: sensor === 'L30' ? 'HLSL30' : 'HLSS30',
    version: '2.0',
    ...spatialQuery(spatial),
    temporal: `${new Date(Date.now() - maxAgeMs).toISOString()},`,
    sort_key: '-start_date',
    page_size: '500',
  })
  const response = await guardedFetch(`${cmrGranules}?${query}`, { signal, headers: cmrHeaders })
  if (!response.ok) throw new Error(`NASA CMR ${sensor} granule search returned ${response.status}.`)
  const body = await response.json()
  if (body.errors) throw new Error(`NASA CMR ${sensor} granule search could not process the sample area.`)
  const entries = Array.isArray(body.feed?.entry) ? body.feed.entry : []
  return new Set(entries
    .map(entry => entry?.title)
    .filter(title => typeof title === 'string' && cmrScenePattern.test(title))
    .map(title => title.replace(/\.v2\.0$/, '.v2')))
}

async function requestCatalogItems(sensor, spatial, signal) {
  const isPoint = spatial.type === 'point'
  const geometry = isPoint
    ? { x: spatial.longitude, y: spatial.latitude, spatialReference: { wkid: 4326 } }
    : { points: spatial.points.map(point => [point.longitude, point.latitude]), spatialReference: { wkid: 4326 } }
  const params = new URLSearchParams({
    geometry: JSON.stringify(geometry),
    geometryType: isPoint ? 'esriGeometryPoint' : 'esriGeometryMultipoint',
    returnGeometry: 'false',
    returnCatalogItems: 'true',
    f: 'json',
  })
  const response = await guardedFetch(`${hlsServices[sensor]}/identify?${params}`, {
    signal,
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw new Error(`NASA HLS ${sensor} identify returned ${response.status}.`)
  const body = await response.json()
  if (body.error) throw new Error(`NASA HLS ${sensor} identify could not return catalog items.`)
  const featureSets = [body.catalogItems, ...(Array.isArray(body.results) ? body.results.map(result => result?.catalogItems) : [])]
  const unique = new Map()
  for (const featureSet of featureSets) for (const feature of Array.isArray(featureSet?.features) ? featureSet.features : []) {
    const item = feature?.attributes
    if (!Number.isInteger(item?.objectid) || typeof item?.name !== 'string' || !scenePattern.test(item.name)
      || !Number.isFinite(item?.acquisitiondate) || !Number.isFinite(item?.cloudcover)
      || item.acquisitiondate > Date.now() || Date.now() - item.acquisitiondate > maxAgeMs) continue
    unique.set(item.objectid, { ...item, sensor })
  }
  return [...unique.values()]
}

function pickEvenly(items, count) {
  const ordered = items.slice().sort((a, b) => a.acquisitiondate - b.acquisitiondate)
  if (ordered.length <= count) return ordered
  if (count <= 1) return [ordered.at(-1)]
  const selected = new Map()
  for (let index = 0; index < count; index++) {
    const sourceIndex = Math.round(index * (ordered.length - 1) / (count - 1))
    selected.set(ordered[sourceIndex].objectid, ordered[sourceIndex])
  }
  return [...selected.values()]
}

/** Join spatially filtered NASA CMR granules to ImageServer IDs before sampling. */
export async function discoverHlsScenes({ spatial, maxScenes = 24, signal }) {
  const results = await Promise.allSettled(['L30', 'S30'].map(async sensor => {
    const [cmrNames, imageItems] = await Promise.all([
      requestCmrSceneNames(sensor, spatial, signal),
      requestCatalogItems(sensor, spatial, signal),
    ])
    return imageItems.filter(item => cmrNames.has(item.name))
  }))
  const scenes = results.flatMap(result => result.status === 'fulfilled' ? result.value : [])
  const failures = results.filter(result => result.status === 'rejected')
  if (!scenes.length && failures.length === results.length) throw failures[0].reason
  return {
    scenes: pickEvenly(scenes, maxScenes).sort((a, b) => b.acquisitiondate - a.acquisitiondate),
    failedCatalogs: failures.length,
    queriedSensors: results.length,
  }
}
