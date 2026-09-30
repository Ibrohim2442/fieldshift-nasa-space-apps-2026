import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const latitude = 41.3
const longitude = 69.24
const startYear = 2001
const endYear = new Date().getUTCFullYear() - 1
const query = new URLSearchParams({
  parameters: 'PRECTOTCORR,T2M',
  community: 'AG',
  longitude: String(longitude),
  latitude: String(latitude),
  start: String(startYear),
  end: String(endYear),
  format: 'JSON',
})
const sourceUrl = `https://power.larc.nasa.gov/api/temporal/monthly/point?${query}`
const response = await fetch(sourceUrl, {
  signal: AbortSignal.timeout(30_000),
  headers: { Accept: 'application/json' },
})
const responseText = await response.text()
if (!response.ok) throw new Error(`NASA POWER returned HTTP ${response.status}.`)
if (responseText.length > 1_000_000) throw new Error('NASA POWER monthly response exceeded the 1 MB capture limit.')
const data = JSON.parse(responseText)
if (data?.messages?.length) throw new Error(`NASA POWER returned messages: ${JSON.stringify(data.messages)}`)
if (data?.parameters?.PRECTOTCORR?.units !== 'mm/day' || data?.parameters?.T2M?.units !== 'C') {
  throw new Error('NASA POWER returned unexpected or missing units.')
}
const rain = data?.properties?.parameter?.PRECTOTCORR
const temperature = data?.properties?.parameter?.T2M
if (!rain || !temperature || typeof rain !== 'object' || typeof temperature !== 'object') {
  throw new Error('NASA POWER did not return both monthly parameter series.')
}
const expectedYears = endYear - startYear + 1
const countPeriods = series => {
  const keys = Object.keys(series)
  const monthly = keys.filter(key => /^\d{4}(0[1-9]|1[0-2])$/.test(key)).length
  const annual = keys.filter(key => /^\d{4}13$/.test(key)).length
  const unexpected = keys.length - monthly - annual
  return { monthly, annual, unexpected, total: keys.length }
}
const rainPeriods = countPeriods(rain)
const temperaturePeriods = countPeriods(temperature)
for (const [name, counts] of [['PRECTOTCORR', rainPeriods], ['T2M', temperaturePeriods]]) {
  if (counts.monthly !== expectedYears * 12 || counts.annual !== expectedYears || counts.unexpected !== 0) {
    throw new Error(`${name} period keys were unexpected: ${JSON.stringify(counts)}.`)
  }
}

const capture = {
  capturedAtUtc: new Date().toISOString(),
  source: 'NASA POWER Agroclimatology Monthly API',
  sourceUrl,
  request: { latitude, longitude, startYear, endYear, parameters: ['PRECTOTCORR', 'T2M'], community: 'AG', format: 'JSON' },
  responseStatus: response.status,
  responseBytes: Buffer.byteLength(responseText),
  periodValueCount: { PRECTOTCORR: rainPeriods, T2M: temperaturePeriods },
  units: { PRECTOTCORR: data.parameters.PRECTOTCORR.units, T2M: data.parameters.T2M.units },
  response: data,
}
const outputPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'power-monthly-demo-capture-2026-09-30.json')
await fs.writeFile(outputPath, `${JSON.stringify(capture, null, 2)}\n`, 'utf8')
console.log(JSON.stringify({ outputPath, capturedAtUtc: capture.capturedAtUtc, responseStatus: capture.responseStatus, responseBytes: capture.responseBytes, periodValueCount: capture.periodValueCount }, null, 2))
