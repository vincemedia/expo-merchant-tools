import { verifyStatement } from '../src/pos/receiving'
import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { serviceUrl, verify, type Signed, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { inspectInvoice, type GatewaySale } from '../src/pos/recovery'
import { check } from '../src/pos/store'

// Never trust a client-supplied "unpaid" flag. Forward only a fresh, read-only
// owner request to the operator-pinned origin. No gateway keys on the store.
async function readGateway(owner: string, query: Signed<Rpc>, method: 'info' | 'sales' | 'mt.statement') {
  const url = process.env.MERCHANT_GATEWAY_URL
  check(url && url.startsWith('https://'), 'Owner must set MERCHANT_GATEWAY_URL on the store for recovery.')
  const p = await verify(query, owner)
  check(
    p.version === 1 &&
      p.method === method &&
      Number.isSafeInteger(p.time) &&
      Math.abs(Date.now() - p.time) < 60000 &&
      /^[a-f0-9]{32}$/.test(p.nonce) &&
      !!p.body &&
      (Object.keys(p.body).length === 0 ||
        (method === 'mt.statement' &&
          Object.keys(p.body).length === 1 &&
          typeof p.body.invoice === 'string' &&
          /^[a-f0-9]{32}$/.test(p.body.invoice))),
    'Check the recovery request.'
  )
  const started = Date.now()
  const res = await fetch(serviceUrl(url) + '/rpc', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(query),
    signal: AbortSignal.timeout(9000),
    redirect: 'error',
    cache: 'no-store'
  })
  check(res.ok, 'Check the gateway connection. The order is still open.')
  const response = await res.json()
  check(!response.error, 'Check the gateway response.')
  return { result: response.result, at: Math.min(started, p.time) }
}

export async function probeRecovery(owner: string, network: 'main' | 'test', query: Signed<Rpc>, expected: string) {
  if (!process.env.MERCHANT_GATEWAY_URL || serviceUrl(process.env.MERCHANT_GATEWAY_URL) !== serviceUrl(expected))
    return false
  const { result } = await readGateway(owner, query, 'info')
  return result.merchant === owner && result.chain === network
}

export async function checkRelease(owner: string, network: 'main' | 'test', query: Signed<Rpc>, invoice: string) {
  const snapshot = await readGateway(owner, query, 'sales')
  check(Array.isArray(snapshot.result), 'Check the gateway response.')
  const rows: GatewaySale[] = snapshot.result
  const inv = rows.find(row => row?.request?.payload?.invoice === invoice)?.request.payload
  check(inv, 'Check the original invoice. No record found.')
  const sale = { invoice, user: inv.cashier, sats: decodeSession(inv.session).amount! }
  const result = await inspectInvoice(rows, sale, owner, network, snapshot.at)
  check(result.state === 'unpaid', 'Check the payment again. The gateway has not confirmed an expired, unused invoice.')
  return sale
}

export async function receiverStatement(owner: string, network: 'main' | 'test', query: Signed<Rpc>) {
  const { result } = await readGateway(owner, query, 'mt.statement')
  return verifyStatement(result, owner, serviceUrl(process.env.MERCHANT_GATEWAY_URL!), network, query.payload.nonce)
}
