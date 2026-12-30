import { createServer } from 'node:http'
import { serveAsset } from './assets'
import handle from './handler'
createServer((req, res) => {
  if (req.url === '/api/store' || req.url?.startsWith('/api/v1/')) return void handle(req, res)
  if (serveAsset(req, res)) return
  res.statusCode = 404
  res.end()
}).listen(Number(process.env.PORT ?? 3019), '0.0.0.0')

if (process.env.MT_WORKERS === '1') void import('./jobs').then(({ supervise }) => supervise())
