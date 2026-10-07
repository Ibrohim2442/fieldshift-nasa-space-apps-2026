import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { Agent, request as httpRequest } from 'node:http'
import { createServer as createPortServer } from 'node:net'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { Readable } from 'node:stream'
import { gunzipSync } from 'node:zlib'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(scriptDir, '..')
const reportDate = new Date().toISOString().slice(0, 10)
process.env.FIELDSHIFT_POWER_CONCURRENCY = '5'
const nodeCount = 1_000
let activeFetches = 0
let peakFetches = 0
let fetchCount = 0
let mockedSuccessDelayMs = 2
let memorySampler
let memoryStart
let memoryPhase = 'setup'
const memoryPeak = { rss: 0, heapUsed: 0, external: 0, arrayBuffers: 0 }
const memoryPhasePeaks = {}

function sampleProcessMemory() {
  const current = process.memoryUsage()
  if (!memoryStart) memoryStart = current
  memoryPeak.rss = Math.max(memoryPeak.rss, current.rss)
  memoryPeak.heapUsed = Math.max(memoryPeak.heapUsed, current.heapUsed)
  memoryPeak.external = Math.max(memoryPeak.external, current.external)
  memoryPeak.arrayBuffers = Math.max(memoryPeak.arrayBuffers, current.arrayBuffers)
  const phase = memoryPhasePeaks[memoryPhase] ??= { rss: 0, heapUsed: 0, external: 0, arrayBuffers: 0 }
  phase.rss = Math.max(phase.rss, current.rss)
  phase.heapUsed = Math.max(phase.heapUsed, current.heapUsed)
  phase.external = Math.max(phase.external, current.external)
  phase.arrayBuffers = Math.max(phase.arrayBuffers, current.arrayBuffers)
  return current
}

function setMemoryPhase(name) {
  memoryPhase = name
  sampleProcessMemory()
}

const parameters = { PRECTOTCORR: {}, T2M: {} }
for (let year = 2001; year <= new Date().getUTCFullYear() - 1; year++) {
  for (let month = 1; month <= 12; month++) {
    const key = `${year}${String(month).padStart(2, '0')}`
    parameters.PRECTOTCORR[key] = '2.0'
    parameters.T2M[key] = '15.0'
  }
}
const payload = JSON.stringify({
  parameters: { PRECTOTCORR: { units: 'mm/day' }, T2M: { units: 'C' } },
  properties: { parameter: parameters },
})

const originalFetch = globalThis.fetch
const originalConsoleError = console.error
globalThis.fetch = async (_url, options = {}) => {
  if (options.signal?.aborted) throw options.signal.reason
  activeFetches++
  peakFetches = Math.max(peakFetches, activeFetches)
  fetchCount++
  await new Promise(resolve => setTimeout(resolve, mockedSuccessDelayMs))
  activeFetches--
  return new Response(payload, { status: 200, headers: { 'Content-Type': 'application/json' } })
}

function responseCapture() {
  const output = { status: 0, headers: {}, body: '' }
  const listeners = new Map()
  return {
    output,
    res: {
      headersSent: false,
      destroyed: false,
      writableEnded: false,
      writeHead(status, headers) { output.status = status; output.headers = headers; this.headersSent = true },
      end(body) { output.body = String(body); this.writableEnded = true },
      once(event, listener) { listeners.set(event, [...(listeners.get(event) || []), listener]); return this },
      removeListener(event, listener) { listeners.set(event, (listeners.get(event) || []).filter(item => item !== listener)); return this },
    },
  }
}

async function isolatedProductionServerBurst() {
  const portProbe = createPortServer()
  await new Promise((resolve, reject) => {
    portProbe.once('error', reject)
    portProbe.listen(0, '127.0.0.1', resolve)
  })
  const port = portProbe.address().port
  await new Promise(resolve => portProbe.close(resolve))

  const child = spawn(process.execPath, [
    '--import', pathToFileURL(path.join(scriptDir, 'mock_power_preload.mjs')).href,
    path.join(appRoot, 'server/index.mjs'),
  ], {
    cwd: appRoot,
    env: {
      ...process.env,
      PORT: String(port),
      FIELDSHIFT_TRUSTED_PROXY_HOPS: '1',
      FIELDSHIFT_UPSTREAM_CONCURRENCY: '32',
      FIELDSHIFT_UPSTREAM_QUEUE_LIMIT: '2048',
      FIELDSHIFT_POWER_CONCURRENCY: '5',
      FIELDSHIFT_MOCK_FETCH_DELAY_MS: '5',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const childExit = new Promise(resolve => {
    child.once('exit', (code, signal) => resolve({ code, signal }))
    child.once('error', error => resolve({ error }))
  })
  const samples = []
  let stdoutBuffer = ''
  let stderr = ''
  let serverReadyResolve
  let serverReadyReject
  const serverReady = new Promise((resolve, reject) => {
    serverReadyResolve = resolve
    serverReadyReject = reject
  })
  child.stdout.setEncoding('utf8')
  child.stderr.setEncoding('utf8')
  child.stdout.on('data', chunk => {
    stdoutBuffer += chunk
    const lines = stdoutBuffer.split(/\r?\n/)
    stdoutBuffer = lines.pop() || ''
    for (const line of lines) {
      if (line.startsWith('__FIELDSHIFT_MEMORY__')) {
        try { samples.push(JSON.parse(line.slice('__FIELDSHIFT_MEMORY__'.length))) } catch {}
      } else if (line.includes(`:${port}`)) serverReadyResolve()
    }
  })
  child.stderr.on('data', chunk => { stderr += chunk })
  child.once('error', serverReadyReject)
  child.once('exit', code => serverReadyReject(new Error(`Isolated production server exited before readiness (${code}): ${stderr}`)))
  const readyTimeout = setTimeout(() => serverReadyReject(new Error(`Isolated production server did not start: ${stderr}`)), 5_000)
  readyTimeout.unref()

  const clientAgent = new Agent({ keepAlive: true, maxSockets: 128, maxTotalSockets: 128 })
  try {
    await serverReady
    clearTimeout(readyTimeout)
    const requestPath = '/api/power-climate-history?latitude=52.125&longitude=-70.25'
    const requestOverHttp = (path = requestPath, headers = {}) => new Promise((resolve, reject) => {
      const request = httpRequest({ hostname: '127.0.0.1', port, path, method: 'GET', headers: { 'accept-encoding': 'gzip', ...headers }, agent: clientAgent }, response => {
        response.resume()
        response.once('end', () => resolve(response.statusCode))
      })
      request.once('error', reject)
      request.end()
    })
    const started = performance.now()
    const statuses = await Promise.all(Array.from({ length: nodeCount }, requestOverHttp))
    const elapsedMs = Math.round(performance.now() - started)
    const fetchCallsBeforeUniqueBurst = samples.at(-1)?.fetchCalls ?? 1
    const now = new Date()
    const monthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0))
    const monthStart = new Date(Date.UTC(monthEnd.getUTCFullYear() - 1, monthEnd.getUTCMonth() + 1, 1))
    const formatDate = date => `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`
    const uniqueStarted = performance.now()
    const uniqueStatuses = await Promise.all(Array.from({ length: nodeCount }, (_, index) => {
      const latitude = (20 + index * 0.0001).toFixed(4)
      const longitude = (-130 + index * 0.0001).toFixed(4)
      const forwardedClient = `10.0.${Math.floor(index / 256)}.${index % 256}`
      const uniquePath = `/api/power-climate?latitude=${latitude}&longitude=${longitude}&start=${formatDate(monthStart)}&end=${formatDate(monthEnd)}`
      return requestOverHttp(uniquePath, { 'x-forwarded-for': forwardedClient })
    }))
    const uniqueElapsedMs = Math.round(performance.now() - uniqueStarted)
    const uniqueStatusCounts = uniqueStatuses.reduce((counts, status) => (counts[status] = (counts[status] || 0) + 1, counts), {})
    await new Promise(resolve => setTimeout(resolve, 30))
    const peak = samples.reduce((result, sample) => ({
      rss: Math.max(result.rss, sample.rss),
      heapUsed: Math.max(result.heapUsed, sample.heapUsed),
      external: Math.max(result.external, sample.external),
      arrayBuffers: Math.max(result.arrayBuffers, sample.arrayBuffers),
    }), { rss: 0, heapUsed: 0, external: 0, arrayBuffers: 0 })
    const initial = samples[0] || { rss: 0, heapUsed: 0, external: 0, arrayBuffers: 0 }
    const final = samples.at(-1) || initial
    const statusCounts = statuses.reduce((counts, status) => (counts[status] = (counts[status] || 0) + 1, counts), {})
    const fetchCalls = final.fetchCalls || 0
    const uniqueMockedUpstreamRequests = fetchCalls - fetchCallsBeforeUniqueBurst
    const peakActiveUpstreamFetches = Math.max(0, ...samples.map(sample => sample.peakActive || 0))
    const childStatus = await Promise.race([
      childExit,
      new Promise(resolve => setTimeout(() => resolve(null), 0)),
    ])
    assert.equal(childStatus, null, `Isolated production server should still be running after its request burst: ${JSON.stringify(childStatus)}`)
    assert.ok(statuses.every(status => status === 200), `Isolated production server should return 200 for all requests; got ${JSON.stringify(statusCounts)}`)
    assert.equal(fetchCallsBeforeUniqueBurst, 1, 'Isolated production server should coalesce one thousand same-key requests into one upstream read')
    assert.ok(uniqueStatuses.every(status => status === 200), `Isolated production server should admit one thousand unique client coordinates; got ${JSON.stringify(uniqueStatusCounts)}`)
    assert.equal(uniqueMockedUpstreamRequests, nodeCount * 2, 'Every accepted unique coordinate should read daily POWER and climatology exactly once')
    assert.ok(peakActiveUpstreamFetches > 1 && peakActiveUpstreamFetches <= 5, `NASA POWER unique-coordinate router load should honor the five-request provider cap; peak was ${peakActiveUpstreamFetches}`)
    assert.ok(samples.length >= 2, 'Isolated production server should emit repeated memory samples')
    return {
      requests: statuses.length,
      statusCounts,
      elapsedMs,
      mockedUpstreamRequests: fetchCalls,
      coalescedSameKeyBurstMockedUpstreamRequests: fetchCallsBeforeUniqueBurst,
      peakActiveUpstreamFetches,
      uniqueCoordinateBurst: {
        requestsFromDistinctTrustedClientAddresses: uniqueStatuses.length,
        statusCounts: uniqueStatusCounts,
        elapsedMs: uniqueElapsedMs,
        mockedUpstreamRequests: uniqueMockedUpstreamRequests,
        peakActiveUpstreamFetches,
        providerConcurrencyLimit: 5,
        requestsPerLocation: 2,
      },
      memoryScope: 'isolated production server child process; parent sends 1,000 same-key monthly-history requests then 1,000 unique-coordinate recent-climate requests using distinct synthetic trusted-proxy addresses; NASA POWER daily and climatology fetches are mocked and capped at five active requests',
      memoryBytes: {
        start: { rss: initial.rss, heapUsed: initial.heapUsed, external: initial.external, arrayBuffers: initial.arrayBuffers },
        peak,
        end: { rss: final.rss, heapUsed: final.heapUsed, external: final.external, arrayBuffers: final.arrayBuffers },
        peakRssGrowth: Math.max(0, peak.rss - initial.rss),
        peakHeapGrowth: Math.max(0, peak.heapUsed - initial.heapUsed),
        sampleIntervalMs: 25,
        sampleCount: samples.length,
      },
    }
  } finally {
    clearTimeout(readyTimeout)
    clientAgent.destroy()
    if (child.exitCode === null && child.signalCode === null) child.kill()
    await childExit
  }
}

try {
  const { handlePowerHistory } = await import(pathToFileURL(path.join(appRoot, 'server/power-history.mjs')).href)
  const { consumeRateLimit, upstreamGateSnapshot } = await import(pathToFileURL(path.join(appRoot, 'server/upstream-gate.mjs')).href)
  sampleProcessMemory()
  memorySampler = setInterval(sampleProcessMemory, 25)
  memorySampler.unref()

  setMemoryPhase('1,000 distinct POWER handler requests')
  const startedAt = performance.now()
  const results = await Promise.all(Array.from({ length: nodeCount }, async (_, index) => {
    const latitude = -70 + index * 0.0001
    const longitude = -150 + index * 0.0001
    const capture = responseCapture()
    await handlePowerHistory({
      method: 'GET',
      url: `/?latitude=${latitude.toFixed(4)}&longitude=${longitude.toFixed(4)}`,
      socket: { remoteAddress: `stress-client-${index}` },
    }, capture.res)
    return capture.output
  }))
  const elapsedMs = Math.round(performance.now() - startedAt)
  assert.equal(results.length, nodeCount)
  assert.ok(results.every(result => result.status === 200), `Expected all ${nodeCount} synthetic POWER reads to succeed; got statuses ${JSON.stringify(results.reduce((counts, result) => (counts[result.status] = (counts[result.status] || 0) + 1, counts), {}))}`)
  const powerHistoryPeakFetches = peakFetches
  assert.ok(powerHistoryPeakFetches <= 5, `NASA POWER monthly history exceeded the five-request provider cap: ${powerHistoryPeakFetches}`)
  assert.equal(upstreamGateSnapshot().active, 0)
  assert.equal(upstreamGateSnapshot().queued, 0)
  const isolatedServerMemory = await isolatedProductionServerBurst()

  setMemoryPhase('1,000 same-key POWER handler misses')
  const beforeDuplicateMiss = fetchCount
  const duplicateMisses = await Promise.all(Array.from({ length: nodeCount }, async (_, index) => {
    const capture = responseCapture()
    await handlePowerHistory({ method: 'GET', url: '/?latitude=41.3&longitude=69.24', socket: { remoteAddress: `duplicate-client-${index}` } }, capture.res)
    return capture.output
  }))
  assert.ok(duplicateMisses.every(result => result.status === 200), 'Same-key cache misses should coalesce into one upstream read')
  assert.equal(fetchCount - beforeDuplicateMiss, 1, 'Concurrent same-key cache misses must produce one upstream call')
  const afterDuplicateMiss = fetchCount

  setMemoryPhase('1,000 warm-cache handler hits')
  const warm = responseCapture()
  await handlePowerHistory({ method: 'GET', url: '/?latitude=41.4&longitude=69.34', socket: { remoteAddress: 'cache-warm' } }, warm.res)
  assert.equal(warm.output.status, 200)
  const callsAfterWarm = fetchCount
  const cachedResults = await Promise.all(Array.from({ length: nodeCount }, async () => {
    const capture = responseCapture()
    await handlePowerHistory({ method: 'GET', url: '/?latitude=41.4&longitude=69.34', socket: { remoteAddress: 'same-client' } }, capture.res)
    return capture.output
  }))
  assert.ok(cachedResults.every(result => result.status === 200), 'Warm-cache requests should bypass upstream rate limits')
  const additionalUpstreamRequestsForWarmCacheHits = fetchCount - callsAfterWarm
  assert.equal(additionalUpstreamRequestsForWarmCacheHits, 0, 'Warm-cache requests must not call the upstream service')

  let integrationServer
  let httpClientAgent
  let httpResults
  let powerClimateHttpResults
  let powerClimateHttpUpstreamRequests = 0
  let uniqueHttpResults
  let uniqueHttpElapsedMs = 0
  let uniqueHttpUpstreamRequests = 0
  let httpPeakConcurrentRequests = 0
  let httpActiveRequests = 0
  const previousSuccessDelay = mockedSuccessDelayMs
  const httpStartedAt = performance.now()
  setMemoryPhase('production HTTP router: same-key and unique-coordinate bursts')
  try {
    const serverModule = await import(pathToFileURL(path.join(appRoot, 'server/index.mjs')).href)
    integrationServer = serverModule.createFieldShiftServer()
    await new Promise((resolve, reject) => {
      integrationServer.once('listening', resolve)
      integrationServer.once('error', reject)
      integrationServer.listen(0, '127.0.0.1')
    })
    const port = integrationServer.address().port
    assert.ok(port > 0, 'Production test server should bind to an ephemeral nonzero port.')
    mockedSuccessDelayMs = 100
    httpClientAgent = new Agent({ keepAlive: true, maxSockets: 128, maxTotalSockets: 128 })
    integrationServer.on('request', (_request, response) => {
      httpActiveRequests++
      httpPeakConcurrentRequests = Math.max(httpPeakConcurrentRequests, httpActiveRequests)
      response.once('finish', () => { httpActiveRequests-- })
    })
    const requestOverHttp = (requestPath, headers = {}) => new Promise((resolve, reject) => {
      const request = httpRequest({ hostname: '127.0.0.1', port, path: requestPath, method: 'GET', headers, agent: httpClientAgent }, response => {
        const chunks = []
        response.on('data', chunk => chunks.push(chunk))
        response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks).toString('utf8') }))
      })
      request.once('error', reject)
      request.end()
    })
    const coalescedPath = '/api/power-climate-history?latitude=52.125&longitude=-70.25'
    httpResults = await Promise.all(Array.from({ length: nodeCount }, () => requestOverHttp(coalescedPath)))
    const climateCallsBefore = fetchCount
    const dateNow = new Date()
    const climateEnd = new Date(Date.UTC(dateNow.getUTCFullYear(), dateNow.getUTCMonth(), 0))
    const climateStart = new Date(Date.UTC(climateEnd.getUTCFullYear() - 1, climateEnd.getUTCMonth() + 1, 1))
    const formatClimateDate = date => `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}`
    const powerClimatePath = `/api/power-climate?latitude=52.125&longitude=-70.25&start=${formatClimateDate(climateStart)}&end=${formatClimateDate(climateEnd)}`
    powerClimateHttpResults = await Promise.all(Array.from({ length: nodeCount }, () => requestOverHttp(powerClimatePath, { 'accept-encoding': 'gzip' })))
    powerClimateHttpUpstreamRequests = fetchCount - climateCallsBefore
    const gzipCheck = await new Promise((resolve, reject) => {
      const request = httpRequest({ hostname: '127.0.0.1', port, path: powerClimatePath, method: 'GET', headers: { 'accept-encoding': 'br, gzip;q=1' }, agent: httpClientAgent }, response => {
        const chunks = []
        response.on('data', chunk => chunks.push(chunk))
        response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }))
      })
      request.once('error', reject)
      request.end()
    })
    assert.equal(gzipCheck.status, 200)
    assert.equal(gzipCheck.headers['content-encoding'], 'gzip')
    assert.equal(gzipCheck.headers.vary, 'Accept-Encoding')
    const decompressedClimate = JSON.parse(gunzipSync(gzipCheck.body).toString('utf8'))
    assert.ok(decompressedClimate.daily?.properties?.parameter?.PRECTOTCORR, 'Compressed current-climate payload should decode to the expected NASA daily dataset shape.')
    const uniqueHttpFetchesBefore = fetchCount
    mockedSuccessDelayMs = 2
    const uniqueHttpStartedAt = performance.now()
    uniqueHttpResults = await Promise.all(Array.from({ length: nodeCount }, (_, index) => {
      const latitude = (30 + index * 0.0001).toFixed(4)
      const longitude = (100 + index * 0.0001).toFixed(4)
      return requestOverHttp(`/api/power-climate-history?latitude=${latitude}&longitude=${longitude}`)
    }))
    uniqueHttpElapsedMs = Math.round(performance.now() - uniqueHttpStartedAt)
    uniqueHttpUpstreamRequests = fetchCount - uniqueHttpFetchesBefore
  } finally {
    mockedSuccessDelayMs = previousSuccessDelay
    httpClientAgent?.destroy()
    if (integrationServer?.listening) {
      integrationServer.closeAllConnections()
      await new Promise(resolve => integrationServer.close(resolve))
    }
  }
  const httpElapsedMs = Math.round(performance.now() - httpStartedAt)
  const httpStatusCounts = httpResults.reduce((counts, result) => (counts[result.status] = (counts[result.status] || 0) + 1, counts), {})
  assert.ok(httpResults.every(result => result.status === 200), `Expected all ${nodeCount} real HTTP requests to succeed; got ${JSON.stringify(httpStatusCounts)}`)
  assert.ok(httpPeakConcurrentRequests >= 100, `Expected hundreds of concurrent HTTP requests; saw ${httpPeakConcurrentRequests}`)
  assert.equal(JSON.parse(httpResults[0].body).available, true, 'HTTP route should return its parsed POWER history body')
  const powerClimateStatusCounts = powerClimateHttpResults.reduce((counts, result) => (counts[result.status] = (counts[result.status] || 0) + 1, counts), {})
  assert.ok(powerClimateHttpResults.every(result => result.status === 200), `Same-key current-climate HTTP requests should all succeed: ${JSON.stringify(powerClimateStatusCounts)}`)
  assert.ok(powerClimateHttpResults.every(result => result.headers['content-encoding'] === 'gzip'), 'Same-key current-climate results should use cached gzip encoding for clients that advertise support.')
  assert.equal(powerClimateHttpUpstreamRequests, 2, 'The actual HTTP router should coalesce 1,000 current-climate requests to one daily and one normal read')
  const uniqueHttpStatusCounts = uniqueHttpResults.reduce((counts, result) => (counts[result.status] = (counts[result.status] || 0) + 1, counts), {})
  assert.equal(uniqueHttpResults.length, nodeCount)
  assert.equal(httpStatusCounts[200], nodeCount)
  assert.ok(uniqueHttpStatusCounts[200] > 0 && uniqueHttpStatusCounts[200] <= 30, 'One client should receive its bounded allowance of distinct cold reads')
  assert.equal(uniqueHttpStatusCounts[200] + uniqueHttpStatusCounts[429], nodeCount, `Unique HTTP burst should succeed or be rate limited, got ${JSON.stringify(uniqueHttpStatusCounts)}`)
  assert.equal(uniqueHttpUpstreamRequests, uniqueHttpStatusCounts[200], 'Rate-limited requests must not reach NASA POWER')
  assert.equal(fetchCount - callsAfterWarm, 3 + uniqueHttpUpstreamRequests, 'The actual HTTP router should coalesce 1,000 monthly and 1,000 recent-climate requests to three mocked reads total')
  assert.equal(upstreamGateSnapshot().active, 0)
  assert.equal(upstreamGateSnapshot().queued, 0)

  setMemoryPhase('10,000 bounded rate-limit key inserts')
  const rateMap = new Map()
  for (let index = 0; index < 10_000; index++) consumeRateLimit(rateMap, `address-${index}`, { limit: 4, windowMs: 600_000, maxKeys: 256 })
  assert.ok(rateMap.size <= 256, 'Rate-limit address storage must remain bounded')

  setMemoryPhase('1,000-request mocked service-outage batches')
  const { handleSoilGridsContext } = await import(pathToFileURL(path.join(appRoot, 'server/soilgrids.mjs')).href)
  const { handleHlsSample } = await import(pathToFileURL(path.join(appRoot, 'server/hls.mjs')).href)
  const { handleHlsFieldSample } = await import(pathToFileURL(path.join(appRoot, 'server/hls-field.mjs')).href)
  const { handleNexClimateHorizon } = await import(pathToFileURL(path.join(appRoot, 'server/nex.mjs')).href)
  console.error = () => {}
  let unavailableActive = 0
  let unavailablePeak = 0
  let unavailableFetches = 0
  globalThis.fetch = async (_url, options = {}) => {
    if (options.signal?.aborted) throw options.signal.reason
    unavailableActive++
    unavailablePeak = Math.max(unavailablePeak, unavailableActive)
    unavailableFetches++
    await new Promise(resolve => setTimeout(resolve, 2))
    unavailableActive--
    return new Response('synthetic upstream unavailable', { status: 503, headers: { 'Content-Type': 'text/plain' } })
  }

  async function runUnavailableBatch(name, handler, requestForIndex, allowedStatuses) {
    const fetchesBefore = unavailableFetches
    const started = performance.now()
    const outputs = await Promise.all(Array.from({ length: nodeCount }, async (_, index) => {
      const capture = responseCapture()
      await handler(requestForIndex(index), capture.res)
      return capture.output
    }))
    for (let attempt = 0; attempt < 100 && (upstreamGateSnapshot().active || upstreamGateSnapshot().queued); attempt++) {
      await new Promise(resolve => setTimeout(resolve, 5))
    }
    const elapsed = Math.round(performance.now() - started)
    const counts = outputs.reduce((result, item) => (result[item.status] = (result[item.status] || 0) + 1, result), {})
    assert.ok(outputs.every(item => allowedStatuses.includes(item.status)), `${name} should return bounded service errors during mocked NASA outage; got ${JSON.stringify(counts)}`)
    assert.ok(unavailablePeak <= upstreamGateSnapshot().maxConcurrent, `${name} exceeded global upstream concurrency`)
    assert.equal(upstreamGateSnapshot().active, 0, `${name} should leave no active upstream tasks`)
    assert.equal(upstreamGateSnapshot().queued, 0, `${name} should drain its bounded queue`)
    return { requests: outputs.length, statuses: counts, elapsedMs: elapsed, mockedUpstreamCalls: unavailableFetches - fetchesBefore, peakMockUpstreamConcurrency: unavailablePeak }
  }

  const soilGridLoad = await runUnavailableBatch('SoilGrids', handleSoilGridsContext, index => {
    const latitude = 30 + index * 0.0001, longitude = -100 + index * 0.0001
    return { method: 'GET', url: `/?latitude=${latitude}&longitude=${longitude}`, socket: { remoteAddress: `soil-client-${index}` } }
  }, [502, 503])
  const hlsPointLoad = await runUnavailableBatch('HLS point', handleHlsSample, index => {
    const latitude = 30 + index * 0.0001, longitude = -100 + index * 0.0001
    return { method: 'GET', url: `/?latitude=${latitude}&longitude=${longitude}`, socket: { remoteAddress: `hls-client-${index}` } }
  }, [502, 503])
  const hlsFieldLoad = await runUnavailableBatch('HLS field', handleHlsFieldSample, index => {
    const latitude = 30 + index * 0.0001, longitude = -100 + index * 0.0001
    const points = [
      { latitude, longitude },
      { latitude: latitude + 0.0001, longitude },
      { latitude, longitude: longitude + 0.0001 },
    ]
    const req = Readable.from([Buffer.from(JSON.stringify({ points }))])
    Object.assign(req, { method: 'POST', url: '/', socket: { remoteAddress: `hls-field-client-${index}` } })
    return req
  }, [502, 503])
  const nexLoad = await runUnavailableBatch('NEX', handleNexClimateHorizon, index => {
    const latitude = 30 + index * 0.0001, longitude = -100 + index * 0.0001
    return { method: 'GET', url: `/?latitude=${latitude}&longitude=${longitude}`, socket: { remoteAddress: `nex-client-${index}` } }
  }, [502, 503])

  setMemoryPhase('bounded queue, streaming, cancellation, and body-size checks')
  process.env.FIELDSHIFT_UPSTREAM_CONCURRENCY = '2'
  process.env.FIELDSHIFT_UPSTREAM_QUEUE_LIMIT = '3'
  process.env.FIELDSHIFT_UPSTREAM_MAX_RESPONSE_BYTES = '4'
  const isolatedGate = await import(`${pathToFileURL(path.join(appRoot, 'server/upstream-gate.mjs')).href}?capacity-test=1`)
  let isolatedActive = 0
  let isolatedPeak = 0
  globalThis.fetch = async () => {
    isolatedActive++
    isolatedPeak = Math.max(isolatedPeak, isolatedActive)
    await new Promise(resolve => setTimeout(resolve, 12))
    isolatedActive--
    return { ok: true }
  }
  const cancelled = new AbortController()
  const flood = Array.from({ length: 20 }, (_, index) => isolatedGate.guardedFetch(`https://mock.invalid/${index}`, index === 4 ? { signal: cancelled.signal } : {}))
  cancelled.abort()
  const floodResults = await Promise.allSettled(flood)
  const capacityRejected = floodResults.filter(result => result.status === 'rejected' && result.reason?.code === 'FIELDSHIFT_UPSTREAM_CAPACITY').length
  const abortedQueued = floodResults.filter(result => result.status === 'rejected' && result.reason?.name === 'AbortError').length
  assert.equal(isolatedPeak, 2, 'Isolated upstream gate must enforce its concurrency limit')
  assert.equal(capacityRejected, 15, 'Over-capacity queue must reject promptly instead of growing without bound')
  assert.equal(abortedQueued, 1, 'Aborted queued work must be removed promptly')
  assert.deepEqual(isolatedGate.upstreamGateSnapshot(), { active: 0, queued: 0, maxConcurrent: 2, maxQueued: 3 })
  const overloadedResponse = responseCapture()
  isolatedGate.sendUpstreamCapacity(overloadedResponse.res, 'Synthetic capacity test.')
  assert.equal(overloadedResponse.output.status, 503)
  assert.equal(overloadedResponse.output.headers['Retry-After'], '2')

  const delayedBodies = []
  let streamingFetches = 0
  globalThis.fetch = async () => {
    streamingFetches++
    const body = new ReadableStream({ start(controller) { delayedBodies.push(controller) } })
    return new Response(body, { status: 200, headers: { 'Content-Type': 'text/plain' } })
  }
  const waitFor = async (predicate, label) => {
    const deadline = Date.now() + 2_000
    while (!predicate()) {
      if (Date.now() >= deadline) throw new Error(`Timed out waiting for ${label}`)
      await new Promise(resolve => setTimeout(resolve, 1))
    }
  }
  const streaming = Array.from({ length: 3 }, (_, index) => isolatedGate.guardedFetch(`https://mock.invalid/stream-${index}`))
  await waitFor(() => delayedBodies.length === 2, 'two guarded streaming response bodies')
  assert.deepEqual(isolatedGate.upstreamGateSnapshot(), { active: 2, queued: 1, maxConcurrent: 2, maxQueued: 3 }, 'The gate must retain permits while upstream bodies are still streaming')
  assert.equal(streamingFetches, 2, 'Queued upstream work must not start before a response body is drained')
  delayedBodies[0].enqueue(new TextEncoder().encode('okay'))
  delayedBodies[0].close()
  const firstStreamResponse = await streaming[0]
  assert.equal(await firstStreamResponse.text(), 'okay')
  await waitFor(() => delayedBodies.length === 3, 'third streaming request after one body drains')
  assert.equal(streamingFetches, 3)
  for (const controller of delayedBodies.slice(1)) {
    controller.enqueue(new TextEncoder().encode('okay'))
    controller.close()
  }
  const streamingResponses = await Promise.all(streaming.slice(1))
  assert.deepEqual(await Promise.all(streamingResponses.map(response => response.text())), ['okay', 'okay'])
  assert.deepEqual(isolatedGate.upstreamGateSnapshot(), { active: 0, queued: 0, maxConcurrent: 2, maxQueued: 3 })

  const abortDuringBody = new AbortController()
  globalThis.fetch = async () => new Response(new ReadableStream({ start(controller) { delayedBodies.push(controller) } }), { status: 200 })
  const abortingStream = isolatedGate.guardedFetch('https://mock.invalid/abort-body', { signal: abortDuringBody.signal })
  await waitFor(() => delayedBodies.length === 4, 'abort test response body')
  abortDuringBody.abort(new DOMException('Synthetic stream cancellation.', 'AbortError'))
  await assert.rejects(abortingStream, error => error.name === 'AbortError')
  assert.deepEqual(isolatedGate.upstreamGateSnapshot(), { active: 0, queued: 0, maxConcurrent: 2, maxQueued: 3 }, 'Aborting a streaming response must cancel its reader and release the slot')

  globalThis.fetch = async () => new Response('12345', { status: 200 })
  await assert.rejects(isolatedGate.guardedFetch('https://mock.invalid/too-large'), error => error.code === 'FIELDSHIFT_UPSTREAM_RESPONSE_TOO_LARGE')
  assert.deepEqual(isolatedGate.upstreamGateSnapshot(), { active: 0, queued: 0, maxConcurrent: 2, maxQueued: 3 }, 'Oversized bodies must release their gate slot')

  const memoryEnd = sampleProcessMemory()
  clearInterval(memorySampler)
  const report = {
    date: reportDate,
    upstream: 'fully mocked; no NASA/OpenAI requests were made',
    processMemory: {
      scope: 'Node load-test process containing the production router, synthetic clients, and mocked upstreams; not a browser or isolated deployment container measurement',
      samplingIntervalMs: 25,
      startBytes: { rss: memoryStart.rss, heapUsed: memoryStart.heapUsed, external: memoryStart.external, arrayBuffers: memoryStart.arrayBuffers },
      peakBytes: { ...memoryPeak },
      phasePeakBytes: memoryPhasePeaks,
      endBytes: { rss: memoryEnd.rss, heapUsed: memoryEnd.heapUsed, external: memoryEnd.external, arrayBuffers: memoryEnd.arrayBuffers },
      peakRssGrowthBytes: Math.max(0, memoryPeak.rss - memoryStart.rss),
      peakHeapGrowthBytes: Math.max(0, memoryPeak.heapUsed - memoryStart.heapUsed),
    },
    powerHistory: {
      concurrentUniqueRequests: nodeCount,
      statusCounts: results.reduce((counts, result) => (counts[result.status] = (counts[result.status] || 0) + 1, counts), {}),
      elapsedMs,
      peakMockUpstreamRequests: powerHistoryPeakFetches,
      configuredProviderConcurrency: 5,
      configuredMaxConcurrent: upstreamGateSnapshot().maxConcurrent,
      warmCacheHits: cachedResults.length,
      coalescedSameKeyCacheMisses: duplicateMisses.length,
      upstreamRequestsForCoalescedMisses: afterDuplicateMiss - beforeDuplicateMiss,
      additionalUpstreamRequestsForWarmCacheHits,
    },
    productionHttpIntegration: {
      simultaneousClientRequests: httpResults.length,
      statusCounts: httpStatusCounts,
      peakConcurrentServerRequests: httpPeakConcurrentRequests,
      elapsedMs: httpElapsedMs,
      upstreamRequestsForCoalescedBurst: 1,
      powerClimateBurst: { requests: powerClimateHttpResults.length, statusCounts: powerClimateStatusCounts, upstreamRequests: powerClimateHttpUpstreamRequests },
      uniqueCoordinateBurst: { requestsFromOneClient: uniqueHttpResults.length, statusCounts: uniqueHttpStatusCounts, elapsedMs: uniqueHttpElapsedMs, mockedUpstreamRequests: uniqueHttpUpstreamRequests },
      createdServerPort: 'ephemeral; production router factory',
      isolatedServerProcessMemory: isolatedServerMemory,
    },
    proxiedServiceOutageLoad: { perEndpointRequests: nodeCount, allExternalResponsesMockedAs503: true, maxConfiguredUpstreamConcurrency: upstreamGateSnapshot().maxConcurrent, soilGrids: soilGridLoad, hlsPoint: hlsPointLoad, hlsField: hlsFieldLoad, nex: nexLoad },
    rateLimitBookkeeping: { uniqueAddresses: 10_000, retainedEntries: rateMap.size, configuredMaxKeys: 256 },
    backpressure: { configuredConcurrency: 2, configuredQueue: 3, overCapacityRejected: capacityRejected, queueSaturationResponse: overloadedResponse.output.status, retryAfterSeconds: overloadedResponse.output.headers['Retry-After'], abortedQueueEntriesRemoved: abortedQueued, streamingResponsesHoldConcurrencyPermitsUntilDrained: true, streamingResponseChecks: streaming.length, streamingAbortReleasesPermit: true, maxResponseBytes: 4, oversizedResponseRejected: true },
  }
  const reportDir = path.join(appRoot, 'docs/validation/results')
  await fs.mkdir(reportDir, { recursive: true })
  await fs.writeFile(path.join(reportDir, `load-test-${reportDate}.json`), `${JSON.stringify(report, null, 2)}\n`)
  console.log(JSON.stringify(report, null, 2))
} finally {
  if (memorySampler) clearInterval(memorySampler)
  globalThis.fetch = originalFetch
  console.error = originalConsoleError
}
