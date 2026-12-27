import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import handle from './handler'
import { headers } from '../vercel.json'
createServer((req, res) => {
  if (req.url === '/api/store' || req.url?.startsWith('/api/v1/')) return void handle(req, res)
  const asset = headers.find(entry => entry.source === req.url)
  if (
    req.method === 'GET' &&
    asset &&
    ['/pay.html', '/pay-button.js', '/pay.js', '/card.html', '/card.js', '/card.css', '/manifest.json'].includes(
      asset.source
    )
  ) {
    try {
      const file = readFileSync('public' + asset.source)
      res.setHeader('content-type', asset.source.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript')
      for (const { key, value } of asset.headers) res.setHeader(key, value)
      return res.end(file)
    } catch {
      /* The holder bundle hasn't been built. */
    }
  }
  res.statusCode = 404
  res.end()
}).listen(Number(process.env.PORT ?? 3019), '0.0.0.0')
