import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import type { ChangeEvent } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, CloudSun, Droplets, ExternalLink, Leaf, Layers, MapPin, RotateCcw, Satellite, Sprout, Waves, Wind, Bot, Send, BookOpen, Download, Play, X } from 'lucide-react'
import { getGibsLayerId, getGibsObservationDate, getGibsTileMatrixSet, type SatelliteLayer } from './lib/gibsLayers'
import PowerStationCheck from './PowerStationCheck'
import PowerIcasaExport from './PowerIcasaExport'
import { ClimateHistoryCard } from './ClimateHistoryCard'
import { cropCatalog, rankPathways, type FarmSystem, type PlanningPriority, type SoilTexture, type WaterAvailability } from './lib/rotations'
import { emptyClimate, fetchPowerClimate, type ClimateSnapshot } from './lib/power'
import { fetchPowerClimateHistory, type PowerClimateHistory } from './lib/powerHistory'
import { getTashkentPowerArchiveSnapshot, TASHKENT_POWER_SNAPSHOT_DATE } from './lib/powerHistorySnapshot'
import { parseCoordinates, type FieldCoordinates } from './lib/coordinates'
import { fetchRegionalEvents, type RegionalEvent } from './lib/eonet'
import { fetchSmapAnalysisUpdate, type NasaCollection } from './lib/cmr'
import { fetchHlsPointSample, type HlsObservation, type HlsPointSample } from './lib/hls'
import { getTashkentHlsArchiveSnapshot, TASHKENT_HLS_SNAPSHOT_VERIFIED_ON } from './lib/hlsArchiveSnapshot'
import { fetchHlsCatalog, type HlsCatalog } from './lib/hlsCatalog'
import { fetchHlsFieldSample, samplePointsInsideBoundary, parseFieldBoundaryGeoJSON, validateDrawnBoundary, type FieldBoundary, type FieldPosition, type HlsFieldObservation, type HlsFieldPoint, type HlsFieldSample } from './lib/hlsField'
import { fetchNexClimateHorizon, type NexClimateHorizon } from './lib/nex'
import { fetchLatestGibsDate, fetchNdviMonthDates } from './lib/gibs'
import { fetchSoilGridsContext, type SoilGridsContext } from './lib/soilgrids'
import { fetchNisarSoilMoistureCoverage, type NisarSoilMoistureCoverage } from './lib/nisar'
import { fetchEcostressEsiCoverage, type EcostressCoverage } from './lib/ecostress'
import { downloadTextFile } from './lib/download'

const NasaMap = lazy(() => import('./NasaMap'))
type NasaMapProps = ComponentProps<typeof NasaMap>

function DeferredNasaMap({ mapProps, children }: { mapProps: NasaMapProps; children?: ReactNode }) {
  const host = useRef<HTMLDivElement>(null)
  const [shouldLoad, setShouldLoad] = useState(false)
  useEffect(() => {
    if (shouldLoad || !host.current) return
    if (!('IntersectionObserver' in window)) { setShouldLoad(true); return }
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setShouldLoad(true)
        observer.disconnect()
      }
    }, { rootMargin: '500px 0px' })
    observer.observe(host.current)
    return () => observer.disconnect()
  }, [shouldLoad])
  return <div ref={host} className="map-wrap">
    {shouldLoad
      ? <Suspense fallback={<div className="map-location-empty" role="status">Loading NASA map…</div>}><NasaMap {...mapProps}/></Suspense>
      : <div className="map-location-empty map-deferred" role="status">NASA map loads as you reach this section.</div>}
    {children}
  </div>
}

type RegionalEventStatus = 'loading' | 'loaded' | 'unavailable' | 'invalid-location'
type HlsStatus = 'loading' | 'ready' | 'partial-sample' | 'sampling-incomplete' | 'no-clear-pixel' | 'no-scenes' | 'archive' | 'unavailable' | 'invalid-location'
type HlsCatalogStatus = 'loading' | 'ready' | 'partial' | 'no-data' | 'unavailable' | 'invalid-location'
type HlsFieldStatus = 'idle' | 'loading' | 'ready' | 'sampling-incomplete' | 'no-scenes' | 'no-clear-pixel' | 'unavailable'
type AdvisorSource = { id:string; label:string; url:string; evidence:string }
type AdvisorClaim = { statement:string; sources:AdvisorSource[] }

function precipitationReviewSummary(history: PowerClimateHistory) {
  const review = history.precipitationReview
  if (review.status !== 'assessed') {
    return `The exploratory rainfall review was unavailable because the complete ${review.baselineStartYear}–${review.baselineEndYear} baseline had insufficient data or zero spread.`
  }
  if (!review.flaggedYears.length) {
    return `No annual precipitation total crossed the exploratory modified z-score review threshold of ±${review.threshold} against the ${review.baselineStartYear}–${review.baselineEndYear} median/MAD. This is not a formal error test.`
  }
  const flagged = review.flaggedYears.map(point => `${point.year}: ${point.precipitationMm.toFixed(1)} mm (modified z-score ${point.modifiedZ > 0 ? '+' : ''}${point.modifiedZ.toFixed(2)})`).join('; ')
  return `Potential unusual annual precipitation values against the ${review.baselineStartYear}–${review.baselineEndYear} median/MAD: ${flagged}. This exploratory flag does not establish an error; values remain included in the chart and OLS slope. Compare with station observations and the NASA POWER release guide before interpreting the rainfall trend.`
}

function RegionalEventsCard({ events, status, matchedCount, responseAtQueryLimit }: { events: RegionalEvent[]; status: RegionalEventStatus; matchedCount:number|null; responseAtQueryLimit:boolean }) {
  const emptyMessage = status === 'loading' ? 'Checking NASA EONET for nearby open events…'
    : status === 'unavailable' ? 'NASA EONET is unavailable right now; event context could not be checked.'
    : status === 'invalid-location' ? 'Enter valid coordinates to check the surrounding region.'
    : 'This successful query returned no matching open events in its search window; that does not establish hazard absence.'
  return <div className="eonet-box"><b>Regional NASA natural-event context · past 30 days</b>{events.length ? <><p>API response: {matchedCount ?? '—'} matching event record(s){responseAtQueryLimit ? ` (query limit reached at 100; total may be higher)` : ''}. Showing up to 4 below. Regional context only; not a field alert.</p><ul>{events.map(event=><li key={event.id}><span>{event.category}</span>{event.title}</li>)}</ul></> : <p>{emptyMessage} This is not a farm-level warning service.</p>}</div>
}

function NexClimateCard({ data, status }: { data:NexClimateHorizon|null; status:'loading'|'ready'|'unavailable'|'no-data'|'invalid-location' }) {
  const moderateYear=data?.scenarios.find(scenario=>scenario.id==='ssp245')?.crossingYear??null
  const highYear=data?.scenarios.find(scenario=>scenario.id==='ssp585')?.crossingYear??null
  const scenarioGap=moderateYear!==null&&highYear!==null?Math.abs(moderateYear-highYear):null
  const gapWord=moderateYear!==null&&highYear!==null&&highYear<moderateYear?'earlier':'later'
  return <div className="nex-card"><div className="nex-card-heading"><div><b>Climate threshold outlook</b><span>{status==='loading'?'Loading NASA scenario data…':status==='unavailable'?'NASA climate scenario data is temporarily unavailable.':status==='invalid-location'?'Enter valid coordinates to sample this map cell.':status==='no-data'?'No valid scenario value for this location.':`NASA NEX · 0.25° grid cell · ${data?.models.length ?? 2}-model COG subset`}</span></div><span className="signal-status">{status==='ready'?'SCENARIO':'NASA'}</span></div>{data?.available&&<><div className="nex-scenarios">{data.scenarios.map(scenario=><div key={scenario.id}><small>{scenario.label}</small><b>{scenario.crossingYear??'—'}</b><span>local 2°C threshold year</span></div>)}</div>{scenarioGap!==null&&scenarioGap>0&&<small className="nex-comparison">SSP5-8.5 reaches this cell threshold {scenarioGap} years {gapWord} in the COG subset.</small>}<small className="nex-caveat">Year the daily mean temperature at this ~25 km cell crosses the +2°C threshold relative to {data.baseline}. COG subset: {data.models.join(' + ')}, not the full 35-model archive. Cell center: {data.gridCellCenter.latitude.toFixed(3)}°, {data.gridCellCenter.longitude.toFixed(3)}°. Scenario context, not a farm forecast.</small></>}<a href="https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/" target="_blank" rel="noreferrer">NASA NEX-GDDP-CMIP6 source <ExternalLink size={10}/></a><a href="https://registry.opendata.aws/nex-gddp-cmip6/" target="_blank" rel="noreferrer">Public COG subset + model list <ExternalLink size={10}/></a></div>
}

function NisarCoverageCard({ data, status }: { data:NisarSoilMoistureCoverage|null; status:'loading'|'ready'|'no-data'|'unavailable'|'invalid-location' }) {
  const statusText = status==='loading' ? 'Searching NASA CMR for a matching product footprint…'
    : status==='unavailable' ? 'NASA CMR could not be reached; archive coverage is unavailable.'
    : status==='invalid-location' ? 'Enter valid coordinates to search the archive.'
    : status==='no-data' ? 'No matching NISAR provisional soil-moisture footprint was found for this point.'
    : `Latest matching archive footprint · ${data?.observedAt ?? 'date unavailable'}`
  return <div className="nisar-card"><div className="nex-card-heading"><div><b>NISAR soil-moisture archive</b><span>{statusText}</span></div><span className="nisar-tag">PROVISIONAL</span></div>{data?.available&&<><div className="nisar-granule">{data.granuleId}</div>{data.dataUrl&&<a href={data.dataUrl} target="_blank" rel="noreferrer">Open matching granule at NASA ASF <ExternalLink size={10}/></a>}</>}<small className="nisar-caveat">The selected coordinate is used for a NASA CMR footprint search; only archive metadata is returned. Product: 200 m pixels, typically about twice per 12 days. FieldShift has not sampled a soil-moisture value. NASA marks SME2 provisional and not yet fully calibrated; download needs a free Earthdata Login.</small><a href="https://nisar-docs.asf.alaska.edu/sme2/" target="_blank" rel="noreferrer">Product details + known limits <ExternalLink size={10}/></a><a href="https://data.nasa.gov/dataset/nisar-provisional-soil-moisture-version-1-9951e" target="_blank" rel="noreferrer">NASA dataset · DOI 10.5067/NIL3SME2-P1 <ExternalLink size={10}/></a></div>
}

function EcostressCoverageCard({ data, status }: { data:EcostressCoverage|null; status:'loading'|'ready'|'no-data'|'unavailable'|'invalid-location' }) {
  const age = data?.available && data.observedAt ? daysSinceObservation(data.observedAt) : null
  const statusText = status === 'loading' ? 'Searching NASA CMR for the latest matching 70 m tile…'
    : status === 'unavailable' ? 'NASA CMR could not be reached; ECOSTRESS archive coverage is unavailable.'
    : status === 'invalid-location' ? 'Enter valid coordinates to search the ECOSTRESS archive.'
    : status === 'no-data' ? 'No matching global ESI tile footprint was found for this point.'
    : 'Latest matching tile footprint · ' + (data?.observedAt ?? 'date unavailable') + (age !== null ? ' · ' + age + ' days old' : '')
  return <div className="nisar-card ecostress-card">
    <div className="nex-card-heading"><div><b>NASA ECOSTRESS water-stress archive</b><span>{statusText}</span></div><span className="nisar-tag">{age !== null && age > 30 ? 'ARCHIVE' : 'V003'}</span></div>
    {data?.available&&<div className="nisar-granule">{data.granuleId}</div>}
    <small className="nisar-caveat">CMR confirms that a tile footprint intersects this point; FieldShift has not read an ESI pixel. The global product estimates instantaneous actual-to-potential ET at 70 m, not a daily mean or field diagnosis. Data download requires Earthdata Login.</small>
    <a href="https://search.earthdata.nasa.gov/search?q=ECO_L4T_ESI" target="_blank" rel="noreferrer">Open ECOSTRESS in NASA Earthdata Search <ExternalLink size={10}/></a>
    <a href="https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003" target="_blank" rel="noreferrer">Product details · Version 3 <ExternalLink size={10}/></a>
  </div>
}

type SatelliteWorkspaceProps = {
  mapLayer: SatelliteLayer
  setMapLayer: (layer: SatelliteLayer) => void
  mapPickMode: boolean
  setMapPickMode: (updater: (value: boolean) => boolean) => void
  fieldCoordinates: FieldCoordinates | null
  selectMapLocation: (latitude: number, longitude: number) => void
  gibsMonthDates: string[]
  gibsMonthIndex: number
  setGibsMonthIndex: (index: number) => void
  gibsTimelineStatus: 'loading'|'ready'|'unavailable'
  mapObservationDate: string
  gibsLayerDateStatus: 'loading'|'ready'|'unavailable'
  hlsStatus: HlsStatus
  hlsPointSample: HlsPointSample | null
  fieldBoundary: FieldBoundary | null
  hlsFieldSample: HlsFieldSample | null
  hlsFieldStatus: HlsFieldStatus
  onBoundaryChange: (boundary: FieldBoundary | null) => void
  onSampleBoundary: (points: HlsFieldPoint[]) => void
  hlsCatalog: HlsCatalog | null
  hlsCatalogStatus: HlsCatalogStatus
  nexHorizon: NexClimateHorizon | null
  nexStatus: 'loading'|'ready'|'unavailable'|'no-data'|'invalid-location'
  nisarCoverage: NisarSoilMoistureCoverage | null
  nisarStatus: 'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'
  ecostressCoverage: EcostressCoverage | null
  ecostressStatus: 'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'
  regionalEvents: RegionalEvent[]
  regionalStatus: RegionalEventStatus
  regionalMatchedCount: number|null
  regionalResponseAtQueryLimit: boolean
  smapCollection: NasaCollection | null
  climate: ClimateSnapshot
}

function SatelliteWorkspace(props: SatelliteWorkspaceProps) {
  const [drawBoundary, setDrawBoundary] = useState(false)
  const [draftBoundary, setDraftBoundary] = useState<FieldPosition[]>([])
  const [boundaryError, setBoundaryError] = useState('')
  const boundaryFile = useRef<HTMLInputElement>(null)
  function addBoundaryPoint(position: FieldPosition) {
    setDraftBoundary(current => current.length < 200 ? [...current, position] : current)
    setBoundaryError('')
  }
  function finishBoundary() {
    try {
      props.onBoundaryChange(validateDrawnBoundary(draftBoundary))
      setDraftBoundary([]); setDrawBoundary(false); setBoundaryError('')
    } catch (error) { setBoundaryError(error instanceof Error ? error.message : 'Could not use this field boundary.') }
  }
  async function importBoundary(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      const boundary = parseFieldBoundaryGeoJSON(await file.text())
      props.onBoundaryChange(boundary)
      setDrawBoundary(false); setDraftBoundary([]); setBoundaryError('')
    } catch (error) { setBoundaryError(error instanceof Error ? error.message : 'Could not read this GeoJSON boundary.') }
  }
  const layers: [SatelliteLayer, string][] = [
    ['ndvi','Vegetation · MODIS'], ['hls-s30','Field detail · Sentinel HLS'],
    ['hls-l30','Field detail · Landsat HLS'], ['smap','Root-zone water · SMAP'],
    ['smap-uncertainty','SMAP uncertainty'], ['gpm','Rainfall · GPM'],
    ['truecolor','True color · MODIS'], ['lst-day','Surface heat · Terra'],
    ['lst-aqua-day','Surface heat · Aqua'], ['fires-viirs','Fire signals · VIIRS'],
  ]
  const plannedHlsPoints = useMemo(() => {
    if (!props.fieldBoundary) return [] as HlsFieldPoint[]
    try { return samplePointsInsideBoundary(props.fieldBoundary) } catch { return [] as HlsFieldPoint[] }
  }, [props.fieldBoundary])
  const hlsAge = props.hlsPointSample?.available ? daysSinceObservation(props.hlsPointSample.observedAt) : null
  const hlsLabel = props.hlsStatus === 'archive' || hlsAge !== null && hlsAge > 30 ? 'ARCHIVE' : props.hlsStatus === 'partial-sample' ? 'PARTIAL' : props.hlsStatus === 'ready' ? 'POINT' : props.hlsStatus === 'loading' ? '…' : '—'
  const hlsPointMessage = props.hlsPointSample?.available
    ? `${props.hlsPointSample.scene.includes('.L30.') ? 'Landsat 8/9' : 'Sentinel-2'} · ${props.hlsPointSample.ndvi.toFixed(3)} NDVI · ${props.hlsPointSample.ndmi.toFixed(3)} NDMI · ${props.hlsPointSample.observedAt} · ${hlsAge}d old${hlsAge !== null && hlsAge > 30 ? ' · archive context' : ''}${props.hlsStatus === 'archive' ? ` · snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} · live refresh unavailable` : ''} · ${props.hlsPointSample.observations.length}/${props.hlsPointSample.searchedScenes} scenes had paired pixels${props.hlsPointSample.noValidPixelScenes ? ` · ${props.hlsPointSample.noValidPixelScenes} no pair` : ''}${props.hlsPointSample.failedScenes ? ` · ${props.hlsPointSample.failedScenes} scene failures` : ''}${props.hlsPointSample.failedCatalogs ? ` · ${props.hlsPointSample.failedCatalogs} sensor catalog searches failed` : ''} · ${props.hlsPointSample.cloudCoverPct}% scene cloud · ${props.hlsPointSample.resolutionMeters} m pixel`
    : props.hlsStatus === 'loading' ? 'Sampling NASA HLS at pin…'
    : props.hlsStatus === 'sampling-incomplete' && props.hlsPointSample && !props.hlsPointSample.available
      ? `Sampling incomplete · ${props.hlsPointSample.searchedScenes - props.hlsPointSample.failedScenes}/${props.hlsPointSample.searchedScenes} scene requests completed · ${props.hlsPointSample.failedCatalogs} catalog failures`
      : props.hlsStatus === 'sampling-incomplete' ? 'NASA HLS sampling incomplete; retry or use the other loaded evidence.'
      : props.hlsStatus === 'no-clear-pixel' ? `${props.hlsPointSample?.available === false ? `${props.hlsPointSample.noValidPixelScenes}/${props.hlsPointSample.searchedScenes} checked scenes returned no valid paired pixel` : 'No valid paired pixel in the scenes returned by NASA'}`
      : props.hlsStatus === 'no-scenes' ? 'No overlapping HLS scenes'
      : 'Point sample unavailable'
  const mapLayerLabel: Record<SatelliteLayer, string> = {
    ndvi: 'MODIS Terra · NDVI · rolling 8-day · 250 m',
    'hls-s30': 'NASA HLS · Sentinel-2 reflectance · 30 m',
    'hls-l30': 'NASA HLS · Landsat reflectance · 30 m',
    smap: 'SMAP L4 · root-zone soil moisture',
    'smap-uncertainty': 'SMAP L4 · root-zone moisture uncertainty',
    gpm: 'GPM IMERG · precipitation rate · 30 min · 0.1°',
    truecolor: 'MODIS Terra · corrected reflectance',
    'lst-day': 'MODIS Terra · daytime land-surface temperature · 1 km',
    'lst-aqua-day': 'MODIS Aqua · daytime land-surface temperature · 1 km',
    'fires-viirs': 'NOAA-21 / VIIRS · active fire + thermal anomalies · 375 m',
  }
  const rainfallTakeaway = props.climate.rainReferenceDifferencePct === null
    ? 'The NASA POWER rainfall reference is unavailable, so no recent-to-reference comparison is shown.'
    : `Recent daily GPM IMERG rainfall is ${Math.abs(props.climate.rainReferenceDifferencePct).toFixed(0)}% ${props.climate.rainReferenceDifferencePct < 0 ? 'below' : 'above'} the 2001–2020 NASA POWER MERRA-2 climatology reference. These products use different grids; treat the contrast as context, not a same-product anomaly or crop recommendation.`
  return <section className="orbit-panel panel" id="satellite">
    <div className="orbit-head"><div><div className="step-label">04 <span>NASA EARTH OBSERVATIONS</span></div><h2>See the field region from orbit</h2><p>Compare climate, vegetation, surface heat, rainfall, fire signals, and soil-moisture context; zoom in on NASA 30 m HLS imagery.</p></div><span className="orbit-source"><span className="live-dot on"/> NASA GIBS · RECENT IMAGERY</span></div>
    <div className="orbit-grid">
      <div className="map-column">
        <div className="map-tools" role="group" aria-label="NASA map layer and field location controls">
          {layers.map(([id,label])=><button key={id} className={'map-chip ' + (props.mapLayer===id?'active':'')} aria-pressed={props.mapLayer===id} onClick={()=>props.setMapLayer(id)}>{label}</button>)}
          <button className={'map-pick-button ' + (props.mapPickMode?'active':'')} aria-pressed={props.mapPickMode} onClick={()=>{setDrawBoundary(false);props.setMapPickMode(value=>!value)}} disabled={!props.fieldCoordinates}>{props.mapPickMode?'Click map to select…':'Pick field on map'}</button>
        </div>
        <div className="field-boundary-tools">
          <button className={'map-pick-button '+(drawBoundary?'active':'')} aria-pressed={drawBoundary} disabled={!props.fieldCoordinates} onClick={()=>{if(!drawBoundary)props.setMapPickMode(()=>false);setDraftBoundary([]);setBoundaryError('');setDrawBoundary(value=>!value)}}>{drawBoundary?'Cancel drawing':'Outline field'}</button>
          <button className="map-pick-button" onClick={()=>boundaryFile.current?.click()}>Import GeoJSON</button>
          <input ref={boundaryFile} className="visually-hidden" type="file" accept=".geojson,.json,application/geo+json,application/json" tabIndex={-1} aria-hidden="true" onChange={importBoundary}/>
          {drawBoundary&&<button className="map-pick-button active" onClick={finishBoundary} disabled={draftBoundary.length<3}>Finish boundary · {draftBoundary.length} corners</button>}
          {props.fieldBoundary&&<><span className="boundary-sample-count">{plannedHlsPoints.length} in-field sample sites</span><button className="map-pick-button active" disabled={plannedHlsPoints.length<3||props.hlsFieldStatus==='loading'} onClick={()=>props.onSampleBoundary(plannedHlsPoints)}>{props.hlsFieldStatus==='loading'?'Sampling…':props.hlsFieldSample?.available?'Refresh NASA HLS sample':'Sample field with NASA HLS'}</button><button className="map-pick-button" onClick={()=>props.onBoundaryChange(null)}>Clear boundary</button></>}
        </div>
        {boundaryError&&<p className="boundary-error" role="alert">{boundaryError}</p>}
        {props.fieldBoundary&&<small className="boundary-privacy-note">Sampling sends up to twelve in-field coordinates to NASA LP DAAC HLS. The boundary stays in this browser; the server returns sample statistics, not individual point locations. Not a full-field or area-weighted measurement.</small>}
        {props.mapLayer==='ndvi'&&<div className="map-timeline">
          <div className="map-timeline-top"><div><b>Vegetation through time</b><span>{props.gibsTimelineStatus==='ready'?props.gibsMonthDates.length + ' latest monthly NASA snapshots':props.gibsTimelineStatus==='loading'?'Checking NASA date availability…':'Date history unavailable; latest NASA layer shown.'}</span></div><strong>{displayMapDate(props.gibsMonthDates[props.gibsMonthIndex]??getGibsObservationDate('ndvi'))}</strong></div>
          <div className="map-timeline-controls" role="group" aria-label="Monthly NASA MODIS NDVI timeline controls"><button className="timeline-step" disabled={props.gibsMonthDates.length<2||props.gibsMonthIndex<=0} onClick={()=>props.setGibsMonthIndex(Math.max(0,props.gibsMonthIndex-1))} aria-label="Previous monthly NDVI map"><ChevronLeft size={15}/></button><input type="range" min="0" max={Math.max(props.gibsMonthDates.length-1,0)} value={props.gibsMonthDates.length?props.gibsMonthIndex:0} disabled={props.gibsMonthDates.length<2} onChange={event=>props.setGibsMonthIndex(Number(event.target.value))} aria-valuetext={displayMapDate(props.gibsMonthDates[props.gibsMonthIndex]??getGibsObservationDate('ndvi'))||'Latest available date'} aria-label="Monthly NASA MODIS NDVI map date"/><button className="timeline-step" disabled={props.gibsMonthDates.length<2||props.gibsMonthIndex>=props.gibsMonthDates.length-1} onClick={()=>props.setGibsMonthIndex(Math.min(props.gibsMonthDates.length-1,props.gibsMonthIndex+1))} aria-label="Next monthly NDVI map"><ChevronRight size={15}/></button></div>
          <div className="map-timeline-ends"><span>{props.gibsMonthDates[0]?displayMapDate(props.gibsMonthDates[0]):'12 months ago'}</span><span>{props.gibsMonthDates.length?displayMapDate(props.gibsMonthDates[props.gibsMonthDates.length-1]):'Latest'}</span></div>
          <small>Latest available map date in each month · rolling 8-day NDVI · 250 m</small>
        </div>}
        {props.fieldCoordinates?<DeferredNasaMap mapProps={{lat:props.fieldCoordinates.latitude,lon:props.fieldCoordinates.longitude,layer:props.mapLayer,observationDate:props.mapObservationDate,pickLocation:props.mapPickMode,fieldBoundary:props.fieldBoundary,drawBoundary,onLocationSelect:props.selectMapLocation,onBoundaryPoint:addBoundaryPoint}}>
          {props.mapPickMode&&<div className="map-pick-hint" role="status">Click the map to set your field point · NASA layers will refresh</div>}
          {drawBoundary&&<div className="map-pick-hint" role="status">Click three or more corners around one field, then finish the boundary</div>}
          <div className="map-label"><Satellite size={12}/>{mapLayerLabel[props.mapLayer]} · {props.mapObservationDate} UTC{props.mapLayer!=='ndvi'&&props.gibsLayerDateStatus==='ready'?' · GIBS catalog':props.mapLayer!=='ndvi'&&props.gibsLayerDateStatus==='loading'?' · checking date':props.mapLayer!=='ndvi'&&props.gibsLayerDateStatus==='unavailable'?' · fallback':''}</div>
        </DeferredNasaMap>:<div className="map-wrap"><div className="map-location-empty" role="status">Enter valid latitude and longitude to view NASA map layers.</div></div>}
        <div className="map-attribution"><span>{getMapLayerNote(props.mapLayer)}</span><a href="https://nasa-gibs.github.io/gibs-api-docs/access-basics/" target="_blank" rel="noreferrer">GIBS map service <ExternalLink size={10}/></a></div>
        {props.mapLayer==='lst-day'&&<div className="map-legend"><span>NASA map colors · Kelvin</span><img src="https://gibs.earthdata.nasa.gov/legends/MODIS_Land_Surface_Temp_H.svg" alt="NASA MODIS daytime land-surface temperature color legend in Kelvin" loading="lazy"/></div>}
      </div>
      <div className="orbit-insights">
        <div className="insight-label">FIELD SIGNALS <span>NASA × YOUR INPUTS</span></div>
        <div className="signal-card"><div className="signal-icon green"><Leaf size={15}/></div><div><b>Vegetation activity</b><span>MODIS NDVI · 250 m · rolling 8-day</span></div><span className="signal-status">MAP</span></div>
        <div className="signal-card"><div className="signal-icon green"><Sprout size={15}/></div><div><b>HLS point indices</b><span>{hlsPointMessage}</span></div><span className={'signal-status ' + (hlsAge!==null&&hlsAge>30?'archive':'')}>{hlsLabel}</span></div>
        {(props.hlsStatus==='archive'||hlsAge!==null&&hlsAge>30)&&<p className="hls-archive-note" role="note">{props.hlsStatus==='archive'?<>Saved NASA point response verified {TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} for the exact demo pin. The live refresh did not return usable data.</>:<>Live NASA HLS sampling returned an older paired pixel.</>} The latest 30 m pixel is {props.hlsPointSample?.available?props.hlsPointSample.observedAt:'unavailable'} ({hlsAge} days old); historical context only, not current crop status.</p>}
        <HlsTrend observations={props.hlsPointSample?.available?props.hlsPointSample.observations:[]} status={props.hlsStatus} searchedScenes={props.hlsPointSample?.searchedScenes??0} failedScenes={props.hlsPointSample?.failedScenes??0} failedCatalogs={props.hlsPointSample?.failedCatalogs??0}/>
        {props.fieldBoundary&&<HlsFieldCard sample={props.hlsFieldSample} status={props.hlsFieldStatus} sampleCount={plannedHlsPoints.length}/>}
        <HlsAvailabilityCard catalog={props.hlsCatalog} status={props.hlsCatalogStatus} pointSample={props.hlsPointSample}/>
        <EcostressCoverageCard data={props.ecostressCoverage} status={props.ecostressStatus}/>
        <NexClimateCard data={props.nexHorizon} status={props.nexStatus}/>
        <NisarCoverageCard data={props.nisarCoverage} status={props.nisarStatus}/>
        <div className="signal-card"><div className="signal-icon blue"><Waves size={15}/></div><div><b>Root-zone moisture</b><span>SMAP L4 · 9 km · model + satellite</span></div><span className="signal-status">MAP</span></div>
        <div className="signal-card"><div className="signal-icon ochre"><CloudSun size={15}/></div><div><b>Heat + water balance</b><span>POWER · daily + climatology</span></div><span className="signal-status">DATA</span></div>
        <div className="signal-takeaway"><span className="takeaway-kicker">WHAT THIS MEANS FOR YOUR ROTATION</span><p>{rainfallTakeaway}</p><span>Climate signal is a screening cue, not a field diagnosis.</span></div>
        <RegionalEventsCard events={props.regionalEvents} status={props.regionalStatus} matchedCount={props.regionalMatchedCount} responseAtQueryLimit={props.regionalResponseAtQueryLimit}/>
        <a className="source-link" href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noreferrer">NASA GIBS catalog <ArrowUpRight size={12}/></a>
        <a className="source-link" href="https://gibs.earthdata.nasa.gov/layer-metadata/v1.0/VIIRS_NOAA21_Thermal_Anomalies_375m_All.json" target="_blank" rel="noreferrer">VIIRS active-fire layer metadata <ArrowUpRight size={12}/></a>
        <a className="source-link" href="https://eonet.gsfc.nasa.gov/docs/v3" target="_blank" rel="noreferrer">EONET API docs <ArrowUpRight size={12}/></a>
        <a className="source-link" href="https://cmr.earthdata.nasa.gov/search/collections.json?short_name=SPL4SMAU" target="_blank" rel="noreferrer">SMAP CMR analysis-update metadata {props.smapCollection&&<>· V{props.smapCollection.version}</>} <ArrowUpRight size={12}/></a>
      </div>
    </div>
    <div className="orbit-disclaimer">NASA satellite soil-moisture and vegetation imagery are regional observations. SMAP L4 includes model assimilation and its footprint is much larger than a farm field; uncertainty layer shows the accompanying model uncertainty, not a per-farm confidence score. Use a field soil test for on-farm decisions.</div>
  </section>
}

const seasonStartYear = new Date().getMonth() >= 8 ? new Date().getFullYear() : new Date().getFullYear() - 1
const displayPowerDate = (date: string) => date ? new Date(`${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}T00:00:00Z`).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : ''
const displayMapDate = (date: string) => date ? new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : ''
const daysSinceObservation = (date: string) => Math.max(0, Math.floor((Date.now() - Date.parse(`${date}T00:00:00Z`)) / 86_400_000))
const pathwaySourceUrl = (evidence: string) => evidence.startsWith('NT')
  ? 'https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full'
  : evidence.startsWith('Tashkent region')
    ? 'https://dergipark.org.tr/en/pub/ejss/article/73444'
    : 'https://agris.fao.org/search/en/records/674867fc7625988a371b20d1'

const mapLayerNotes: Record<SatelliteLayer,string> = {
  ndvi: 'MODIS NDVI is a regional 250 m browse layer; it is not a sampled value at the field pin.',
  'hls-s30': 'Sentinel HLS reflectance is 30 m imagery; clouds and acquisition gaps are expected.',
  'hls-l30': 'Landsat HLS reflectance is 30 m imagery; clouds and acquisition gaps are expected.',
  smap: 'SMAP L4 root-zone moisture is about 9 km and blends satellite data with a land model; it is not a field probe.',
  'smap-uncertainty': 'This shows SMAP model uncertainty at about 9 km; it is not a confidence score for the field pin.',
  gpm: 'GPM IMERG precipitation-rate imagery is about 0.1°; the map is regional context, not a field rain gauge.',
  truecolor: 'MODIS Terra true-color imagery is visual context; it does not provide a field measurement.',
  'lst-day': 'MODIS Terra daytime land-surface temperature is a daily, clear-sky ~1 km surface estimate; it is not leaf temperature, 2 m air temperature, or a field stress diagnosis.',
  'lst-aqua-day': 'MODIS Aqua daytime land-surface temperature is a daily, clear-sky ~1 km surface estimate. Aqua and Terra pass at different local times; clouds and overpass timing affect the comparison. This is not leaf temperature, 2 m air temperature, or a field stress diagnosis.',
  'fires-viirs': 'NASA NOAA-21 / VIIRS daily active-fire and thermal-anomaly browse layer. A flagged ~375 m pixel is a detection, not a fire perimeter or spread forecast; clouds, acquisition gaps, and non-fire heat sources can affect it.',
}
const getMapLayerNote = (layer:SatelliteLayer) => mapLayerNotes[layer]

function RainChart({ data, baselineAvailable }: { data: ClimateSnapshot['monthly']; baselineAvailable: boolean }) {
  if (!data.length) return <div className="chart-empty">Monthly comparison appears when NASA POWER is reachable.</div>
  const width = 480, height = 138, left = 27, right = 8, top = 8, bottom = 111
  const peak = Math.max(30, ...data.flatMap(d => baselineAvailable ? [d.rain, d.normal] : [d.rain])), max = Math.ceil(peak / 30) * 30
  const points = (key: 'rain' | 'normal') => data.map((d, i) => ({ x: left + (data.length > 1 ? i / (data.length - 1) : .5) * (width - left - right), y: bottom - d[key] / max * (bottom - top), value: d[key], month: d.month }))
  const observed = points('rain'), expected = points('normal')
  const line = (arr: typeof observed) => arr.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line(observed)} L${observed.at(-1)?.x ?? width-right},${bottom} L${observed[0]?.x ?? left},${bottom} Z`
  return <svg className="rain-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={baselineAvailable ? 'Recent monthly NASA POWER GPM IMERG rainfall compared with the 2001 to 2020 MERRA-2 climatology reference' : 'Monthly NASA POWER rainfall'}>
    <defs><linearGradient id="rainFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#638c66" stopOpacity=".24"/><stop offset="100%" stopColor="#638c66" stopOpacity="0"/></linearGradient></defs>
    {[0, 1, 2, 3].map(i => { const y = top + i * (bottom - top) / 3; return <g key={i}><line x1={left} y1={y} x2={width-right} y2={y} stroke="#edf0e9"/><text x={left-6} y={y+3} textAnchor="end" fill="#879187" fontSize="9">{Math.round(max * (3-i) / 3)}</text></g>})}
    <path d={area} fill="url(#rainFill)"/>{baselineAvailable&&<path d={line(expected)} fill="none" stroke="#c49654" strokeWidth="1.7" strokeDasharray="4 4"/>}<path d={line(observed)} fill="none" stroke="#477653" strokeWidth="2.3" strokeLinejoin="round" strokeLinecap="round"/>
    {observed.map((p,i)=><g key={`${p.month}-${i}`}><circle cx={p.x} cy={p.y} r="2.5" fill="#477653"><title>{baselineAvailable?`${p.month}: ${p.value} mm recent IMERG · ${expected[i]?.value ?? 0} mm MERRA-2 climatology reference`:`${p.month}: ${p.value} mm recent IMERG`}</title></circle><text x={p.x} y={bottom+17} textAnchor="middle" fill="#879187" fontSize="8">{p.month}</text></g>)}
  </svg>
}

function HlsTrend({ observations, status, searchedScenes = 0, failedScenes = 0, failedCatalogs = 0 }: { observations: HlsObservation[]; status: HlsStatus; searchedScenes?:number; failedScenes?:number; failedCatalogs?:number }) {
  const width = 300, height = 112, left = 26, right = 8, top = 8, bottom = 78
  const now = Date.now(), start = now - 365 * 24 * 60 * 60_000
  const sensorMix = [
    observations.some(item=>item.scene.includes('.S30.')) ? 'Sentinel-2' : '',
    observations.some(item=>item.scene.includes('.L30.')) ? 'Landsat 8/9' : '',
  ].filter(Boolean).join(' + ')
  const latestAgeDays = observations.length ? daysSinceObservation(observations.at(-1)!.observedAt) : null
  const xFor = (date: string) => left + (new Date(`${date}T00:00:00Z`).getTime() - start) / (now - start) * (width - left - right)
  const yFor = (ndvi: number) => bottom - (ndvi + 1) / 2 * (bottom - top)
  const ticks = [{ x:left, label:'12 mo' }, { x:left + (width-left-right)/2, label:'6 mo' }, { x:width-right, label:'Now' }]
  const message = status === 'loading' ? 'Loading clear HLS observations…'
    : status === 'unavailable' ? 'NASA HLS time series is temporarily unavailable.'
    : status === 'invalid-location' ? 'Enter valid coordinates to load HLS history.'
    : status === 'no-scenes' ? 'No HLS scenes overlap this location.'
    : status === 'archive' ? `Archived NASA response verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; current refresh unavailable. ${observations.length} paired point observations; latest ${latestAgeDays}d old.`
    : status === 'sampling-incomplete' ? `NASA sampling incomplete · ${searchedScenes-failedScenes}/${searchedScenes} scene requests completed · ${failedCatalogs} catalog requests failed.`
    : observations.length ? `${observations.length} clear pixel observation${observations.length === 1 ? '' : 's'} · ${sensorMix} · latest ${latestAgeDays}d old${latestAgeDays! > 30 ? ' · archive context' : ''}${failedScenes||failedCatalogs?` · incomplete checks: ${failedScenes} scene, ${failedCatalogs} catalog request(s)`:''}`
    : status === 'no-clear-pixel' ? `${searchedScenes ? `No valid paired pixel in ${searchedScenes} scenes checked` : 'No valid paired pixel in the scenes checked'}; this is not a full-archive conclusion.`
    : 'No clear HLS pixel returned in the scenes checked.'
  return <div className="hls-trend"><div className="hls-trend-heading"><b>HLS point indices · 30 m</b><span>{message}</span></div>{observations.length > 0 && <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`NASA HLS cloud-screened 30 meter point NDVI and NDMI, ${observations.length} paired observations within the numeric ImageServer catalog period`}>
    {[-1,0,1].map(value => {const y=yFor(value);return <g key={value}><line x1={left} y1={y} x2={width-right} y2={y} stroke="#e8ede5"/><text x={left-6} y={y+3} textAnchor="end" fill="#8b958a" fontSize="8">{value.toFixed(0)}</text></g>})}
    <line x1={left} y1={bottom} x2={width-right} y2={bottom} stroke="#dfe6dd"/>
    {ticks.map(tick=><g key={tick.label}><line x1={tick.x} y1={bottom} x2={tick.x} y2={bottom+3} stroke="#cfd8cd"/><text x={tick.x} y={bottom+15} textAnchor={tick.label==='12 mo'?'start':tick.label==='Now'?'end':'middle'} fill="#8b958a" fontSize="8">{tick.label}</text></g>)}
    {observations.map((item,index)=>{const x=xFor(item.observedAt), ndviY=yFor(item.ndvi), ndmiY=yFor(item.ndmi), landsat=item.scene.includes('.L30.'), sensor=landsat?'Landsat 8/9':'Sentinel-2';return x>=left&&x<=width-right?<g key={`${item.scene}-${index}`}>{landsat?<><rect x={x-5.5} y={ndviY-3.5} width="7" height="7" rx="1" fill="#477653" stroke="white" strokeWidth="1.2"><title>{`${item.observedAt} · ${sensor} · NDVI ${item.ndvi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`}</title></rect><rect x={x+1.5} y={ndmiY-3.5} width="7" height="7" rx="1" fill="#3985a3" stroke="white" strokeWidth="1.2"><title>{`${item.observedAt} · ${sensor} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`}</title></rect></>:<><circle cx={x-2} cy={ndviY} r="3.5" fill="#477653" stroke="white" strokeWidth="1.2"><title>{`${item.observedAt} · ${sensor} · NDVI ${item.ndvi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`}</title></circle><circle cx={x+2} cy={ndmiY} r="3.5" fill="#3985a3" stroke="white" strokeWidth="1.2"><title>{`${item.observedAt} · ${sensor} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`}</title></circle></>}</g>:null})}
  </svg>}<div className="hls-legend"><span><i className="ndvi-dot"/>NDVI · vegetation greenness</span><span><i className="ndmi-dot"/>NDMI · canopy moisture proxy</span></div><small>Paired values are individual 30 m pixels. NDMI is a NIR–SWIR1 proxy, not leaf-water measurement; gaps are not interpolated.</small></div>
}

function HlsFieldTrend({ observations }: { observations:HlsFieldObservation[] }) {
  if (!observations.length) return null
  const width=320,height=116,left=26,right=9,top=8,bottom=88
  const dates=observations.map(item=>Date.parse(`${item.observedAt}T00:00:00Z`))
  const start=Math.min(...dates),end=Math.max(...dates),span=Math.max(1,end-start)
  const xFor=(date:string)=>left+(Date.parse(`${date}T00:00:00Z`)-start)/span*(width-left-right)
  const yFor=(value:number)=>bottom-(value+1)/2*(bottom-top)
  return <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`NASA HLS field sample distribution, ${observations.length} dates; points and interquartile ranges`}>
    {[-1,0,1].map(value=>{const y=yFor(value);return <g key={value}><line x1={left} y1={y} x2={width-right} y2={y} stroke="#e8ede5"/><text x={left-5} y={y+3} textAnchor="end" fill="#8b958a" fontSize="8">{value}</text></g>})}
    {observations.map((item,index)=>{const x=xFor(item.observedAt),overlap=observations.some((other,j)=>j!==index&&other.observedAt===item.observedAt),offset=overlap?(item.scene.includes('.L30.')?-3:3):0;return <g key={item.scene}>
      <line x1={x+offset-2} y1={yFor(item.ndvi.upperQuartile)} x2={x+offset-2} y2={yFor(item.ndvi.lowerQuartile)} stroke="#477653" strokeWidth="2"><title>{`${item.observedAt} NDVI sample IQR ${item.ndvi.lowerQuartile.toFixed(3)}–${item.ndvi.upperQuartile.toFixed(3)}; median ${item.ndvi.median.toFixed(3)}; ${item.validSamples}/${item.requestedSamples} valid sites; ${item.scene}`}</title></line>
      <circle cx={x+offset-2} cy={yFor(item.ndvi.median)} r="3.2" fill="#477653" stroke="white" strokeWidth="1"/>
      <line x1={x+offset+2} y1={yFor(item.ndmi.upperQuartile)} x2={x+offset+2} y2={yFor(item.ndmi.lowerQuartile)} stroke="#3985a3" strokeWidth="2"><title>{`${item.observedAt} NDMI sample IQR ${item.ndmi.lowerQuartile.toFixed(3)}–${item.ndmi.upperQuartile.toFixed(3)}; median ${item.ndmi.median.toFixed(3)}; ${item.validSamples}/${item.requestedSamples} valid sites; ${item.scene}`}</title></line>
      <circle cx={x+offset+2} cy={yFor(item.ndmi.median)} r="3.2" fill="#3985a3" stroke="white" strokeWidth="1"/>
    </g>})}
    <text x={left} y={height-7} fill="#8b958a" fontSize="8">{observations[0].observedAt}</text><text x={width-right} y={height-7} textAnchor="end" fill="#8b958a" fontSize="8">{observations.at(-1)!.observedAt}</text>
  </svg>
}

function HlsFieldCard({ sample, status, sampleCount }: { sample:HlsFieldSample|null; status:HlsFieldStatus; sampleCount:number }) {
  const observations=sample?.available?sample.observations:[]
  const latest=observations.at(-1)??null
  const message=status==='loading'?'Sampling NASA HLS at up to twelve sites inside this boundary…'
    :status==='unavailable'?'NASA HLS field sampling is unavailable right now; retry later.'
    :status==='sampling-incomplete'?`Incomplete NASA response · ${sample?.searchedScenes ? `${sample.searchedScenes-sample.failedScenes}/${sample.searchedScenes} scenes returned` : 'some scene/catalog requests failed'} · no complete field summary.`
    :status==='no-scenes'?'No catalogued HLS scenes overlap the sample sites.'
    :status==='no-clear-pixel'?'No sampled sites returned a paired clear NDVI and NDMI pixel.'
    :latest?`${observations.length}/${sample?.searchedScenes??observations.length} checked scenes returned paired clear values · latest ${latest.observedAt} · ${latest.validSamples}/${latest.requestedSamples} sample sites${sample?.noValidPixelScenes?` · ${sample.noValidPixelScenes} scenes had no paired pixel`:''}${sample?.failedScenes?` · ${sample.failedScenes} scene requests failed`:''}${sample?.failedCatalogs?` · ${sample.failedCatalogs} sensor catalog searches failed`:''}`
    :sampleCount?`${sampleCount} systematic sample sites are ready inside the selected boundary.`
    :'Draw or import one field boundary to sample HLS inside it.'
  return <section className="hls-field-card" aria-live="polite"><div className="hls-field-heading"><div><b>HLS field sample · NDVI + NDMI</b><span>{message}</span></div><span className={'signal-status '+(status==='loading'?'archive':'')}>{status==='loading'?'LOADING':latest&&daysSinceObservation(latest.observedAt)>30?'ARCHIVE':latest&&((sample?.failedScenes??0)>0||(sample?.failedCatalogs??0)>0)?'PARTIAL':latest?'FIELD':'30 M'}</span></div>
    {latest&&<><div className="hls-field-metrics"><span><small>NDVI MEDIAN · IQR</small><b>{latest.ndvi.median.toFixed(3)} <i>{latest.ndvi.lowerQuartile.toFixed(3)}–{latest.ndvi.upperQuartile.toFixed(3)}</i></b></span><span><small>NDMI MEDIAN · IQR</small><b>{latest.ndmi.median.toFixed(3)} <i>{latest.ndmi.lowerQuartile.toFixed(3)}–{latest.ndmi.upperQuartile.toFixed(3)}</i></b></span><span><small>VALID SAMPLE SITES</small><b>{latest.validSamples}<i> / {latest.requestedSamples}</i></b></span></div>
      <HlsFieldTrend observations={observations}/><div className="hls-legend"><span><i className="ndvi-dot"/>NDVI median + IQR</span><span><i className="ndmi-dot"/>NDMI median + IQR</span></div>
      <small>Systematic sample sites inside the polygon, not a full raster or field-wide area-weighted mean. IQR describes spread among sampled valid sites; sample counts are not valid-area percentages. Scene cloud cover is regional metadata.</small>
      <div className="hls-site-details">{observations.map(item=><details key={`${item.scene}-${item.observedAt}`}><summary><span>{item.observedAt}</span><span>{item.validSamples}/{item.requestedSamples} paired sites</span></summary><div className="hls-site-table-wrap"><table><thead><tr><th scope="col">Site</th><th scope="col">Latitude, longitude</th><th scope="col">NDVI</th><th scope="col">NDMI</th></tr></thead><tbody>{item.samples.map(site=><tr key={site.siteNumber}><th scope="row">{site.siteNumber}</th><td>{site.latitude.toFixed(6)}, {site.longitude.toFixed(6)}</td><td>{site.ndvi===null?'—':site.ndvi.toFixed(4)}</td><td>{site.ndmi===null?'—':site.ndmi.toFixed(4)}</td></tr>)}</tbody></table></div><small>“—” means no paired valid value for that site. Sites are systematic sample locations; multiple sites may fall in one 30 m pixel.</small></details>)}</div>
    </>}
  </section>
}

function HlsAvailabilityCard({ catalog, status, pointSample }: { catalog:HlsCatalog|null; status:HlsCatalogStatus; pointSample:HlsPointSample|null }) {
  const latest = catalog?.scenes[0] ?? null
  const pointDate = pointSample?.available ? pointSample.observedAt : null
  const imageServerDate = latest ? catalog?.imageServerLatest[latest.sensor] ?? null : null
  const imageServerLag = imageServerDate ? daysSinceObservation(imageServerDate) : null
  const newerCmrScenes = catalog?.scenes.filter(scene => {
    const serviceDate = catalog.imageServerLatest[scene.sensor]
    return Boolean(serviceDate && scene.observedAt > serviceDate)
  }) ?? []
  const newerCmrGranule = newerCmrScenes.length > 0
  const message = status === 'loading' ? 'Checking CMR granules and ImageServer catalog dates…'
    : status === 'unavailable' ? 'NASA CMR catalog could not be reached; recent scene availability is unknown.'
    : status === 'invalid-location' ? 'Enter valid coordinates to check HLS tile availability.'
    : status === 'no-data' ? 'CMR found no HLS granules intersecting this point in the last 12 months.'
    : latest ? 'Latest sensor-specific tile metadata is listed below.'
    : 'CMR returned no granule details.'
  return <div className={'hls-availability-card' + (newerCmrGranule ? ' has-gap' : '')} aria-live="polite">
    <div className="hls-availability-heading"><b>HLS archive cross-check · NASA CMR</b><span>{status==='partial'?'PARTIAL':newerCmrGranule?'CATALOG GAP':'METADATA'}</span></div>
    <p>{message}</p>
    {catalog&&<small className="hls-service-dates">Numeric ImageServer global catalog through · Sentinel {catalog.imageServerLatest.S30??'unavailable'} · Landsat {catalog.imageServerLatest.L30??'unavailable'}{imageServerLag!==null?` · ${imageServerLag}d since ${latest?.sensor??'latest'} service date`:''}</small>}
    {catalog&&catalog.scenes.length>0&&<div className="hls-catalog-scenes">{catalog.scenes.map(scene=>{
      const sceneServiceDate=catalog.imageServerLatest[scene.sensor]
      const newer=Boolean(sceneServiceDate&&scene.observedAt>sceneServiceDate)
      return <div className="hls-catalog-scene" key={scene.conceptId}>
        <span><b>{scene.sensor==='S30'?'Sentinel-2':'Landsat 8/9'}</b> · {scene.observedAt} · tile {scene.tileId}{newer?' · newer than service end':''}</span>
        <a href={`https://search.earthdata.nasa.gov/search?q=${encodeURIComponent(scene.title)}`} target="_blank" rel="noreferrer">Open {scene.title} <ExternalLink size={10}/></a>
      </div>
    })}</div>}
    {newerCmrGranule&&<small className="hls-catalog-gap-note">CMR lists granules newer than the numeric ImageServer catalog. The newest clear point index{pointDate?` is still dated ${pointDate}`:''}; FieldShift has not sampled a pixel from these newer granules.</small>}
    <small className="hls-catalog-caveat">NASA reports a nominal 1.7-day HLS delivery latency when Level-1 and auxiliary inputs arrive. This conditional target does not explain this catalog gap. CMR footprints are archive metadata, not clear-pixel measurements; HLS downloads require Earthdata Login.</small>
    <a href="https://hls.gsfc.nasa.gov/hls-data/" target="_blank" rel="noreferrer">NASA HLS product status + latency <ExternalLink size={10}/></a>
  </div>
}

function SoilGridCard({ context, status, hasCoordinates, onLoad }: { context: SoilGridsContext|null; status:'idle'|'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'; hasCoordinates:boolean; onLoad:()=>void }) {
  const statusText=status==='loading'?'Requesting the selected neighborhood from ISRIC…'
    :status==='ready'?'Regional median of available 250 m model cells · 0–5 cm depth'
    :status==='no-data'?'No valid SoilGrids cells were returned for this neighborhood.'
    :status==='unavailable'?'ISRIC WCS could not be reached. Try again later.'
    :status==='invalid-location'?'Enter valid coordinates before loading soil context.'
    :'Optional regional soil backdrop · not used to change the farmer-entered soil type.'
  const value=(number:number|null,precision:number)=>typeof number==='number'?number.toFixed(precision):'—'
  return <section className="soilgrid-card" aria-live="polite"><div className="soilgrid-head"><span className="soilgrid-mark"><Layers size={15}/></span><div><b>Landscape soil context</b><span>ISRIC SoilGrids · regional model · 250 m source cells</span></div><button className="soilgrid-load" onClick={onLoad} disabled={!hasCoordinates||status==='loading'}>{status==='loading'?'Loading…':context?'Refresh context':'Load context'}</button></div><p className="soilgrid-status">{statusText}</p>{context?.available&&<div className="soilgrid-metrics"><span><b>{value(context.values.clayPct,1)}<small>%</small></b><span>CLAY · 0–5 CM</span><i>{context.validCells.clayPct} valid cells</i></span><span><b>{value(context.values.organicCarbon,1)}<small>g/kg</small></b><span>ORGANIC C · 0–5 CM</span><i>{context.validCells.organicCarbon} valid cells</i></span><span><b>{value(context.values.phWater,1)}</b><span>pH IN WATER · 0–5 CM</span><i>{context.validCells.phWater} valid cells</i></span></div>}<div className="soilgrid-foot"><span>Clicking sends the selected coordinates to ISRIC WCS. Values summarize the ~1 km neighborhood’s SoilGrids Q0.5 predictions; they are model context, not a field test or rotation prescription. SoilGrids data: CC BY 4.0.</span><a href="https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html" target="_blank" rel="noreferrer">Data + limits <ExternalLink size={10}/></a></div></section>
}

type FieldAtlasHeroProps = {
  fieldCoordinates: FieldCoordinates | null
  live: boolean
  climate: ClimateSnapshot
  onStartPlanning: () => void
  onExploreSatellite: () => void
}

function FieldAtlasHero({ fieldCoordinates, live, climate, onStartPlanning, onExploreSatellite }: FieldAtlasHeroProps) {
  const locationLabel = fieldCoordinates
    ? `${Math.abs(fieldCoordinates.latitude).toFixed(2)}°${fieldCoordinates.latitude >= 0 ? 'N' : 'S'} · ${Math.abs(fieldCoordinates.longitude).toFixed(2)}°${fieldCoordinates.longitude >= 0 ? 'E' : 'W'}`
    : 'Waiting for valid field coordinates'

  return (
    <section className="welcome" aria-labelledby="welcome-title">
      <div className="welcome-copy">
        <div className="kicker"><span className="kicker-line" />FIELD ADAPTATION · NASA SPACE APPS</div>
        <h1 id="welcome-title">Plan for a more<br /><em>resilient</em> season.</h1>
        <p>Turn NASA Earth observations and local field context into crop-rotation options you can compare, question, and refine.</p>
        <div className="welcome-actions">
          <button type="button" className="hero-button primary" onClick={onStartPlanning}>Start planning <ArrowRight size={15} /></button>
          <button type="button" className="hero-button secondary" onClick={onExploreSatellite}>Explore satellite data <Satellite size={15} /></button>
        </div>
        <div className="welcome-footnote"><span className="live-dot on" />Decision support grounded in visible evidence</div>
      </div>

      <div className="welcome-visual">
        <div className="hero-plot">
          <div className="hero-plot-header">
            <span>FIELD ATLAS / ILLUSTRATION</span>
            <span><i className="live-dot on" /> NASA-READY LAYOUT</span>
          </div>
          <svg className="hero-field-art" viewBox="0 0 520 280" role="img" aria-label="Illustration of agricultural field parcels viewed from orbit">
            <defs>
              <linearGradient id="fieldshift-land" x1="0" x2="1" y1="0" y2="1">
                <stop offset="0" stopColor="#708772" />
                <stop offset="1" stopColor="#405b4b" />
              </linearGradient>
              <radialGradient id="fieldshift-glow">
                <stop offset="0" stopColor="#d9ee78" stopOpacity=".28" />
                <stop offset="1" stopColor="#d9ee78" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="520" height="280" fill="url(#fieldshift-land)" />
            <circle cx="360" cy="135" r="166" fill="url(#fieldshift-glow)" />
            <g fill="none" stroke="#c5d777" strokeOpacity=".18">
              <path d="M-40 204C38 158 106 147 172 153s105 42 170 39 117-30 225-76" />
              <path d="M-36 220C45 173 111 164 175 169s105 42 171 39 116-30 221-75" />
              <path d="M-30 237C49 190 119 180 180 186s102 40 169 37 116-29 219-75" />
              <path d="M-24 253C55 207 123 197 185 203s101 40 168 37 115-29 218-74" />
              <path d="M-21 268C59 223 128 214 190 219s101 39 167 36 115-28 218-73" />
            </g>
            <g transform="rotate(-18 263 136)">
              <path d="M64 40h205v68H64z" fill="#91a37c" />
              <path d="M278 40h190v68H278z" fill="#b0b996" />
              <path d="M64 114h126v107H64z" fill="#a6af88" />
              <path d="M199 114h269v107H199z" fill="#6d896d" />
              <path d="M64 40v181M194 40v181M273 40v181M468 40v181M64 109h404M64 115h404M64 226h404" fill="none" stroke="#d8dd9c" strokeOpacity=".56" strokeWidth="2" />
              <path d="M74 47v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m78-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55m9-55v55" fill="none" stroke="#d7e79b" strokeOpacity=".23" strokeWidth="1" />
            </g>
            <circle cx="346" cy="124" r="33" fill="none" stroke="#d9ee78" strokeOpacity=".33" strokeDasharray="3 6" />
            <circle cx="346" cy="124" r="18" fill="#d9ee78" fillOpacity=".12" />
            <circle cx="346" cy="124" r="5" fill="#e4f58b" />
            <path d="M352 118l44-37" fill="none" stroke="#e4f58b" strokeWidth="1.5" />
            <rect x="392" y="53" width="96" height="32" rx="8" fill="#eef3cf" />
            <text x="402" y="66" fill="#39543b" fontSize="8" fontFamily="monospace" letterSpacing="1">FIELD POINT</text>
            <text x="402" y="78" fill="#39543b" fontSize="9" fontFamily="monospace">FARM / INPUTS</text>
            <path d="M48 32h72M48 32v24M472 248h-72M472 248v-24" fill="none" stroke="#e4f58b" strokeOpacity=".6" strokeWidth="1" />
          </svg>
          <div className="hero-plot-caption">
            <span>{locationLabel}</span>
            <span>Illustrative field view · not a measured boundary</span>
          </div>
        </div>

        <div className="hero-observation">
          <div className="hero-observation-heading">
            <span className="hero-weather-icon"><CloudSun size={17} /></span>
            <div>
              <small>NASA POWER · DAILY CLIMATE</small>
              <b>{live ? 'Latest complete 12-month context' : 'Ready when your field is set'}</b>
            </div>
            <span className={`hero-data-state ${live ? 'ready' : ''}`}>
              <i className={`live-dot ${live ? 'on' : ''}`} />{live ? 'LIVE' : 'STANDBY'}
            </span>
          </div>
          <div className="hero-observation-stats">
            <div><small>PRECIPITATION</small><b>{live ? Math.round(climate.rain) : '—'}<span>{live ? ' mm' : ''}</span></b></div>
            <div><small>MEAN TEMPERATURE</small><b>{live ? climate.temp.toFixed(1) : '—'}<span>{live ? ' °C' : ''}</span></b></div>
            <div className="hero-observation-period">
              {live && climate.periodStart && climate.periodEnd
                ? `${displayPowerDate(climate.periodStart)} — ${displayPowerDate(climate.periodEnd)}`
                : 'Load a valid field location to see NASA data'}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function App() {
  const [lat, setLat] = useState('41.30'), [lon, setLon] = useState('69.24')
  const [climateLocation, setClimateLocation] = useState<FieldCoordinates|null>(null)
  const [soil, setSoil] = useState<SoilTexture>('Loam'), [salinityECe, setSalinityECe] = useState(''), [water, setWater] = useState<WaterAvailability>('Limited'), [farmSystem, setFarmSystem] = useState<FarmSystem>('irrigated'), [previous, setPrevious] = useState('Cotton')
  const [soilContext, setSoilContext] = useState<SoilGridsContext|null>(null)
  const [soilContextStatus, setSoilContextStatus] = useState<'idle'|'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'>('idle')
  const [priority, setPriority] = useState<PlanningPriority>('Save water'), [horizon, setHorizon] = useState(4)
  const [climate, setClimate] = useState<ClimateSnapshot>(emptyClimate)
  const [climateHistory, setClimateHistory] = useState<PowerClimateHistory|null>(null)
  const [climateHistoryStatus, setClimateHistoryStatus] = useState<'loading'|'ready'|'archive'|'unavailable'|'invalid-location'>('loading')
  const [climateHistoryError, setClimateHistoryError] = useState('')
  const [loading, setLoading] = useState(false), [live, setLive] = useState(false), [error, setError] = useState('')
  const [selected, setSelected] = useState(0)
  const [demoTourOpen, setDemoTourOpen] = useState(false)
  const demoTourTrigger = useRef<HTMLButtonElement|null>(null)
  const [activeSection, setActiveSection] = useState<'top'|'climate'|'satellite'>('top')
  useEffect(() => {
    let frame = 0
    const updateActiveSection = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        const marker = window.innerHeight * 0.3
        const climateTop = document.getElementById('climate')?.getBoundingClientRect().top
        const rotationsTop = document.getElementById('rotations')?.getBoundingClientRect().top
        const satelliteTop = document.getElementById('satellite')?.getBoundingClientRect().top
        const next: typeof activeSection = satelliteTop !== undefined && satelliteTop <= marker
          ? 'satellite'
          : climateTop !== undefined && climateTop <= marker && (rotationsTop === undefined || rotationsTop > marker)
            ? 'climate'
            : 'top'
        setActiveSection(current => current === next ? current : next)
      })
    }
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    window.addEventListener('resize', updateActiveSection, { passive: true })
    updateActiveSection()
    return () => {
      window.removeEventListener('scroll', updateActiveSection)
      window.removeEventListener('resize', updateActiveSection)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])
  useEffect(() => {
    if (!demoTourOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setDemoTourOpen(false); demoTourTrigger.current?.focus() }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [demoTourOpen])
  const [mapLayer, setMapLayer] = useState<SatelliteLayer>('ndvi')
  const [mapPickMode, setMapPickMode] = useState(false)
  const [gibsMonthDates, setGibsMonthDates] = useState<string[]>([]), [gibsMonthIndex, setGibsMonthIndex] = useState(0)
  const [gibsTimelineStatus, setGibsTimelineStatus] = useState<'loading'|'ready'|'unavailable'>('loading')
  const [gibsLayerDate, setGibsLayerDate] = useState<string|null>(null)
  const [gibsLayerDateStatus, setGibsLayerDateStatus] = useState<'loading'|'ready'|'unavailable'>('loading')
  const [question, setQuestion] = useState('Why is this rotation a good fit for my field?')
  const [advisorAnswer, setAdvisorAnswer] = useState(''), [advisorError, setAdvisorError] = useState(''), [advisorBusy, setAdvisorBusy] = useState(false)
  const [advisorChecks, setAdvisorChecks] = useState<string[]>([])
  const [advisorSources, setAdvisorSources] = useState<AdvisorSource[]>([])
  const [advisorClaims, setAdvisorClaims] = useState<AdvisorClaim[]>([])
  const [advisorStatus, setAdvisorStatus] = useState<'checking'|'ready'|'unconfigured'|'unavailable'>('checking')
  const [advisorOutputMode, setAdvisorOutputMode] = useState<'ai'|'local'|null>(null)
  const [regionalEvents, setRegionalEvents] = useState<RegionalEvent[]>([])
  const [regionalStatus, setRegionalStatus] = useState<RegionalEventStatus>('loading')
  const [regionalMatchedCount, setRegionalMatchedCount] = useState<number|null>(null)
  const [regionalResponseAtQueryLimit, setRegionalResponseAtQueryLimit] = useState(false)
  const [smapCollection, setSmapCollection] = useState<NasaCollection|null>(null)
  const [hlsPointSample, setHlsPointSample] = useState<HlsPointSample|null>(null)
  const [hlsStatus, setHlsStatus] = useState<HlsStatus>('loading')
  const [fieldBoundary, setFieldBoundary] = useState<FieldBoundary|null>(null)
  const [hlsFieldSample, setHlsFieldSample] = useState<HlsFieldSample|null>(null)
  const [hlsFieldStatus, setHlsFieldStatus] = useState<HlsFieldStatus>('idle')
  const [hlsCatalog, setHlsCatalog] = useState<HlsCatalog|null>(null)
  const [hlsCatalogStatus, setHlsCatalogStatus] = useState<HlsCatalogStatus>('loading')
  const [nexHorizon, setNexHorizon] = useState<NexClimateHorizon|null>(null)
  const [nexStatus, setNexStatus] = useState<'loading'|'ready'|'unavailable'|'no-data'|'invalid-location'>('loading')
  const [nisarCoverage, setNisarCoverage] = useState<NisarSoilMoistureCoverage|null>(null)
  const [nisarStatus, setNisarStatus] = useState<'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'>('loading')
  const [ecostressCoverage, setEcostressCoverage] = useState<EcostressCoverage|null>(null)
  const [ecostressStatus, setEcostressStatus] = useState<'loading'|'ready'|'no-data'|'unavailable'|'invalid-location'>('loading')
  const climateRequest = useRef<AbortController|null>(null)
  const soilContextRequest = useRef<AbortController|null>(null)
  const advisorRequest = useRef<AbortController|null>(null)
  const hlsFieldRequest = useRef<AbortController|null>(null)
  const fieldCoordinates = parseCoordinates(lat,lon)
  const ndviObservationDate = mapLayer === 'ndvi' ? gibsMonthDates[gibsMonthIndex] ?? null : null
  const mapObservationDate = mapLayer === 'ndvi'
    ? getGibsObservationDate(mapLayer,ndviObservationDate)
    : gibsLayerDate ?? getGibsObservationDate(mapLayer)

  function editCoordinates(nextLatitude:string,nextLongitude:string) {
    if(nextLatitude===lat&&nextLongitude===lon)return
    updateFieldBoundary(null)
    setLat(nextLatitude);setLon(nextLongitude)
    setMapPickMode(false)
    climateRequest.current?.abort();climateRequest.current=null
    soilContextRequest.current?.abort();soilContextRequest.current=null;setSoilContext(null);setSoilContextStatus('idle')
    setClimateLocation(null);setLoading(false);setLive(false);setClimate(emptyClimate);setError('')
  }

  function selectMapLocation(latitude:number,longitude:number) {
    const nextLatitude=latitude.toFixed(4), nextLongitude=longitude.toFixed(4)
    const coordinates=parseCoordinates(nextLatitude,nextLongitude)
    if(!coordinates)return
    editCoordinates(nextLatitude,nextLongitude)
    setMapPickMode(false)
    void loadClimate(coordinates)
  }

  function updateFieldBoundary(boundary:FieldBoundary|null) {
    hlsFieldRequest.current?.abort();hlsFieldRequest.current=null
    setFieldBoundary(boundary);setHlsFieldSample(null);setHlsFieldStatus('idle')
  }

  function selectFieldBoundary(boundary:FieldBoundary|null) {
    updateFieldBoundary(boundary)
    if(!boundary)return
    try {
      const representative=samplePointsInsideBoundary(boundary)[0]
      const coordinates=parseCoordinates(String(representative.latitude),String(representative.longitude))
      if(!coordinates)return
      const nextLatitude=coordinates.latitude.toFixed(4),nextLongitude=coordinates.longitude.toFixed(4)
      if(nextLatitude!==lat||nextLongitude!==lon){
        setLat(nextLatitude);setLon(nextLongitude)
        climateRequest.current?.abort();climateRequest.current=null
        soilContextRequest.current?.abort();soilContextRequest.current=null;setSoilContext(null);setSoilContextStatus('idle')
        setClimateLocation(null);setLoading(false);setLive(false);setClimate(emptyClimate);setError('')
        void loadClimate(coordinates)
      }
    } catch { /* The boundary sample button reports any geometry issue locally. */ }
  }

  async function sampleFieldBoundary(points:HlsFieldPoint[]) {
    hlsFieldRequest.current?.abort()
    const controller=new AbortController();hlsFieldRequest.current=controller
    setHlsFieldSample(null);setHlsFieldStatus('loading')
    try {
      const result=await fetchHlsFieldSample(points,controller.signal)
      if(controller.signal.aborted)return
      setHlsFieldSample(result);setHlsFieldStatus(result.available?'ready':result.reason)
    } catch {
      if(!controller.signal.aborted){setHlsFieldSample(null);setHlsFieldStatus('unavailable')}
    } finally {
      if(hlsFieldRequest.current===controller)hlsFieldRequest.current=null
    }
  }

  async function loadClimate(selectedCoordinates?:FieldCoordinates) {
    const coordinates=selectedCoordinates??parseCoordinates(lat,lon)
    climateRequest.current?.abort()
    if(!coordinates){climateRequest.current=null;setClimateLocation(null);setLoading(false);setLive(false);setClimate(emptyClimate);setError('Enter valid latitude and longitude coordinates.');return}
    const controller = new AbortController()
    climateRequest.current = controller
    setClimateLocation(coordinates);setClimate(emptyClimate);setLive(false);setLoading(true);setError('')
    try { setClimate(await fetchPowerClimate(coordinates.latitude,coordinates.longitude,controller.signal));setLive(true) }
    catch(error) {
      if (!controller.signal.aborted) { setError(error instanceof Error?error.message:'Could not reach NASA POWER.');setLive(false);setClimate(emptyClimate) }
    }
    finally { if (climateRequest.current===controller) { climateRequest.current=null;setLoading(false) } }
  }
  async function loadSoilContext() {
    const coordinates=parseCoordinates(lat,lon)
    soilContextRequest.current?.abort()
    if(!coordinates){soilContextRequest.current=null;setSoilContext(null);setSoilContextStatus('invalid-location');return}
    const controller=new AbortController()
    soilContextRequest.current=controller;setSoilContext(null);setSoilContextStatus('loading')
    try {
      const result=await fetchSoilGridsContext(coordinates.latitude,coordinates.longitude,controller.signal)
      if(controller.signal.aborted)return
      setSoilContext(result);setSoilContextStatus(result.available?'ready':'no-data')
    } catch {
      if(!controller.signal.aborted){setSoilContext(null);setSoilContextStatus('unavailable')}
    } finally {
      if(soilContextRequest.current===controller)soilContextRequest.current=null
    }
  }
  useEffect(() => { void loadClimate() }, [])
  useEffect(() => {
    const coordinates = parseCoordinates(lat,lon)
    if (!coordinates) { setClimateHistory(null);setClimateHistoryStatus('invalid-location');setClimateHistoryError('');return }
    const controller = new AbortController()
    setClimateHistory(null);setClimateHistoryStatus('loading');setClimateHistoryError('')
    const timer = window.setTimeout(() => {
      fetchPowerClimateHistory(coordinates.latitude,coordinates.longitude,controller.signal).then(result => {
        if (controller.signal.aborted) return
        setClimateHistory(result);setClimateHistoryStatus('ready')
      }).catch(error => {
        if (controller.signal.aborted) return
        const archive = getTashkentPowerArchiveSnapshot(coordinates.latitude,coordinates.longitude)
        if (archive) {
          setClimateHistory(archive);setClimateHistoryStatus('archive')
          setClimateHistoryError(error instanceof Error ? error.message : 'The live NASA POWER refresh did not return data.')
        } else {
          setClimateHistory(null);setClimateHistoryStatus('unavailable')
          setClimateHistoryError(error instanceof Error ? error.message : 'NASA POWER climate history is unavailable.')
        }
      })
    },500)
    return () => { window.clearTimeout(timer);controller.abort() }
  },[lat,lon])
  useEffect(() => () => climateRequest.current?.abort(), [])
  useEffect(() => () => soilContextRequest.current?.abort(), [])
  useEffect(() => () => advisorRequest.current?.abort(), [])
  useEffect(() => () => hlsFieldRequest.current?.abort(), [])
  useEffect(() => {
    const controller=new AbortController()
    fetch('/api/advisor',{signal:controller.signal}).then(async response=>{
      if(!response.ok)throw new Error('AI status endpoint unavailable')
      const status=await response.json()
      if(typeof status.available!=='boolean')throw new Error('AI status endpoint unavailable')
      setAdvisorStatus(status.available?'ready':'unconfigured')
    }).catch(()=>{if(!controller.signal.aborted)setAdvisorStatus('unavailable')})
    return ()=>controller.abort()
  },[])
  useEffect(() => {
    const controller=new AbortController()
    fetchSmapAnalysisUpdate(controller.signal).then(setSmapCollection).catch(()=>{if(!controller.signal.aborted)setSmapCollection(null)})
    return ()=>controller.abort()
  },[])
  useEffect(() => {
    const controller=new AbortController()
    fetchNdviMonthDates(controller.signal).then(dates=>{
      if(controller.signal.aborted)return
      setGibsMonthDates(dates);setGibsMonthIndex(dates.length-1);setGibsTimelineStatus('ready')
    }).catch(()=>{if(!controller.signal.aborted)setGibsTimelineStatus('unavailable')})
    return ()=>controller.abort()
  },[])
  useEffect(() => {
    if(mapLayer==='ndvi'){setGibsLayerDate(null);setGibsLayerDateStatus('ready');return}
    const controller=new AbortController()
    setGibsLayerDate(null);setGibsLayerDateStatus('loading')
    fetchLatestGibsDate(getGibsLayerId(mapLayer),getGibsTileMatrixSet(mapLayer),controller.signal).then(date=>{
      if(controller.signal.aborted)return
      setGibsLayerDate(date);setGibsLayerDateStatus('ready')
    }).catch(()=>{if(!controller.signal.aborted)setGibsLayerDateStatus('unavailable')})
    return ()=>controller.abort()
  },[mapLayer])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if (!coordinates) {setRegionalEvents([]);setRegionalMatchedCount(null);setRegionalResponseAtQueryLimit(false);setRegionalStatus('invalid-location');return}
    setRegionalEvents([]);setRegionalMatchedCount(null);setRegionalResponseAtQueryLimit(false);setRegionalStatus('loading')
    const controller=new AbortController()
    const timer=window.setTimeout(()=>{fetchRegionalEvents(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{setRegionalEvents(result.events);setRegionalMatchedCount(result.matchedEventCountInResponse);setRegionalResponseAtQueryLimit(result.responseAtQueryLimit);setRegionalStatus('loaded')}).catch(()=>{if(!controller.signal.aborted){setRegionalEvents([]);setRegionalMatchedCount(null);setRegionalResponseAtQueryLimit(false);setRegionalStatus('unavailable')}})},350)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if(!coordinates){setNexHorizon(null);setNexStatus('invalid-location');return}
    const controller=new AbortController();setNexHorizon(null);setNexStatus('loading')
    const timer=window.setTimeout(()=>{
      fetchNexClimateHorizon(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{
        if(controller.signal.aborted)return
        setNexHorizon(result);setNexStatus(result.available?'ready':'no-data')
      }).catch(()=>{if(!controller.signal.aborted){setNexHorizon(null);setNexStatus('unavailable')}})
    },500)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if(!coordinates){setNisarCoverage(null);setNisarStatus('invalid-location');return}
    const controller=new AbortController();setNisarCoverage(null);setNisarStatus('loading')
    const timer=window.setTimeout(()=>{
      fetchNisarSoilMoistureCoverage(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{
        if(controller.signal.aborted)return
        setNisarCoverage(result);setNisarStatus(result.available?'ready':'no-data')
      }).catch(()=>{if(!controller.signal.aborted){setNisarCoverage(null);setNisarStatus('unavailable')}})
    },500)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if(!coordinates){setEcostressCoverage(null);setEcostressStatus('invalid-location');return}
    const controller=new AbortController();setEcostressCoverage(null);setEcostressStatus('loading')
    const timer=window.setTimeout(()=>{
      fetchEcostressEsiCoverage(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{
        if(controller.signal.aborted)return
        setEcostressCoverage(result);setEcostressStatus(result.available?'ready':'no-data')
      }).catch(()=>{if(!controller.signal.aborted){setEcostressCoverage(null);setEcostressStatus('unavailable')}})
    },500)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if (!coordinates) {
      setHlsPointSample(null);setHlsStatus('invalid-location');return
    }
    const controller=new AbortController();setHlsPointSample(null);setHlsStatus('loading')
    const timer=window.setTimeout(()=>{
      fetchHlsPointSample(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{
        if(controller.signal.aborted)return
        setHlsPointSample(result);setHlsStatus(result.available?(result.failedScenes>0||result.failedCatalogs>0?'partial-sample':'ready'):result.reason)
      }).catch(()=>{
        if(controller.signal.aborted)return
        const archive=getTashkentHlsArchiveSnapshot(coordinates.latitude,coordinates.longitude)
        if(archive){setHlsPointSample(archive);setHlsStatus('archive')}
        else{setHlsPointSample(null);setHlsStatus('unavailable')}
      })
    },500)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])
  useEffect(() => {
    const coordinates=parseCoordinates(lat,lon)
    if(!coordinates){setHlsCatalog(null);setHlsCatalogStatus('invalid-location');return}
    const controller=new AbortController();setHlsCatalog(null);setHlsCatalogStatus('loading')
    const timer=window.setTimeout(()=>{
      fetchHlsCatalog(coordinates.latitude,coordinates.longitude,controller.signal).then(result=>{
        if(controller.signal.aborted)return
        setHlsCatalog(result);setHlsCatalogStatus(result.partial?'partial':result.scenes.length?'ready':'no-data')
      }).catch(()=>{if(!controller.signal.aborted){setHlsCatalog(null);setHlsCatalogStatus('unavailable')}})
    },500)
    return ()=>{window.clearTimeout(timer);controller.abort()}
  },[lat,lon])

  const parsedECe = salinityECe.trim() === '' ? null : Number(salinityECe)
  const measuredECe = parsedECe !== null && Number.isFinite(parsedECe) && parsedECe >= 0 && parsedECe <= 40 ? parsedECe : null
  const pathways = useMemo(() => rankPathways({
    system:farmSystem,priority,soil,water,previousCrop:previous,horizon,salinityECe:measuredECe,
    rainMatchedEt0Mm:climate.etoMatchedRainMm,precipitationMinusEt0Mm:climate.waterBalance,heatDays:climate.heatDays,
    precipitationValidDays:climate.validDays,precipitationExpectedDays:climate.expectedDays,
    etoValidDays:climate.etoValidDays,etoCandidateDays:climate.etoCandidateDays,
  }),[farmSystem,priority,soil,water,previous,horizon,measuredECe,climate.etoMatchedRainMm,climate.waterBalance,climate.heatDays,climate.validDays,climate.expectedDays,climate.etoValidDays,climate.etoCandidateDays])
  const chosenPathway = pathways[selected]
  const hlsDemoCue = hlsPointSample?.available
    ? hlsStatus === 'archive'
      ? `Archived NASA HLS response verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; the live refresh did not return a usable result. Latest paired 30 m pixel is ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old. The saved response had ${hlsPointSample.observations.length}/${hlsPointSample.searchedScenes} paired scenes; historical context only, not current crop status.`
      : `Latest paired 30 m HLS point pixel: ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old. ${hlsPointSample.observations.length}/${hlsPointSample.searchedScenes} checked scenes returned a valid pair.`
    : hlsStatus === 'loading'
      ? 'NASA HLS point sampling is still loading. Use the live status in the panel; do not claim a pixel value until one appears.'
      : hlsStatus === 'no-clear-pixel'
        ? `${hlsPointSample?.searchedScenes ?? 0} checked scenes returned no valid paired point pixel. That is not a full-archive conclusion.`
        : hlsStatus === 'no-scenes'
          ? 'No overlapping NASA HLS scenes were found for this location.'
          : 'No numeric NASA HLS point value is available for this location right now.'
  const rankingLabel = priority === 'Save water' ? 'water fit'
    : priority === 'Build soil' ? 'crop diversity'
    : priority === 'Manage salinity' && measuredECe !== null ? 'salinity reference coverage, then fit'
    : priority === 'Manage salinity' ? 'rotation balance until lab salinity is entered'
    : 'rotation balance'
  useEffect(() => setSelected(0), [pathways])
  useEffect(() => {
    advisorRequest.current?.abort()
    setAdvisorBusy(false);setAdvisorAnswer('');setAdvisorChecks([]);setAdvisorSources([]);setAdvisorClaims([]);setAdvisorOutputMode(null);setAdvisorError('')
  },[lat,lon,soil,measuredECe,water,farmSystem,previous,priority,horizon,selected,live,climate.rain,climate.rainReferenceDifferencePct,climate.longestDrySpellDays,climate.rootWetness,climate.rootWetnessNormal,climate.rootWetnessValidDays,climate.rootWetnessExpectedDays,climate.heatDays,climate.temp,climate.etoDaily,climate.etoMatchedRainMm,climate.waterBalance,climate.etoValidDays,climate.etoCandidateDays,climateHistory,hlsPointSample,hlsFieldSample,hlsCatalog,nexHorizon,soilContext,nisarCoverage,ecostressCoverage,mapLayer,mapObservationDate,regionalEvents,regionalStatus])

  function getAdvisorSources(pathway: (typeof pathways)[number] | undefined) {
    const sequence = pathway?.crops.slice(0,horizon).map(id=>cropCatalog[id]?.label).filter(Boolean).join(' → ') || 'No sequence selected'
    const latestFieldSample=hlsFieldSample?.available?hlsFieldSample.observations.at(-1):null
    const fieldEvidence=latestFieldSample?` Field sample: ${latestFieldSample.validSamples}/${latestFieldSample.requestedSamples} valid systematic sites on ${latestFieldSample.observedAt}; NDVI median ${latestFieldSample.ndvi.median.toFixed(3)} (IQR ${latestFieldSample.ndvi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndvi.upperQuartile.toFixed(3)}), NDMI median ${latestFieldSample.ndmi.median.toFixed(3)} (IQR ${latestFieldSample.ndmi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndmi.upperQuartile.toFixed(3)}). This is sample-site spread, not full-field coverage or an area-weighted average.`:''
    return [
      ...(climateHistoryStatus==='archive'&&climateHistory ? [{id:'nasa-power-snapshot',label:'NASA POWER archived Tashkent snapshot',url:climateHistory.sourceUrl,evidence:`The current request did not return data. This locally bundled snapshot was verified ${TASHKENT_POWER_SNAPSHOT_DATE} for exact demo coordinates 41.300000, 69.240000; use only as dated retrospective context, never as live weather.`}] : []),
      ...(hlsStatus==='archive' ? [{id:'nasa-hls-snapshot',label:'NASA HLS archived Tashkent point snapshot',url:'https://hls.gsfc.nasa.gov/data-products/',evidence:`This saved NASA HLS point response was verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} for exact demo coordinates 41.300000, 69.240000. Its latest paired pixel is ${hlsPointSample?.available ? hlsPointSample.observedAt : 'unavailable'}; the live refresh did not return a usable result. It is historical point context, not current crop status or a field average, and it does not change rotation scores.`}] : []),
      ...(pathway?.evidence ? [{id:'rotation-study',label:'Regional rotation study + FieldShift ranking',url:pathwaySourceUrl(pathway.evidence),evidence:`Study: ${pathway.evidence}. Selected sequence: ${sequence}. FieldShift heuristic scores: water ${pathway.values[0]}, diversity ${pathway.values[1]}, balance ${pathway.values[2]}; these are not yield estimates.`}] : []),
      ...(live ? [{id:'nasa-power',label:'NASA POWER daily climate',url:'https://power.larc.nasa.gov/docs/services/api/temporal/daily/',evidence:`${climate.periodStart}–${climate.periodEnd} UTC · ${Math.round(climate.rain)} mm precipitation · ${climate.temp.toFixed(1)} °C mean temperature · paired daily coverage ${climate.validDays}/${climate.expectedDays} days (${Math.round(climate.validDays/climate.expectedDays*100)}%) · complete ET₀ inputs ${climate.etoValidDays}/${climate.etoCandidateDays} paired days · matched-date rain–ET₀ balance ${climate.waterBalance===null?'unavailable':`${Math.round(climate.waterBalance)} mm`} · ${climate.longestDrySpellDays} consecutive low-rain days · GWETROOT ${climate.rootWetness===null?'omitted':climate.rootWetness.toFixed(2)} (${climate.rootWetnessValidDays}/${climate.rootWetnessExpectedDays} valid daily values; 80% minimum), a modeled 0–1 relative-saturation index, not field soil moisture · matched-month MERRA-2 2001–2020 reference ${climate.rootWetnessNormal===null?'unavailable':climate.rootWetnessNormal.toFixed(2)}. Recent POWER precipitation can include both IMERG Late and Final Run data. NASA advises an approximately 3.5-month lag for precipitation climate-trend analysis; this is a recent-screening window. Gridded climate context, not a field station.`}] : []),
      ...(climateHistory ? [{id:'nasa-power-history',label:'NASA POWER annual climate history',url:climateHistory.sourceUrl,evidence:`${climateHistory.startYear}–${climateHistory.endYear} · ${climateHistory.years.length} annual values · descriptive OLS slopes: precipitation ${climateHistory.annualRainfallTrendMmPerYear > 0 ? '+' : ''}${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year; mean temperature ${climateHistory.annualTemperatureTrendCPerDecade > 0 ? '+' : ''}${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade. Rain reconstructs annual totals from monthly mean daily PRECTOTCORR; temperature is day-weighted T2M. Gridded retrospective context only; slopes are not significance tests, climate attribution, forecasts, or crop-impact estimates. ${precipitationReviewSummary(climateHistory)}`}] : []),
      ...(climateHistory?.precipitationReview.flaggedYears.length ? [{id:'nasa-power-release',label:'NASA POWER release guide',url:'https://power.larc.nasa.gov/docs/release-guide/',evidence:'NASA POWER publishes service and data release changes, including precipitation-sum corrections. Review the version history when investigating unusual annual values.'}] : []),
      {id:'nasa-gibs',label:'NASA GIBS · selected map layer',url:'https://nasa-gibs.github.io/gibs-api-docs/access-basics/',evidence:`${getGibsLayerId(mapLayer)} · ${mapObservationDate ?? 'date unavailable'} · regional browse imagery; its colors are not numeric point samples.`},
      ...(soilContext?.available ? [{id:'soilgrids',label:'ISRIC SoilGrids neighborhood model',url:'https://docs.isric.org/globaldata/soilgrids/wcs.html',evidence:`Q0.5 model context for 0–5 cm across about 1 km: pH ${soilContext.values.phWater?.toFixed(1) ?? 'unavailable'}, organic carbon ${soilContext.values.organicCarbon?.toFixed(1) ?? 'unavailable'} g/kg, clay ${soilContext.values.clayPct?.toFixed(1) ?? 'unavailable'}%. Not field tests.`}] : []),
      ...(hlsPointSample || hlsFieldSample?.available || hlsCatalog?.scenes.length ? [{id:'nasa-hls',label:'NASA HLS point + field sample and CMR metadata',url:'https://hls.gsfc.nasa.gov/data-products/',evidence:`${hlsPointSample?.available ? `${hlsPointSample.observations.length} clear paired 30 m point pixels; latest NDVI ${hlsPointSample.ndvi.toFixed(3)} and NDMI ${hlsPointSample.ndmi.toFixed(3)} on ${hlsPointSample.observedAt}, ${daysSinceObservation(hlsPointSample.observedAt)} days old.${hlsPointSample.failedScenes||hlsPointSample.failedCatalogs?` Partial result: ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed.`:''}` : hlsPointSample?.reason==='sampling-incomplete' ? `The point sampler was incomplete: ${hlsPointSample.failedScenes} of ${hlsPointSample.searchedScenes} scene requests and ${hlsPointSample.failedCatalogs} catalog requests failed; no numeric point value is reported.` : hlsPointSample?.reason==='no-clear-pixel' ? `${hlsPointSample.noValidPixelScenes} of ${hlsPointSample.searchedScenes} checked scenes returned no valid paired pixel; ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed. This is not a full-archive conclusion.` : 'No point pixel was sampled.'}${fieldEvidence} ${hlsCatalog?.scenes[0] ? `CMR separately lists tile ${hlsCatalog.scenes[0].title} on ${hlsCatalog.scenes[0].observedAt}; not a sampled pixel.` : ''} NDMI is a canopy-moisture proxy.`}] : []),
      ...(nexHorizon?.available ? [{id:'nasa-nex',label:'NASA NEX-GDDP-CMIP6 scenarios',url:'https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/',evidence:`0.25° cell threshold years: SSP2-4.5 ${nexHorizon.scenarios.find(item=>item.id==='ssp245')?.crossingYear ?? 'unavailable'}, SSP5-8.5 ${nexHorizon.scenarios.find(item=>item.id==='ssp585')?.crossingYear ?? 'unavailable'}; ${nexHorizon.models.join(' + ')} subset relative to ${nexHorizon.baseline}. Not a local forecast.`}] : []),
      ...(nisarCoverage?.available ? [{id:'nisar-cmr',label:'NISAR SME2 · CMR footprint metadata',url:'https://nisar-docs.asf.alaska.edu/sme2/',evidence:`CMR tile footprint date ${nisarCoverage.observedAt}; no soil-moisture pixel was sampled. Product is provisional.`}] : []),
      ...(ecostressCoverage?.available ? [{id:'ecostress-cmr',label:'NASA ECOSTRESS · CMR footprint metadata',url:'https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003',evidence:`CMR tile footprint date ${ecostressCoverage.observedAt}; no ESI pixel was sampled. The product is an instantaneous model estimate.`}] : []),
      ...(regionalStatus==="loaded" ? [{id:'nasa-eonet',label:'NASA EONET regional events',url:'https://eonet.gsfc.nasa.gov/docs/v3',evidence:`${regionalMatchedCount ?? 0} matching curated open-event record(s) in the API response for the broad search area over the prior 30 days; up to 100 records are queried and only four are displayed.${regionalResponseAtQueryLimit?' The API response reached its 100-record limit, so the total may be higher.':''} This is not a farm alert.`}] : []),
      ...(pathway?.salinityFit ? [{id:'fao-salinity',label:'FAO crop salinity reference + coverage',url:'https://www.fao.org/4/Y4263E/y4263e0e.htm',evidence:`Farmer-entered ECe ${measuredECe} dS/m · ${pathway.salinityFit.coveragePct}% of selected crop phases have quantitative reference coverage · FieldShift screening score ${pathway.salinityFit.score}/100, not predicted yield.`}] : []),
    ]
  }

  async function askAdvisor() {
    advisorRequest.current?.abort();advisorRequest.current=null
    setAdvisorBusy(true); setAdvisorError(''); setAdvisorAnswer(''); setAdvisorChecks([]); setAdvisorSources([]); setAdvisorClaims([]); setAdvisorOutputMode(null)
    let requestController:AbortController|null=null
    try {
      const p = pathways[selected]
      if (advisorStatus !== 'ready') {
        const sequence = p?.crops.slice(0,horizon).map(id=>cropCatalog[id]?.label).filter(Boolean).join(' → ') || 'No sequence selected'
        const climateNote = live
          ? `NASA POWER shows ${Math.round(climate.rain)} mm precipitation over the recent 12-month window with paired rain-temperature values on ${climate.validDays}/${climate.expectedDays} UTC days (${Math.round(climate.validDays/climate.expectedDays*100)}% coverage)${climate.rainReferenceDifferencePct===null?'':`, ${climate.rainReferenceDifferencePct.toFixed(0)}% relative to the 2001–2020 MERRA-2 climatology reference (cross-product context, not a same-product anomaly)`}; the longest <1 mm/day spell is ${climate.longestDrySpellDays} days. The NASA POWER GWETROOT latest-month modeled relative-saturation mean is ${climate.rootWetness===null?'omitted':climate.rootWetness.toFixed(2)} (${climate.rootWetnessValidDays}/${climate.rootWetnessExpectedDays} valid daily values; 80% minimum); matched-month 2001–2020 MERRA-2 climatology is ${climate.rootWetnessNormal===null?'unavailable':climate.rootWetnessNormal.toFixed(2)}. Neither value is a field soil-water measurement.`
          : 'NASA POWER data is not currently available, so no recent climate value is included.'
        const climateHistoryNote = climateHistory
          ? `NASA POWER retrospective history ${climateHistory.startYear}–${climateHistory.endYear}: descriptive linear slopes are ${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year for precipitation and ${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade for temperature. These are gridded context only, not statistical significance, climate attribution, or a forecast. ${precipitationReviewSummary(climateHistory)}`
          : climateHistoryStatus==='loading' ? 'NASA POWER long-term history is still loading; no long-term trend is included.'
            : 'NASA POWER long-term history is unavailable; no long-term trend is included.'
        const soilNote = soilContext?.available
          ? `ISRIC regional soil context (0–5 cm, ~1 km neighborhood) reports pH ${soilContext.values.phWater?.toFixed(1) ?? '—'}, organic carbon ${soilContext.values.organicCarbon?.toFixed(1) ?? '—'} g/kg, and clay ${soilContext.values.clayPct?.toFixed(1) ?? '—'}%; these are model medians, not field tests.`
          : soilContextStatus === 'no-data'
            ? 'ISRIC returned no usable SoilGrids cells for this location; no gridded soil estimate is included.'
            : soilContextStatus === 'unavailable'
              ? 'The ISRIC SoilGrids service was unavailable; no gridded soil estimate is included.'
              : soilContextStatus === 'invalid-location'
                ? 'The field coordinates are invalid for the SoilGrids request; no gridded soil estimate is included.'
                : soilContextStatus === 'loading'
                  ? 'The SoilGrids request is still loading; no gridded soil estimate is included yet.'
                  : 'ISRIC SoilGrids context has not been loaded; no gridded soil estimate is included.'
        const hlsNote = hlsPointSample?.available
          ? `NASA HLS has ${hlsPointSample.observations.length} clear paired 30 m point observation${hlsPointSample.observations.length === 1 ? '' : 's'} in the last 12 months; latest NDVI ${hlsPointSample.ndvi.toFixed(3)} and NDMI ${hlsPointSample.ndmi.toFixed(3)} on ${hlsPointSample.observedAt} (${daysSinceObservation(hlsPointSample.observedAt)} days old)${daysSinceObservation(hlsPointSample.observedAt) > 30 ? ', archive context rather than current field condition' : ''}. NDMI is a canopy-moisture proxy, and none of these pixels is a field average.`
          : hlsStatus==='sampling-incomplete'
            ? `NASA HLS point sampling was incomplete (${hlsPointSample?.available===false?hlsPointSample.failedScenes:0} scene failures, ${hlsPointSample?.available===false?hlsPointSample.failedCatalogs:0} catalog failures); no numeric point value is included.`
          : hlsStatus==='unavailable' ? 'NASA HLS point sampling was unavailable; no numeric point value is included.'
            : hlsPointSample?.available===false && hlsStatus==='no-clear-pixel' ? `${hlsPointSample.noValidPixelScenes} of ${hlsPointSample.searchedScenes} checked NASA HLS scenes returned no valid paired pixel; ${hlsPointSample.failedScenes} scene requests failed. This does not establish archive-wide absence.`
              : 'No clear NASA HLS point pixel was returned for the scenes checked at this location.'
        const latestFieldSample=hlsFieldSample?.available?hlsFieldSample.observations.at(-1):null
        const hlsFieldNote=latestFieldSample?`NASA HLS systematic field sample: ${latestFieldSample.validSamples} of ${latestFieldSample.requestedSamples} sample sites had paired clear 30 m pixels on ${latestFieldSample.observedAt}. NDVI median ${latestFieldSample.ndvi.median.toFixed(3)} (sample-site IQR ${latestFieldSample.ndvi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndvi.upperQuartile.toFixed(3)}); NDMI median ${latestFieldSample.ndmi.median.toFixed(3)} (sample-site IQR ${latestFieldSample.ndmi.lowerQuartile.toFixed(3)}–${latestFieldSample.ndmi.upperQuartile.toFixed(3)}). Not full-field coverage or an area-weighted estimate.`:'No HLS polygon sample has been loaded.'
        const hlsCatalogNote = hlsCatalog?.scenes[0]
          ? `NASA CMR also lists ${hlsCatalog.scenes[0].sensor} granule ${hlsCatalog.scenes[0].title} (${hlsCatalog.scenes[0].observedAt}) covering the query point; this is tile metadata only and FieldShift has not sampled its pixel.`
          : 'No recent NASA CMR HLS tile metadata is available for this query point.'
        const nisarNote = nisarCoverage?.available
          ? `NASA CMR lists a matching provisional NISAR soil-moisture product footprint dated ${nisarCoverage.observedAt}; this is archive coverage metadata only, not a sampled soil-moisture value.`
          : 'No NISAR pixel value or matching provisional footprint is included in this brief.'
        const ecostressNote = ecostressCoverage?.available
          ? `NASA CMR lists a matching ECOSTRESS PT-JPL ESI v003 70 m tile footprint dated ${ecostressCoverage.observedAt}; this is archive metadata only, not a sampled ESI pixel. The product estimates instantaneous actual-to-potential ET and is not a field diagnosis; raster access requires Earthdata Login.`
          : 'No ECOSTRESS ESI pixel value is included; the archive footprint search has no match or is unavailable.'
        const mapNote = `NASA GIBS ${getGibsLayerId(mapLayer)} on ${mapObservationDate}: ${getMapLayerNote(mapLayer)}`
        const eonetNote = regionalStatus === "loaded" ? `NASA EONET returned ${regionalMatchedCount ?? 0} matching open-event record(s) in the broad search region over 30 days; query limit 100, with up to four displayed.${regionalResponseAtQueryLimit?' The response reached the limit, so the total may be higher.':''} Curated regional context, not a farm alert; zero results do not establish hazard absence.` : "NASA EONET results unavailable or still loading; no event count is included."
        setAdvisorAnswer(`The selected pathway is ${p?.name ?? 'unavailable'} (${sequence}) for a ${farmSystem === 'dryland' ? 'rainfed' : 'irrigated'} farm with ${soil.toLowerCase()} soil and ${water.toLowerCase()} water availability. Relative screening scores are water ${p?.values[0] ?? '-'}, diversity ${p?.values[1] ?? '-'}, and balance ${p?.values[2] ?? '-'}; these are rules-based heuristics, not yield or soil-health predictions. Regional evidence: ${p?.evidence ?? 'not available'}. ${climateNote} ${climateHistoryNote} ${soilNote} ${hlsNote} ${hlsStatus==='archive' ? `The HLS response is an archived snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON}; the current refresh did not return usable data.` : ''} ${hlsFieldNote} ${hlsCatalogNote} ${nisarNote} ${ecostressNote} ${eonetNote} ${mapNote}`)
        setAdvisorChecks([
          soilContext?.available ? 'Compare the regional SoilGrids backdrop with a representative field composite soil test, including laboratory ECe if salinity matters.' : 'Collect a representative soil sample and confirm texture, pH, organic carbon, and laboratory ECe where salinity is a concern.',
          'Confirm crop species, cultivar, sowing window, residue plan, irrigation allocation, seed access, and market with a local agronomist.',
          'Compare the regional NASA signals with field observations and farm records before changing a rotation.',
        ])
        setAdvisorSources(getAdvisorSources(p))
        setAdvisorOutputMode('local')
        return
      }
      let safeQuestion=question
      for(const coordinate of [lat,lon]){const numeric=Number(coordinate);if(!Number.isFinite(numeric))continue;for(const spelling of new Set([coordinate,String(numeric)])){const escaped=spelling.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');safeQuestion=safeQuestion.replace(new RegExp(`(^|[^\\d.])${escaped}($|[^\\d.])`,'g'),'$1[location omitted]$2')}}
        const advisorContext = {
        cropSequence:p?.crops.slice(0,horizon).map(id=>cropCatalog[id]?.label), fieldSystem:farmSystem, soilTexture:soil,
        soilSalinityECe:measuredECe, waterAvailability:water, priority,
        soilGridsPHWater:soilContext?.available?soilContext.values.phWater:null,
        soilGridsOrganicCarbonGkg:soilContext?.available?soilContext.values.organicCarbon:null,
        soilGridsClayPct:soilContext?.available?soilContext.values.clayPct:null,
        soilGridsValidCellsPH:soilContext?.available?soilContext.validCells.phWater:null,
        soilGridsValidCellsOrganicCarbon:soilContext?.available?soilContext.validCells.organicCarbon:null,
        soilGridsValidCellsClay:soilContext?.available?soilContext.validCells.clayPct:null,
        hlsPointNdvi:hlsPointSample?.available?hlsPointSample.ndvi:null,
        hlsPointNdmi:hlsPointSample?.available?hlsPointSample.ndmi:null,
        hlsPointObservationDate:hlsPointSample?.available?hlsPointSample.observedAt:null,
        hlsPointObservationAgeDays:hlsPointSample?.available?daysSinceObservation(hlsPointSample.observedAt):null,
        hlsPointSamplingStatus:hlsStatus,
        hlsPointSnapshotVerifiedOn:hlsStatus==='archive'?TASHKENT_HLS_SNAPSHOT_VERIFIED_ON:null,
        hlsNdviObservations:hlsPointSample?.available?hlsPointSample.observations:[],
        hlsFieldObservations:hlsFieldSample?.available?hlsFieldSample.observations.slice(-6):[],
        hlsFieldSampleCount:hlsFieldSample?.available?hlsFieldSample.sampleCount:null,
        hlsCatalogScene:hlsCatalog?.scenes[0]?.title??null,
        hlsCatalogObservedAt:hlsCatalog?.scenes[0]?.observedAt??null,
        hlsCatalogSensor:hlsCatalog?.scenes[0]?.sensor??null,
        hlsCatalogTileId:hlsCatalog?.scenes[0]?.tileId??null,
        hlsImageServerL30Latest:hlsCatalog?.imageServerLatest.L30??null,
        hlsImageServerS30Latest:hlsCatalog?.imageServerLatest.S30??null,
        nexClimateCrossings:nexHorizon?.available?nexHorizon.scenarios:[],nexClimateBaseline:nexHorizon?.available?nexHorizon.baseline:null,
        nisarArchiveObservationDate:nisarCoverage?.available?nisarCoverage.observedAt:null,
        nisarArchiveGranuleId:nisarCoverage?.available?nisarCoverage.granuleId:null,
        ecostressArchiveObservationDate:ecostressCoverage?.available?ecostressCoverage.observedAt:null,
        ecostressArchiveGranuleId:ecostressCoverage?.available?ecostressCoverage.granuleId:null,
        eonetOpenEventCount:regionalStatus==="loaded"?regionalMatchedCount:null,
        eonetResponseAtQueryLimit:regionalStatus==="loaded"?regionalResponseAtQueryLimit:null,
        recentRainMm:live?Math.round(climate.rain):null,
        powerPairedValidDays:live?climate.validDays:null,
        powerPairedExpectedDays:live?climate.expectedDays:null,
        powerPairedCoveragePct:live?Math.round(climate.validDays/climate.expectedDays*100):null,
        powerHistoryStartYear:climateHistory?.startYear??null,
        powerHistoryEndYear:climateHistory?.endYear??null,
        powerAnnualRainTrendMmPerYear:climateHistory?.annualRainfallTrendMmPerYear??null,
        powerAnnualTemperatureTrendCPerDecade:climateHistory?.annualTemperatureTrendCPerDecade??null,
        rainfallReferenceDifferencePct:live&&climate.rainReferenceDifferencePct!==null?Math.round(climate.rainReferenceDifferencePct):null,
        longestDrySpellDays:live?climate.longestDrySpellDays:null,
        rootWetnessLatestMonth:live?climate.rootWetness:null,
        rootWetnessMonthlyReference:live?climate.rootWetnessNormal:null,
        rootWetnessMonth:live&&climate.periodEnd?`${climate.periodEnd.slice(0,4)}-${climate.periodEnd.slice(4,6)}`:null,
        rootWetnessValidDays:live?climate.rootWetnessValidDays:null,
        rootWetnessExpectedDays:live?climate.rootWetnessExpectedDays:null,
        heatDays35C:live?climate.heatDays:null,meanTempC:live?Number(climate.temp.toFixed(1)):null,
        referenceEt0MeanMmDay:live?climate.etoDaily:null,
        powerEt0RainMatchedMm:live?climate.etoMatchedRainMm:null,
        precipitationMinusReferenceEt0Mm:live?climate.waterBalance:null,
        powerEt0ValidDays:live?climate.etoValidDays:null,powerEt0CandidateDays:live?climate.etoCandidateDays:null,
        powerEt0CoveragePct:live&&climate.etoCandidateDays>0?Math.round(climate.etoValidDays/climate.etoCandidateDays*100):null,
        evidence:p?.evidence,tradeoff:p?.tradeoff,gibsMapLayer:getGibsLayerId(mapLayer),gibsMapDate:mapObservationDate,
      }
      requestController=new AbortController();advisorRequest.current=requestController
      const response = await fetch('/api/advisor', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ question:safeQuestion, context:advisorContext }), signal:requestController.signal })
      const body = await response.json()
      if(requestController.signal.aborted)return
      if (!response.ok) throw new Error(body.error || 'Advisor is unavailable.')
      const citedIds = Array.isArray(body.sourceRefs) ? body.sourceRefs.filter((item: unknown): item is string => typeof item === 'string') : []
      const availableSources = getAdvisorSources(p)
      if(typeof body.summary!=='string'||body.summary.length>300||/\d/.test(body.summary))throw new Error('The advisor returned an unverified numeric or field-specific summary. Try again.')
      if (!Array.isArray(body.evidenceClaims) || body.evidenceClaims.length > 5) throw new Error('The advisor returned no claim-level evidence. Try a more focused question.')
      const evidenceClaims:AdvisorClaim[]=body.evidenceClaims.map((claim:unknown)=>{
        if(!claim||typeof claim!=='object'||!('statement' in claim)||typeof claim.statement!=='string'||claim.statement.length>260||/\d/.test(claim.statement)||!('evidenceIds' in claim))throw new Error('The advisor returned an unverifiable claim. Try a more focused question.')
        const ids=claim.evidenceIds
        if(!Array.isArray(ids)||ids.length<1||ids.length>4||ids.some((id:unknown)=>typeof id!=='string'))throw new Error('The advisor returned an unverifiable claim. Try a more focused question.')
        const evidenceIds=ids as string[]
        const sources=availableSources.filter(source=>evidenceIds.includes(source.id))
        if(sources.length!==new Set(evidenceIds).size)throw new Error('The advisor cited evidence that is not loaded in this view. Try again.')
        return {statement:claim.statement,sources}
      })
      const perClaimIds=[...new Set(evidenceClaims.flatMap(claim=>claim.sources.map(source=>source.id)))].sort()
      const returnedIds=[...new Set(citedIds)].sort()
      if(perClaimIds.join('|')!==returnedIds.join('|'))throw new Error('The advisor evidence links did not match its claims. Try again.')
      const citedSources=availableSources.filter(source=>returnedIds.includes(source.id))
      if (returnedIds.length > 0 && citedSources.length === 0) throw new Error('The advisor returned no verifiable evidence links. Try a more focused question.')
      if (citedSources.length && !evidenceClaims.length) throw new Error('The advisor returned uncited field statements. Try a more focused question.')
      const fieldChecks=Array.isArray(body.fieldChecks)?body.fieldChecks.filter((item:unknown):item is string=>typeof item==='string'&&item.length<=240&&!/\d/.test(item)).slice(0,3):[]
      if(!fieldChecks.length)throw new Error('The advisor did not return a usable local-validation check. Try a more focused question.')
      setAdvisorAnswer(body.summary || 'No summary returned.')
      setAdvisorChecks(fieldChecks)
      setAdvisorClaims(evidenceClaims);setAdvisorSources([])
      setAdvisorOutputMode('ai')
    } catch (e) { if(!requestController?.signal.aborted)setAdvisorError(e instanceof Error ? e.message : 'Could not reach the advisor.') }
    finally { if(!requestController||advisorRequest.current===requestController){if(requestController)advisorRequest.current=null;setAdvisorBusy(false)} }
  }

  function downloadBrief() {
    const p=pathways[selected]
    const lines=[
      '# FieldShift · field planning brief','',`Generated: ${new Date().toLocaleDateString()}`,`Location: ${lat}°, ${lon}°`,`Farm system: ${farmSystem === 'dryland' ? 'Rainfed / dryland' : 'Irrigated'}`,`Soil texture: ${soil}`,`Measured soil salinity ECe: ${measuredECe===null?'not provided':`${measuredECe} dS/m`}`,`Water availability: ${water}`,`Previous crop: ${previous}`,`Planning priority: ${priority}`,`Crop phases displayed: ${horizon}`,'',
      `## NASA POWER · ${live&&climate.periodStart&&climate.periodEnd?`${climate.periodStart}–${climate.periodEnd}`:'previous 12 complete months'}`,`- Precipitation: ${live?`${Math.round(climate.rain)} mm`:'unavailable (NASA POWER data not loaded)'}`,`- Mean temperature: ${live?`${climate.temp.toFixed(1)} °C`:'unavailable (NASA POWER data not loaded)'}`,`- Rainfall cross-product difference vs 2001–2020 MERRA-2 reference: ${live&&climate.rainReferenceDifferencePct!==null?`${climate.rainReferenceDifferencePct.toFixed(1)}%`:'unavailable'}`,`- Days with <1 mm rain: ${live?climate.dry:'unavailable'}`,`- Longest continuous <1 mm/day rainfall spell: ${live?`${climate.longestDrySpellDays} days`:'unavailable'}`,`- NASA POWER GWETROOT monthly mean (relative saturation index 0–1; 0 water-free, 1 saturated; 0–100 cm root zone): ${live&&climate.rootWetness!==null?`${climate.rootWetness.toFixed(2)} for ${climate.rootWetnessMonth}`:'omitted or unavailable'} · coverage ${live?`${climate.rootWetnessValidDays}/${climate.rootWetnessExpectedDays} valid daily values`:'unavailable'}`,`- Matched-month 2001–2020 GWETROOT climatology reference: ${live&&climate.rootWetnessNormal!==null?climate.rootWetnessNormal.toFixed(2):'unavailable'} (same 80% recent-month coverage gate)`,`- Days with maximum temperature ≥35 °C: ${live&&climate.heatDays!==null?climate.heatDays:'unavailable'}`,`- Mean VPD (derived): ${live&&climate.vpd!==null?`${climate.vpd.toFixed(2)} kPa`:'unavailable'}`,`- FAO-56 reference ET₀ (estimated mean): ${live?`${climate.etoDaily?.toFixed(2) ?? 'unavailable'} mm/day`:'unavailable'}`,`- Rain − ET₀ balance on matched dates (${climate.etoValidDays}/${climate.etoCandidateDays} complete-input days): ${live&&climate.waterBalance!==null?`${Math.round(climate.waterBalance)} mm`:'unavailable'}`,`- GDD (base 10 °C, year-round heuristic): ${live?Math.round(climate.gdd):'unavailable'}`,'- Rainfall and dry-spell values use daily UTC GPM IMERG in POWER (~0.1° / 10 km); the spell is a regional screening signal, not a crop-stage drought measurement. GWETROOT is a coarse-grid MERRA-2/GEOS-IT relative-saturation index for the 0–100 cm root zone, not volumetric moisture, SMAP, or field-measured soil water; the monthly mean requires at least 80% valid daily coverage, shown as valid/expected days.','',
      `## NASA HLS point indices · NDVI + NDMI`,`- ${hlsPointSample?.available ? `${hlsPointSample.observedAt}: NDVI ${hlsPointSample.ndvi.toFixed(3)} · NDMI ${hlsPointSample.ndmi.toFixed(3)} · ${daysSinceObservation(hlsPointSample.observedAt)} days before brief · ${hlsPointSample.cloudCoverPct}% scene cloud cover · ${hlsPointSample.observations.length} paired clear pixel${hlsPointSample.observations.length===1?'':'s'} at ${hlsPointSample.resolutionMeters} m${daysSinceObservation(hlsPointSample.observedAt)>30?' · archive context':''}` : hlsPointSample?.reason==='sampling-incomplete' ? `Incomplete: ${hlsPointSample.failedScenes}/${hlsPointSample.searchedScenes} scene requests failed and ${hlsPointSample.failedCatalogs} catalog requests failed; no numeric point result.` : hlsPointSample?.reason==='no-clear-pixel' ? `No valid paired pixel in ${hlsPointSample.noValidPixelScenes}/${hlsPointSample.searchedScenes} checked scenes; ${hlsPointSample.failedScenes} scene and ${hlsPointSample.failedCatalogs} catalog requests failed. This is not a full-archive conclusion.` : 'No HLS point pixel sampled for this location.'}`,'- Paired cloud-screened point pixels, not a field average or crop diagnosis. NDMI is a NIR–SWIR1 canopy-moisture proxy, not direct leaf-water content or stress diagnosis.',
      ...(hlsStatus==='archive' ? [`- Archived local snapshot verified ${TASHKENT_HLS_SNAPSHOT_VERIFIED_ON} at the exact demo pin (41.300000, 69.240000); the live refresh did not return a usable result. This snapshot is not current crop status and does not affect pathway ranks.`] : []),'',
      '## NASA HLS field sample · systematic sites inside the selected polygon',
      ...(hlsFieldSample?.available ? hlsFieldSample.observations.map(item=>[
        `- ${item.observedAt} · ${item.scene} · NDVI median ${item.ndvi.median.toFixed(4)} (IQR ${item.ndvi.lowerQuartile.toFixed(4)}–${item.ndvi.upperQuartile.toFixed(4)}) · NDMI median ${item.ndmi.median.toFixed(4)} (IQR ${item.ndmi.lowerQuartile.toFixed(4)}–${item.ndmi.upperQuartile.toFixed(4)}) · ${item.validSamples}/${item.requestedSamples} paired clear sample sites · ${item.cloudCoverPct}% whole-scene cloud cover`,
        ...item.samples.map(site=>`  - Site ${site.siteNumber} (${site.latitude.toFixed(6)}, ${site.longitude.toFixed(6)}) · NDVI ${site.ndvi?.toFixed(4)??'no paired value'} · NDMI ${site.ndmi?.toFixed(4)??'no paired value'}`),
      ].join('\n'))
        : ['- Not sampled. Draw or import a field boundary and explicitly request HLS sampling.']),
      '- Sample-site statistics from at most twelve systematic 30 m locations inside the user polygon. They are not a complete raster, area-weighted field mean, or valid-area percentage; NDMI is a canopy-moisture proxy, not leaf-water content or a stress diagnosis.',
      '- NASA HLS v2 User Guide: https://lpdaac.usgs.gov/documents/1698/HLS_User_Guide_V2.pdf',
      '',
      '### HLS archive cross-check · NASA CMR vs ImageServer',
      ...(hlsCatalog?.scenes.length ? [
        ...hlsCatalog.scenes.map(scene=>{
          const serviceDate=hlsCatalog.imageServerLatest[scene.sensor]
          return `- Latest ${scene.sensor} CMR granule intersecting this point: ${scene.title} · ${scene.observedAt} · tile ${scene.tileId} · CMR ${scene.conceptId}${serviceDate&&scene.observedAt>serviceDate?' · newer than numeric service extent':''}`
        }),
        `- ImageServer global catalog end dates: S30 ${hlsCatalog.imageServerLatest.S30 ?? 'unavailable'} · L30 ${hlsCatalog.imageServerLatest.L30 ?? 'unavailable'}`,
        `- Newer CMR granules than matching ImageServer time extents: ${hlsCatalog.scenes.filter(scene=>{const end=hlsCatalog.imageServerLatest[scene.sensor];return Boolean(end&&scene.observedAt>end)}).map(scene=>scene.sensor).join(', ')||'none observed in the returned metadata'}`,
        '- CMR represents granule footprints intersecting the query point; it does not confirm a clear or valid pixel. FieldShift has not sampled pixels from these granules. ImageServer dates are global service extents, not local point dates.',
      ] : [
        `- ${hlsCatalogStatus === 'no-data' ? 'No recent CMR HLS granule metadata returned for this point.' : hlsCatalogStatus === 'unavailable' ? 'NASA CMR / ImageServer catalog cross-check unavailable.' : 'CMR / ImageServer catalog lookup still loading or incomplete.'}`,
      ]),
      '',
      ...(hlsPointSample?.available ? [`### Clear HLS pixel observations · last 12 months`,...hlsPointSample.observations.map(item=>`- ${item.observedAt}: NDVI ${item.ndvi.toFixed(3)} · NDMI ${item.ndmi.toFixed(3)} · ${item.cloudCoverPct}% scene cloud cover · ${item.scene}`),'- Gaps indicate scenes or pixels excluded by cloud masking; do not interpolate as measured values.',''] : []),
      '## NASA NEX-GDDP-CMIP6 · climate scenario threshold',
      ...(nexHorizon?.available ? [`- NASA NEX 0.25° (~25 km) cell center ${nexHorizon.gridCellCenter.latitude.toFixed(3)}°, ${nexHorizon.gridCellCenter.longitude.toFixed(3)}°; crossing product uses the public two-model COG subset (GFDL-CM4, GISS-E2-1-G), not all 35 GCMs.`,...nexHorizon.scenarios.map(item=>`- ${item.label}: ${item.crossingYear??'not available'} · year the cell's daily mean temperature crosses +2°C relative to ${nexHorizon.baseline}`),'- Coarse climate-scenario context, not a local weather forecast, measured temperature, or predicted crop impact.',''] : ['- Scenario data unavailable for this location.','']),
      '## NASA GIBS imagery',`- Layer: ${getGibsLayerId(mapLayer)}`,`- Requested tile date: ${mapObservationDate} UTC${mapLayer!=='ndvi'&&gibsLayerDateStatus==='unavailable'?' (latency-based fallback; GIBS date catalog unavailable)':''}`,`- SMAP analysis-update collection: ${smapCollection?.title ?? 'unavailable'} (V${smapCollection?.version ?? 'unavailable'})`,`- Layer interpretation: ${getMapLayerNote(mapLayer)}`,'',
      '## Selected crop sequence','- Horizon interpretation: repeated crop patterns extend the source sequence only to fill the selected phases; added phases are planning projections, not study outcomes.',`- ${p?.crops.slice(0,horizon).map(id=>cropCatalog[id].label).join(' → ') || 'None'}`,`- Regional evidence: ${p?.evidence || 'Not available'}`,`- Trade-off: ${p?.tradeoff || 'Not available'}`,`- Core pathway heuristic scores (each clamped to 30–90): water fit ${p?.values[0]}, crop diversity ${p?.values[1]}, sequence stability ${p?.values[2]}`,`- Water-fit rationale: ${p?.scoreReasons?.[0] ?? "Not available"}`,`- Crop-diversity rationale: ${p?.scoreReasons?.[1] ?? "Not available"}`,`- Rotation-balance rationale: ${p?.scoreReasons?.[2] ?? "Not available"}`,`- Soil-health limitation: ${priority === 'Build soil' ? "Crop-family diversity is a proxy; this brief does not estimate soil-health change." : "Pathway screens do not estimate soil-health change."}`,`- Salinity screen: ${p?.salinityFit?`${p.salinityFit.score}/100 with ${p.salinityFit.coveragePct}% crop-phase reference coverage`:'not calculated'}`, '- Salinity interpretation: this uncalibrated 0–100 index uses only phases with quantitative FAO ECe threshold/slope data; coverage is shown, current lab ECe is held constant across phases, and the score is not predicted yield. Generic canola is excluded because its species is unspecified and FAO values differ for B. rapa and B. napus.','',
      '## Data interpretation','This decision-support brief is not a crop prescription, yield/profit forecast, or field diagnosis. NASA data are acknowledged as the source; NASA does not endorse FieldShift. ISRIC SoilGrids predictions are CC BY 4.0 regional model context, not lab measurements. NASA GIBS imagery and SMAP moisture are regional signals; validate with field soil tests and local agronomy. NASA EONET context is not an alert service. Crop rotation references are site-specific; confirm crop, cultivar, calendar, salinity, irrigation, and markets locally. NASA POWER precipitation uses a roughly 10 km GPM IMERG grid; its meteorology and solar parameters use different, generally coarser native grids. The longest dry spell counts consecutive UTC days below 1 mm during the displayed period; it does not represent root-zone water or crop-stage stress. POWER GWETROOT is a coarse-grid MERRA-2/GEOS-IT model-based relative saturation index (0-1) for roughly 0-100 cm depth; it is not the SMAP product, volumetric water content, or a field probe reading. Recent near-real-time model values can use a different production stream than the 2001-2020 POWER climatology reference; treat the matched-month climatology reference as context, not a validated soil-moisture anomaly. Recent daily rainfall uses 0.1° GPM IMERG, while the 2001-2020 MERRA-2 rainfall climatology reference is a coarser, different product; their displayed contrast is not a like-for-like rainfall anomaly.','',
      '## Sources','- NASA POWER: https://power.larc.nasa.gov/','- NASA POWER precipitation sources and grid details: https://power.larc.nasa.gov/docs/methodology/data/sources/','- NASA POWER Referencing Guide (include service, version, and access date in presentations): https://power.larc.nasa.gov/docs/referencing/','- NASA GMAO MERRA-2 `GWETROOT` definition and units: https://gs6101-gmao.gsfc.nasa.gov/gmao-products/merra-2/faq_merra-2/','- NASA HLS v2 data products (L30 + S30): https://hls.gsfc.nasa.gov/data-products/','- NASA HLS data access and latency: https://hls.gsfc.nasa.gov/data-access-and-tools/','- NASA CMR Search API: https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html','- NASA HLS Sentinel-2 ImageServer metadata: https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSS30_v2_Service/ImageServer?f=pjson','- NASA HLS Landsat ImageServer metadata: https://gis.earthdata.nasa.gov/portal/rest/services/nasa_lp_daac/HLSL30_v2_Service/ImageServer?f=pjson','- FAO crop salinity response: https://www.fao.org/4/Y4263E/y4263e0e.htm','- NASA GIBS: https://earthdata.nasa.gov/gibs','- NASA GPM IMERG layer: https://gibs.earthdata.nasa.gov/layer-metadata/v1.0/IMERG_Precipitation_Rate_30min.json','- NASA EONET: https://eonet.gsfc.nasa.gov/docs/v3','- NASA NEX-GDDP-CMIP6: https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/','- NASA NEX public climate COG archive and model listing: https://registry.opendata.aws/nex-gddp-cmip6/','- NASA ARSET crossing-product description: https://disasters.nasa.gov/sites/default/files/2024-07/Drought_Part3_FINAL.pdf','- NASA ARSET 2°C baseline context: https://appliedsciences.nasa.gov/sites/default/files/2023-09/ClimateRiskAssessments_Part2.pdf','- ISRIC SoilGrids data policy (CC BY 4.0), access, and limits: https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html',`- Selected rotation evidence (${p?.evidence || 'unavailable'}): ${p ? pathwaySourceUrl(p.evidence) : 'unavailable'}`,'- Karshi rotation study: https://www.frontiersin.org/journals/agronomy/articles/10.3389/fagro.2024.1453976/full','- Tashkent cotton rotation study: https://dergipark.org.tr/en/pub/ejss/article/73444','- Khorezm cotton rotation study: https://agris.fao.org/search/en/records/674867fc7625988a371b20d1',''
    ]
    if(live){
      const temperatureLine=lines.findIndex(line=>line.startsWith('- Mean temperature:'))
      if(temperatureLine>=0){
        lines.splice(temperatureLine+1,0,`- Valid paired rain + temperature dates: ${climate.validDays}/${climate.expectedDays} UTC days (${Math.round(climate.validDays/climate.expectedDays*100)}% coverage)`)
        lines.splice(temperatureLine+2,0,'- Rainfall timing: recent daily IMERG can include both Late and Final Run data. NASA recommends an approximately 3.5-month cutoff for precipitation climate-trend analysis; this 12-month window is recent-condition screening, not a final archive trend.')
      }
    }
    const soilSection = [
      '## ISRIC SoilGrids · optional regional context',
      ...(soilContext?.available ? [
        `- Water pH, 0–5 cm: ${soilContext.values.phWater?.toFixed(1) ?? 'unavailable'} (${soilContext.validCells.phWater} valid cells)`,
        `- Organic carbon, 0–5 cm: ${soilContext.values.organicCarbon?.toFixed(1) ?? 'unavailable'} g/kg (${soilContext.validCells.organicCarbon} valid cells)`,
        `- Clay, 0–5 cm: ${soilContext.values.clayPct?.toFixed(1) ?? 'unavailable'}% (${soilContext.validCells.clayPct} valid cells)`,
        '- Q0.5 median model predictions from 250 m cells summarized across an approximately 1 km neighborhood; regional context, not field lab results or measured salinity.',
      ] : [soilContextStatus==='no-data' ? '- No usable SoilGrids cells were returned for this location.' : soilContextStatus==='unavailable' ? '- SoilGrids service unavailable; no values are included.' : soilContextStatus==='invalid-location' ? '- Coordinates were invalid for the SoilGrids request; no values are included.' : soilContextStatus==='loading' ? '- Request still loading; no values are included yet.' : '- Not loaded; no SoilGrids values are included.']),
      '',
    ]
    lines.splice(lines.indexOf('## NASA HLS point indices · NDVI + NDMI'), 0, ...soilSection)
    const climateHistorySection = [
      '## NASA POWER long-term climate history',
      ...(climateHistoryStatus==='archive' ? [`- Offline fallback: NASA POWER values for the exact Tashkent demo coordinate (41.300000, 69.240000), copied from the embedded chart workbook and verified ${TASHKENT_POWER_SNAPSHOT_DATE}. The live refresh did not return data; this is not current weather.`] : []),
      ...(climateHistory ? [
        `- ${climateHistory.startYear}–${climateHistory.endYear}: ${climateHistory.years.length} annual values; descriptive OLS precipitation slope ${climateHistory.annualRainfallTrendMmPerYear.toFixed(2)} mm/year and temperature slope ${climateHistory.annualTemperatureTrendCPerDecade.toFixed(3)} °C/decade.`,
        `- ${precipitationReviewSummary(climateHistory)}`,
        ...climateHistory.years.map(point=>`- ${point.year}: precipitation ${point.precipitationMm.toFixed(1)} mm · mean temperature ${point.meanTemperatureC.toFixed(2)} °C · ${point.validMonths}/12 paired months.`),
        '- PRECTOTCORR monthly mean daily rates are multiplied by calendar days and summed by year; T2M monthly means are weighted by month length. Only full years with all 12 valid paired months are included.',
        '- Retrospective gridded context only. The slopes are not significance tests, climate attribution, forecasts, or crop-impact estimates.',
      ] : [`- ${climateHistoryStatus==='loading' ? 'Request still loading; no long-term values are included yet.' : climateHistoryStatus==='invalid-location' ? 'Coordinates were invalid; no long-term values are included.' : `Unavailable${climateHistoryError ? `: ${climateHistoryError}` : '.'}`}`]),
      '- NASA POWER Monthly API: https://power.larc.nasa.gov/docs/services/api/temporal/monthly/',
      '- NASA POWER release guide: https://power.larc.nasa.gov/docs/release-guide/',
      '- NIST modified z-score guidance: https://itl.nist.gov/div898/handbook/eda/section3/eda35h.htm',
      '',
    ]
    lines.splice(lines.indexOf('## NASA HLS point indices · NDVI + NDMI'), 0, ...climateHistorySection)
    const nisarSection = [
      '## NASA NISAR SME2 · archive coverage only',
      ...(nisarCoverage?.available ? [
        `- Latest CMR footprint matching this coordinate: ${nisarCoverage.observedAt}`,
        `- Granule: ${nisarCoverage.granuleId}`,
        '- No NISAR pixel value was sampled. The 200 m SME2 product is provisional and not yet fully calibrated; use only for cautious exploration. Granule download requires a free Earthdata Login.',
        ...(nisarCoverage.dataUrl ? [`- NASA ASF granule: ${nisarCoverage.dataUrl}`] : []),
      ] : [`- ${nisarStatus === 'no-data' ? 'No matching granule footprint found.' : nisarStatus === 'unavailable' ? 'CMR unavailable.' : 'Archive search is still loading or coordinates are invalid.'}`, '- No soil-moisture value is inferred from missing archive coverage.']),
      '',
    ]
    lines.splice(lines.indexOf('## NASA GIBS imagery'), 0, ...nisarSection)
    const ecostressSection = [
      '## NASA ECOSTRESS PT-JPL ESI v003 · 70 m archive footprint',
      ...(ecostressCoverage?.available ? [
        `- Latest NASA CMR tile footprint intersecting this coordinate: ${ecostressCoverage.observedAt}`,
        `- Granule: ${ecostressCoverage.granuleId}`,
        '- Metadata only: FieldShift did not read an ESI pixel. The instantaneous PT-JPL product estimates actual-to-potential evapotranspiration; it is not a daily mean or a field diagnosis. Tile pixels may be cloudy or no-data. Access to the raster requires Earthdata Login.',
      ] : [`- ${ecostressStatus === 'no-data' ? 'No matching global ESI tile footprint found.' : ecostressStatus === 'unavailable' ? 'NASA CMR unavailable.' : 'Archive search is still loading or coordinates are invalid.'}`, '- No ESI value or plant-water-stress inference is included.']),
      '',
    ]
    lines.splice(lines.indexOf('## NASA GIBS imagery'), 0, ...ecostressSection)
    const eonetSection = [
      '## NASA EONET · broad-region event context',
      `- Query result: ${regionalStatus === 'loaded' ? `${regionalMatchedCount ?? 0} matching open-event record(s) in the API response; ${regionalEvents.length} displayed of up to 4${regionalResponseAtQueryLimit ? '; response reached the 100-record API limit, so the total may be higher' : ''}` : `unavailable (${regionalStatus})`}`,
      '- The API returns at most 100 records for this request; event totals beyond that cap are unknown.',
      '- The query covers curated open wildfire, severe-storm, drought, and flood event records over the prior 30 days.',
      '- Regional context only, not a field alert or hazard assessment; zero matches do not establish that hazards are absent.',
      '- NASA EONET v3 API: https://eonet.gsfc.nasa.gov/docs/v3',
      '',
    ]
    lines.splice(lines.indexOf('## NASA GIBS imagery'), 0, ...eonetSection)
    lines.splice(lines.indexOf('## Sources') + 1, 0,
      '- ISRIC SoilGrids WCS and regional-use guidance: https://docs.isric.org/globaldata/soilgrids/wcs.html',
      '- NASA POWER Monthly and Annual API: https://power.larc.nasa.gov/docs/services/api/temporal/monthly/',
      '- SoilGrids properties, units, and prediction quantiles: https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_01.html',
      '- NASA ECOSTRESS ESI v003 product and algorithm summary: https://ecostress.jpl.nasa.gov/data',
      '- NASA ECOSTRESS PT-JPL ESI v003 dataset: https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003',
    )
    downloadTextFile('fieldshift-planning-brief.md', lines.join('\n'), 'text/markdown;charset=utf-8')
  }

  function downloadEvidenceGeoJSON() {
    if (!fieldCoordinates) return
    const { latitude, longitude } = fieldCoordinates
    const pathway = pathways[selected]
    type EvidenceFeature = { type:'Feature'; geometry:{type:'Point';coordinates:[number,number]}|{type:'Polygon';coordinates:FieldBoundary}|null; properties:Record<string,unknown> }
    const features:EvidenceFeature[]=[]
    const point=(properties:Record<string,unknown>,coords:[number,number]=[longitude,latitude])=>features.push({type:'Feature',geometry:{type:'Point',coordinates:coords},properties})
    point({
      featureType:'FieldShift planning point',
      farmSystem, soilTexture:soil, waterAvailability:water, previousCrop:previous, planningPriority:priority,
      cropPhases:horizon, selectedRotation:pathway?.name??null,
      selectedCropSequence:pathway?.crops.slice(0,horizon).map(id=>cropCatalog[id]?.label)??[],
      selectedCropSequenceInterpretation:'Repeated crop patterns extend the source sequence only to fill selected phases; added phases are planning projections, not study outcomes.',
      relativeHeuristicScores:pathway?{waterFit:pathway.values[0],cropDiversity:pathway.values[1],rotationBalance:pathway.values[2],salinityFit:pathway.salinityFit?.score??null}:null,
      scoreRationale:pathway?{waterFit:pathway.scoreReasons?.[0]??null,cropDiversity:pathway.scoreReasons?.[1]??null,rotationBalance:pathway.scoreReasons?.[2]??null}:null,
      scoreScale:'Core scores 30-90; optional salinity screen 0-100.',
      salinityFitCoveragePct:pathway?.salinityFit?.coveragePct??null,
      salinityScreenInterpretation:'Optional 0-100 heuristic uses only crop phases with quantitative FAO ECe threshold/slope data; reported coverage shows the included share. Measured ECe is held constant across phases; the index is not predicted yield. Generic canola is excluded because the species is unspecified and FAO values differ for B. rapa and B. napus.',
      soilPriorityLimit:'Build soil sorts by crop-family diversity proxy; no soil-health change is estimated.',
      measuredLabECe_dS_m:measuredECe,
      geometryMeaning:'Farmer-selected query point; this is not the outline or area of a farm field.',
    })
    if(fieldBoundary) features.push({type:'Feature',geometry:{type:'Polygon',coordinates:fieldBoundary},properties:{
      featureType:'User-supplied farm field boundary',source:'Drawn or imported locally in FieldShift',
      coordinateOrder:'RFC 7946 GeoJSON: longitude, latitude in WGS 84.',
      sentToNasaAsGeometry:false,
      interpretation:'User-provided outline. For HLS sampling, the browser derives up to twelve interior sample sites and sends those sites to NASA LP DAAC; this polygon itself is not sent as a NASA area request.',
    }})
    if(live) point({
      featureType:'NASA POWER daily climate summary', source:'NASA POWER Daily + Climatology APIs',
      startDate:climate.periodStart,endDate:climate.periodEnd,precipitationMm:Math.round(climate.rain),
      pairedRainTemperatureDays:climate.validDays,expectedCalendarDays:climate.expectedDays,
      pairedDayCoveragePct:Math.round(climate.validDays/climate.expectedDays*100),
      precipitationTrendCutoffGuidance:'Recent daily NASA POWER IMERG data can mix Late and Final Run values. NASA recommends ending precipitation climate-trend analyses about 3.5 months behind near-real-time; this window is recent-condition screening.',
      rainfallReferenceDifferencePct:climate.rainReferenceDifferencePct,meanTemperatureC:Number(climate.temp.toFixed(2)),
      lowRainDays:climate.dry,longestDrySpellDays:climate.longestDrySpellDays,
      rootWetnessModelIndex:climate.rootWetness,rootWetnessMonth:climate.rootWetnessMonth,
      rootWetnessValidDays:climate.rootWetnessValidDays,rootWetnessExpectedDays:climate.rootWetnessExpectedDays,rootWetnessMinimumCoveragePct:80,
      heatDaysAtLeast35C:climate.heatDays,meanVpdKPa:climate.vpd,meanReferenceET0MmDay:climate.etoDaily,
      rainOnEt0MatchedDatesMm:climate.etoMatchedRainMm,et0ValidDays:climate.etoValidDays,et0CandidateDays:climate.etoCandidateDays,
      precipitationMinusReferenceET0MatchedDatesMm:climate.waterBalance,
      interpretation:'Gridded climate/reanalysis summary at the selected query point. POWER parameters have different native grid resolutions; ET0 and VPD are derived estimates. GWETROOT is a 0-1 MERRA-2/GEOS-IT modeled relative-saturation index for the 0-100 cm root zone; the latest-month mean requires at least 80% valid daily values, with its valid/expected count included. The rain-minus-ET0 total uses only the same UTC dates with complete ET0 inputs; coverage is counted separately. Not a weather station, volumetric soil-moisture probe, crop water requirement, or irrigation prescription.',
      sourceUrl:'https://power.larc.nasa.gov/docs/services/api/temporal/daily/',
    })
    if(climateHistory) point({
      featureType:'NASA POWER annual climate history',source:climateHistory.source,
      startYear:climateHistory.startYear,endYear:climateHistory.endYear,
      responseStatus:climateHistoryStatus==='archive'?'verified-local-archive-snapshot':'live-nasa-response',
      verifiedSnapshotDate:climateHistoryStatus==='archive'?TASHKENT_POWER_SNAPSHOT_DATE:null,
      snapshotCoordinates:climateHistoryStatus==='archive'?{latitude:41.3,longitude:69.24}:null,
      annualValues:climateHistory.years,
      descriptiveOlsPrecipitationSlopeMmPerYear:climateHistory.annualRainfallTrendMmPerYear,
      descriptiveOlsTemperatureSlopeCPerDecade:climateHistory.annualTemperatureTrendCPerDecade,
      precipitationReview:climateHistory.precipitationReview,
      precipitationMethod:climateHistory.precipitationMethod,temperatureMethod:climateHistory.temperatureMethod,
      interpretation:climateHistory.interpretation,
      sourceUrl:climateHistory.sourceUrl,
    })
    if(soilContext?.available) point({
      featureType:'ISRIC SoilGrids regional context',source:soilContext.source,
      values:soilContext.values,validCellCounts:soilContext.validCells,depthCm:soilContext.depthCm,
      pixelResolutionMeters:soilContext.pixelResolutionMeters,neighborhoodRadiusMeters:soilContext.neighborhoodRadiusMeters,
      prediction:soilContext.prediction,interpretation:'Q0.5 model predictions summarized around the query point; not field measurements or a soil laboratory result.',
      sourceUrl:'https://docs.isric.org/globaldata/soilgrids/wcs.html',
    })
    if(hlsPointSample?.available) for(const observation of hlsPointSample.observations) point({
      featureType:'NASA HLS paired point observation',source:'NASA LP DAAC HLS v2',
      observedAt:observation.observedAt,ndvi:observation.ndvi,ndmi:observation.ndmi,
      cloudCoverPct:observation.cloudCoverPct,scene:observation.scene,resolutionMeters:30,
      sensor:observation.scene.includes('.L30.')?'Landsat 8/9':'Sentinel-2',
      ageDays:daysSinceObservation(observation.observedAt),
      responseMode:hlsStatus==='archive'?'archived-local-snapshot':'live-NASA-response',
      snapshotVerifiedOn:hlsStatus==='archive'?TASHKENT_HLS_SNAPSHOT_VERIFIED_ON:null,
      interpretation:'One cloud-screened 30 m point pixel, not a field average. NDMI is a canopy-moisture proxy; gaps are not interpolated and neither index diagnoses crop stress.',
      sourceUrl:'https://hls.gsfc.nasa.gov/data-products/',
    })
    if(fieldBoundary&&hlsFieldSample?.available) for(const observation of hlsFieldSample.observations) {
      features.push({type:'Feature',geometry:{type:'Polygon',coordinates:fieldBoundary},properties:{
        featureType:'NASA HLS systematic sample-site summary',source:'NASA LP DAAC HLS v2 ImageServer',
        observedAt:observation.observedAt,scene:observation.scene,cloudCoverPctWholeScene:observation.cloudCoverPct,
        sampleCount:observation.requestedSamples,pairedClearSampleSiteCount:observation.validSamples,resolutionMeters:30,
        ndvi:observation.ndvi,ndmi:observation.ndmi,ndmiMeaning:'Canopy-moisture proxy; not direct leaf-water content or a stress diagnosis.',
        interpretation:'Median and interquartile range summarize only paired cloud-screened pixels at systematic sites inside this outline. Not a complete raster, full-field coverage statistic, area-weighted field mean, crop diagnosis, or yield estimate.',
        sourceUrl:'https://lpdaac.usgs.gov/documents/1698/HLS_User_Guide_V2.pdf',
      }})
      for(const site of observation.samples) features.push({type:'Feature',geometry:{type:'Point',coordinates:[site.longitude,site.latitude]},properties:{
        featureType:'NASA HLS systematic sample-site observation',source:'NASA LP DAAC HLS v2 ImageServer',
        observedAt:observation.observedAt,scene:observation.scene,sampleSite:site.siteNumber,resolutionMeters:30,
        pairedClearPixel:site.ndvi!==null&&site.ndmi!==null,ndvi:site.ndvi,ndmi:site.ndmi,
        ndmiMeaning:'Canopy-moisture proxy; not direct leaf-water content or a stress diagnosis.',
        interpretation:'One requested systematic sample location matched to the NASA ImageServer identify response. Null indices mean no paired valid value was returned; multiple sites may fall in the same 30 m pixel. This is not a complete-raster or area-weighted estimate.',
        sourceUrl:'https://hls.gsfc.nasa.gov/data-products/',
      }})
    }
    if(hlsCatalog) for(const scene of hlsCatalog.scenes) features.push({type:'Feature',geometry:null,properties:{
      featureType:'NASA HLS CMR granule metadata',source:'NASA EOSDIS Common Metadata Repository',
      observedAt:scene.observedAt,updatedAt:scene.updatedAt,
      granuleTitle:scene.title,conceptId:scene.conceptId,
      sensor:scene.sensor,tileId:scene.tileId,
      imageServerGlobalCatalogEndDate:hlsCatalog.imageServerLatest[scene.sensor],
      imageServerL30GlobalCatalogEndDate:hlsCatalog.imageServerLatest.L30,
      imageServerS30GlobalCatalogEndDate:hlsCatalog.imageServerLatest.S30,
      pixelValueSampled:false,clearPixelConfirmed:false,queryPointGeometryIncluded:false,
      interpretation:'CMR granule spatial metadata indicates tile coverage intersects the query point; no pixel or QA value was sampled. ImageServer dates are global service time extents. A newer CMR date indicates a catalog mismatch only; it does not establish why the service differs or whether a valid pixel exists.',
      sourceUrl:`https://cmr.earthdata.nasa.gov/search/concepts/${scene.conceptId}`,
      cmrSearchApi:'https://cmr.earthdata.nasa.gov/search/site/docs/search/api.html',
    }})
    if(nexHorizon?.available) point({
      featureType:'NASA NEX-GDDP-CMIP6 grid-cell scenario summary',source:nexHorizon.source,
      gridCellResolutionDegrees:nexHorizon.gridResolutionDegrees,baseline:nexHorizon.baseline,
      models:nexHorizon.models,scenarios:nexHorizon.scenarios,
      interpretation:'Cell-center point represents a roughly 25 km climate grid, not the selected farm point. Current crossing-year COG subset contains two models, not the full archive; scenario context is not a forecast or crop-impact prediction.',
      sourceUrl:'https://www.nccs.nasa.gov/data-collections/nex-gddp-cmip6/',
    },[nexHorizon.gridCellCenter.longitude,nexHorizon.gridCellCenter.latitude])
    if(nisarCoverage?.available) features.push({type:'Feature',geometry:null,properties:{
      featureType:'NASA NISAR CMR footprint-match metadata',observedAt:nisarCoverage.observedAt,
      granuleId:nisarCoverage.granuleId,pixelValueSampled:false,footprintGeometryReturned:false,
      interpretation:'CMR archive metadata matched the query point; no NISAR soil-moisture pixel value or polygon footprint is included.',
      sourceUrl:'https://nisar-docs.asf.alaska.edu/sme2/',
    }})
    if(ecostressCoverage?.available) features.push({type:'Feature',geometry:null,properties:{
      featureType:'NASA ECOSTRESS ESI CMR footprint-match metadata',observedAt:ecostressCoverage.observedAt,
      granuleId:ecostressCoverage.granuleId,productVersion:ecostressCoverage.version,
      nominalResolutionMeters:70,pixelValueSampled:false,footprintGeometryReturned:false,
      interpretation:'CMR tile-footprint match only; no ESI pixel value or footprint polygon is included. The instantaneous model-derived actual-to-potential ET product may contain cloudy or no-data pixels; raster access requires Earthdata Login.',
      sourceUrl:'https://data.nasa.gov/dataset/ecostress-tiled-evaporative-stress-index-pt-jpl-instantaneous-l4-global-70-m-v003',
    }})
    point({
      featureType:'NASA GIBS map-layer context',layer:getGibsLayerId(mapLayer),requestedDate:mapObservationDate,
      interpretation:'Regional browse imagery metadata; tile colors are not numerical point measurements.',
      sourceUrl:'https://nasa-gibs.github.io/gibs-api-docs/access-basics/',
    })
    if(regionalStatus==='loaded') {
      features.push({type:'Feature',geometry:null,properties:{
        featureType:'NASA EONET regional query summary',responseStatus:'loaded',matchedEventCountInResponse:regionalMatchedCount,displayedEventCount:regionalEvents.length,queryLimit:100,displayLimit:4,responseAtQueryLimit:regionalResponseAtQueryLimit,totalCountMayBeHigher:regionalResponseAtQueryLimit,
        searchScope:'Broad region around selected point; prior 30 days.',
        zeroResultsInterpretation:'A successful query with zero returned events does not establish that no hazard exists or that the farm is safe.',
        sourceUrl:'https://eonet.gsfc.nasa.gov/docs/v3',
      }})
      for(const event of regionalEvents) features.push({type:'Feature',geometry:null,properties:{
        featureType:'NASA EONET regional open event',id:event.id,title:event.title,category:event.category,
        searchScope:'Broad region around selected point; prior 30 days.',
        interpretation:'Curated regional context, not a farm alert or hazard assessment.',
        sourceUrl:'https://eonet.gsfc.nasa.gov/docs/v3',
      }})
    }
    const packet={
      type:'FeatureCollection',name:'FieldShift NASA and farm evidence',
      metadata:{generatedAt:new Date().toISOString(),application:'FieldShift',applicationVersion:'0.2.0',
        attribution:'NASA Earth observations and products are acknowledged as the source; NASA does not endorse FieldShift. ISRIC SoilGrids data are licensed CC BY 4.0.',
        dataReferences:{nasaPower:'https://power.larc.nasa.gov/docs/referencing/',nasaEarthdataPolicy:'https://www.earthdata.nasa.gov/engage/open-data-services-software/data-use-policy',isricSoilGrids:'https://docs.isric.org/globaldata/soilgrids/SoilGrids_faqs_02.html'},
        coordinateOrder:'RFC 7946 GeoJSON: longitude, latitude in WGS 84.',
        geometryNote:'Point geometries indicate a query location or a model grid-cell center, as identified by each feature. Null geometries mean only nonspatial catalog metadata is available.',
        sourceStatuses:{nasaPowerDaily:live?'ready':loading?'loading':'unavailable',nasaPowerAnnual:climateHistoryStatus,soilGrids:soilContextStatus,hlsPoint:hlsStatus,hlsField:hlsFieldStatus,hlsCatalog:hlsCatalogStatus,nex:nexStatus,nisar:nisarStatus,ecostress:ecostressStatus,gibsTimeline:gibsTimelineStatus,gibsLayerDate:gibsLayerDateStatus,eonet:regionalStatus},
        omittedSignals:['NASA data that did not load are not represented as zero or as measured values.'],
      },
      features,
    }
    downloadTextFile('fieldshift-evidence.geojson', JSON.stringify(packet,null,2)+'\n', 'application/geo+json;charset=utf-8')
  }

  function scrollToSection(sectionId:string) {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    document.getElementById(sectionId)?.scrollIntoView({behavior,block:'start'})
  }

  function closeDemoTourAndNavigate(sectionId:string) {
    setDemoTourOpen(false)
    demoTourTrigger.current?.focus()
    scrollToSection(sectionId)
  }

  return <div className="app-shell">
    <aside className="sidebar"><a className="brand" href="#top"><span className="brand-mark"><Sprout size={19}/></span><span>fieldshift<small>FARM ADAPTATION STUDIO</small></span></a>
      <div className="side-label">WORKSPACE</div><button className={`side-item${activeSection === 'top' ? ' active' : ''}`} aria-current={activeSection === 'top' ? 'location' : undefined} title="Rotation planner" onClick={() => scrollToSection('top')}><span className="side-icon"><Leaf size={16}/></span>Rotation planner</button><button className={`side-item${activeSection === 'climate' ? ' active' : ''}`} aria-current={activeSection === 'climate' ? 'location' : undefined} title="Climate signals" onClick={() => scrollToSection('climate')}><span className="side-icon"><CloudSun size={16}/></span>Climate signals</button><button className={`side-item${activeSection === 'satellite' ? ' active' : ''}`} aria-current={activeSection === 'satellite' ? 'location' : undefined} title="Satellite view" onClick={() => scrollToSection('satellite')}><span className="side-icon"><Satellite size={16}/></span>Satellite view</button>
      <div className="sidebar-bottom"><div className="satellite-tile"><Satellite size={17}/><div><b>Earth data, grounded</b><span>NASA POWER · Agroclimatology</span></div><span className={`live-dot ${live ? 'on' : ''}`}/></div><div className="profile"><div className="avatar">FS</div><div><b>Field workspace</b><span>Demo farm · Central Asia</span></div><span className="profile-more">···</span></div></div>
    </aside>
    <main className="main" id="top"><header className="topbar"><div className="crumb">Workspace <span>/</span> <b>Rotation planner</b></div><div className="top-actions"><button className="tour-trigger" ref={demoTourTrigger} aria-label="Open the 90-second judge tour" aria-expanded={demoTourOpen} aria-controls={demoTourOpen ? "demo-tour" : undefined} onClick={()=>setDemoTourOpen(value=>!value)}><Play size={12} fill="currentColor"/> 90-sec judge tour</button><span className="season"><span className="live-dot on"/>{seasonStartYear}–{String(seasonStartYear+1).slice(-2)} planning</span><button className="export-button" aria-label="Download planning brief" onClick={downloadBrief}><Download size={13}/> Download brief</button><button className="export-button evidence-export" disabled={!fieldCoordinates} title="Export current evidence as a local GeoJSON file" aria-label="Export NASA evidence GeoJSON" onClick={downloadEvidenceGeoJSON}><Layers size={13}/> GeoJSON</button><button className="icon-button" title="Refresh climate" aria-label="Refresh climate data" onClick={() => void loadClimate()}><RotateCcw size={16}/></button><div className="avatar top-avatar">FS</div></div></header>
      {demoTourOpen&&<aside className="demo-tour" id="demo-tour" aria-labelledby="demo-tour-title">
        <div className="demo-tour-head"><div><span>NASA SPACE APPS · LIVE WALKTHROUGH</span><h2 id="demo-tour-title">A 90-second FieldShift story</h2><p>Three stops: set the field context, compare pathways, and explain the evidence and its limits.</p></div><button className="demo-tour-close" aria-label="Close judge tour" onClick={()=>{setDemoTourOpen(false);demoTourTrigger.current?.focus()}}><X size={16}/></button></div>
        <div className="demo-tour-list">
          <article className="demo-tour-step"><div className="demo-step-title"><span>01</span><div><b>Start with the farm decision</b><small>20 seconds · Climate context</small></div></div><div className="demo-tour-script"><span>Say this</span><p>{live?<>For this {fieldCoordinates?.latitude.toFixed(2)??lat}°, {fieldCoordinates?.longitude.toFixed(2)??lon}° planning point, NASA POWER reports <b>{Math.round(climate.rain)} mm</b> of rain across {climate.periodStart&&climate.periodEnd?displayPowerDate(climate.periodStart) + ' to ' + displayPowerDate(climate.periodEnd):'the latest complete 12-month period'}. Paired rain and mean-temperature values cover <b>{climate.validDays}/{climate.expectedDays} UTC days ({Math.round(climate.validDays/climate.expectedDays*100)}%)</b>. Complete inputs for estimated ET₀ cover <b>{climate.etoValidDays}/{climate.etoCandidateDays}</b> of those paired days; the rain − ET₀ balance uses the same dates. Recent daily GPM IMERG is compared with the 2001–2020 MERRA-2 reference; the grids differ, so this is context rather than a same-product anomaly or farm-station reading.</>:<>NASA POWER provides gridded climate context for a selected location. When data are unavailable, we leave the values blank and never substitute zero.</>}</p></div><button className="demo-step-link" onClick={()=>closeDemoTourAndNavigate('climate')}>Show climate panel <ArrowRight size={13}/></button></article>
          <article className="demo-tour-step"><div className="demo-step-title"><span>02</span><div><b>Compare the rotation choices</b><small>30 seconds · Explain the trade-off</small></div></div><div className="demo-tour-script"><span>Say this</span><p>{chosenPathway?<>FieldShift compares {pathways.length} research-informed sequences. The selected option is <b>{chosenPathway.name}</b>; its water-fit, diversity, and rotation-balance scores are transparent heuristics, not yield predictions or measured soil-health gains.</>:<>FieldShift compares research-informed crop sequences with transparent rules; these scores are planning heuristics, not yield predictions.</>} Candidate sequences come from field studies in Karshi, Tashkent Region, and Khorezm, Uzbekistan. Outside those settings, treat them as examples, not locally validated options.</p></div><button className="demo-step-link" onClick={()=>closeDemoTourAndNavigate('rotations')}>Show pathways <ArrowRight size={13}/></button></article>
          <article className="demo-tour-step"><div className="demo-step-title"><span>03</span><div><b>Audit the NASA evidence</b><small>40 seconds · Date, scale, limitation</small></div></div><div className="demo-tour-script"><span>Say this</span><p>{hlsDemoCue} Map colors are regional browse imagery, not point measurements. SMAP L4 is ~9 km model-assimilated context; POWER root wetness is a separate model signal, and neither is a field probe. NASA CMR archive footprints are shown separately from sampled pixels; their presence does not mean a valid observation was read.</p></div><button className="demo-step-link" onClick={()=>closeDemoTourAndNavigate('satellite')}>Show NASA observations <ArrowRight size={13}/></button></article>
        </div>
        <div className="demo-tour-foot"><span><b>Close with:</b> “A planning conversation starter, not a prescription.”</span></div>
      </aside>}      <div className="content"><FieldAtlasHero fieldCoordinates={fieldCoordinates} live={live} climate={climate} onStartPlanning={() => scrollToSection('planner')} onExploreSatellite={() => scrollToSection('satellite')} />
        <div className="workspace-grid"><section className="planner panel" id="planner" aria-labelledby="planner-title"><div className="section-title"><div><div className="step-label">01 <span>FIELD PROFILE</span></div><h2 id="planner-title">Tell us about your field</h2><p>Adjust the context to make the comparison more relevant.</p></div><span className="optional-pill">EDITABLE INPUTS</span></div>
          <div className="form-grid"><label className="form-field full"><span className="field-label">Field location <span className="field-hint">LATITUDE · LONGITUDE</span></span><div className="coords"><MapPin size={15}/><input value={lat} onChange={e => editCoordinates(e.target.value,lon)} aria-label="Latitude"/><span className="coord-divider"/><input value={lon} onChange={e => editCoordinates(lat,e.target.value)} aria-label="Longitude"/><button className="coord-go" onClick={() => void loadClimate()} aria-label="Load NASA climate data"><ArrowRight size={16}/></button></div></label>
            <label className="form-field"><span className="field-label">Soil texture</span><select value={soil} onChange={e => setSoil(e.target.value as SoilTexture)}><option>Loam</option><option>Sandy</option><option>Clay</option></select></label><label className="form-field"><span className="field-label">Water availability</span><select value={water} onChange={e => setWater(e.target.value as WaterAvailability)}><option>Limited</option><option>Moderate</option><option>Reliable</option></select></label>
            <label className="form-field"><span className="field-label">Farming system</span><select value={farmSystem} onChange={e => setFarmSystem(e.target.value as FarmSystem)}><option value="dryland">Rainfed / dryland</option><option value="irrigated">Irrigated</option></select></label><label className="form-field"><span className="field-label">Previous crop</span><select value={previous} onChange={e => setPrevious(e.target.value)}><option>Cotton</option><option>Winter wheat</option><option>Maize</option><option>Pulses</option></select></label>
            <label className="form-field"><span className="field-label">Soil salinity <span className="field-hint">OPTIONAL LAB</span></span><div className="unit-input"><input type="number" min="0" max="40" step="0.1" value={salinityECe} onChange={e => { const value=e.target.value; setSalinityECe(value); if(value.trim()===""||!Number.isFinite(Number(value))||Number(value)<0||Number(value)>40)setPriority("Save water") }} aria-label="Soil salinity ECe" placeholder="Add lab result"/><span>dS/m</span></div><small className="soil-help">Root-zone ECe · saturated-paste lab</small></label><div className="form-field full" role="group" aria-labelledby="planning-priority-label"><span className="field-label" id="planning-priority-label">Planning priority</span><div className="segmented">{(['Save water','Build soil','Avoid repeated families'] as PlanningPriority[]).map(x => <button key={x} className={priority === x ? 'chosen' : ''} aria-pressed={priority === x} onClick={() => setPriority(x)}>{x}</button>)}</div>{priority === 'Build soil' && <small className="priority-help">This option ranks crop-family diversity as a soil-building proxy; FieldShift does not estimate changes in soil health.</small>}<button className={`salinity-priority ${priority === 'Manage salinity' ? 'chosen' : ''}`} aria-pressed={priority === 'Manage salinity'} disabled={measuredECe === null} onClick={() => setPriority('Manage salinity')}>Rank by measured salinity <span>{measuredECe === null ? 'Add lab ECe first' : 'FAO crop-response screen'}</span></button></div>
                      <div className="form-field full horizon-field"><label className="field-label" htmlFor="crop-phases">Crop phases <span className="field-hint">{horizon} PHASES</span></label><input id="crop-phases" type="range" min="2" max="5" value={horizon} aria-valuetext={`${horizon} phases`} aria-describedby="crop-phases-help" onChange={e => setHorizon(+e.target.value)}/><div className="range-labels"><span>2 phases</span><span>5 phases</span></div><small className="horizon-help" id="crop-phases-help">One crop step per phase. Repeated phases extend the source pattern for this planning view; they are not new study results.</small></div></div>{error && <div className="inline-note"><span>ⓘ</span>{error}</div>}
          <SoilGridCard context={soilContext} status={soilContextStatus} hasCoordinates={fieldCoordinates!==null} onLoad={()=>void loadSoilContext()}/>

        </section>
        <section className="results" id="rotations"><div className="results-title"><div><div className="step-label">03 <span>COMPARE YOUR OPTIONS</span></div><h2>Rotation pathways</h2><p>Regional research-informed options · sorted by <b>{rankingLabel}</b>.</p></div><span className="result-count">{pathways.length.toString().padStart(2,'0')} <span>PATHWAYS</span></span></div>
          <div className="pathway-list">
            {pathways.map((p, i) => (
              <article key={p.name} className={`pathway-card ${selected === i ? 'selected' : ''}`}>
                <button type="button" className="pathway-select" aria-label={`Rotation pathway: ${p.name}`} aria-pressed={selected === i} onClick={() => setSelected(i)}>
                  <div className="pathway-top">
                    <div className="pathway-heading">
                      <span className="rank">0{i + 1}</span>
                      <div><h3>{p.name}</h3><p>{p.subtitle}</p></div>
                    </div>
                    {i === 0 && <span className="fit-badge">TOP MATCH</span>}
                  </div>
                  <div className="crop-sequence">
                    {p.crops.slice(0, horizon).map((id, j) => (
                      <span className="crop-step" key={`${id}${j}`}>
                        <span className={`crop-icon ${cropCatalog[id].category}`}><Sprout size={14}/></span>
                        <span>{cropCatalog[id].label}</span>
                        {j < Math.min(horizon, p.crops.length) - 1 && <ArrowRight className="sequence-arrow" size={13}/>}
                      </span>
                    ))}
                  </div>
                  <div className="score-row">
                    {[
                      ['Water fit', p.values[0]],
                      ['Crop diversity', p.values[1]],
                      ['Rotation balance', p.values[2]],
                      ...(p.salinityFit ? [[`Salinity fit · ${p.salinityFit.coveragePct}% basis`, p.salinityFit.score]] : []),
                    ].map(([label, score]) => (
                      <div className="score" key={label}>
                        <div className="score-label"><span>{label}</span><b>{score}</b></div>
                        <div className="score-track"><span style={{ width: `${score}%` }}/></div>
                      </div>
                    ))}
                  </div>
                </button>
                {selected === i && (
                  <details className="pathway-explanation">
                    <summary><span>Trade-off & score explanation</span><span className="pathway-explanation-hint">Evidence</span></summary>
                    <div className="tradeoff" id={`pathway-details-${i}`}>
                      <span>TRADE-OFF</span>{p.tradeoff}
                      <a className="evidence-line evidence-link" href={pathwaySourceUrl(p.evidence)} target="_blank" rel="noreferrer">
                        <BookOpen size={11}/> {p.evidence} <ExternalLink size={10}/>
                      </a>
                      <div className="score-reasons">
                        <b>WHY THESE SCORES</b>
                        {p.scoreReasons?.map((reason, index) => <p key={index}>{reason}</p>)}
                      </div>
                      {p.salinityFit && <small className="evidence-line">FAO threshold coverage: {p.salinityFit.coveragePct}% of phases; current ECe is assumed unchanged across this sequence.</small>}
                    </div>
                  </details>
                )}
              </article>
            ))}
          </div>
          <div className="method-note"><span className="note-icon"><Waves size={15}/></span><p><b>Decision support, not a prescription.</b> Water-fit, crop-diversity, and rotation-balance scores are clamped to 30–90; the optional salinity index ranges from 0–100. These transparent rule-based screens are not measured soil outcomes, yield, profit, or probability. Current candidate rotations come from Uzbekistan field studies in Karshi, Tashkent Region, and Khorezm. Outside those production systems, treat them as examples: coordinates alone do not establish local crop suitability. The studies also varied tillage and residue management, so their results do not isolate crop-sequence effects. A phase is one crop step, not necessarily one calendar year; study cycles differ. Local agronomy and soil tests should guide the final plan.{!live&&<><br/><b>Climate adjustment is currently omitted</b> because valid NASA POWER data is unavailable; the ranking uses the selected soil and water-access assumptions.</>}</p></div><details className="method-details"><summary>How the scores are formed</summary><p><b>Water fit:</b> ordinal crop-demand assumptions, NASA precipitation minus grass-reference ET₀ when available, user-selected water access and soil texture, plus a heat-day threshold when climate data is available. Without a valid NASA POWER response, the weather-driven adjustments are omitted. This is a relative screen, not irrigation scheduling.</p><p><b>Crop diversity:</b> distinct known botanical families, with small legume and cover-crop bonuses. The Khorezm cover-crop species is unspecified, so no botanical family is guessed.</p><p><b>Rotation balance:</b> penalizes adjacent crops from the same known botanical family and a first crop that repeats the previous crop’s family.</p><p><b>Salinity fit:</b> optional farmer-entered lab ECe (saturated-paste extract) is compared with FAO crop threshold/slope references only where quantitative crop data exist. Crop-phase coverage is shown and ranked before the salinity score. For each supported phase, the index subtracts the FAO threshold/slope response from 100 and averages the results; only phases with quantitative references count toward coverage. Generic canola is excluded because FAO lists different thresholds for B. rapa and B. napus, but FieldShift does not capture the species. It is not predicted yield; current ECe is held constant across phases. <a href="https://www.fao.org/4/Y4263E/y4263e0e.htm" target="_blank" rel="noreferrer">FAO reference table</a>.</p><p>Demand weights, soil adjustments, heat thresholds, and score scales are uncalibrated design assumptions. GDD is year-round, and no local soil test, planting calendar, yield, or market data are included.</p></details>
          <section className="advisor panel">
            <div className="advisor-heading"><div className="advisor-icon"><Bot size={17}/></div><div><b>FieldShift field brief</b><span>{advisorStatus==='ready'?'Ask about the selected pathway and shown evidence':'Build a brief from the current farm inputs and NASA context'}</span></div><span className="advisor-tag">{advisorStatus==='checking'?'CHECKING':advisorStatus==='ready'?'KEY SET':'LOCAL RULES'}</span></div>
            {advisorStatus==='ready' ? <><div className="advisor-chips"><button onClick={()=>setQuestion('Explain the NASA climate signals in plain language.')}>Explain NASA signals</button><button onClick={()=>setQuestion('What should I verify with a local agronomist before choosing this rotation?')}>Questions for an agronomist</button></div><div className="advisor-compose"><input value={question} onChange={e=>setQuestion(e.target.value)} aria-label="Ask FieldShift AI"/><button onClick={()=>void askAdvisor()} disabled={advisorBusy||!question.trim()} aria-label="Ask AI advisor">{advisorBusy?'…':<Send size={14}/>}</button></div></> : advisorStatus==='checking' ? <p className="advisor-local-note">Checking whether the server-side AI advisor is configured…</p> : <div className="advisor-local-action"><p><b>Offline evidence brief</b> · Transparent rules-based summary of the selected pathway and loaded indicators. It does not interpret a free-text question or call an AI model.</p><button className="advisor-local-button" onClick={()=>void askAdvisor()} disabled={advisorBusy}>{advisorBusy?'Building…':'Generate local brief'} <ArrowRight size={13}/></button></div>}
            {advisorAnswer&&<div className={'advisor-answer ' + (advisorOutputMode==='local'?'local':'')}><b>{advisorOutputMode==='local'?'RULES-BASED · NO AI CALL':'AI-GENERATED · REVIEW LOCALLY'}</b><p>{advisorAnswer}</p></div>}{advisorClaims.length>0&&<div className="advisor-claims"><b>Evidence attached to each AI claim</b>{advisorClaims.map((claim,index)=><article key={`${index}-${claim.statement}`}><p>{claim.statement}</p><div>{claim.sources.map(source=><a className="advisor-claim-source" key={source.id} href={source.url} target="_blank" rel="noreferrer"><strong>{source.label}<ExternalLink size={9}/></strong><span>{source.evidence}</span></a>)}</div></article>)}</div>}{advisorChecks.length>0&&<div className="advisor-checks"><b>Check with your local agronomist</b><ul>{advisorChecks.map((check,index)=><li key={index + '-' + check}>{check}</li>)}</ul></div>}{advisorError&&<p className="advisor-error">{advisorError}</p>}{advisorAnswer&&advisorSources.length>0&&<div className="advisor-sources"><b>Evidence links in the local brief</b><div className="advisor-source-list">{advisorSources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}<ExternalLink size={9}/></a>)}</div></div>}
            <small>{advisorStatus==='ready'?'When submitted, your question and aggregate field context go to OpenAI. Exact coordinates are omitted and their values are redacted; leave other sensitive details out. API charges may apply. OpenAI may retain API content in abuse-monitoring logs for up to 30 days. Review the output with a local expert.':advisorStatus==='checking'?'The AI key, if configured, stays on the server.':''}{advisorStatus==='unconfigured'?'Generative AI is not configured; the offline brief remains available, and no question or coordinates are sent. Set OPENAI_API_KEY server-side to enable AI.':''}{advisorStatus==='unavailable'?'The AI endpoint is unavailable; the offline brief remains available without sending your question.':''}</small>
          </section>
        </section></div>
        <section className="climate-workspace panel" id="climate" aria-labelledby="climate-title">
          <div className="climate"><div className="climate-heading"><div><div className="step-label">02 <span>CLIMATE CONTEXT</span></div><h3 id="climate-title">Recent conditions</h3></div><span className={`data-tag ${live ? 'fresh' : ''}`}><span className="live-dot"/>{loading ? 'CONNECTING' : live ? 'NASA POWER · DATA READY' : 'DATA UNAVAILABLE'}</span></div><div className="climate-loc"><span className="location-icon"><MapPin size={14}/></span><div><b>{loading?'Loading selected coordinates…':climateLocation?(climateLocation.latitude.toFixed(2)==='41.30'&&climateLocation.longitude.toFixed(2)==='69.24'?'Tashkent, Uzbekistan':`${climateLocation.latitude}°, ${climateLocation.longitude}°`):'Enter valid field coordinates'}</b><span>{climate.periodStart&&climate.periodEnd?`NASA POWER daily · ${displayPowerDate(climate.periodStart)}–${displayPowerDate(climate.periodEnd)}`:'NASA POWER daily · previous 12 complete months'}</span></div></div>
            <div className="weather-stats"><div><Droplets size={15}/><b>{live?Math.round(climate.rain):'—'}<small>mm</small></b><span>12-MONTH RAIN</span></div><div><CloudSun size={15}/><b>{live?climate.temp.toFixed(1):'—'}<small>°C</small></b><span>MEAN TEMP</span></div><div><Wind size={15}/><b>{live?climate.dry:'—'}<small>days</small></b><span>LOW-RAIN DAYS*</span></div></div><div className="climate-context-row">{!live?<><span className="anomaly">NASA POWER unavailable</span><span>Weather signals omitted until valid data loads.</span></>:<>{climate.rainReferenceDifferencePct===null?<span className="anomaly">rain comparison unavailable</span>:<span className={`anomaly ${climate.rainReferenceDifferencePct<0?'negative':''}`}>{climate.rainReferenceDifferencePct>=0?'↗':'↘'} {Math.abs(climate.rainReferenceDifferencePct).toFixed(0)}% vs MERRA-2 ref*</span>}{climate.tempAnomaly===null?<span className="anomaly">temp baseline unavailable</span>:<span className={`anomaly ${climate.tempAnomaly<0?'negative':''}`}>{climate.tempAnomaly>=0?'↗':'↘'} {Math.abs(climate.tempAnomaly).toFixed(1)}°C temp</span>}<span>{climate.baselineAvailable?'POWER 2001–2020 climatology reference':'NASA baseline unavailable'}</span></>}</div><div className="rain-chart"><div className="chart-label">RECENT MONTHLY RAIN <span><i className="legend-now"/>Recent {climate.baselineAvailable&&<><i className="legend-normal"/>MERRA-2 reference</>}</span></div><div className="chart-wrap"><RainChart data={climate.monthly} baselineAvailable={climate.baselineAvailable}/></div><small className="climate-reference-note">Recent rain: daily GPM IMERG (~0.1°). Reference: NASA POWER MERRA-2 climatology (2001–2020, ~0.5°). Cross-product context, not a like-for-like anomaly.</small></div>
            <ClimateHistoryCard data={climateHistory} status={climateHistoryStatus} error={climateHistoryError}/><div className="climate-secondary"><div className="climate-secondary-heading"><span>Additional climate signals</span><small>NASA POWER · MODELED + DERIVED</small></div><div className="climate-mini-metrics"><span title="POWER GWETROOT: MERRA-2/GEOS-IT modeled relative saturation in the 0–100 cm root zone; 0 is dry and 1 is saturated."><b>{live?climate.rootWetness?.toFixed(2)??'—':'—'}</b><small>GWETROOT monthly mean · {climate.rootWetnessMonth||'latest month'}</small></span><span><b>{live?climate.longestDrySpellDays:'—'}</b><small>longest dry spell · days</small></span><span><b>{live?climate.heatDays??'—':'—'}</b><small>days ≥35°C</small></span><span><b>{live?climate.vpd?.toFixed(1)??'—':'—'}</b><small>kPa VPD</small></span><span><b>{live?Math.round(climate.gdd):'—'}</b><small>GDD · base 10°</small></span><span><b>{live?climate.solar?.toFixed(1)??'—':'—'}</b><small>MJ/m²/day solar</small></span><span><b>{live ? (climate.etoDaily?.toFixed(1) ?? '—') : '—'}</b><small>FAO-56 ET₀ · mm/day</small></span><span><b>{live && climate.waterBalance!==null ? `${Math.round(climate.waterBalance)}` : '—'}</b><small>rain − ET₀ · mm · matched dates</small></span></div><details className="climate-methodology"><summary><span><b>How to read these climate signals</b><small>Coverage, grid scale & interpretation</small></span><span className="methodology-tag">{live?`${climate.validDays}/${climate.expectedDays} days`:"Methods"}</span></summary><div className="water-note">{live?<>GWETROOT is NASA's MERRA-2/GEOS-IT modeled relative saturation for the 0–100 cm root zone on a roughly 0.5° × 0.625° grid; it is dimensionless (0 water-free, 1 saturated), not volumetric moisture or a field reading. This monthly mean uses {climate.rootWetnessValidDays}/{climate.rootWetnessExpectedDays} valid daily values and is withheld below 80% coverage. Matched-month 2001–2020 MERRA-2 climatology: {climate.rootWetnessNormal?.toFixed(2)??'unavailable'} (shown only when recent-month coverage passes 80%). Separate from the 9 km SMAP browse layer and field tests. Paired rain/temperature coverage: {climate.validDays}/{climate.expectedDays} UTC days ({Math.round(climate.validDays/climate.expectedDays*100)}%). Complete FAO-56 ET₀ inputs: {climate.etoValidDays}/{climate.etoCandidateDays} paired days; the rain − ET₀ balance uses only those same dates{climate.etoCandidateDays>0&&climate.etoValidDays<climate.etoCandidateDays*.8? ' (balance withheld below 80% coverage)':''}. Dry spell = consecutive UTC days with &lt;1 mm rain. GPM IMERG is ~10 km; recent precipitation may mix Late and Final Run values. NASA advises ending precipitation trend analysis 3.5 months before near-real-time. This 12-month view is for recent-condition screening, not an archive trend. Other climate layers are coarser. ET₀ is standard-grass demand, not field irrigation need.</>:'NASA POWER has not returned valid data for these coordinates. Values remain unavailable; weather-driven ranking terms are omitted.'}</div></details></div><PowerIcasaExport coordinates={climateLocation} endDate={climate.periodEnd} enabled={live}/><PowerStationCheck climate={climate} enabled={live}/><div className="source-foot"><Satellite size={13}/><span>NASA POWER · FAO-56 ET₀ estimate + climatology</span><a href="https://power.larc.nasa.gov/docs/services/api/temporal/daily/" target="_blank" rel="noreferrer">POWER API <ArrowUpRight size={11}/></a><a href="https://www.fao.org/4/x0490e/x0490e06.htm" target="_blank" rel="noreferrer">ET₀ method <ArrowUpRight size={11}/></a><a href="https://power.larc.nasa.gov/docs/methodology/data/sources/" target="_blank" rel="noreferrer">IMERG source timing <ArrowUpRight size={11}/></a><a href="https://gs6101-gmao.gsfc.nasa.gov/gmao-products/merra-2/faq_merra-2/" target="_blank" rel="noreferrer">GWETROOT definition <ArrowUpRight size={11}/></a></div>
          </div>
        </section>
        <SatelliteWorkspace mapLayer={mapLayer} setMapLayer={setMapLayer} mapPickMode={mapPickMode} setMapPickMode={setMapPickMode} fieldCoordinates={fieldCoordinates} selectMapLocation={selectMapLocation} gibsMonthDates={gibsMonthDates} gibsMonthIndex={gibsMonthIndex} setGibsMonthIndex={setGibsMonthIndex} gibsTimelineStatus={gibsTimelineStatus} mapObservationDate={mapObservationDate} gibsLayerDateStatus={gibsLayerDateStatus} hlsStatus={hlsStatus} hlsPointSample={hlsPointSample} fieldBoundary={fieldBoundary} hlsFieldSample={hlsFieldSample} hlsFieldStatus={hlsFieldStatus} onBoundaryChange={selectFieldBoundary} onSampleBoundary={sampleFieldBoundary} hlsCatalog={hlsCatalog} hlsCatalogStatus={hlsCatalogStatus} nexHorizon={nexHorizon} nexStatus={nexStatus} nisarCoverage={nisarCoverage} nisarStatus={nisarStatus} ecostressCoverage={ecostressCoverage} ecostressStatus={ecostressStatus} regionalEvents={regionalEvents} regionalStatus={regionalStatus} regionalMatchedCount={regionalMatchedCount} regionalResponseAtQueryLimit={regionalResponseAtQueryLimit} smapCollection={smapCollection} climate={climate}/>
        <footer className="footer"><span>FIELD<span className="footer-dot">·</span>SHIFT <i>Built for resilient farms</i></span><span>*Days with under 1 mm precipitation <b>NASA EARTH OBSERVATIONS</b> · Independent project</span></footer>
      </div>
    </main>
  </div>
}

export default App



