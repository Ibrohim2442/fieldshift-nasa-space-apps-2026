import { useMemo, useState } from 'react'
import { Activity, Download, ShieldCheck, Upload } from 'lucide-react'
import type { ClimateSnapshot, PowerDailyObservation } from './lib/power'

type StationObservation = { date: string; precipitationMm: number; meanTemperatureC: number }
type Metric = { bias: number; mae: number; rmse: number }

const template = 'date,precipitation_mm,mean_temperature_c\n2026-01-01,0.0,4.2\n2026-01-02,1.6,3.8\n'
const maxFileBytes = 2 * 1024 * 1024
const maxRows = 5000

function parseCsvLine(line: string): string[] {
  const cells: string[] = []
  let value = '', quoted = false, closedQuote = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') { value += '"'; i++ }
      else if (char === '"') { quoted = false; closedQuote = true }
      else value += char
    } else if (char === ',') {
      cells.push(value.trim()); value = ''; closedQuote = false
    } else if (char === '"' && value.length === 0 && !closedQuote) quoted = true
    else if (closedQuote && char.trim() !== '') throw new Error('CSV has text after a closing quote.')
    else value += char
  }
  if (quoted) throw new Error('CSV has an unclosed quoted field.')
  cells.push(value.trim())
  return cells
}

function parseDate(value: string): string | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const [, year, month, day] = match
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  return date.getUTCFullYear() === Number(year) && date.getUTCMonth() === Number(month) - 1 && date.getUTCDate() === Number(day)
    ? `${year}-${month}-${day}` : null
}

function parseStationCsv(contents: string): StationObservation[] {
  const lines = contents.replace(/^\uFEFF/, '').split(/\r?\n/).filter(line => line.trim())
  if (lines.length < 2) throw new Error('Add a header row and at least one daily observation.')
  if (lines.length - 1 > maxRows) throw new Error(`The file is limited to ${maxRows.toLocaleString()} data rows.`)
  const header = parseCsvLine(lines[0]).map(value => value.toLowerCase())
  const required = ['date', 'precipitation_mm', 'mean_temperature_c']
  const indices = required.map(name => header.indexOf(name))
  if (indices.some(index => index < 0) || new Set(indices).size !== required.length) {
    throw new Error('Required columns: date, precipitation_mm, mean_temperature_c. Use the CSV template.')
  }
  const rows: StationObservation[] = []
  const dates = new Set<string>()
  for (let index = 1; index < lines.length; index++) {
    const cells = parseCsvLine(lines[index])
    const date = parseDate(cells[indices[0]] ?? '')
    const rainText = cells[indices[1]]?.trim() ?? ''
    const temperatureText = cells[indices[2]]?.trim() ?? ''
    if (!rainText || !temperatureText) throw new Error(`Row ${index + 1}: precipitation and mean temperature are required.`)
    const precipitationMm = Number(rainText)
    const meanTemperatureC = Number(temperatureText)
    if (!date) throw new Error(`Row ${index + 1}: date must use a real YYYY-MM-DD calendar date.`)
    if (!Number.isFinite(precipitationMm) || precipitationMm < 0 || precipitationMm > 1000) {
      throw new Error(`Row ${index + 1}: precipitation must be 0–1000 mm/day.`)
    }
    if (!Number.isFinite(meanTemperatureC) || meanTemperatureC < -80 || meanTemperatureC > 65) {
      throw new Error(`Row ${index + 1}: mean temperature must be −80 to 65 °C.`)
    }
    if (dates.has(date)) throw new Error(`Row ${index + 1}: duplicate date ${date}.`)
    dates.add(date)
    rows.push({ date, precipitationMm, meanTemperatureC })
  }
  return rows
}

function summarizeMetric(pairs: Array<{ station: number; power: number }>): Metric | null {
  if (!pairs.length) return null
  const errors = pairs.map(pair => pair.station - pair.power)
  return {
    bias: errors.reduce((sum, value) => sum + value, 0) / errors.length,
    mae: errors.reduce((sum, value) => sum + Math.abs(value), 0) / errors.length,
    rmse: Math.sqrt(errors.reduce((sum, value) => sum + value * value, 0) / errors.length),
  }
}

function formatMetric(value: number, digits = 1) {
  return `${value > 0 ? '+' : ''}${value.toFixed(digits)}`
}

export default function PowerStationCheck({ climate, enabled }: { climate: ClimateSnapshot; enabled: boolean }) {
  const [observations, setObservations] = useState<StationObservation[]>([])
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const powerByDate = useMemo(() => new Map<string, PowerDailyObservation>(climate.dailyObservations.map(day => [day.date, day])), [climate.dailyObservations])
  const matched = useMemo(() => observations.flatMap(station => {
    const power = powerByDate.get(station.date)
    return power ? [{ station, power }] : []
  }), [observations, powerByDate])
  const rain = useMemo(() => summarizeMetric(matched.map(pair => ({ station: pair.station.precipitationMm, power: pair.power.precipitationMm }))), [matched])
  const temperature = useMemo(() => summarizeMetric(matched.map(pair => ({ station: pair.station.meanTemperatureC, power: pair.power.meanTemperatureC }))), [matched])

  async function loadFile(file?: File) {
    setError(''); setNotice('')
    if (!file) return
    if (file.size > maxFileBytes) { setObservations([]); setFileName(''); setError('CSV file exceeds the 2 MB limit.'); return }
    try {
      const parsed = parseStationCsv(await file.text())
      setObservations(parsed); setFileName(file.name)
      setNotice('Loaded locally in this browser. Raw station rows are not sent to FieldShift’s server, NASA, or AI.')
    } catch (issue) {
      setObservations([]); setFileName('')
      setError(issue instanceof Error ? issue.message : 'Could not read this CSV file.')
    }
  }

  return <section className="station-check" aria-labelledby="station-check-title">
    <div className="station-check-head">
      <div className="station-check-icon"><Activity size={14}/></div>
      <div><b id="station-check-title">Check POWER against a field station</b><span>Local validation · daily rain + mean temperature</span></div>
      <span className="station-local-tag"><ShieldCheck size={11}/> LOCAL ONLY</span>
    </div>
    <p className="station-check-copy">Compare matching daily records from a farmer’s station with NASA POWER. This helps show where gridded estimates and on-site readings agree or differ.</p>
    <div className="station-check-actions">
      <label className={`station-file ${!enabled ? 'disabled' : ''}`}><Upload size={12}/>{fileName ? 'Replace CSV' : 'Choose station CSV'}<input type="file" accept=".csv,text/csv" disabled={!enabled} onChange={event => { void loadFile(event.currentTarget.files?.[0]); event.currentTarget.value = '' }}/></label>
      <a className="station-template" href={`data:text/csv;charset=utf-8,${encodeURIComponent(template)}`} download="fieldshift-weather-station-template.csv"><Download size={12}/> CSV template</a>
      {fileName && <button className="station-clear" type="button" onClick={() => { setObservations([]); setFileName(''); setError(''); setNotice('Local station data cleared.') }}>Clear</button>}
    </div>
    {!enabled && <p className="station-state">Load a valid NASA POWER daily dataset for this location before comparing dates.</p>}
    {error && <p className="station-state error" role="alert">{error}</p>}
    {notice && <p className="station-state success">{notice}</p>}
    {observations.length > 0 && enabled && <>
      <div className="station-match"><b>{matched.length}</b><span>overlapping days</span><span className="station-filename">{fileName} · {observations.length} station rows</span></div>
      {matched.length > 0 ? <div className="station-metrics">
        {[{ label: 'Rain · mm/day', metric: rain }, { label: 'Mean temperature · °C', metric: temperature }].map(({ label, metric }) => <div className="station-metric" key={label}>
          <b>{label}</b>{metric && <div><span>Bias <strong>{formatMetric(metric.bias)}</strong></span><span>MAE <strong>{metric.mae.toFixed(1)}</strong></span><span>RMSE <strong>{metric.rmse.toFixed(1)}</strong></span></div>}
        </div>)}
      </div> : <p className="station-state">No dates overlap the current NASA POWER daily window.</p>}
      {matched.length > 0 && matched.length < 30 && <p className="station-state">Exploratory only: fewer than 30 matching days. Compare consistent UTC dates and check station units/quality.</p>}
      {matched.length >= 30 && <p className="station-state">Bias is station minus POWER. MAE and RMSE show average absolute and squared-error scale; they are not a verdict on either source.</p>}
    </>}
    <p className="station-caveat">NASA POWER values are gridded estimates; a point station measures local conditions. Differences can reflect spatial scale, timing, siting, or data quality. Compare like-for-like daily UTC dates and units. <a href="https://ntrs.nasa.gov/citations/20240008485" target="_blank" rel="noreferrer">NASA PRUVE validation context</a>.</p>
  </section>
}
