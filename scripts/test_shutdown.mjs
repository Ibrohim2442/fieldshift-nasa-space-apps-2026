import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { request as httpRequest } from 'node:http'
import { createServer as createPortServer } from 'node:net'
import { fileURLToPath, pathToFileURL } from 'node:url'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(scriptDir, '..')
const reportDate = new Date().toISOString().slice(0, 10)

async function availablePort() {
  const probe = createPortServer()
  await new Promise((resolve, reject) => {
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', resolve)
  })
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  return port
}

function get(port, requestPath) {
  return new Promise((resolve, reject) => {
    const req = httpRequest({ hostname: '127.0.0.1', port, path: requestPath, method: 'GET', agent: false }, res => {
      const chunks = []
      res.on('data', chunk => chunks.push(chunk))
      res.once('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }))
    })
    req.once('error', reject)
    req.setTimeout(5_000, () => req.destroy(new Error('Local shutdown test request timed out.')))
    req.end()
  })
}

async function waitFor(predicate, label, child, stderr, timeoutMs = 5_000) {
  const deadline = Date.now() + timeoutMs
  while (!predicate()) {
    if (child.exitCode !== null || child.signalCode !== null) throw new Error(`${label}: child exited early (${child.exitCode}, ${child.signalCode}): ${stderr()}`)
    if (Date.now() >= deadline) throw new Error(`${label}: timed out: ${stderr()}`)
    await new Promise(resolve => setTimeout(resolve, 10))
  }
}

async function runCase({ name, mockDelayMs, shutdownGraceMs, expectCompleted }) {
  const port = await availablePort()
  const child = spawn(process.execPath, [
    '--import', pathToFileURL(path.join(scriptDir, 'mock_power_preload.mjs')).href,
    path.join(appRoot, 'server/index.mjs'),
  ], {
    cwd: appRoot,
    env: {
      ...process.env,
      PORT: String(port),
      FIELDSHIFT_MOCK_FETCH_DELAY_MS: String(mockDelayMs),
      FIELDSHIFT_SHUTDOWN_GRACE_MS: String(shutdownGraceMs),
    },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  })
  const childExit = new Promise(resolve => {
    child.once('exit', (code, signal) => resolve({ code, signal }))
    child.once('error', error => resolve({ error }))
  })
  let ready = false
  let fetchCalls = 0
  let delivered = false
  let stdoutBuffer = ''
  let stderr = ''
  child.stdout.setEncoding('utf8')
  child.stderr.setEncoding('utf8')
  child.stdout.on('data', chunk => {
    stdoutBuffer += chunk
    const lines = stdoutBuffer.split(/\r?\n/)
    stdoutBuffer = lines.pop() || ''
    for (const line of lines) {
      if (line.includes(`FieldShift listening on http://localhost:${port}`)) ready = true
      if (!line.startsWith('__FIELDSHIFT_MEMORY__')) continue
      try { fetchCalls = Math.max(fetchCalls, JSON.parse(line.slice('__FIELDSHIFT_MEMORY__'.length)).fetchCalls || 0) } catch {}
    }
  })
  child.stderr.on('data', chunk => { stderr += chunk })
  child.on('message', message => { if (message?.type === 'signal-delivered') delivered = true })

  try {
    await waitFor(() => ready, `${name} startup`, child, () => stderr)
    const inFlight = get(port, '/api/power-climate-history?latitude=52.125&longitude=-70.25')
      .then(value => ({ ok: true, value }), error => ({ ok: false, error }))
    await waitFor(() => fetchCalls >= 1, `${name} upstream start`, child, () => stderr)
    child.send('simulate-sigterm')
    await waitFor(() => delivered, `${name} signal delivery`, child, () => stderr)
    child.disconnect()
    const newRequest = await get(port, '/healthz').then(value => ({ ok: true, value }), error => ({ ok: false, error }))
    assert.equal(newRequest.ok, false, `${name}: the listener should stop accepting new requests after SIGTERM`)
    assert.ok(['ECONNREFUSED', 'ECONNRESET'].includes(newRequest.error?.code), `${name}: expected a closed local listener, got ${newRequest.error?.code}`)

    const outcome = await inFlight
    const exit = await Promise.race([
      childExit,
      new Promise((_, reject) => {
        const timer = setTimeout(() => reject(new Error(`${name}: server did not exit after draining`)), 5_000)
        timer.unref()
      }),
    ])
    if (expectCompleted) {
      assert.equal(outcome.ok, true, `${name}: an accepted request should finish inside the grace period: ${outcome.error?.message}`)
      assert.equal(outcome.value.status, 200)
      assert.equal(JSON.parse(outcome.value.body).available, true)
      assert.equal(exit.code, 0, `${name}: a completed drain should exit cleanly`)
    } else {
      assert.equal(outcome.ok, false, `${name}: the request should be cut off when the shutdown deadline expires`)
      assert.equal(exit.code, 1, `${name}: an expired drain should report failure`)
    }
    return { case: name, acceptedRequestCompleted: outcome.ok, newConnectionsRejected: true, exitCode: exit.code, mockedUpstreamCalls: fetchCalls, graceMs: shutdownGraceMs, mockDelayMs }
  } finally {
    if (child.connected) child.disconnect()
    if (child.exitCode === null && child.signalCode === null) child.kill()
    await childExit
  }
}

const completed = await runCase({ name: 'in-flight request drains', mockDelayMs: 400, shutdownGraceMs: 2_000, expectCompleted: true })
const timedOut = await runCase({ name: 'bounded shutdown deadline', mockDelayMs: 1_000, shutdownGraceMs: 150, expectCompleted: false })
const report = {
  date: reportDate,
  scope: 'Production Node server entrypoint, local HTTP, simulated SIGTERM via test-only IPC; all upstream fetches mocked',
  cases: [completed, timedOut],
}
await fs.writeFile(path.join(appRoot, 'docs/validation/results', `shutdown-test-${reportDate}.json`), `${JSON.stringify(report, null, 2)}\n`)
console.log(JSON.stringify(report, null, 2))
