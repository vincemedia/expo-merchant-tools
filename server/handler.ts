import { publicTrials } from '../src/pos/compatibility'
import { db, stores } from './db'
import { eq } from 'drizzle-orm'
import { wallets } from './walletDirectory'
import { randomUUID } from 'node:crypto'
import { hosted } from './hosted'
import { present } from './presentation'
import { paymentApi } from './payments'
import { ready } from './readiness'
import { readCommand, BodyTooLarge } from './request'
import { service, OrderRejected } from './service'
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
  if (url.pathname === '/api/v1/wallet-tests' && req.method === 'GET') {
    try {
      const [row] = await db
        .select({ data: stores.data })
        .from(stores)
        .where(eq(stores.owner, process.env.MERCHANT_ID?.toLowerCase() || ''))
      return res.end(
        JSON.stringify(
          publicTrials(row?.data.walletTrials ?? [], process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test')
        )
      )
    } catch {
      res.statusCode = 503
      return res.end('[]')
    }
  }
  if (url.pathname === '/api/v1/wallets' && req.method === 'GET') {
    const results = await wallets()
    res.setHeader('cache-control', results.length ? 'public, max-age=300, s-maxage=3600' : 'public, max-age=60')
    return res.end(JSON.stringify(results))
  }
  if (url.pathname === '/api/v1/checkout') return hosted(req, res)
  if (url.pathname === '/api/v1/present') return present(req, res)
  if (url.pathname.startsWith('/api/v1/')) return paymentApi(req, res, url)
  if (req.method === 'HEAD') {
    try {
      await ready()
      res.setHeader('x-store-network', process.env.BSV_NETWORK || 'testnet')
      res.statusCode = 204
    } catch {
      res.statusCode = 503
    }
    return res.end()
  }
  if (req.method !== 'POST') {
    res.statusCode = 405
    return res.end()
  }
  try {
    const output = await service(await readCommand(req))
    res.end(JSON.stringify({ result: output }))
  } catch (e) {
    if (e instanceof BodyTooLarge) {
      res.statusCode = 413
      return res.end(JSON.stringify({ error: 'Store request too large.' }))
    }
    if (e instanceof OrderRejected) {
      res.statusCode = 409
      return res.end(JSON.stringify({ rejected: true, error: e.message.slice(0, 160) }))
    }
    res.statusCode = 400
    const detail = e instanceof Error ? e.message : ''
    res.end(
      JSON.stringify({
        error:
          /^(Waiting|Choose a different loyalty reward|Owner|Open|Shift|Not enough|Invalid receipt|Expired|Wrong |No live|Resolve|Check |Product changed|This order|Quote mismatch|Payment already|Cashier access)/.test(
            detail
          )
            ? detail
            : 'Store refused the request. Check your connection, access and order.'
      })
    )
  }
}
