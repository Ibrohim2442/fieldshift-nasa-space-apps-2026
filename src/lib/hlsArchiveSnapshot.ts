import type { HlsPointSample } from './hls'

export const TASHKENT_HLS_SNAPSHOT_VERIFIED_ON = '2026-09-29'

// Captured from a successful NASA HLS point-sample response for the demo pin.
// This historical response is only a presentation fallback; it never describes current field conditions.
const tashkentHlsArchive: Extract<HlsPointSample, { available: true }> = {
  available: true,
  ndvi: 0.536296,
  ndmi: 0.243368,
  observedAt: '2026-06-10',
  cloudCoverPct: 50,
  scene: 'HLS.L30.T42TWL.2026161T060347.v2',
  observations: [
    { ndvi: 0.666825, ndmi: 0.291176, observedAt: '2026-05-25', cloudCoverPct: 32, scene: 'HLS.L30.T42TWL.2026145T060347.v2' },
    { ndvi: 0.536296, ndmi: 0.243368, observedAt: '2026-06-10', cloudCoverPct: 50, scene: 'HLS.L30.T42TWL.2026161T060347.v2' },
  ],
  searchedScenes: 4,
  failedScenes: 0,
  noValidPixelScenes: 2,
  failedCatalogs: 0,
  source: 'NASA LP DAAC HLS v2 Landsat L30 cloud-screened NDVI with NDMI derived from the same scene',
  resolutionMeters: 30,
}

/** Return the dated HLS response only for the exact Tashkent demo pin. */
export function getTashkentHlsArchiveSnapshot(latitude: number, longitude: number): HlsPointSample | null {
  if (latitude.toFixed(6) !== '41.300000' || longitude.toFixed(6) !== '69.240000') return null
  return { ...tashkentHlsArchive, observations: tashkentHlsArchive.observations.map(item => ({ ...item })) }
}
