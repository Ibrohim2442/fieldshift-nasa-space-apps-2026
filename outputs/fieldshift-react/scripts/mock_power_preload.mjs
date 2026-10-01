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

function powerClimatePayload(url) {
  const dates = {}
  const start = url.searchParams.get('start')
  const end = url.searchParams.get('end')
  const first = Date.UTC(Number(start?.slice(0, 4)), Number(start?.slice(4, 6)) - 1, Number(start?.slice(6, 8)))
  const last = Date.UTC(Number(end?.slice(0, 4)), Number(end?.slice(4, 6)) - 1, Number(end?.slice(6, 8)))
  for (let time = first; time <= last; time += 86_400_000) {
    const date = new Date(time).toISOString().slice(0, 10).replaceAll('-', '')
    dates[date] = '2.0'
  }
  const temp = Object.fromEntries(Object.keys(dates).map(date => [date, '15.0']))
  const units = {
    PRECTOTCORR: 'mm/day', T2M: 'C', T2M_MAX: 'C', T2M_MIN: 'C', RH2M: '%', WS2M: 'm/s',
    ALLSKY_SFC_SW_DWN: 'MJ/m^2/day', PS: 'kPa', GWETROOT: '1',
  }
  const values = {
    PRECTOTCORR: dates, T2M: temp,
    T2M_MAX: Object.fromEntries(Object.keys(dates).map(date => [date, '20.0'])),
    T2M_MIN: Object.fromEntries(Object.keys(dates).map(date => [date, '10.0'])),
    RH2M: Object.fromEntries(Object.keys(dates).map(date => [date, '50.0'])),
    WS2M: Object.fromEntries(Object.keys(dates).map(date => [date, '2.0'])),
    ALLSKY_SFC_SW_DWN: Object.fromEntries(Object.keys(dates).map(date => [date, '20.0'])),
    PS: Object.fromEntries(Object.keys(dates).map(date => [date, '100.0'])),
    GWETROOT: Object.fromEntries(Object.keys(dates).map(date => [date, '0.5'])),
  }
  return {
    parameters: Object.fromEntries(Object.entries(units).map(([name, unit]) => [name, { units: unit }])),
    properties: { parameter: values },
  }
}

function powerNormalPayload() {
  const monthKeys = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
  return {
    header: { range: '20-year Meteorological and Solar Monthly & Annual Climatologies (January 2001 - December 2020)' },
    parameters: { PRECTOTCORR: { units: 'mm/day' }, T2M: { units: 'C' }, GWETROOT: { units: '1' } },
    properties: { parameter: {
      PRECTOTCORR: Object.fromEntries(monthKeys.map(month => [month, '3.0'])),
      T2M: Object.fromEntries(monthKeys.map(month => [month, '12.0'])),
      GWETROOT: Object.fromEntries(monthKeys.map(month => [month, '0.4'])),
    } },
  }
}

const state = { active: 0, peakActive: 0, fetchCalls: 0 }
globalThis.__fieldShiftMockState = state
const configuredDelay = Number(process.env.FIELDSHIFT_MOCK_FETCH_DELAY_MS)
const fetchDelayMs = Number.isSafeInteger(configuredDelay) && configuredDelay > 0 ? Math.min(configuredDelay, 5_000) : 100
globalThis.fetch = async (_url, options = {}) => {
  if (options.signal?.aborted) throw options.signal.reason
  state.active++
  state.fetchCalls++
  state.peakActive = Math.max(state.peakActive, state.active)
  try {
    await new Promise(resolve => setTimeout(resolve, fetchDelayMs))
    if (options.signal?.aborted) throw options.signal.reason
    const url = new URL(_url)
    const responseBody = url.pathname.includes('/temporal/daily/')
      ? JSON.stringify(powerClimatePayload(url))
      : url.pathname.includes('/temporal/climatology/')
        ? JSON.stringify(powerNormalPayload())
        : payload
    return new Response(responseBody, { status: 200, headers: { 'Content-Type': 'application/json' } })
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

if (process.send) {
  process.on('message', message => {
    if (message !== 'simulate-sigterm') return
    process.emit('SIGTERM')
    process.send({ type: 'signal-delivered' })
  })
}
