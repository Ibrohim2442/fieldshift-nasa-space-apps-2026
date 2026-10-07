import { EventEmitter } from 'node:events'
import { PassThrough } from 'node:stream'
import { staticSecurityHeaders } from '../../server/http-policy.mjs'
import { handleAdvisor } from '../../server/advisor.mjs'
import { handleHlsSample } from '../../server/hls.mjs'
import { handleHlsFieldSample } from '../../server/hls-field.mjs'
import { handleNexClimateHorizon } from '../../server/nex.mjs'
import { handleSoilGridsContext } from '../../server/soilgrids.mjs'
import { handlePowerHistory } from '../../server/power-history.mjs'
import { handlePowerClimate } from '../../server/power-climate.mjs'

const maxRequestBodyBytes = 12_000
const handlers = new Map([
  ['/api/advisor', (req, res) => handleAdvisor(req, res, process.env)],
  ['/api/hls-sample', handleHlsSample],
  ['/api/hls-field-sample', handleHlsFieldSample],
  ['/api/nex-climate-horizon', handleNexClimateHorizon],
  ['/api/soilgrids-context', handleSoilGridsContext],
  ['/api/power-climate-history', handlePowerHistory],
  ['/api/power-climate', handlePowerClimate],
])

class BufferedNodeResponse extends EventEmitter {
  statusCode = 200
  headersSent = false
  writableEnded = false
  destroyed = false
  responseHeaders = {}
  chunks = []

  writeHead(statusCode, headers = {}) {
    this.statusCode = statusCode
    this.responseHeaders = { ...this.responseHeaders, ...headers }
    this.headersSent = true
    return this
  }

  end(chunk) {
    if (this.writableEnded) return this
    if (chunk !== undefined && chunk !== null) {
      this.chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk)))
    }
    this.headersSent = true
    this.writableEnded = true
    return this
  }

  destroy(error) {
    if (error && this.listenerCount('error')) this.emit('error', error)
    this.destroyed = true
    this.emit('close')
    return this
  }

  get body() {
    return Buffer.concat(this.chunks)
  }
}

function createNodeRequest(request, clientIp) {
  const nodeRequest = new PassThrough()
  nodeRequest.on('error', () => {})
  const url = new URL(request.url)
  nodeRequest.method = request.method
  nodeRequest.url = `${url.pathname}${url.search}`
  nodeRequest.headers = Object.fromEntries(
    Array.from(request.headers, ([name, value]) => [name.toLowerCase(), value]),
  )
  nodeRequest.socket = { remoteAddress: clientIp || 'unknown' }

  if (!request.body) {
    nodeRequest.end()
    return nodeRequest
  }

  const reader = request.body.getReader()
  void (async () => {
    let bytesRead = 0
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = Buffer.from(value)
        const remaining = maxRequestBodyBytes + 1 - bytesRead
        const boundedChunk = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk
        bytesRead += boundedChunk.length
        if (boundedChunk.length) nodeRequest.write(boundedChunk)
        if (bytesRead > maxRequestBodyBytes) {
          await reader.cancel()
          break
        }
      }
      nodeRequest.end()
    } catch (error) {
      nodeRequest.destroy(error)
    }
  })()

  return nodeRequest
}

function jsonResponse(status, body) {
  return Response.json(body, {
    status,
    headers: { ...staticSecurityHeaders, 'Cache-Control': 'no-store' },
  })
}

export const config = {
  path: [
    '/healthz',
    '/api/advisor',
    '/api/hls-sample',
    '/api/hls-field-sample',
    '/api/nex-climate-horizon',
  '/api/soilgrids-context',
  '/api/power-climate-history',
  '/api/power-climate',
  ],
}

export default async function fieldShiftApi(request, context) {
  const url = new URL(request.url)
  if (url.pathname === '/healthz') {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonResponse(405, { error: 'Method not allowed.' })
    }
    if (request.method === 'HEAD') {
      return new Response(null, {
        status: 200,
        headers: { ...staticSecurityHeaders, 'Cache-Control': 'no-store' },
      })
    }
    return jsonResponse(200, { status: 'ok' })
  }

  const handler = handlers.get(url.pathname)
  if (!handler) return jsonResponse(404, { error: 'Not found.' })

  const nodeRequest = createNodeRequest(request, context?.ip)
  const nodeResponse = new BufferedNodeResponse()
  try {
    await handler(nodeRequest, nodeResponse)
    if (!nodeResponse.writableEnded) {
      return jsonResponse(500, { error: 'The API did not complete its response.' })
    }
    return new Response(nodeResponse.body, {
      status: nodeResponse.statusCode,
      headers: { ...staticSecurityHeaders, ...nodeResponse.responseHeaders },
    })
  } catch (error) {
    console.error('FieldShift Netlify API function error:', error?.message || 'unknown')
    return jsonResponse(500, { error: 'The API request could not be completed.' })
  }
}
