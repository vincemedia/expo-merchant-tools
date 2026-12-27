import { service, OrderRejected } from '../server/service'
import type { IncomingMessage, ServerResponse } from 'node:http'
export default async function handle(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader('content-type', 'application/json')
  res.setHeader('cache-control', 'no-store')
  if (req.method !== 'POST') {
    res.statusCode = 405
    return res.end()
  }
  try {
    let raw = ''
    if (!req.body)
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 150000) throw Error('Too large')
      }
    const output = await service(req.body ?? JSON.parse(raw))
    res.end(JSON.stringify({ result: output }))
  } catch (e) {
    if (e instanceof OrderRejected) {
      res.statusCode = 409
      return res.end(JSON.stringify({ rejected: true, error: e.message.slice(0, 160) }))
    }
    res.statusCode = 400
    const detail = e instanceof Error ? e.message : ''
    res.end(
      JSON.stringify({
        error:
          /^(Waiting|Owner|Open|Shift|Not enough|Invalid receipt|Expired|Wrong |No live|Resolve|Check |Product changed|This order|Quote mismatch|Payment already|Cashier access)/.test(
            detail
          )
            ? detail
            : 'Store refused the request. Check your connection, access and order.'
      })
    )
  }
}
