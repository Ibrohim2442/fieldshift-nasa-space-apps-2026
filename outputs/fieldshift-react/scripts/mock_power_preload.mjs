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

const state = { active: 0, peakActive: 0, fetchCalls: 0 }
globalThis.__fieldShiftMockState = state
globalThis.fetch = async (_url, options = {}) => {
  if (options.signal?.aborted) throw options.signal.reason
  state.active++
  state.fetchCalls++
  state.peakActive = Math.max(state.peakActive, state.active)
  try {
    await new Promise(resolve => setTimeout(resolve, 100))
    if (options.signal?.aborted) throw options.signal.reason
    return new Response(payload, { status: 200, headers: { 'Content-Type': 'application/json' } })
  } finally {
    state.active--
  }
}

const sample = () => {
  const memory = process.memoryUsage()
  process.stdout.write(`__FIELDSHIFT_MEMORY__${JSON.stringify({ ...memory, fetchCalls: state.fetchCalls, peakActive: state.peakActive })}\n`)
}
sample()
const timer = setInterval(sample, 25)
timer.unref()
