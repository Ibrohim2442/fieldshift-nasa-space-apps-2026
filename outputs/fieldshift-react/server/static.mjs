import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { basename, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { sendMethodNotAllowed, staticSecurityHeaders } from './http-policy.mjs'

const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.json': 'application/json; charset=utf-8', '.ico': 'image/x-icon',
}

export async function handleStatic(req, res, pathname, root) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendMethodNotAllowed(res, 'GET, HEAD')
  let decoded
  try { decoded = decodeURIComponent(pathname) } catch {
    res.writeHead(400, { ...staticSecurityHeaders, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' })
    res.end(req.method === 'HEAD' ? '' : 'Bad request.')
    return
  }
  const safeRoot = resolve(root)
  const candidate = resolve(safeRoot, `.${decoded || '/'}`)
  const rel = relative(safeRoot, candidate)
  if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    res.writeHead(404, { ...staticSecurityHeaders, 'Cache-Control': 'no-store' })
    res.end()
    return
  }

  let file = candidate
  let info
  try { info = await stat(file) } catch { info = null }
  if (!info?.isFile()) {
    if (extname(decoded)) {
      res.writeHead(404, { ...staticSecurityHeaders, 'Cache-Control': 'no-store' })
      res.end(req.method === 'HEAD' ? '' : 'Not found.')
      return
    }
    file = join(safeRoot, 'index.html')
    try { info = await stat(file) } catch { info = null }
    if (!info?.isFile()) {
      res.writeHead(503, { ...staticSecurityHeaders, 'Cache-Control': 'no-store' })
      res.end(req.method === 'HEAD' ? '' : 'Application bundle is unavailable.')
      return
    }
  }

  const extension = extname(file)
  const fingerprinted = /-[A-Za-z0-9_-]{8,}\./.test(basename(file))
  const cacheControl = extension === '.html' ? 'no-cache' : fingerprinted ? 'public, max-age=31536000, immutable' : 'public, max-age=300'
  res.writeHead(200, {
    ...staticSecurityHeaders,
    'Content-Type': mime[extension] || 'application/octet-stream',
    'Content-Length': String(info.size),
    'Cache-Control': cacheControl,
  })
  if (req.method === 'HEAD') return res.end()
  const stream = createReadStream(file)
  stream.once('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { ...staticSecurityHeaders, 'Cache-Control': 'no-store' })
      res.end('Unable to read application asset.')
    } else res.destroy()
  })
  stream.pipe(res)
}
