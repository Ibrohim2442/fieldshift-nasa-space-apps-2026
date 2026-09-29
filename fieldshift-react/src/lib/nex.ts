export type NexScenarioHorizon = { id:'ssp245'|'ssp585'; label:'SSP2-4.5'|'SSP5-8.5'; crossingYear:number|null }
export type NexClimateHorizon = {
  available: boolean
  scenarios: NexScenarioHorizon[]
  baseline: '1950–1979'
  gridResolutionDegrees: 0.25
  gridCellCenter: { latitude:number; longitude:number }
  models: ['GFDL-CM4','GISS-E2-1-G']
  source: string
}

/** Read NASA NEX-CMIP6's open climate-threshold COGs through the same-origin server. */
export async function fetchNexClimateHorizon(latitude:number,longitude:number,signal?:AbortSignal):Promise<NexClimateHorizon> {
  if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180) {
    throw new Error('Enter valid coordinates before sampling NASA climate scenarios.')
  }
  const query=new URLSearchParams({latitude:String(latitude),longitude:String(longitude)})
  const response=await fetch(`/api/nex-climate-horizon?${query}`,{signal})
  const body=await response.json()
  if(!response.ok) throw new Error(body.error||'NASA climate scenario sampling is unavailable.')
  if(typeof body.available!=='boolean'||!Array.isArray(body.scenarios)||body.scenarios.length!==2
    ||body.scenarios.some((item:NexScenarioHorizon)=>!item||!['ssp245','ssp585'].includes(item.id)
      ||!['SSP2-4.5','SSP5-8.5'].includes(item.label)
      ||(item.crossingYear!==null&&(!Number.isInteger(item.crossingYear)||item.crossingYear<1950||item.crossingYear>2150)))
    ||body.baseline!=='1950–1979'||body.gridResolutionDegrees!==0.25
    ||!body.gridCellCenter||typeof body.gridCellCenter.latitude!=='number'||typeof body.gridCellCenter.longitude!=='number'
    ||Math.abs(body.gridCellCenter.latitude)>90||Math.abs(body.gridCellCenter.longitude)>180
    ||!Array.isArray(body.models)||body.models.length!==2||body.models[0]!=='GFDL-CM4'||body.models[1]!=='GISS-E2-1-G'
    ||typeof body.source!=='string') {
    throw new Error('NASA returned an invalid climate scenario sample.')
  }
  return body as NexClimateHorizon
}
