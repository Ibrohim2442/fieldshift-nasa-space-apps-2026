import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleAdvisor } from './advisor.mjs'
import { handleHlsSample } from './hls.mjs'
import { handleHlsFieldSample } from './hls-field.mjs'
import { handleNexClimateHorizon } from './nex.mjs'
import { handleSoilGridsContext } from './soilgrids.mjs'
import { handlePowerHistory } from './power-history.mjs'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.json':'application/json; charset=utf-8', '.ico':'image/x-icon' }
const server = createServer(async (req, res) => {
  const pathname = new URL(req.url || '/', 'http://localhost').pathname
  if (pathname === '/api/advisor') return handleAdvisor(req, res)
  if (pathname === '/api/hls-sample') return handleHlsSample(req, res)
  if (pathname === '/api/hls-field-sample') return handleHlsFieldSample(req, res)
  if (pathname === '/api/nex-climate-horizon') return handleNexClimateHorizon(req, res)
  if (pathname === '/api/soilgrids-context') return handleSoilGridsContext(req, res)
  if (pathname === '/api/power-climate-history') return handlePowerHistory(req, res)
  const safePath = normalize(decodeURIComponent(pathname)).replace(/^([.][.][/\\])+/, '').replace(/^[/\\]+/, '')
  let file = join(root, safePath || 'index.html')
  if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) file = join(root, 'index.html')
  res.writeHead(200, { 'Content-Type': mime[extname(file)] || 'application/octet-stream', 'X-Content-Type-Options':'nosniff' })
  createReadStream(file).pipe(res)
})
server.requestTimeout = Number(process.env.FIELDSHIFT_REQUEST_TIMEOUT_MS) || 75_000
server.headersTimeout = Number(process.env.FIELDSHIFT_HEADERS_TIMEOUT_MS) || 12_000
server.keepAliveTimeout = Number(process.env.FIELDSHIFT_KEEP_ALIVE_TIMEOUT_MS) || 5_000
server.maxHeadersCount = 100
const port = Number(process.env.PORT || 4175)
server.listen(port, '0.0.0.0', () => console.log(`FieldShift listening on http://localhost:${port}`))
