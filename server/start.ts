import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import handle from '../api/store'
createServer((req, res) => {
  if (req.url === '/api/store') return void handle(req, res)
  if (req.method === 'GET' && (req.url === '/card.html' || req.url === '/card.js')) {
    try {
      const file = readFileSync('public' + req.url)
      res.setHeader('content-type', req.url.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript')
      return res.end(file)
    } catch {
      /* The holder bundle hasn't been built. */
    }
  }
  res.statusCode = 404
  res.end()
}).listen(Number(process.env.PORT ?? 3019), '0.0.0.0')
