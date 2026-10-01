import { isIP } from 'node:net'

const configured = (value, fallback, maximum) => {
  const parsed = Number(value)
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, maximum) : fallback
}

const maxConcurrent = configured(process.env.FIELDSHIFT_UPSTREAM_CONCURRENCY, 32, 128)
const maxPowerConcurrent = configured(process.env.FIELDSHIFT_POWER_CONCURRENCY, 5, 32)
const maxQueued = configured(process.env.FIELDSHIFT_UPSTREAM_QUEUE_LIMIT, 2_048, 20_000)
const maxResponseBytes = configured(process.env.FIELDSHIFT_UPSTREAM_MAX_RESPONSE_BYTES, 2_000_000, 16_000_000)
const trustedProxyHops = configured(process.env.FIELDSHIFT_TRUSTED_PROXY_HOPS, 0, 8)
let active = 0
const activeByHost = new Map()
const pending = []
let rateLimitCalls = 0

export function consumeRateLimit(windows, address, { limit, windowMs, maxKeys = 1_000 }) {
  const now = Date.now()
  const key = address || 'unknown'
  const recent = (windows.get(key) || []).filter(at => now - at < windowMs)
  const limited = recent.length >= limit
  if (!limited) recent.push(now)
  windows.delete(key)
  windows.set(key, recent)
  while (windows.size > maxKeys) windows.delete(windows.keys().next().value)
  if (++rateLimitCalls % 128 === 0) {
    for (const [candidate, values] of windows) {
      if (!values.some(at => now - at < windowMs)) windows.delete(candidate)
    }
  }
  return limited
}

export function requestClientKey(req) {
  const socketAddress = req.socket?.remoteAddress || 'unknown'
  if (!trustedProxyHops) return socketAddress
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded !== 'string') return socketAddress
  const addresses = forwarded.split(',').map(value => value.trim()).filter(value => isIP(value) !== 0)
  return addresses[Math.max(0, addresses.length - trustedProxyHops)] || socketAddress
}

export class UpstreamCapacityError extends Error {
  constructor() {
    super('FieldShift upstream request capacity is full.')
    this.name = 'UpstreamCapacityError'
    this.code = 'FIELDSHIFT_UPSTREAM_CAPACITY'
  }
}

export function sendUpstreamCapacity(res, message = 'The data service is busy. Retry this request shortly.') {
  if (res.headersSent || res.destroyed) return
  res.writeHead(503, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Retry-After': '2',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(JSON.stringify({ error: message }))
}

function tooLargeError(maxBytes) {
  const error = new Error(`Upstream response exceeded the ${maxBytes}-byte limit.`)
  error.name = 'UpstreamResponseTooLargeError'
  error.code = 'FIELDSHIFT_UPSTREAM_RESPONSE_TOO_LARGE'
  return error
}

async function bufferResponse(response, maxBytes, signal) {
  const body = response?.body
  if (!body || typeof body.getReader !== 'function') return response

  const declaredLength = Number(response.headers?.get('content-length'))
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    try { await body.cancel() } catch {}
    throw tooLargeError(maxBytes)
  }

  const reader = body.getReader()
  const chunks = []
  let total = 0
  const abort = () => { void reader.cancel(signal.reason).catch(() => {}) }
  signal?.addEventListener('abort', abort, { once: true })
  try {
    while (true) {
      if (signal?.aborted) throw signal.reason ?? new DOMException('The operation was aborted.', 'AbortError')
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > maxBytes) {
        const error = tooLargeError(maxBytes)
        try { await reader.cancel(error) } catch {}
        throw error
      }
      chunks.push(value)
    }
    if (signal?.aborted) throw signal.reason ?? new DOMException('The operation was aborted.', 'AbortError')
    const bytes = new Uint8Array(total)
    let offset = 0
    for (const chunk of chunks) {
      bytes.set(chunk, offset)
      offset += chunk.byteLength
    }
    return new Response(bytes, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    })
  } catch (error) {
    try { await reader.cancel(error) } catch {}
    if (signal?.aborted) throw signal.reason ?? new DOMException('The operation was aborted.', 'AbortError')
    throw error
  } finally {
    signal?.removeEventListener('abort', abort)
    reader.releaseLock()
  }
}

function start(task) {
  if (task.signal?.aborted) {
    task.cleanup()
    task.reject(task.signal.reason ?? new DOMException('The operation was aborted.', 'AbortError'))
    return
  }
  task.cleanup()
  active++
  activeByHost.set(task.host, (activeByHost.get(task.host) || 0) + 1)
  Promise.resolve()
    .then(() => globalThis.fetch(task.input, task.options))
    .then(response => bufferResponse(response, task.maxResponseBytes, task.signal))
    .then(task.resolve, task.reject)
    .finally(() => {
      active--
      const hostActive = (activeByHost.get(task.host) || 1) - 1
      if (hostActive > 0) activeByHost.set(task.host, hostActive)
      else activeByHost.delete(task.host)
      drain()
    })
}

function requestHost(input) {
  const raw = typeof input === 'string' ? input : input?.url
  try { return new URL(raw).hostname.toLowerCase() } catch { return 'unknown' }
}

function canStart(task) {
  if (active >= maxConcurrent) return false
  const hostLimit = task.host === 'power.larc.nasa.gov' ? Math.min(maxConcurrent, maxPowerConcurrent) : maxConcurrent
  return (activeByHost.get(task.host) || 0) < hostLimit
}

function drain() {
  while (active < maxConcurrent && pending.length) {
    const index = pending.findIndex(canStart)
    if (index < 0) return
    const [task] = pending.splice(index, 1)
    if (task) start(task)
  }
}

export function guardedFetch(input, options = {}) {
  const signal = options.signal
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason ?? new DOMException('The operation was aborted.', 'AbortError'))
    const fetchOptions = { ...options }
    delete fetchOptions.maxResponseBytes
    const task = { input, options: fetchOptions, signal, host: requestHost(input), maxResponseBytes: configured(options.maxResponseBytes, maxResponseBytes, 16_000_000), resolve, reject, abortListener: null, cleanup() {
      if (task.abortListener) signal?.removeEventListener('abort', task.abortListener)
      task.abortListener = null
    } }
    if (canStart(task)) return start(task)
    if (pending.length >= maxQueued) return reject(new UpstreamCapacityError())
    if (signal) {
      task.abortListener = () => {
        const index = pending.indexOf(task)
        if (index < 0) return
        pending.splice(index, 1)
        task.cleanup()
        reject(signal.reason ?? new DOMException('The operation was aborted.', 'AbortError'))
        drain()
      }
      signal.addEventListener('abort', task.abortListener, { once: true })
    }
    pending.push(task)
  })
}

export function coalescedFetch(inFlight, key, input, options = {}) {
  let shared = inFlight.get(key)
  if (!shared) {
    shared = guardedFetch(input, options)
    inFlight.set(key, shared)
    const clear = () => { if (inFlight.get(key) === shared) inFlight.delete(key) }
    shared.then(clear, clear)
  }
  return shared.then(response => typeof response?.clone === 'function' ? response.clone() : response)
}

export function upstreamGateSnapshot() {
  return { active, queued: pending.length, maxConcurrent, maxQueued }
}
