import { storefront } from './menu'
import { scheduled } from './jobs'
import { resolveRequest } from './requests'
import { publicTrials } from '../src/pos/compatibility'
import { db, stores } from './db'
import { eq } from 'drizzle-orm'
import { hosted } from './hosted'
import { present } from './presentation'
import { paymentApi } from './payments'
import { ready } from './readiness'
import { readCommand, BodyTooLarge } from './request'
import { service, OrderRejected } from './service'
import type { IncomingMessage, ServerResponse } from 'node:http'
export async function storeRoutes(req: IncomingMessage & { body?: unknown }, res: ServerResponse, url: URL) {
  if (['/api/v1/jobs/recover', '/api/v1/jobs/dispatch'].includes(url.pathname)) return scheduled(req, res, url.pathname)
  if (url.pathname === '/api/v1/terminal' && req.method === 'GET')
    return res.end(JSON.stringify({ owner: process.env.MERCHANT_ID?.toLowerCase() }))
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
  if (['/api/v1/request', '/api/v1/menu'].includes(url.pathname) && req.method === 'POST') {
    try {
      return res.end(
        JSON.stringify(await (url.pathname === '/api/v1/menu' ? storefront : resolveRequest)(await readCommand(req)))
      )
    } catch {
      res.statusCode = 400
      return res.end(JSON.stringify({ error: 'Check the original request.' }))
    }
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
