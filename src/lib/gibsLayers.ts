export type SatelliteLayer = 'truecolor' | 'ndvi' | 'smap' | 'smap-uncertainty' | 'gpm' | 'hls-l30' | 'hls-s30' | 'lst-day' | 'lst-aqua-day' | 'fires-viirs'

const layerInfo: Record<SatelliteLayer, { id: string; ageDays: number; matrix: string; format: string; maxZoom: number }> = {
  truecolor: { id: 'MODIS_Terra_CorrectedReflectance_TrueColor', ageDays: 1, matrix: 'GoogleMapsCompatible_Level9', format: 'jpg', maxZoom: 9 },
  ndvi: { id: 'MODIS_Terra_NDVI_8Day', ageDays: 10, matrix: 'GoogleMapsCompatible_Level9', format: 'png', maxZoom: 9 },
  smap: { id: 'SMAP_L4_Analyzed_Root_Zone_Soil_Moisture', ageDays: 3, matrix: 'GoogleMapsCompatible_Level6', format: 'png', maxZoom: 6 },
  'smap-uncertainty': { id: 'SMAP_L4_Uncertainty_Analyzed_Root_Zone_Soil_Moisture', ageDays: 3, matrix: 'GoogleMapsCompatible_Level6', format: 'png', maxZoom: 6 },
  gpm: { id: 'IMERG_Precipitation_Rate_30min', ageDays: 1, matrix: 'GoogleMapsCompatible_Level6', format: 'png', maxZoom: 6 },
  'hls-l30': { id: 'HLS_L30_Nadir_BRDF_Adjusted_Reflectance', ageDays: 2, matrix: 'GoogleMapsCompatible_Level12', format: 'png', maxZoom: 12 },
  'hls-s30': { id: 'HLS_S30_Nadir_BRDF_Adjusted_Reflectance', ageDays: 2, matrix: 'GoogleMapsCompatible_Level12', format: 'png', maxZoom: 12 },
  'lst-day': { id: 'MODIS_Terra_Land_Surface_Temp_Day', ageDays: 1, matrix: 'GoogleMapsCompatible_Level7', format: 'png', maxZoom: 7 },
  'lst-aqua-day': { id: 'MODIS_Aqua_Land_Surface_Temp_Day', ageDays: 1, matrix: 'GoogleMapsCompatible_Level7', format: 'png', maxZoom: 7 },
  'fires-viirs': { id: 'VIIRS_NOAA21_Thermal_Anomalies_375m_All', ageDays: 1, matrix: 'GoogleMapsCompatible_Level8', format: 'png', maxZoom: 8 },
}

function ago(days: number) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

export function getGibsObservationDate(layer: SatelliteLayer, selectedDate?: string | null) {
  return selectedDate ?? ago(layerInfo[layer].ageDays)
}

export function getGibsLayerId(layer: SatelliteLayer) {
  return layerInfo[layer].id
}

export function getGibsTileMatrixSet(layer: SatelliteLayer) {
  return layerInfo[layer].matrix
}

export function getGibsLayerConfig(layer: SatelliteLayer) {
  return layerInfo[layer]
}
