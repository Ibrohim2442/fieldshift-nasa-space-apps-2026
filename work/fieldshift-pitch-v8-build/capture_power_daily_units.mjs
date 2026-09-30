import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const outputDir = path.dirname(fileURLToPath(import.meta.url))
const query = new URLSearchParams({
  parameters: 'PRECTOTCORR,T2M,T2M_MAX,T2M_MIN,RH2M,WS2M,ALLSKY_SFC_SW_DWN,PS,GWETROOT',
  community: 'AG', longitude: '69.24', latitude: '41.3', start: '20250801', end: '20250803',
  format: 'JSON', 'time-standard': 'UTC',
})
const url = `https://power.larc.nasa.gov/api/temporal/daily/point?${query}`
const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(30_000) })
if (!response.ok) throw new Error(`NASA POWER Daily returned HTTP ${response.status}.`)
const body = await response.json()
if (body.messages?.length) throw new Error(`NASA POWER returned messages: ${body.messages.join('; ')}`)
const expected = {
  PRECTOTCORR: 'mm/day', T2M: 'C', T2M_MAX: 'C', T2M_MIN: 'C', RH2M: '%', WS2M: 'm/s',
  ALLSKY_SFC_SW_DWN: 'MJ/m^2/day', PS: 'kPa', GWETROOT: '1',
}
for (const [parameter, unit] of Object.entries(expected)) {
  if (body.parameters?.[parameter]?.units !== unit) {
    throw new Error(`${parameter} units changed: expected ${unit}, received ${body.parameters?.[parameter]?.units ?? 'missing'}.`)
  }
}
const archive = {
  capturedAt: new Date().toISOString(),
  sourceUrl: url,
  httpStatus: response.status,
  api: body.header?.api,
  source: body.header?.sources,
  timeStandard: body.header?.time_standard,
  fillValue: body.header?.fill_value,
  start: body.header?.start,
  end: body.header?.end,
  messages: body.messages ?? [],
  parameters: body.parameters,
  values: body.properties?.parameter,
  validation: 'All returned parameter units match the explicitly expected NASA POWER API units.',
}
const outputPath = path.join(outputDir, 'power-daily-units-capture-2026-09-30.json')
await fs.writeFile(outputPath, `${JSON.stringify(archive, null, 2)}\n`)
console.log(JSON.stringify({ outputPath, httpStatus: response.status, api: archive.api, units: Object.fromEntries(Object.entries(body.parameters).map(([name, metadata]) => [name, metadata.units])) }, null, 2))
