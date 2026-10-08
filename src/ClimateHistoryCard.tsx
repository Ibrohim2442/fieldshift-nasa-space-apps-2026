import { TrendingDown, TrendingUp } from 'lucide-react'
import type { PowerClimateHistory } from './lib/powerHistory'

type Status = 'loading' | 'ready' | 'archive' | 'unavailable' | 'invalid-location'

function signed(value: number, precision: number) {
  return `${value > 0 ? '+' : ''}${value.toFixed(precision)}`
}

export function ClimateHistoryCard({ data, status, error }: { data: PowerClimateHistory | null; status: Status; error: string }) {
  if ((status !== 'ready' && status !== 'archive') || !data) {
    const message = status === 'loading' ? 'Loading NASA POWER annual history…'
      : status === 'invalid-location' ? 'Enter valid coordinates to load the historical comparison.'
        : error || 'NASA POWER historical climate is unavailable.'
    return <section className="climate-history-card" aria-live="polite">
      <div className="climate-history-heading"><div><span>NASA POWER · MONTHLY ARCHIVE</span><h4>Long-term climate context</h4></div><b className={`history-state ${status}`}>{status === 'loading' ? 'LOADING' : status === 'invalid-location' ? 'LOCATION NEEDED' : 'UNAVAILABLE'}</b></div>
      <p className="climate-history-message">{message}</p>
    </section>
  }

  const years = data.years
  const precipitationReview = data.precipitationReview
  const flaggedYears = new Map(precipitationReview.flaggedYears.map(flag => [flag.year, flag]))
  const flaggedYearLabels = precipitationReview.flaggedYears.map(flag => flag.year).join(', ')
  const maxRain = Math.max(100, Math.ceil(Math.max(...years.map(point => point.precipitationMm)) / 100) * 100)
  const rainChart = { width: 420, height: 112, left: 34, right: 8, top: 8, bottom: 82 }
  const rainPlotWidth = rainChart.width - rainChart.left - rainChart.right
  const rainPlotHeight = rainChart.bottom - rainChart.top
  const yearSpan = data.endYear - data.startYear + 1
  const barWidth = Math.max(3, Math.min(9, rainPlotWidth / yearSpan * 0.62))
  const rainX = (year: number) => rainChart.left + (year - data.startYear + 0.5) * rainPlotWidth / yearSpan
  const rainY = (value: number) => rainChart.bottom - value / maxRain * rainPlotHeight

  const temperatures = years.map(point => point.meanTemperatureC)
  const temperatureMin = Math.floor((Math.min(...temperatures) - 0.5) * 2) / 2
  const temperatureMax = Math.ceil((Math.max(...temperatures) + 0.5) * 2) / 2
  const temperatureChart = { width: 420, height: 90, left: 34, right: 8, top: 8, bottom: 62 }
  const temperaturePlotWidth = temperatureChart.width - temperatureChart.left - temperatureChart.right
  const temperaturePlotHeight = temperatureChart.bottom - temperatureChart.top
  const temperatureX = (year: number) => temperatureChart.left + (year - data.startYear + 0.5) * temperaturePlotWidth / yearSpan
  const temperatureY = (value: number) => temperatureChart.bottom - (value - temperatureMin) / (temperatureMax - temperatureMin || 1) * temperaturePlotHeight
  const temperatureSegments: string[][] = []
  let activeTemperatureSegment: string[] = []
  years.forEach((point, index) => {
    if (index > 0 && point.year !== years[index - 1].year + 1) {
      if (activeTemperatureSegment.length > 1) temperatureSegments.push(activeTemperatureSegment)
      activeTemperatureSegment = []
    }
    activeTemperatureSegment.push(`${temperatureX(point.year)},${temperatureY(point.meanTemperatureC)}`)
  })
  if (activeTemperatureSegment.length > 1) temperatureSegments.push(activeTemperatureSegment)
  const labelIndexes = [...new Set([0, Math.floor((years.length - 1) / 2), years.length - 1])]
  const trendIcon = data.annualTemperatureTrendCPerDecade >= 0 ? <TrendingUp size={13}/> : <TrendingDown size={13}/>

  return <section className="climate-history-card" aria-label="Long-term NASA POWER climate history">
    <div className="climate-history-heading"><div><span>NASA POWER · MONTHLY ARCHIVE</span><h4>Long-term climate context</h4></div><b className={`history-state ${status}`}>{status === 'archive' ? 'VERIFIED SNAPSHOT' : `${data.startYear}-${data.endYear} · ${years.length} YEARS`}</b></div>
    {status === 'archive' && <p className="history-archive-note">NASA snapshot verified 29 Sep 2026 for the exact demo pin (41.300000, 69.240000). The current refresh did not return data; this is archived climate history, not current weather.</p>}
    <div className="history-trend-metrics">
      <div><span>DESCRIPTIVE RAINFALL SLOPE</span><b>{signed(data.annualRainfallTrendMmPerYear, 1)} <small>mm / yr</small></b></div>
      <div><span>DESCRIPTIVE TEMPERATURE SLOPE</span><b>{trendIcon}{signed(data.annualTemperatureTrendCPerDecade, 2)} <small>°C / decade</small></b></div>
    </div>
    <div className="history-chart-block">
      <div className="history-chart-label"><b>Annual precipitation</b><span>mm / year · GPM IMERG</span></div>
      <svg viewBox={`0 0 ${rainChart.width} ${rainChart.height}`} role="img" aria-label={`NASA POWER annual precipitation from ${data.startYear} to ${data.endYear}; vertical scale 0 to ${maxRain} millimeters${flaggedYearLabels ? `; potential review flags in ${flaggedYearLabels}` : ''}`}>
        {[0, 0.5, 1].map(fraction => { const value = maxRain * fraction, y = rainY(value); return <g key={fraction}><line x1={rainChart.left} y1={y} x2={rainChart.width - rainChart.right} y2={y} stroke="#e9eee7"/><text x={rainChart.left - 6} y={y + 3} textAnchor="end" fill="#89948a" fontSize="8">{Math.round(value)}</text></g> })}
        {years.map(point => { const x = rainX(point.year), y = rainY(point.precipitationMm), flag = flaggedYears.get(point.year); return <rect key={point.year} x={x - barWidth / 2} y={y} width={barWidth} height={rainChart.bottom - y} rx="1.5" fill={flag ? '#c77b45' : '#77a887'}><title>{`${point.year}: ${Math.round(point.precipitationMm)} mm · ${point.validMonths}/12 valid paired months${flag ? ` · potential review flag, modified z-score ${flag.modifiedZ > 0 ? '+' : ''}${flag.modifiedZ.toFixed(2)}` : ''}`}</title></rect> })}
        {labelIndexes.map(index => <text key={years[index].year} x={rainX(years[index].year)} y={rainChart.height - 8} textAnchor={index === 0 ? 'start' : index === years.length - 1 ? 'end' : 'middle'} fill="#89948a" fontSize="8">{years[index].year}</text>)}
      </svg>
    </div>
    {precipitationReview.status === 'assessed' && precipitationReview.flaggedYears.length > 0
      ? <div className="history-review-note" role="note">
        <b>Rainfall values to review: {precipitationReview.flaggedYears.map(flag => `${flag.year} (${Math.round(flag.precipitationMm)} mm)`).join(', ')}</b>
        <span>These years are unusual against the {precipitationReview.baselineStartYear}–{precipitationReview.baselineEndYear} median/MAD using an exploratory modified z-score above ±{precipitationReview.threshold} (baseline median {precipitationReview.baselineMedianMm?.toFixed(1)} mm; MAD {precipitationReview.baselineMadMm?.toFixed(1)} mm). This flags a value for checking; it does not show that the data are wrong. The values remain in the chart and slope. Compare with a nearby station and the <a href="https://power.larc.nasa.gov/docs/release-guide/" target="_blank" rel="noreferrer">NASA POWER release guide ↗</a> before interpreting the rainfall trend.</span>
      </div>
      : precipitationReview.status === 'assessed'
        ? <p className="history-review-quiet">No year crossed the exploratory rainfall review threshold against the {precipitationReview.baselineStartYear}–{precipitationReview.baselineEndYear} median/MAD.</p>
        : <p className="history-review-quiet">Rainfall review screen unavailable: the complete {precipitationReview.baselineStartYear}–{precipitationReview.baselineEndYear} baseline is not available or has zero spread.</p>}
    <div className="history-chart-block temperature">
      <div className="history-chart-label"><b>Annual mean temperature</b><span>°C · NASA POWER MERRA-2</span></div>
      <svg viewBox={`0 0 ${temperatureChart.width} ${temperatureChart.height}`} role="img" aria-label={`NASA POWER annual mean temperature from ${data.startYear} to ${data.endYear}; scale ${temperatureMin.toFixed(1)} to ${temperatureMax.toFixed(1)} degrees Celsius`}>
        {[0, 1].map(fraction => { const value = temperatureMin + (temperatureMax - temperatureMin) * fraction, y = temperatureY(value); return <g key={fraction}><line x1={temperatureChart.left} y1={y} x2={temperatureChart.width - temperatureChart.right} y2={y} stroke="#e9eee7"/><text x={temperatureChart.left - 6} y={y + 3} textAnchor="end" fill="#89948a" fontSize="8">{value.toFixed(1)}</text></g> })}
        {temperatureSegments.map((segment,index)=><polyline key={index} points={segment.join(' ')} fill="none" stroke="#ce8656" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>)}
        {years.map(point => <circle key={point.year} cx={temperatureX(point.year)} cy={temperatureY(point.meanTemperatureC)} r="2.2" fill="#ce8656"><title>{`${point.year}: ${point.meanTemperatureC.toFixed(2)} °C annual mean · ${point.validMonths}/12 valid paired months`}</title></circle>)}
        {labelIndexes.map(index => <text key={years[index].year} x={temperatureX(years[index].year)} y={temperatureChart.height - 5} textAnchor={index === 0 ? 'start' : index === years.length - 1 ? 'end' : 'middle'} fill="#89948a" fontSize="8">{years[index].year}</text>)}
      </svg>
    </div>
    <details className="history-method"><summary><span>Trend methods & data limits</span><small>How these figures are calculated</small></summary><p className="history-caveat">Rain totals are reconstructed from monthly mean daily precipitation; only complete years with all 12 valid paired months are included. The rainfall flag is an exploratory screen and is not a formal error test; annual precipitation can be skewed. These gridded retrospective series are not a farm weather station or climate attribution. Slopes are descriptive linear fits, with no significance test.</p></details>
    <a className="history-source" href={data.sourceUrl} target="_blank" rel="noreferrer">NASA POWER Monthly API ↗</a>
  </section>
}
