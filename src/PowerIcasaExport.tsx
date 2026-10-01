import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDownToLine, CloudDownload } from 'lucide-react'

type Coordinates = { latitude: number; longitude: number } | null
type RangeYears = 1 | 5 | 10
type ExportStatus = 'idle' | 'loading' | 'ready' | 'error'
const maxResponseBytes = 5_000_000

async function readBoundedText(response: Response, signal: AbortSignal) {
  if (!response.body) {
    const body = await response.text()
    if (new TextEncoder().encode(body).byteLength > maxResponseBytes) throw new Error('The ICASA response exceeded the 5 MB safety limit.')
    return body
  }
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  const parts: string[] = []
  let totalBytes = 0
  try {
    while (true) {
      if (signal.aborted) throw new DOMException('The request was cancelled.', 'AbortError')
      const { value, done } = await reader.read()
      if (done) break
      totalBytes += value.byteLength
      if (totalBytes > maxResponseBytes) {
        await reader.cancel()
        throw new Error('The ICASA response exceeded the 5 MB safety limit.')
      }
      parts.push(decoder.decode(value, { stream: true }))
    }
    parts.push(decoder.decode())
    return parts.join('')
  } finally {
    reader.releaseLock()
  }
}

function toPowerDate(value: Date) {
  return `${value.getUTCFullYear()}${String(value.getUTCMonth() + 1).padStart(2, '0')}${String(value.getUTCDate()).padStart(2, '0')}`
}

function toIsoDate(value: Date) {
  return `${value.getUTCFullYear()}-${String(value.getUTCMonth() + 1).padStart(2, '0')}-${String(value.getUTCDate()).padStart(2, '0')}`
}

function subtractWholeYearsInclusive(endDate: string, years: RangeYears) {
  if (!/^\d{8}$/.test(endDate)) return null
  const year = Number(endDate.slice(0, 4)), month = Number(endDate.slice(4, 6)), day = Number(endDate.slice(6, 8))
  const end = new Date(Date.UTC(year, month - 1, day))
  if (end.getUTCFullYear() !== year || end.getUTCMonth() !== month - 1 || end.getUTCDate() !== day) return null
  const start = new Date(Date.UTC(year - years, month - 1, day))
  start.setUTCDate(start.getUTCDate() + 1)
  return { start, end }
}

export default function PowerIcasaExport({ coordinates, endDate, enabled }: { coordinates: Coordinates; endDate: string; enabled: boolean }) {
  const [years, setYears] = useState<RangeYears>(1)
  const [status, setStatus] = useState<ExportStatus>('idle')
  const [message, setMessage] = useState('')
  const request = useRef<AbortController | null>(null)
  const range = useMemo(() => subtractWholeYearsInclusive(endDate, years), [endDate, years])

  useEffect(() => {
    request.current?.abort()
    request.current = null
    setStatus('idle')
    setMessage('')
  }, [coordinates?.latitude, coordinates?.longitude, endDate, enabled])
  useEffect(() => () => request.current?.abort(), [])

  async function exportWeather() {
    if (!coordinates || !range || !enabled) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    const timeout = window.setTimeout(() => controller.abort(), 45_000)
    setStatus('loading')
    setMessage(`Requesting ${years} year${years === 1 ? '' : 's'} from NASA POWER…`)
    try {
      const params = new URLSearchParams({
        community: 'AG', format: 'ICASA', parameters: 'T2M',
        latitude: String(coordinates.latitude), longitude: String(coordinates.longitude),
        start: toPowerDate(range.start), end: toPowerDate(range.end),
      })
      const response = await fetch(`https://power.larc.nasa.gov/api/temporal/daily/point?${params}`, { signal: controller.signal })
      const body = await readBoundedText(response, controller.signal)
      if (!response.ok) throw new Error(response.status === 429 ? 'NASA POWER is busy. Wait a little and try once more.' : `NASA POWER returned HTTP ${response.status}.`)
      const lines = body.split(/\r?\n/)
      const dayRows = lines.filter(line => /^\d{7}\s/.test(line)).length
      const expectedDays = Math.floor((range.end.getTime() - range.start.getTime()) / 86_400_000) + 1
      if (!body.trimStart().startsWith('$WEATHER DATA: NASA') || !/@\s+DATE\b/.test(body) || !/\bT2M\b/.test(body)) {
        throw new Error('NASA POWER did not return the expected ICASA weather-file format.')
      }
      if (dayRows < Math.floor(expectedDays * 0.8)) {
        throw new Error(`NASA POWER returned ${dayRows} daily rows for a ${expectedDays}-day request. Try a shorter period or check service availability.`)
      }
      const filename = `FieldShift_NASA_POWER_AG_${coordinates.latitude.toFixed(3)}_${coordinates.longitude.toFixed(3)}_${toIsoDate(range.start)}_${toIsoDate(range.end)}.WTH`
      const objectUrl = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000)
      setStatus('ready')
      setMessage(`Saved ${dayRows.toLocaleString()} NASA POWER daily rows · ${toIsoDate(range.start)}–${toIsoDate(range.end)}.`)
    } catch (error) {
      if (request.current !== controller) return
      if (controller.signal.aborted) {
        setStatus('error')
        setMessage('NASA POWER took too long. Try a shorter period or export again later.')
      } else {
        setStatus('error')
        setMessage(error instanceof Error ? error.message : 'Could not create the NASA POWER ICASA file.')
      }
    } finally {
      window.clearTimeout(timeout)
      if (request.current === controller) request.current = null
    }
  }

  return <section className="icasa-export" aria-labelledby="icasa-export-title">
    <div className="icasa-export-heading">
      <span className="icasa-export-icon"><CloudDownload size={14}/></span>
      <div><b id="icasa-export-title">Take NASA weather into crop-model workflows</b><span>POWER Agroclimatology · ICASA daily weather file</span></div>
    </div>
    <div className="icasa-export-controls">
      <label>History
        <select aria-label="ICASA weather history period" value={years} onChange={event => setYears(Number(event.target.value) as RangeYears)}>
          <option value={1}>1 year</option><option value={5}>5 years</option><option value={10}>10 years</option>
        </select>
      </label>
      <button type="button" onClick={() => void exportWeather()} disabled={!enabled || !coordinates || !range || status === 'loading'}>
        <ArrowDownToLine size={12}/>{status === 'loading' ? 'Requesting…' : 'Download ICASA .WTH'}
      </button>
    </div>
    {range && <span className="icasa-period">{toIsoDate(range.start)} → {toIsoDate(range.end)} · coordinates from the loaded field</span>}
    {message && <p className={`icasa-message ${status}`} role={status === 'error' ? 'alert' : 'status'}>{message}</p>}
    {!enabled && <span className="icasa-unavailable">Load NASA POWER climate for a field first.</span>}
    <p className="icasa-caveat">NASA POWER formats ICASA files in Local Solar Time (LST), while the dashboard summaries use UTC. File generation sends one bounded request directly to NASA POWER; ICASA fields are for model input and still need locally checked crop, soil, and management settings. <a href="https://power.larc.nasa.gov/docs/services/api/temporal/daily/" target="_blank" rel="noreferrer">NASA format notes</a>.</p>
  </section>
}
