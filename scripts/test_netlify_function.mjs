import assert from 'node:assert/strict'
import fieldShiftApi, { config } from '../netlify/functions/api.mjs'

const originalFetch = globalThis.fetch
let externalRequestCount = 0
globalThis.fetch = async () => {
  externalRequestCount++
  throw new Error('Unexpected external request in the Netlify adapter test.')
}

async function invoke(path, { method = 'GET', body, ip = '203.0.113.20' } = {}) {
  const request = new Request(`https://fieldshift.test${path}`, {
    method,
    headers: body === undefined ? undefined : { 'content-type': 'application/json' },
    body,
  })
  return fieldShiftApi(request, { ip, params: {} })
}

try {
  assert.deepEqual(config.path, [
    '/healthz',
    '/api/advisor',
    '/api/hls-sample',
    '/api/hls-field-sample',
    '/api/nex-climate-horizon',
    '/api/soilgrids-context',
    '/api/power-climate-history',
    '/api/power-climate',
  ])
  assert.equal('method' in config, false, 'The adapter must handle supported methods so app handlers can return their own 405 response.')

  const health = await invoke('/healthz')
  assert.equal(health.status, 200)
  assert.deepEqual(await health.json(), { status: 'ok' })
  assert.equal(health.headers.get('x-frame-options'), 'DENY')

  const head = await invoke('/healthz', { method: 'HEAD' })
  assert.equal(head.status, 200)
  assert.equal(await head.text(), '')

  const advisor = await invoke('/api/advisor')
  assert.equal(advisor.status, 200)
  assert.equal(typeof (await advisor.json()).available, 'boolean')

  const invalidCoordinates = await invoke('/api/power-climate?latitude=91&longitude=0')
  assert.equal(invalidCoordinates.status, 400)

  const missingSoilCoordinates = await invoke('/api/soilgrids-context')
  assert.equal(missingSoilCoordinates.status, 400)

  const invalidField = await invoke('/api/hls-field-sample', {
    method: 'POST',
    body: JSON.stringify({ points: [] }),
  })
  assert.equal(invalidField.status, 400)

  const oversizedField = await invoke('/api/hls-field-sample', {
    method: 'POST',
    body: JSON.stringify({ points: [], padding: 'x'.repeat(12_100) }),
  })
  assert.equal(oversizedField.status, 413)

  const wrongMethod = await invoke('/api/nex-climate-horizon', { method: 'POST', body: '{}' })
  assert.equal(wrongMethod.status, 405)

  const missingRoute = await invoke('/api/not-a-fieldshift-route')
  assert.equal(missingRoute.status, 404)

  assert.equal(externalRequestCount, 0, 'Invalid and health requests must not call external services.')
  console.log(JSON.stringify({
    checks: 10,
    routeCount: config.path.length,
    externalRequestCount,
    result: 'passed',
  }, null, 2))
} finally {
  globalThis.fetch = originalFetch
}
