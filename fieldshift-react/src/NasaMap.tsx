import { useEffect } from 'react'
import L from 'leaflet'
import { MapContainer, Marker, Polygon, ScaleControl, TileLayer, WMSTileLayer, ZoomControl, useMap, useMapEvents } from 'react-leaflet'
import type { FieldBoundary, FieldPosition } from './lib/hlsField'

export type SatelliteLayer = 'truecolor' | 'ndvi' | 'smap' | 'smap-uncertainty' | 'gpm' | 'hls-l30' | 'hls-s30' | 'lst-day' | 'lst-aqua-day' | 'fires-viirs'

const pointIcon = L.divIcon({
  className: 'field-marker-wrap',
  html: '<span class="field-marker"><i></i></span>',
  iconSize: [26, 34],
  iconAnchor: [13, 30],
})

function Recenter({ lat, lon, layer }: { lat: number; lon: number; layer: SatelliteLayer }) {
  const map = useMap()
  useEffect(() => { map.setView([lat, lon], layer.startsWith('hls-') ? 12 : 6, { animate: true }) }, [lat, lon, layer, map])
  return null
}

function MapLocationPicker({ enabled, drawBoundary, onSelect, onBoundaryPoint }: { enabled: boolean; drawBoundary: boolean; onSelect?: (latitude: number, longitude: number) => void; onBoundaryPoint?: (position: FieldPosition) => void }) {
  useMapEvents({ click: event => {
    if (drawBoundary) onBoundaryPoint?.([event.latlng.lng, event.latlng.lat])
    else if (enabled) onSelect?.(event.latlng.lat, event.latlng.lng)
  } })
  return null
}

function ago(days: number) {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() - days)
  return date.toISOString().slice(0, 10)
}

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

export function getGibsObservationDate(layer: SatelliteLayer, selectedDate?: string | null) {
  return selectedDate ?? ago(layerInfo[layer].ageDays)
}

export function getGibsLayerId(layer: SatelliteLayer) {
  return layerInfo[layer].id
}

export function getGibsTileMatrixSet(layer: SatelliteLayer) {
  return layerInfo[layer].matrix
}

export default function NasaMap({ lat, lon, layer, observationDate: selectedDate, pickLocation = false, fieldBoundary = null, drawBoundary = false, onLocationSelect, onBoundaryPoint }: { lat: number; lon: number; layer: SatelliteLayer; observationDate?: string | null; pickLocation?: boolean; fieldBoundary?: FieldBoundary | null; drawBoundary?: boolean; onLocationSelect?: (latitude: number, longitude: number) => void; onBoundaryPoint?: (position: FieldPosition) => void }) {
  const active = layerInfo[layer]
  const observationDate = getGibsObservationDate(layer, selectedDate)
  const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${active.id}/default/${observationDate}/${active.matrix}/{z}/{y}/{x}.${active.format}`
  return <MapContainer center={[lat, lon]} zoom={6} minZoom={2} maxZoom={12} scrollWheelZoom={false} zoomControl={false} className={`nasa-map${pickLocation ? ' picking-location' : ''}`}>
    <Recenter lat={lat} lon={lon} layer={layer}/>
    <MapLocationPicker enabled={pickLocation} drawBoundary={drawBoundary} onSelect={onLocationSelect} onBoundaryPoint={onBoundaryPoint}/>
    <ZoomControl position="bottomright"/>
    <ScaleControl position="bottomleft" metric imperial={false}/>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19}/>
    {layer === 'fires-viirs'
      ? <WMSTileLayer key={`${layer}:${observationDate}`} url="https://gibs.earthdata.nasa.gov/wms/epsg3857/best/wms.cgi" layers={active.id} styles="" format="image/png" transparent version="1.1.1" params={{ time: observationDate } as unknown as L.WMSParams} attribution="NASA GIBS / EOSDIS" opacity={0.95} minZoom={0} maxZoom={12}/>
      : <TileLayer key={`${layer}:${observationDate}`} url={url} attribution="NASA GIBS / EOSDIS" opacity={layer === 'truecolor' ? 1 : layer === 'gpm' ? 0.72 : layer.startsWith('lst-') ? 0.88 : 0.8} minZoom={0} maxZoom={12} maxNativeZoom={active.maxZoom} crossOrigin/>}
    {fieldBoundary?.length ? <Polygon positions={fieldBoundary.map(ring => ring.map(([longitude, latitude]) => [latitude, longitude] as [number, number]))} pathOptions={{ color: '#f3c969', weight: 2, fillColor: '#f3c969', fillOpacity: 0.14, dashArray: drawBoundary ? '5 5' : undefined }}/> : null}
    <Marker position={[lat, lon]} icon={pointIcon}/>
  </MapContainer>
}
