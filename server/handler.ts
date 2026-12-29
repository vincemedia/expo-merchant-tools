import { wallets } from './walletDirectory'
import { randomUUID } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
export default async function handle(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  const requestId = randomUUID(),
    started = Date.now()
  res.setHeader('x-request-id', requestId)
  if (process.env.STORE_METRICS === '1')
    res.once('finish', () =>
      console.info(
        JSON.stringify({ event: 'store', requestId, status: res.statusCode, durationMs: Date.now() - started })
      )
    )
  res.setHeader('content-type', 'application/json')
  res.setHeader('cache-control', 'no-store')
  const url = new URL(req.url || '/api/store', 'http://localhost')
  if (url.pathname === '/api/store' && url.searchParams.has('mtRoute'))
    url.pathname = '/api/v1/' + url.searchParams.get('mtRoute')
  if (url.pathname === '/api/v1/wallets' && req.method === 'GET') {
    const results = await wallets()
    res.setHeader('cache-control', results.length ? 'public, max-age=300, s-maxage=3600' : 'public, max-age=60')
    return res.end(JSON.stringify(results))
  }
  // The public wallet guide and static demos work without a configured shop.
  // Never fall back to simulated or in-memory settlement for a live request.
  if (!process.env.DATABASE_URL?.trim()) {
    if (url.pathname === '/api/v1/wallet-tests' && req.method === 'GET') return res.end('[]')
    res.statusCode = 503
    return res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ error: 'No shared store is configured.' }))
  }
  const { storeRoutes } = await import('./storeRoutes')
  return storeRoutes(req, res, url)
}
