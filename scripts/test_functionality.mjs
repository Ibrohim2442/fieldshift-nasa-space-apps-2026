import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import { createServer as createNetServer } from 'node:net'
import path from 'node:path'
import { PassThrough, Readable } from 'node:stream'
import { fileURLToPath, pathToFileURL } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(scriptDir, '..')
const reportDate = new Date().toISOString().slice(0, 10)
const ts = await import(pathToFileURL(path.join(appRoot, 'node_modules/typescript/lib/typescript.js')).href)

async function allocateLocalPort() {
  const probe = createNetServer()
  await new Promise((resolve, reject) => {
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', resolve)
  })
  const address = probe.address()
  if (!address || typeof address === 'string') {
    await new Promise(resolve => probe.close(resolve))
    throw new Error('Could not allocate an ephemeral local port for the Vite route check.')
  }
  const port = address.port
  await new Promise((resolve, reject) => probe.close(error => error ? reject(error) : resolve()))
  return port
}
const checks = []

async function importTypeScript(relativePath) {
  const source = await fs.readFile(path.join(appRoot, relativePath), 'utf8')
  const { outputText, diagnostics } = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    reportDiagnostics: true,
  })
  const errors = diagnostics.filter(item => item.category === ts.DiagnosticCategory.Error)
  assert.deepEqual(errors, [], `${relativePath} should transpile without errors`)
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`)
}

function responseCapture() {
  const output = { status: 0, headers: {}, body: '' }
  return {
    output,
    res: {
      headersSent: false,
      destroyed: false,
      writableEnded: false,
      writeHead(status, headers = {}) { output.status = status; output.headers = headers; this.headersSent = true },
      end(body) { output.body = String(body); this.writableEnded = true },
    },
  }
}

async function routeStatus(handler, method, url = '/', extra = {}) {
  const capture = responseCapture()
  await handler({ method, url, socket: { remoteAddress: 'functionality-test' }, ...extra }, capture.res)
  return { ...capture.output, body: JSON.parse(capture.output.body || 'null') }
}

const { parseCoordinates } = await importTypeScript('src/lib/coordinates.ts')
assert.deepEqual(parseCoordinates('0', '0'), { latitude: 0, longitude: 0 })
assert.deepEqual(parseCoordinates('-90', '180'), { latitude: -90, longitude: 180 })
for (const point of [['', '0'], ['0', ''], ['91', '0'], ['0', '181'], ['NaN', '1'], ['Infinity', '1']]) {
  assert.equal(parseCoordinates(...point), null, `Invalid coordinates must be rejected: ${point.join(',')}`)
}
checks.push('Coordinate parser: zero and geographic boundaries accepted; blank/out-of-range/non-finite rejected.')

const { downloadTextFile } = await importTypeScript('src/lib/download.ts')
const originalDownloadGlobals = {
  document: globalThis.document,
  window: globalThis.window,
  createObjectURL: URL.createObjectURL,
  revokeObjectURL: URL.revokeObjectURL,
}
const downloadEvidence = { blobs: [], createdUrls: [], appended: [], clicked: [], removed: [], timers: [], revoked: [] }
URL.createObjectURL = blob => {
  downloadEvidence.blobs.push(blob)
  const url = 'blob:fieldshift-' + downloadEvidence.blobs.length
  downloadEvidence.createdUrls.push(url)
  return url
}
URL.revokeObjectURL = url => downloadEvidence.revoked.push(url)
globalThis.document = {
  createElement(tag) {
    assert.equal(tag, 'a')
    return {
      style: {},
      href: '',
      download: '',
      click() { downloadEvidence.clicked.push({ href: this.href, download: this.download, appended: downloadEvidence.appended.includes(this) }) },
      remove() { downloadEvidence.removed.push(this) },
    }
  },
  body: { appendChild(link) { downloadEvidence.appended.push(link); return link } },
}
globalThis.window = { setTimeout(callback, delay) { downloadEvidence.timers.push({ callback, delay }); return downloadEvidence.timers.length } }
try {
  downloadTextFile('fieldshift-planning-brief.md', '# FieldShift', 'text/markdown;charset=utf-8')
  downloadTextFile('fieldshift-evidence.geojson', '{"type":"FeatureCollection","features":[]}', 'application/geo+json;charset=utf-8')
  assert.equal(downloadEvidence.clicked.length, 2)
  assert.ok(downloadEvidence.clicked.every(item => item.appended), 'Download anchors should be attached when clicked.')
  assert.deepEqual(downloadEvidence.clicked.map(item => item.download), ['fieldshift-planning-brief.md', 'fieldshift-evidence.geojson'])
  assert.equal(downloadEvidence.blobs[0].type, 'text/markdown;charset=utf-8')
  assert.equal(downloadEvidence.blobs[1].type, 'application/geo+json;charset=utf-8')
  assert.equal(await downloadEvidence.blobs[0].text(), '# FieldShift')
  assert.equal(await downloadEvidence.blobs[1].text(), '{"type":"FeatureCollection","features":[]}')
  assert.equal(downloadEvidence.removed.length, 2, 'Temporary anchors should be removed after the click.')
  assert.equal(downloadEvidence.revoked.length, 0, 'Object URLs must not be revoked in the click turn.')
  assert.deepEqual(downloadEvidence.timers.map(timer => timer.delay), [1_000, 1_000])
  for (const timer of downloadEvidence.timers) timer.callback()
  assert.deepEqual(downloadEvidence.revoked, downloadEvidence.createdUrls, 'Both object URLs should be revoked after the handoff delay.')
} finally {
  if (originalDownloadGlobals.document === undefined) delete globalThis.document
  else globalThis.document = originalDownloadGlobals.document
  if (originalDownloadGlobals.window === undefined) delete globalThis.window
  else globalThis.window = originalDownloadGlobals.window
  URL.createObjectURL = originalDownloadGlobals.createObjectURL
  URL.revokeObjectURL = originalDownloadGlobals.revokeObjectURL
}
checks.push('Browser file exports: Markdown and GeoJSON preserve filename/content/MIME, use attached anchors, and retain object URLs through the download handoff.')

const { rankPathways } = await importTypeScript('src/lib/rotations.ts')
const { cmrClientHeaders } = await importTypeScript('src/lib/cmrClient.ts')
assert.deepEqual(cmrClientHeaders(), { Accept: 'application/json', 'Client-Id': 'FieldShift/SpaceApps2026' })
for (const relativePath of ['src/lib/cmr.ts', 'src/lib/nisar.ts', 'src/lib/ecostress.ts', 'src/lib/hlsCatalog.ts']) {
  const source = await fs.readFile(path.join(appRoot, relativePath), 'utf8')
  assert.match(source, /import \{ cmrClientHeaders \} from '\.\/cmrClient'/, `${relativePath} should use the shared NASA CMR client identity.`)
  assert.match(source, /headers:\s*cmrClientHeaders\(\)/, `${relativePath} should send the NASA CMR Client-Id header.`)
}
const serverCmrSource = await fs.readFile(path.join(appRoot, 'server/hls-scene-discovery.mjs'), 'utf8')
assert.match(serverCmrSource, /Client-Id': 'FieldShift\/SpaceApps2026'/, 'Server-side NASA CMR queries should also identify FieldShift.')
checks.push('NASA CMR client identification: JSON accept and stable FieldShift Client-Id are sent by browser collection, NISAR, ECOSTRESS, HLS catalog, and server HLS discovery queries.')

const defaultGate = await import(pathToFileURL(path.join(appRoot, 'server/upstream-gate.mjs')).href)
const originalGateFetch = globalThis.fetch
let powerActive = 0
let powerPeak = 0
globalThis.fetch = async input => {
  const hostname = new URL(input).hostname
  powerActive++
  powerPeak = Math.max(powerPeak, powerActive)
  await new Promise(resolve => setTimeout(resolve, 5))
  powerActive--
  return new Response('{}', { status: 200 })
}
try {
  await Promise.all(Array.from({ length: 40 }, (_, index) => defaultGate.guardedFetch(`https://power.larc.nasa.gov/mock/${index}`)))
  assert.equal(powerPeak, 5, 'NASA POWER upstream concurrency should follow the conservative five-request service guidance.')
  powerPeak = 0
  await Promise.all(Array.from({ length: 24 }, (_, index) => defaultGate.guardedFetch(`https://example.test/mock/${index}`)))
  assert.equal(powerPeak, 24, 'Other providers should retain the independent global concurrency capacity.')
} finally {
  globalThis.fetch = originalGateFetch
}
checks.push('Provider-aware upstream gate: NASA POWER is capped at five concurrent requests while unrelated providers retain the global concurrency limit.')

const baseInput = {
  system: 'dryland', priority: 'Save water', soil: 'Loam', water: 'Limited',
  previousCrop: 'Cotton', horizon: 5, rainMatchedEt0Mm: 200, precipitationMinusEt0Mm: -100,
  heatDays: 50, precipitationValidDays: 350, precipitationExpectedDays: 365,
  etoValidDays: 300, etoCandidateDays: 350, salinityECe: 8,
}
const ranking = rankPathways(baseInput)
assert.ok(ranking.length >= 3, 'Dryland rankings should retain multiple pathway alternatives')
assert.ok(ranking.every(pathway => pathway.system === 'dryland' && pathway.values.length === 3 && pathway.values.every(score => score >= 30 && score <= 90)))
assert.ok(ranking.every(pathway => pathway.scoreReasons?.length === 3))
assert.ok(ranking.some(pathway => pathway.salinityFit?.coveragePct > 0), 'Measured ECe should produce covered salinity references for supported crops')
for (const [priority, index] of [['Save water', 0], ['Build soil', 1], ['Avoid repeated families', 2]]) {
  const sorted = rankPathways({ ...baseInput, priority })
  assert.ok(sorted.every((pathway, position) => position === 0 || sorted[position - 1].values[index] >= pathway.values[index]), `${priority} must sort by its corresponding score`)
}
const unknownSalinity = rankPathways({ ...baseInput, priority: 'Manage salinity', salinityECe: null })
assert.ok(unknownSalinity.every(pathway => pathway.salinityFit === null), 'Missing lab ECe must not produce a salinity score')
checks.push('Rotation planner: alternatives, score bounds, score explanations, priority ordering, and missing-salinity behavior.')

const { estimateReferenceEt0 } = await importTypeScript('src/lib/eto.ts')
const weatherDay = { date: '20260701', tempMean: 25, tempMax: 33, tempMin: 17, relativeHumidity: 50, wind2m: 2, solarRadiation: 20, surfacePressure: 100 }
const et0 = estimateReferenceEt0(weatherDay, 41.3, 450)
assert.ok(Number.isFinite(et0) && et0 >= 0 && et0 < 20, `Plausible FAO-56 ET0 should be finite and bounded, got ${et0}`)
assert.equal(estimateReferenceEt0({ ...weatherDay, relativeHumidity: 101 }, 41.3, 450), null)
assert.equal(estimateReferenceEt0(weatherDay, 91, 450), null)
assert.equal(estimateReferenceEt0({ ...weatherDay, tempMean: -999 }, 41.3, 450), null)
checks.push('FAO-56 ET0: plausible-day calculation and invalid humidity, latitude, and missing-data guards.')

const powerSource = await fs.readFile(path.join(appRoot, 'src/lib/power.ts'), 'utf8')
const powerImports = /import \{ estimateReferenceEt0 \} from '\.\/eto'\r?\nimport \{ fetchJsonWithTimeout \} from '\.\/http'\r?\n/
const powerTestSource = powerSource.replace(powerImports, 'function estimateReferenceEt0() { return null }\nasync function fetchJsonWithTimeout(input) { globalThis.__fieldShiftPowerInput = String(input); const body = { daily: globalThis.__fieldShiftPowerDaily, normal: globalThis.__fieldShiftPowerNormal }; return { response: new Response(JSON.stringify(body), { status: 200 }), body } }\n')
assert.notEqual(powerTestSource, powerSource, 'POWER test harness should replace its two external dependencies.')
const { outputText: powerOutput, diagnostics: powerDiagnostics } = ts.transpileModule(powerTestSource, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  reportDiagnostics: true,
})
assert.deepEqual(powerDiagnostics.filter(item => item.category === ts.DiagnosticCategory.Error), [])
const { fetchPowerClimate } = await import('data:text/javascript;base64,' + Buffer.from(powerOutput).toString('base64'))
const powerMonthKeys = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const powerPeriodEnd = new Date()
powerPeriodEnd.setDate(0)
const powerPeriodStart = new Date(powerPeriodEnd.getFullYear() - 1, powerPeriodEnd.getMonth() + 1, 1)
const powerDateKey = date => String(date.getFullYear()) + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0')
const powerRain = {}, powerTemperature = {}
for (const date = new Date(powerPeriodStart); date <= powerPeriodEnd; date.setDate(date.getDate() + 1)) {
  powerRain[powerDateKey(date)] = 2
  powerTemperature[powerDateKey(date)] = 15
}
const informationalClimatologyMessage = 'The requested parameters are retrieved from a pre-computed climatological period (January 2001 - December 2020)'
globalThis.__fieldShiftPowerDaily = {
  parameters: { PRECTOTCORR: { units: 'mm/day' }, T2M: { units: 'C' } },
  properties: { parameter: { PRECTOTCORR: powerRain, T2M: powerTemperature } },
}
globalThis.__fieldShiftPowerNormal = {
  header: { range: '20-year Meteorological and Solar Monthly & Annual Climatologies (January 2001 - December 2020)' },
  messages: [informationalClimatologyMessage],
  parameters: { PRECTOTCORR: { units: 'mm/day' }, T2M: { units: 'C' } },
  properties: { parameter: {
    PRECTOTCORR: Object.fromEntries(powerMonthKeys.map(month => [month, 3])),
    T2M: Object.fromEntries(powerMonthKeys.map(month => [month, 12])),
  } },
}
try {
  const climateWithInformationalMessage = await fetchPowerClimate(41.3, 69.24)
  assert.match(globalThis.__fieldShiftPowerInput, /^\/api\/power-climate\?/, 'POWER climate should load through the same-origin bounded server route.')
  assert.equal(climateWithInformationalMessage.baselineAvailable, true, 'A valid 2001–2020 baseline should survive POWER’s informational message.')
  assert.ok(climateWithInformationalMessage.normalRain > 0, 'Valid monthly rainfall normals should be included.')
  assert.ok(climateWithInformationalMessage.tempAnomaly > 0, 'Valid monthly temperature normals should produce an anomaly.')
  assert.equal(climateWithInformationalMessage.monthly.length, 12)
  const incompleteNormal = structuredClone(globalThis.__fieldShiftPowerNormal)
  delete incompleteNormal.properties.parameter.PRECTOTCORR.DEC
  globalThis.__fieldShiftPowerNormal = incompleteNormal
  const climateWithIncompleteNormal = await fetchPowerClimate(41.31, 69.25)
  assert.equal(climateWithIncompleteNormal.baselineAvailable, false, 'Incomplete monthly normals must remain unavailable.')
  assert.equal(climateWithIncompleteNormal.normalRain, null)
  assert.equal(climateWithIncompleteNormal.tempAnomaly, null)
} finally {
  delete globalThis.__fieldShiftPowerDaily
  delete globalThis.__fieldShiftPowerNormal
  delete globalThis.__fieldShiftPowerInput
}
checks.push('NASA POWER climatology parsing: accepts its informational 2001–2020 message when the declared range, units, and all monthly values are valid; rejects incomplete normals.')

const { getGibsLayerId, getGibsLayerConfig, getGibsMapLayerConfig, getGibsObservationDate, getGibsTileMatrixSet } = await importTypeScript('src/lib/gibsLayers.ts')
const applicationPackage = JSON.parse(await fs.readFile(path.join(appRoot, 'package.json'), 'utf8'))
const mapComponentSource = await fs.readFile(path.join(appRoot, 'src/NasaMap.tsx'), 'utf8')
assert.ok(applicationPackage.dependencies.leaflet, 'The app should use Leaflet directly for its NASA map.')
assert.equal(applicationPackage.dependencies['react-leaflet'], undefined, 'React-Leaflet should not re-enter the app dependency graph without a license review.')
assert.doesNotMatch(mapComponentSource, /from ['"]react-leaflet['"]/, 'The map component should use the reviewed direct Leaflet dependency.')
assert.match(mapComponentSource, /L\.map\(/, 'The map component should create a Leaflet map directly.')
assert.equal(getGibsLayerId('ndvi'), 'MODIS_Terra_NDVI_8Day')
assert.equal(getGibsTileMatrixSet('ndvi'), 'GoogleMapsCompatible_Level9')
assert.equal(getGibsObservationDate('ndvi', '2026-09-01'), '2026-09-01')
assert.equal(getGibsObservationDate('ndvi').length, 10)
assert.ok(getGibsLayerConfig('fires-viirs').maxZoom > 0)
const ndviMapLayer = getGibsMapLayerConfig('ndvi', '2026-09-01')
assert.equal(ndviMapLayer.kind, 'wmts')
assert.equal(ndviMapLayer.url, 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_NDVI_8Day/default/2026-09-01/GoogleMapsCompatible_Level9/{z}/{y}/{x}.png')
assert.equal(ndviMapLayer.opacity, 0.8)
assert.equal(ndviMapLayer.maxNativeZoom, 9)
assert.equal(ndviMapLayer.crossOrigin, true)
assert.equal(getGibsMapLayerConfig('truecolor', '2026-09-01').opacity, 1)
assert.equal(getGibsMapLayerConfig('gpm', '2026-09-01').opacity, 0.72)
assert.equal(getGibsMapLayerConfig('lst-day', '2026-09-01').opacity, 0.88)
for (const layer of ['ndvi', 'hls-s30', 'hls-l30', 'smap', 'smap-uncertainty', 'gpm', 'truecolor', 'lst-day', 'lst-aqua-day', 'fires-viirs']) {
  const config = getGibsMapLayerConfig(layer, '2026-09-01')
  assert.equal(config.kind, layer === 'fires-viirs' ? 'wms' : 'wmts', `${layer} should retain its NASA GIBS protocol.`)
  assert.ok(config.url.startsWith('https://gibs.earthdata.nasa.gov/'), `${layer} should use NASA GIBS.`)
  assert.equal(config.attribution, 'NASA GIBS / EOSDIS')
  assert.equal(config.minZoom, 0)
  assert.equal(config.maxZoom, 12)
}
const fireMapLayer = getGibsMapLayerConfig('fires-viirs', '2026-09-01')
assert.equal(fireMapLayer.kind, 'wms')
assert.equal(fireMapLayer.layers, 'VIIRS_NOAA21_Thermal_Anomalies_375m_All')
assert.equal(fireMapLayer.time, '2026-09-01')
assert.equal(fireMapLayer.opacity, 0.95)
checks.push('Direct Leaflet map integration: React-Leaflet is absent from the app dependencies and the map component initializes Leaflet directly.')
checks.push('NASA GIBS map rendering configuration: all ten layer protocols, dates, WMTS and WMS endpoints, matrix levels, attribution, opacity, and native zoom are preserved.')

const routes = [
  ['power history', 'server/power-history.mjs', 'handlePowerHistory', 'GET', '/?latitude=91&longitude=0', 400],
  ['power history method', 'server/power-history.mjs', 'handlePowerHistory', 'POST', '/', 405],
  ['power climate', 'server/power-climate.mjs', 'handlePowerClimate', 'GET', '/?latitude=91&longitude=0', 400],
  ['power climate method', 'server/power-climate.mjs', 'handlePowerClimate', 'POST', '/', 405],
  ['SoilGrids', 'server/soilgrids.mjs', 'handleSoilGridsContext', 'GET', '/?latitude=91&longitude=0', 400],
  ['SoilGrids method', 'server/soilgrids.mjs', 'handleSoilGridsContext', 'POST', '/', 405],
  ['HLS point', 'server/hls.mjs', 'handleHlsSample', 'GET', '/?latitude=91&longitude=0', 400],
  ['HLS point missing latitude', 'server/hls.mjs', 'handleHlsSample', 'GET', '/?longitude=0', 400],
  ['HLS point blank latitude', 'server/hls.mjs', 'handleHlsSample', 'GET', '/?latitude=%20&longitude=0', 400],
  ['HLS point method', 'server/hls.mjs', 'handleHlsSample', 'POST', '/', 405],
  ['HLS field method', 'server/hls-field.mjs', 'handleHlsFieldSample', 'GET', '/', 405],
  ['NEX', 'server/nex.mjs', 'handleNexClimateHorizon', 'GET', '/?latitude=91&longitude=0', 400],
  ['NEX missing latitude', 'server/nex.mjs', 'handleNexClimateHorizon', 'GET', '/?longitude=0', 400],
  ['NEX blank latitude', 'server/nex.mjs', 'handleNexClimateHorizon', 'GET', '/?latitude=%20&longitude=0', 400],
  ['NEX method', 'server/nex.mjs', 'handleNexClimateHorizon', 'POST', '/', 405],
]
for (const [name, file, exportName, method, url, expectedStatus] of routes) {
  const module = await import(pathToFileURL(path.join(appRoot, file)).href)
  const response = await routeStatus(module[exportName], method, url)
  assert.equal(response.status, expectedStatus, `${name} should return ${expectedStatus} for this invalid request`)
}
const advisor = await import(pathToFileURL(path.join(appRoot, 'server/advisor.mjs')).href)
const advisorStatus = await routeStatus(advisor.handleAdvisor, 'GET', '/', { socket: { remoteAddress: 'advisor-test' } })
assert.equal(advisorStatus.status, 200)
assert.equal(advisorStatus.body.available, Boolean(process.env.OPENAI_API_KEY))
checks.push('Server API input/method checks: expected 400/405 for invalid or unsupported POWER, SoilGrids, HLS, and NEX requests; advisor status responds without calling OpenAI.')

const { handlePowerClimate } = await import(`${pathToFileURL(path.join(appRoot, 'server/power-climate.mjs')).href}?mocked-provider-cache-regression`)
const originalPowerFetch = globalThis.fetch
const powerUpstreamCalls = []
const recentDailyFixture = {
  parameters: { PRECTOTCORR: { units: 'mm/day' }, T2M: { units: 'C' } },
  properties: { parameter: { PRECTOTCORR: { '20250101': 1 }, T2M: { '20250101': 12 } } },
}
const normalFixture = { header: { range: 'January 2001 - December 2020' } }
globalThis.fetch = async input => {
  const url = new URL(input)
  powerUpstreamCalls.push(url)
  if (url.pathname.includes('/climatology/') && url.searchParams.get('latitude') === '44.5') return new Response('{}', { status: 503 })
  return new Response(JSON.stringify(url.pathname.includes('/climatology/') ? normalFixture : recentDailyFixture), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
function powerClimateRequest(latitude = 41.3, address = 'power-climate-test') {
  const now = new Date()
  const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0))
  const monthStart = new Date(Date.UTC(monthEnd.getUTCFullYear() - 1, monthEnd.getUTCMonth() + 1, 1))
  const format = date => `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`
  return {
    req: { method: 'GET', url: `/?latitude=${latitude}&longitude=69.24&start=${format(monthStart)}&end=${format(monthEnd)}`, socket: { remoteAddress: address } },
    capture: responseCapture(),
  }
}
try {
  const sharedRequests = Array.from({ length: 24 }, (_, index) => {
    const { req, capture } = powerClimateRequest(41.3, `shared-climate-${index}`)
    return handlePowerClimate(req, capture.res).then(() => capture.output)
  })
  const sharedResponses = await Promise.all(sharedRequests)
  assert.ok(sharedResponses.every(item => item.status === 200))
  assert.equal(powerUpstreamCalls.length, 2, 'Concurrent same-coordinate requests should share the NASA POWER daily and climatology reads.')
  assert.ok(powerUpstreamCalls.every(url => url.hostname === 'power.larc.nasa.gov'))
  const forwardedClimate = JSON.parse(sharedResponses[0].body)
  assert.equal(forwardedClimate.daily.properties.parameter.PRECTOTCORR['20250101'], 1, "The proxy should preserve NASA POWER's daily observations in its cached response envelope.")
  assert.equal(forwardedClimate.normal.header.range, 'January 2001 - December 2020')
  const cached = powerClimateRequest(41.3, 'different-client')
  await handlePowerClimate(cached.req, cached.capture.res)
  assert.equal(cached.capture.output.status, 200)
  assert.equal(powerUpstreamCalls.length, 2, 'The server cache should reuse the six-hour climate payload for another client.')
  assert.match(cached.capture.output.headers['Cache-Control'], /max-age=21600/)
  assert.equal(cached.capture.output.headers.Vary, 'Accept-Encoding', 'Compressed and identity cache responses must vary by client encoding.')
  const partial = powerClimateRequest(44.5, 'partial-climate')
  await handlePowerClimate(partial.req, partial.capture.res)
  assert.equal(partial.capture.output.status, 200, 'Unavailable optional POWER normals should not hide valid daily observations.')
  assert.equal(JSON.parse(partial.capture.output.body).normal, null)
  const callsBeforeCachePressure = powerUpstreamCalls.length
  for (let index = 0; index < 100; index++) {
    const request = powerClimateRequest(30 + index / 1_000, `cache-pressure-${index}`)
    await handlePowerClimate(request.req, request.capture.res)
    assert.equal(request.capture.output.status, 200)
  }
  assert.equal(powerUpstreamCalls.length, callsBeforeCachePressure + 200, 'Each unique cache-pressure coordinate should load daily and normal data once.')
  const evicted = powerClimateRequest(41.3, 'cache-eviction-check')
  await handlePowerClimate(evicted.req, evicted.capture.res)
  assert.equal(evicted.capture.output.status, 200)
  assert.equal(powerUpstreamCalls.length, callsBeforeCachePressure + 202, 'The bounded 100-entry cache should evict old coordinates and refetch them on demand.')
} finally {
  globalThis.fetch = originalPowerFetch
}
checks.push('NASA POWER shared proxy: 24 concurrent callers coalesce to two provider reads; daily/normals payloads preserve NASA shape; six-hour cross-client cache, 100-entry eviction, and unavailable optional climatology behavior are verified.')

assert.equal(defaultGate.requestClientKey({ socket: { remoteAddress: 'proxy-address' }, headers: { 'x-forwarded-for': '203.0.113.8' } }), 'proxy-address', 'Forwarded headers must be ignored by default')
process.env.FIELDSHIFT_TRUSTED_PROXY_HOPS = '1'
const trustedGate = await import(`${pathToFileURL(path.join(appRoot, 'server/upstream-gate.mjs')).href}?trusted-proxy-test=1`)
assert.equal(trustedGate.requestClientKey({ socket: { remoteAddress: 'proxy-address' }, headers: { 'x-forwarded-for': '203.0.113.8, 198.51.100.12' } }), '198.51.100.12')
assert.equal(trustedGate.requestClientKey({ socket: { remoteAddress: 'proxy-address' }, headers: { 'x-forwarded-for': 'not-an-ip' } }), 'proxy-address')
checks.push('Proxy identity: X-Forwarded-For is ignored by default; configured trusted hop selects a valid address and invalid forwarding falls back to the socket.')

const { handleStatic } = await import(pathToFileURL(path.join(appRoot, 'server/static.mjs')).href)
const { handleHealthCheck } = await import(pathToFileURL(path.join(appRoot, 'server/http-policy.mjs')).href)
async function staticResponse(method, pathname) {
  const res = new PassThrough()
  const output = { status: 0, headers: {}, body: Buffer.alloc(0) }
  const chunks = []
  res.writeHead = (status, headers = {}) => { output.status = status; output.headers = headers; res.headersSent = true }
  res.on('data', chunk => chunks.push(chunk))
  const finished = new Promise((resolve, reject) => { res.once('finish', resolve); res.once('error', reject) })
  await handleStatic({ method }, res, pathname, path.join(appRoot, 'dist'))
  await finished
  output.body = Buffer.concat(chunks)
  return output
}
async function healthResponse(method) {
  const capture = responseCapture()
  handleHealthCheck({ method }, capture.res)
  return capture.output
}
const rootPage = await staticResponse('GET', '/')
assert.equal(rootPage.status, 200)
assert.equal(rootPage.headers['Cache-Control'], 'no-cache')
assert.equal(rootPage.headers['X-Frame-Options'], 'DENY')
const assetName = (await fs.readdir(path.join(appRoot, 'dist/assets'))).find(name => /^index-.+\.js$/.test(name))
assert.ok(assetName)
const asset = await staticResponse('GET', `/assets/${assetName}`)
assert.equal(asset.status, 200)
assert.match(asset.headers['Cache-Control'], /immutable/)
assert.match(asset.headers['Content-Type'], /javascript/)
assert.ok(asset.body.length > 1_000)
const head = await staticResponse('HEAD', `/assets/${assetName}`)
assert.equal(head.status, 200)
assert.equal(head.body.length, 0)
assert.equal((await staticResponse('GET', '/planner')).status, 200)
assert.equal((await staticResponse('GET', '/assets/not-built.js')).status, 404)
assert.equal((await staticResponse('GET', '/%2e%2e%2f.env')).status, 404)
assert.equal((await staticResponse('POST', '/')).status, 405)
const healthy = await healthResponse('GET')
assert.equal(healthy.status, 200)
assert.deepEqual(JSON.parse(healthy.body), { status: 'ok' })
assert.equal((await healthResponse('HEAD')).body, '')
assert.equal((await healthResponse('POST')).status, 405)
checks.push('Deployment HTTP behavior: /healthz GET/HEAD; HTML revalidation; fingerprinted asset immutable caching; SPA fallback; missing-asset 404; path traversal rejection; static method 405; security headers.')

const routeNames = ['advisor', 'hls-sample', 'hls-field-sample', 'nex-climate-horizon', 'soilgrids-context', 'power-climate-history', 'power-climate']
const packageManifest = JSON.parse(await fs.readFile(path.join(appRoot, 'package.json'), 'utf8'))
assert.equal(packageManifest.scripts.preview, 'node --env-file-if-exists=.env server/index.mjs', 'The production preview command should use the Node server that includes API routes.')
checks.push('Production preview command: pnpm preview launches the Node router and serves the same /api endpoints as pnpm start.')

const productionRouter = await fs.readFile(path.join(appRoot, 'server/index.mjs'), 'utf8')
const devRouter = await fs.readFile(path.join(appRoot, 'vite.config.ts'), 'utf8')
for (const name of routeNames) {
  assert.ok(productionRouter.includes(`/api/${name}`), `Production server should dispatch /api/${name}`)
  assert.ok(devRouter.includes(`/api/${name}`), `Vite development server should dispatch /api/${name}`)
}
checks.push('API route parity: all seven same-origin API routes are registered in both production and Vite development servers.')

const { createServer: createViteServer } = await import('vite')
const viteTestPort = await allocateLocalPort()
const devServer = await createViteServer({
  configFile: path.join(appRoot, 'vite.config.ts'),
  configLoader: 'runner',
  root: appRoot,
  logLevel: 'silent',
  server: { host: '127.0.0.1', port: viteTestPort, strictPort: true },
})
try {
  await devServer.listen()
  const address = devServer.httpServer?.address()
  assert.ok(address && typeof address === 'object', 'Vite development server should bind an ephemeral local port')
  const origin = `http://127.0.0.1:${address.port}`
  const devRouteChecks = [
    ['/api/advisor', 200],
    ['/api/hls-sample?latitude=91&longitude=0', 400],
    ['/api/hls-field-sample', 405],
    ['/api/nex-climate-horizon?latitude=91&longitude=0', 400],
    ['/api/soilgrids-context?latitude=91&longitude=0', 400],
    ['/api/power-climate-history?latitude=91&longitude=0', 400],
    ['/api/power-climate?latitude=91&longitude=0', 400],
  ]
  for (const [route, expected] of devRouteChecks) {
    const response = await fetch(new URL(route, origin))
    assert.equal(response.status, expected, `Vite dev route ${route} should return ${expected}, got ${response.status}`)
    await response.arrayBuffer()
  }
} finally {
  await devServer.close()
}
checks.push('Vite dev HTTP routing: every API endpoint returns its expected status for a local no-NASA smoke request.')

const { handleHlsFieldSample: handleIsolatedHlsField } = await import(`${pathToFileURL(path.join(appRoot, 'server/hls-field.mjs')).href}?bounded-cache-regression`)
const originalFetch = globalThis.fetch
let mockedSceneCatalogCalls = 0
globalThis.fetch = async input => {
  mockedSceneCatalogCalls++
  const isCmr = String(input).startsWith('https://cmr.earthdata.nasa.gov/')
  return new Response(JSON.stringify(isCmr ? { feed: { entry: [] } } : {}), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
async function sampleNoSceneField(index) {
  const offset = index * 0.00001
  const points = [
    { latitude: 25 + offset, longitude: 60 + offset },
    { latitude: 25.0001 + offset, longitude: 60 + offset },
    { latitude: 25 + offset, longitude: 60.0001 + offset },
  ]
  const req = Readable.from([Buffer.from(JSON.stringify({ points }))])
  Object.assign(req, { method: 'POST', url: '/', socket: { remoteAddress: `bounded-cache-client-${index}` } })
  const capture = responseCapture()
  await handleIsolatedHlsField(req, capture.res)
  return capture.output
}
try {
  for (let index = 0; index < 500; index++) {
    const response = await sampleNoSceneField(index)
    assert.equal(response.status, 200, `Empty HLS field scene search ${index} should be cached as a successful no-scene result`)
    assert.equal(JSON.parse(response.body).reason, 'no-scenes')
  }
  assert.equal(mockedSceneCatalogCalls, 2_000, 'Each of 500 distinct fields should make four mocked catalog calls once')
  assert.equal((await sampleNoSceneField(0)).status, 200)
  assert.equal(mockedSceneCatalogCalls, 2_000, 'A cached empty result should avoid repeating catalog calls')
  assert.equal((await sampleNoSceneField(500)).status, 200)
  assert.equal(mockedSceneCatalogCalls, 2_004, 'The 501st result should enter the bounded LRU cache')
  assert.equal((await sampleNoSceneField(1)).status, 200)
  assert.equal(mockedSceneCatalogCalls, 2_008, 'The oldest entry should be evicted at the 500-entry cap')
} finally {
  globalThis.fetch = originalFetch
}
checks.push('HLS field cache: successful no-scene searches are bounded to 500 entries, cached reads reuse results, and LRU eviction triggers a fresh catalog lookup.')

const responsiveCss = await fs.readFile(path.join(appRoot, 'src/responsive-polish.css'), 'utf8')
const dockerfile = await fs.readFile(path.join(appRoot, 'Dockerfile'), 'utf8')
const dockerIgnore = await fs.readFile(path.join(appRoot, '.dockerignore'), 'utf8')
const appSource = await fs.readFile(path.join(appRoot, 'src/App.tsx'), 'utf8')
const stationSource = await fs.readFile(path.join(appRoot, 'src/PowerStationCheck.tsx'), 'utf8')
assert.match(responsiveCss, /body\s*\{\s*min-width:\s*0;/, 'The layout should fit within narrow 320 px viewports without horizontal overflow.')
assert.match(responsiveCss, /\.top-actions \.evidence-export\s*\{\s*display:\s*flex;/, 'GeoJSON export should remain available on mobile.')
assert.match(responsiveCss, /\.side-item[\s\S]*?min-height:\s*54px;/, 'Mobile navigation labels should remain legible within a 54 px minimum target.')
assert.match(responsiveCss, /\.top-actions \.export-button,[\s\S]*?min-height:\s*44px;/, 'Mobile top actions should meet the 44 px target height.')
assert.match(responsiveCss, /@media\s*\(max-width:\s*680px\)[\s\S]*?:where\(\.map-chip,\s*\.map-pick-button,\s*\.timeline-step\)\s*\{[^}]*min-height:\s*44px;/, 'Mobile NASA map buttons should use 44 px touch targets.')
assert.match(responsiveCss, /\.map-timeline-controls\s*\{\s*grid-template-columns:\s*44px\s+minmax\(0,\s*1fr\)\s+44px;/, 'Monthly map step buttons should remain 44 px wide on mobile.')
assert.match(responsiveCss, /\.coord-go\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/, 'The mobile climate-load button should use a 44 px touch target.')
assert.match(responsiveCss, /@media\s*\(min-width:\s*681px\)\s*and\s*\(max-width:\s*1087px\)[\s\S]*?\.workspace-grid\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\);/, 'The planner and results should collapse before their minimum desktop columns overflow.')
assert.match(responsiveCss, /@media\s*\(max-width:\s*420px\)[\s\S]*?\.form-grid\s*\{\s*grid-template-columns:\s*minmax\(0,\s*1fr\);/, 'Small-screen field controls should use one column.')
assert.match(appSource, /useState<'top'\|'climate'\|'satellite'>\('top'\)/, 'Workspace navigation should track the visible section.')
assert.match(appSource, /window\.addEventListener\('scroll', updateActiveSection, \{ passive: true \}\)/, 'Navigation state should follow user scrolling with a passive listener.')
assert.match(appSource, /climateTop !== undefined && climateTop <= marker && \(rotationsTop === undefined \|\| rotationsTop > marker\)/, 'The planner tab should remain active while rotation results are in view.')
assert.match(appSource, /aria-current=\{activeSection === 'satellite' \? 'location' : undefined\}/, 'The selected workspace section should be announced to assistive technology.')
assert.match(responsiveCss, /#root\s+\.app-shell\s+:where\([\s\S]*?\.field-hint[\s\S]*?\)\s*\{\s*color:\s*#526557;/, 'Secondary text should use the tested higher-contrast color on light surfaces.')
assert.match(responsiveCss, /#root\s+\.app-shell\s+:where\([\s\S]*?\.field-hint[\s\S]*?\)\s*\{\s*font-size:\s*max\(12px,/, 'Compact secondary copy should remain at least 12 px.')
assert.match(responsiveCss, /\.station-state:not\(\.error\):not\(\.success\)/, 'Readability overrides should preserve semantic error and success colors.')
assert.match(dockerfile, /FROM node:24-alpine AS pnpm-base[\s\S]*FROM pnpm-base AS build/, 'The container should have a production build stage on supported Node.')
assert.match(dockerfile, /pnpm install --prod --frozen-lockfile/, 'The runtime dependency stage should use the frozen production dependency graph.')
assert.match(dockerfile, /COPY --from=build --chown=node:node \/app\/server \.\/server/, 'The runtime image should include the same-origin API server.')
assert.match(dockerfile, /USER node/, 'The runtime container should run without root privileges.')
assert.match(dockerfile, /HEALTHCHECK[^\n]+\/healthz/, 'The container should check its production readiness endpoint.')
assert.match(dockerfile, /CMD \["node", "server\/index\.mjs"\]/, 'The container should start the production API and static server.')
assert.match(dockerIgnore, /^\*\*$/m, 'The container context should default to excluding all workspace files.')
assert.match(dockerIgnore, /^!src\/\*\*$/m, 'The container context should re-include app source for the production build.')
assert.doesNotMatch(dockerIgnore, /^!\.env(?:\.|$)/m, 'The container context must not re-include environment secrets.')
assert.match(responsiveCss, /prefers-reduced-motion:\s*reduce/, 'Reduced-motion preferences should be honored.')
assert.match(responsiveCss, /forced-colors:\s*active/, 'High-contrast focus outlines should use system colors.')
assert.ok(appSource.includes('className="map-tools" role="group" aria-label="NASA map layer and field location controls"'), 'NASA map layer and location controls should have a named group.')
assert.ok(appSource.includes('className="map-timeline-controls" role="group" aria-label="Monthly NASA MODIS NDVI timeline controls"'), 'Monthly map timeline controls should have a named group.')
assert.ok(appSource.includes("aria-valuetext={displayMapDate(props.gibsMonthDates[props.gibsMonthIndex]??getGibsObservationDate('ndvi'))||'Latest available date'}"), 'The monthly map slider should announce its visible date instead of only its numeric index.')
assert.ok(appSource.includes('className="visually-hidden" type="file" accept=".geojson,.json,application/geo+json,application/json" tabIndex={-1} aria-hidden="true"'), 'The visible GeoJSON import button should be the only tab stop for its hidden file chooser.')
assert.ok(appSource.includes('SoilGrids data: CC BY 4.0.'), 'The SoilGrids card should identify its data license.')
assert.ok(appSource.includes('NASA data are acknowledged as the source; NASA does not endorse FieldShift.'), 'The downloadable brief should credit NASA and avoid implying endorsement.')
assert.ok(appSource.includes("attribution:'NASA Earth observations and products are acknowledged as the source; NASA does not endorse FieldShift. ISRIC SoilGrids data are licensed CC BY 4.0.'"), 'GeoJSON metadata should include NASA and ISRIC attribution/license terms.')
assert.ok(appSource.includes('NASA POWER Referencing Guide'), 'The evidence brief should link the NASA POWER citation instructions.')
assert.ok(appSource.includes("activeSection === 'top' ? ' active' : ''") && appSource.includes("onClick={() => scrollToSection('top')}"), 'Planner navigation should scroll to the planner and track its active state.')
assert.match(appSource, /\(props\.hlsStatus==='archive'\|\|hlsAge!==null&&hlsAge>30\)&&<p className="hls-archive-note"/, 'Live HLS pixels older than 30 days should receive the archive caveat.')
assert.match(appSource, /historical context only, not current crop status/, 'The HLS archive caveat should distinguish old imagery from current crop status.')
assert.match(stationSource, /className=\{`station-file[\s\S]*?<input type="file"/, 'The station CSV chooser should remain a labeled file input.')
checks.push('Responsive accessibility, deployment configuration, and NASA freshness contracts: mobile and medium layouts, scroll-synchronized section navigation with aria-current, higher-contrast secondary text with error/success colors preserved, named NASA map control groups, date-valued NDVI slider, single GeoJSON import tab stop, source/secret boundaries, non-root container healthcheck, reduced motion, forced colors, labeled station CSV input, and stale-HLS caveat.')

const report = { date: reportDate, externalNetworkCalls: 0, checks }
const reportDir = path.join(appRoot, 'docs/validation/results')
await fs.mkdir(reportDir, { recursive: true })
await fs.writeFile(path.join(reportDir, `core-functionality-${reportDate}.json`), `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
