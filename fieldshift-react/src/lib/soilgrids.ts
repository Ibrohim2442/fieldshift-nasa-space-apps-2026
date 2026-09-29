export type SoilGridsContext = {
  available: boolean
  values: { phWater: number | null; organicCarbon: number | null; clayPct: number | null }
  validCells: { phWater: number; organicCarbon: number; clayPct: number }
  depthCm: '0–5'
  pixelResolutionMeters: 250
  neighborhoodRadiusMeters: 1_000
  prediction: 'Q0.5 median'
  source: 'ISRIC SoilGrids 2.0 WCS'
}

/** Explicitly load regional soil-model context for the selected location. */
export async function fetchSoilGridsContext(latitude: number, longitude: number, signal?: AbortSignal): Promise<SoilGridsContext> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Enter valid coordinates before loading SoilGrids context.')
  }
  const query = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude) })
  const response = await fetch(`/api/soilgrids-context?${query}`, { signal })
  const body = await response.json()
  if (!response.ok) throw new Error(body.error || 'ISRIC SoilGrids is unavailable.')
  const valueKeys = ['phWater', 'organicCarbon', 'clayPct'] as const
  if (typeof body.available !== 'boolean' || !body.values || !body.validCells
    || valueKeys.some(key => body.values[key] !== null && (typeof body.values[key] !== 'number' || !Number.isFinite(body.values[key])))
    || valueKeys.some(key => !Number.isInteger(body.validCells[key]) || body.validCells[key] < 0 || body.validCells[key] > 128)
    || body.depthCm !== '0–5' || body.pixelResolutionMeters !== 250 || body.neighborhoodRadiusMeters !== 1_000
    || body.prediction !== 'Q0.5 median' || body.source !== 'ISRIC SoilGrids 2.0 WCS') {
    throw new Error('ISRIC returned an invalid SoilGrids neighborhood sample.')
  }
  if (body.values.phWater !== null && (body.values.phWater <= 0 || body.values.phWater > 14)) throw new Error('ISRIC returned an invalid soil pH estimate.')
  if (body.values.organicCarbon !== null && (body.values.organicCarbon <= 0 || body.values.organicCarbon > 200)) throw new Error('ISRIC returned an invalid soil organic-carbon estimate.')
  if (body.values.clayPct !== null && (body.values.clayPct <= 0 || body.values.clayPct > 100)) throw new Error('ISRIC returned an invalid clay estimate.')
  if (body.available !== valueKeys.some(key => typeof body.values[key] === 'number')) throw new Error('ISRIC returned inconsistent SoilGrids availability.')
  return body as SoilGridsContext
}
