import { readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { headers } from '../vercel.json'

export function serveAsset(req: IncomingMessage, res: ServerResponse) {
  const asset = headers.find(entry => entry.source === req.url?.split('?')[0])
  if (req.method !== 'GET' || !asset || !/^\/[a-z-]+\.(?:html|js|css|json|png)$/.test(asset.source)) return false
  try {
    const file = readFileSync('public' + asset.source)
    res.setHeader('content-type', asset.source.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript')
    for (const { key, value } of asset.headers) res.setHeader(key, value)
    res.end(file)
    return true
  } catch {
    return false
  }
}
