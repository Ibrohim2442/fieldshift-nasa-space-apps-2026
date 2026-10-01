import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleAdvisor } from './advisor.mjs'
import { handleHlsSample } from './hls.mjs'
import { handleHlsFieldSample } from './hls-field.mjs'
import { handleNexClimateHorizon } from './nex.mjs'
import { handleSoilGridsContext } from './soilgrids.mjs'
import { handlePowerHistory } from './power-history.mjs'
import { handlePowerClimate } from './power-climate.mjs'
import { handleHealthCheck } from './http-policy.mjs'
import { handleStatic } from './static.mjs'

export function createFieldShiftServer() {
  const root = fileURLToPath(new URL('../dist/', import.meta.url))
  const server = createServer(async (req, res) => {
    let pathname
    try { pathname = new URL(req.url || '/', 'http://localhost').pathname } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
      res.end('Bad request.')
      return
    }
    if (pathname === '/healthz') return handleHealthCheck(req, res)
    if (pathname === '/api/advisor') return handleAdvisor(req, res)
    if (pathname === '/api/hls-sample') return handleHlsSample(req, res)
    if (pathname === '/api/hls-field-sample') return handleHlsFieldSample(req, res)
    if (pathname === '/api/nex-climate-horizon') return handleNexClimateHorizon(req, res)
    if (pathname === '/api/soilgrids-context') return handleSoilGridsContext(req, res)
    if (pathname === '/api/power-climate-history') return handlePowerHistory(req, res)
    if (pathname === '/api/power-climate') return handlePowerClimate(req, res)
    return handleStatic(req, res, pathname, root)
  })
  server.requestTimeout = Number(process.env.FIELDSHIFT_REQUEST_TIMEOUT_MS) || 75_000
  server.headersTimeout = Number(process.env.FIELDSHIFT_HEADERS_TIMEOUT_MS) || 12_000
  server.keepAliveTimeout = Number(process.env.FIELDSHIFT_KEEP_ALIVE_TIMEOUT_MS) || 5_000
  server.maxHeadersCount = 100
  return server
}

const entrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (entrypoint) {
  const server = createFieldShiftServer()
  const port = Number(process.env.PORT || 4175)
  const configuredGrace = Number(process.env.FIELDSHIFT_SHUTDOWN_GRACE_MS)
  const shutdownGraceMs = Number.isSafeInteger(configuredGrace) && configuredGrace > 0
    ? Math.min(configuredGrace, 120_000)
    : 25_000
  let stopping = false
  const shutdown = signal => {
    if (stopping) return
    stopping = true
    console.log(`FieldShift received ${signal}; draining HTTP requests for up to ${shutdownGraceMs} ms.`)
    const deadline = setTimeout(() => {
      console.error('FieldShift shutdown deadline reached; closing remaining HTTP connections.')
      server.closeAllConnections()
      process.exit(1)
    }, shutdownGraceMs)
    deadline.unref()
    server.close(error => {
      clearTimeout(deadline)
      if (error) {
        console.error('FieldShift could not close its HTTP listener:', error)
        process.exitCode = 1
      }
    })
  }
  process.once('SIGTERM', () => shutdown('SIGTERM'))
  process.once('SIGINT', () => shutdown('SIGINT'))
  server.listen(port, '0.0.0.0', () => console.log(`FieldShift listening on http://localhost:${port}`))
}
