export const staticSecurityHeaders = Object.freeze({
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
})

export function sendMethodNotAllowed(res, allow) {
  const body = JSON.stringify({ error: 'Method not allowed.' })
  res.writeHead(405, { ...staticSecurityHeaders, Allow: allow, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(body)
}

export function handleHealthCheck(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendMethodNotAllowed(res, 'GET, HEAD')
  res.writeHead(200, { ...staticSecurityHeaders, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(req.method === 'HEAD' ? '' : JSON.stringify({ status: 'ok' }))
}
