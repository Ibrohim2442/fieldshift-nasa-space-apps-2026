import { useEffect, useRef } from 'react'
import L from 'leaflet'
import type { FieldBoundary, FieldPosition } from './lib/hlsField'
import { getGibsMapLayerConfig, type SatelliteLayer } from './lib/gibsLayers'
export { getGibsLayerId, getGibsObservationDate, getGibsTileMatrixSet } from './lib/gibsLayers'
export type { SatelliteLayer } from './lib/gibsLayers'

const pointIcon = L.divIcon({
  className: 'field-marker-wrap',
  html: '<span class="field-marker"><i></i></span>',
  iconSize: [26, 34],
  iconAnchor: [13, 30],
})

const mapAttribution = '&copy; OpenStreetMap contributors'

type MapProps = {
  lat: number
  lon: number
  layer: SatelliteLayer
  observationDate?: string | null
  pickLocation?: boolean
  fieldBoundary?: FieldBoundary | null
  drawBoundary?: boolean
  onLocationSelect?: (latitude: number, longitude: number) => void
  onBoundaryPoint?: (position: FieldPosition) => void
}

export default function NasaMap({ lat, lon, layer, observationDate: selectedDate, pickLocation = false, fieldBoundary = null, drawBoundary = false, onLocationSelect, onBoundaryPoint }: MapProps) {
  const mapHost = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const satelliteOverlay = useRef<L.TileLayer | null>(null)
  const marker = useRef<L.Marker | null>(null)
  const boundary = useRef<L.Polygon | null>(null)
  const selection = useRef({ pickLocation, drawBoundary, onLocationSelect, onBoundaryPoint })
  selection.current = { pickLocation, drawBoundary, onLocationSelect, onBoundaryPoint }

  useEffect(() => {
    mapHost.current?.classList.toggle('picking-location', pickLocation)
  }, [pickLocation])

  useEffect(() => {
    if (!mapHost.current) return
    const instance = L.map(mapHost.current, {
      minZoom: 2,
      maxZoom: 12,
      scrollWheelZoom: false,
      zoomControl: false,
    }).setView([lat, lon], 6)
    map.current = instance

    L.control.zoom({ position: 'bottomright' }).addTo(instance)
    L.control.scale({ position: 'bottomleft', metric: true, imperial: false }).addTo(instance)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: mapAttribution,
      maxZoom: 19,
    }).addTo(instance)
    marker.current = L.marker([lat, lon], { icon: pointIcon }).addTo(instance)

    const handleMapClick = (event: L.LeafletMouseEvent) => {
      const current = selection.current
      if (current.drawBoundary) current.onBoundaryPoint?.([event.latlng.lng, event.latlng.lat])
      else if (current.pickLocation) current.onLocationSelect?.(event.latlng.lat, event.latlng.lng)
    }
    instance.on('click', handleMapClick)
    const resizeFrame = window.requestAnimationFrame(() => instance.invalidateSize({ pan: false }))

    return () => {
      window.cancelAnimationFrame(resizeFrame)
      instance.off('click', handleMapClick)
      instance.remove()
      map.current = null
      satelliteOverlay.current = null
      marker.current = null
      boundary.current = null
    }
  }, [])

  useEffect(() => {
    const instance = map.current
    if (!instance) return
    instance.setView([lat, lon], layer.startsWith('hls-') ? 12 : 6, { animate: true })
    marker.current?.setLatLng([lat, lon])
  }, [lat, lon, layer])

  useEffect(() => {
    const instance = map.current
    if (!instance) return
    const config = getGibsMapLayerConfig(layer, selectedDate)
    const overlay = config.kind === 'wms'
      ? L.tileLayer.wms(config.url, {
          layers: config.layers,
          styles: config.styles,
          format: config.format,
          transparent: config.transparent,
          version: config.version,
          time: config.time,
          attribution: config.attribution,
          opacity: config.opacity,
          minZoom: config.minZoom,
          maxZoom: config.maxZoom,
        } as L.WMSOptions & { time: string })
      : L.tileLayer(config.url, {
          attribution: config.attribution,
          opacity: config.opacity,
          minZoom: config.minZoom,
          maxZoom: config.maxZoom,
          maxNativeZoom: config.maxNativeZoom,
          crossOrigin: config.crossOrigin,
        })
    overlay.addTo(instance)
    satelliteOverlay.current = overlay
    return () => {
      instance.removeLayer(overlay)
      if (satelliteOverlay.current === overlay) satelliteOverlay.current = null
    }
  }, [layer, selectedDate])

  useEffect(() => {
    const instance = map.current
    if (!instance) return
    if (!fieldBoundary?.length) {
      if (boundary.current) instance.removeLayer(boundary.current)
      boundary.current = null
      return
    }

    const positions = fieldBoundary.map(ring => ring.map(([longitude, latitude]) => [latitude, longitude] as L.LatLngTuple))
    const style: L.PathOptions = {
      color: '#f3c969',
      weight: 2,
      fillColor: '#f3c969',
      fillOpacity: 0.14,
      dashArray: drawBoundary ? '5 5' : undefined,
    }
    if (boundary.current) {
      boundary.current.setLatLngs(positions)
      boundary.current.setStyle(style)
    } else {
      boundary.current = L.polygon(positions, style).addTo(instance)
    }
  }, [fieldBoundary, drawBoundary])

  return <div ref={mapHost} className="nasa-map" />
}
