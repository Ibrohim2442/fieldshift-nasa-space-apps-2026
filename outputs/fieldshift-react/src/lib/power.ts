import { estimateReferenceEt0 } from './eto'
import { fetchJsonWithTimeout } from './http'

export type MonthlyRain = { month: string; rain: number; normal: number }
export type PowerDailyObservation = { date: string; precipitationMm: number; meanTemperatureC: number }
export type ClimateSnapshot = {
  rain: number
  temp: number
  dry: number
  longestDrySpellDays: number
  monthly: MonthlyRain[]
  rootWetness: number | null
  rootWetnessNormal: number | null
  rootWetnessMonth: string
  rootWetnessValidDays: number
  rootWetnessExpectedDays: number
  rootWetnessNormalAvailable: boolean
  normalRain: number | null
  rainReferenceDifferencePct: number | null
  tempAnomaly: number | null
  heatDays: number | null
  vpd: number | null
  gdd: number
  solar: number | null
  etoDaily: number | null
  etoMatchedRainMm: number | null
  waterBalance: number | null
  etoValidDays: number
  etoCandidateDays: number
  baselineAvailable: boolean
  periodStart: string
  periodEnd: string
  validDays: number
  expectedDays: number
  dailyObservations: PowerDailyObservation[]
}

export const emptyClimate: ClimateSnapshot = {
  rain: 0, temp: 0, dry: 0, longestDrySpellDays: 0, monthly: [], rootWetness: null, rootWetnessNormal: null,
  rootWetnessValidDays: 0, rootWetnessExpectedDays: 0, rootWetnessNormalAvailable: false,
  rootWetnessMonth: '', normalRain: null, rainReferenceDifferencePct: null,
  tempAnomaly: null, heatDays: null, vpd: null, gdd: 0, solar: null, etoDaily: null,
  etoMatchedRainMm: null, waterBalance: null, etoValidDays: 0, etoCandidateDays: 0,
  baselineAvailable: false, periodStart: '', periodEnd: '', validDays: 0, expectedDays: 0, dailyObservations: [],
}

const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const climatologyMonthNames = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
type ParameterSeries = Record<string, Record<string, number>>
type PowerResponse = {
  properties?: { parameter?: ParameterSeries }
  parameters?: Record<string, { units?: string }>
  header?: { range?: string }
  messages?: string[]
}
const valid = (value: number | undefined): value is number => Number.isFinite(value) && value! > -900
const climateCache = new Map<string, { savedAt: number; value: ClimateSnapshot }>()
const cacheTtlMs = 6 * 60 * 60 * 1000
const maxClimateCacheEntries = 100

function cacheClimate(key: string, value: ClimateSnapshot) {
  climateCache.delete(key)
  climateCache.set(key, { savedAt: Date.now(), value })
  while (climateCache.size > maxClimateCacheEntries) {
    const oldest = climateCache.keys().next().value
    if (oldest === undefined) break
    climateCache.delete(oldest)
  }
}

function coordinateIsValid(latitude: number, longitude: number) {
  return Number.isFinite(latitude) && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180
}

function hasCompleteMonthlyNormals(normals: ParameterSeries | undefined) {
  const precipitation = normals?.PRECTOTCORR
  const temperature = normals?.T2M
  return Boolean(precipitation && temperature && climatologyMonthNames.every(month => {
    const rain = precipitation[month]
    const temp = temperature[month]
    return valid(rain) && rain >= 0 && valid(temp) && temp >= -90 && temp <= 65
  }))
}

function getParameterSeries(response: PowerResponse | null, parameter: string, expectedUnit: string) {
  if (response?.parameters?.[parameter]?.units !== expectedUnit) return undefined
  return response.properties?.parameter?.[parameter]
}

/** NASA POWER daily data over the previous 12 complete calendar months. */
export async function fetchPowerClimate(latitude: number, longitude: number, signal?: AbortSignal): Promise<ClimateSnapshot> {
  if (!coordinateIsValid(latitude,longitude)) throw new Error('Enter valid latitude and longitude coordinates.')
  // Keep nearby farms distinct in the browser cache; do not round to POWER's grid.
  const cacheKey = `${latitude.toFixed(6)},${longitude.toFixed(6)}`
  const cached = climateCache.get(cacheKey)
  if (cached && Date.now() - cached.savedAt < cacheTtlMs) {
    climateCache.delete(cacheKey); climateCache.set(cacheKey, cached)
    return cached.value
  }
  if (cached) climateCache.delete(cacheKey)
  const now = new Date()
  const end = new Date(now.getFullYear(), now.getMonth(), 0)
  const start = new Date(end.getFullYear() - 1, end.getMonth() + 1, 1)
  const formatDate = (date: Date) => `${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}`
  const startKey=formatDate(start), endKey=formatDate(end)
  const expectedDays=Math.round((Date.UTC(end.getFullYear(),end.getMonth(),end.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86_400_000)+1
  // POWER Daily defaults to Local Solar Time; pin UTC so report dates are unambiguous.
  const query = new URLSearchParams({ community:'AG', longitude:String(longitude), latitude:String(latitude), format:'JSON', 'time-standard':'UTC' })
  const parameters = 'PRECTOTCORR,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN,PS,GWETROOT'
  const dailyUrl = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=${parameters}&${query}&start=${formatDate(start)}&end=${formatDate(end)}`
  const normalUrl = `https://power.larc.nasa.gov/api/temporal/climatology/point?parameters=PRECTOTCORR,T2M,GWETROOT&${query}`
  const [dailyResult, normalResult] = await Promise.all([
    fetchJsonWithTimeout(dailyUrl,{signal},25_000,'NASA POWER daily data request timed out.'),
    fetchJsonWithTimeout(normalUrl,{signal},15_000,'NASA POWER climatology request timed out.').catch(()=>null),
  ])
  const dailyResponse=dailyResult.response
  if (!dailyResponse.ok) throw new Error('NASA POWER is temporarily unavailable.')
  const daily=dailyResult.body as PowerResponse
  const normalCandidate=normalResult?.response.ok?normalResult.body as PowerResponse:null
  // POWER includes an informational message for its standard 2001–2020
  // climatology response. Validate the declared range, units, and all 12
  // monthly values below instead of treating every message as an error.
  const normal=normalCandidate
    &&normalCandidate.header?.range?.includes('January 2001 - December 2020')?normalCandidate:null
  const precipitation=getParameterSeries(daily,'PRECTOTCORR','mm/day')
  const temperature=getParameterSeries(daily,'T2M','C')
  if (!precipitation || !temperature) throw new Error('NASA POWER returned missing core parameters or unexpected units; climate values were not calculated.')
  const maximum=getParameterSeries(daily,'T2M_MAX','C')||{}, minimum=getParameterSeries(daily,'T2M_MIN','C')||{}, humidity=getParameterSeries(daily,'RH2M','%')||{}, wind=getParameterSeries(daily,'WS2M','m/s')||{}, solar=getParameterSeries(daily,'ALLSKY_SFC_SW_DWN','MJ/m^2/day')||{}, pressure=getParameterSeries(daily,'PS','kPa')||{}, rootWetnessSeries=getParameterSeries(daily,'GWETROOT','1')||{}
  const days=Object.entries(precipitation).filter(([date,rain])=>
    /^\d{8}$/.test(date)&&date>=startKey&&date<=endKey&&valid(rain)&&rain>=0
      &&valid(temperature[date])&&temperature[date]>=-80&&temperature[date]<=65)
  if(days.length<300) throw new Error('NASA POWER returned too few valid days for a 12-month comparison.')
  // Reset across missing calendar dates so an API gap never becomes a longer dry spell.
  let longestDrySpellDays=0, currentDrySpellDays=0, previousDayMs:number|null=null
  for (const [date,rain] of [...days].sort(([a],[b])=>a.localeCompare(b))) {
    const dayMs=Date.UTC(Number(date.slice(0,4)),Number(date.slice(4,6))-1,Number(date.slice(6,8)))
    if (previousDayMs===null || dayMs!==previousDayMs+86_400_000) currentDrySpellDays=0
    currentDrySpellDays=rain<1?currentDrySpellDays+1:0
    longestDrySpellDays=Math.max(longestDrySpellDays,currentDrySpellDays)
    previousDayMs=dayMs
  }
  const wetnessByMonth=new Map<string,{sum:number;count:number}>()
  for(const [date,value] of Object.entries(rootWetnessSeries).filter(([date,value])=>/^\d{8}$/.test(date)&&date>=startKey&&date<=endKey&&valid(value)&&value>=0&&value<=1)){
    const key=date.slice(0,6)
    const bucket=wetnessByMonth.get(key)||{sum:0,count:0}
    bucket.sum+=value;bucket.count++;wetnessByMonth.set(key,bucket)
  }
  const wetnessNormals=getParameterSeries(normal,'GWETROOT','1')
  const latestWetness=wetnessByMonth.get(formatDate(end).slice(0,6))
  const latestWetnessNormal=wetnessNormals?.[climatologyMonthNames[end.getMonth()]]
  const rootWetnessValidDays=latestWetness?.count??0
  const rootWetnessExpectedDays=end.getDate()
  const rootWetnessNormalAvailable=rootWetnessValidDays>=rootWetnessExpectedDays*.8
  const rootWetness=rootWetnessNormalAvailable&&latestWetness?latestWetness.sum/rootWetnessValidDays:null
  // Do not show a normal-minus-recent comparison unless the recent monthly mean passed the same coverage gate.
  const rootWetnessNormal=rootWetnessNormalAvailable&&valid(latestWetnessNormal)&&latestWetnessNormal>=0&&latestWetnessNormal<=1?latestWetnessNormal:null
  const totalsByMonth=new Map<number,{rain:number;days:number;temperature:number}>()
  for(const [date,rain] of days){
    const month=Number(date.slice(4,6))-1
    const bucket=totalsByMonth.get(month)||{rain:0,days:0,temperature:0}
    bucket.rain+=rain;bucket.days++;bucket.temperature+=temperature[date]
    totalsByMonth.set(month,bucket)
  }
  const normals:ParameterSeries|undefined=normal?{
    ...(getParameterSeries(normal,'PRECTOTCORR','mm/day')?{PRECTOTCORR:getParameterSeries(normal,'PRECTOTCORR','mm/day')}:{}),
    ...(getParameterSeries(normal,'T2M','C')?{T2M:getParameterSeries(normal,'T2M','C')}:{}),
  }:undefined
  const baselineAvailable=hasCompleteMonthlyNormals(normals)
  const monthly:MonthlyRain[]=[...totalsByMonth].map(([month,value])=>({
    month:monthNames[month],rain:Math.round(value.rain),
    normal:baselineAvailable?Math.round(normals!.PRECTOTCORR[climatologyMonthNames[month]]*value.days):0,
  }))
  const rain=days.reduce((sum,[,value])=>sum+value,0)
  const normalRain=baselineAvailable?monthly.reduce((sum,value)=>sum+value.normal,0):null
  const validPressures=days.map(([date])=>pressure[date]).filter(value=>valid(value)&&value>=10&&value<=120)
  const meanPressure=validPressures.reduce((sum,value)=>sum+value,0)/Math.max(1,validPressures.length)
  const inferredElevation=44330*(1-Math.pow(meanPressure/101.3,1/5.255))
  const et0Rows=days.flatMap(([date,precipitationMm])=>{
    const et0Mm=estimateReferenceEt0({
      date,tempMean:temperature[date],tempMax:maximum[date],tempMin:minimum[date],relativeHumidity:humidity[date],wind2m:wind[date],solarRadiation:solar[date],surfacePressure:pressure[date],
    },latitude,inferredElevation)
    return et0Mm===null?[]:[{precipitationMm,et0Mm}]
  })
  const etoValidDays=et0Rows.length
  const etoCandidateDays=days.length
  const etoCoverageSufficient=etoValidDays>=etoCandidateDays*.8
  const etoDaily=etoCoverageSufficient?et0Rows.reduce((sum,row)=>sum+row.et0Mm,0)/etoValidDays:null
  const etoMatchedRainMm=etoCoverageSufficient?et0Rows.reduce((sum,row)=>sum+row.precipitationMm,0):null
  const waterBalance=etoCoverageSufficient?et0Rows.reduce((sum,row)=>sum+row.precipitationMm-row.et0Mm,0):null
  const vpdRows=days.map(([date])=>{
    const rh=humidity[date],temp=temperature[date]
    return valid(rh)&&rh>=0&&rh<=100?0.6108*Math.exp(17.27*temp/(temp+237.3))*(1-rh/100):null
  }).filter((value):value is number=>value!==null)
  const heatRows=days.map(([date])=>valid(maximum[date])?maximum[date]:null).filter((value):value is number=>value!==null)
  const gdd=days.reduce((sum,[date])=>{
    const max=valid(maximum[date])?maximum[date]:temperature[date]
    const min=valid(minimum[date])?minimum[date]:temperature[date]
    return sum+Math.max(0,(max+min)/2-10)
  },0)
  const temperatureAnomaly=baselineAvailable?[...totalsByMonth].reduce((sum,[month,value])=>sum+(value.temperature/value.days-normals!.T2M[climatologyMonthNames[month]])*value.days,0)/days.length:null
  const solarRows=days.map(([date])=>solar[date]).filter(valid)
  // This is a product contrast: recent daily rain is GPM IMERG (~0.1°),
  // while the 2001–2020 climatology reference is MERRA-2 (~0.5°).
  // Do not describe the percentage as a same-product rainfall anomaly.
  const result: ClimateSnapshot = {
    rain,temp:days.reduce((sum,[date])=>sum+temperature[date],0)/days.length,
    dry:days.filter(([,value])=>value<1).length,longestDrySpellDays,monthly,rootWetness,rootWetnessNormal,rootWetnessValidDays,rootWetnessExpectedDays,rootWetnessNormalAvailable,
    rootWetnessMonth:`${monthNames[end.getMonth()]} ${end.getFullYear()}`,normalRain,
    rainReferenceDifferencePct:normalRain&&normalRain>0?(rain-normalRain)/normalRain*100:null,
    tempAnomaly:temperatureAnomaly,
    heatDays:heatRows.length>=days.length*.8?heatRows.filter(value=>value>=35).length:null,
    vpd:vpdRows.length>=days.length*.8?vpdRows.reduce((sum,value)=>sum+value,0)/vpdRows.length:null,gdd,
    solar:solarRows.length>=days.length*.8?solarRows.reduce((sum,value)=>sum+Math.max(0,value),0)/solarRows.length:null,
    etoDaily,etoMatchedRainMm,waterBalance,etoValidDays,etoCandidateDays,baselineAvailable,
    periodStart:startKey,periodEnd:endKey,validDays:days.length,expectedDays,
    dailyObservations:days.filter(([date,precipitationMm])=>/^\d{8}$/.test(date)&&precipitationMm>=0&&temperature[date]>=-80&&temperature[date]<=65).map(([date,precipitationMm])=>({
      date:`${date.slice(0,4)}-${date.slice(4,6)}-${date.slice(6,8)}`,
      precipitationMm,meanTemperatureC:temperature[date],
    })),
  }
  cacheClimate(cacheKey,result)
  return result
}
