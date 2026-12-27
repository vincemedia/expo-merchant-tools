import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { serviceUrl, verify, type Signed, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { inspectInvoice, type GatewaySale } from '../src/pos/recovery'
import { check } from '../src/pos/store'

// Never trust a client-supplied "unpaid" flag. Forward only a fresh, read-only
// owner request to the operator-pinned origin. No gateway keys on the store.
export async function checkRelease(owner: string, network: 'main' | 'test', query: Signed<Rpc>, invoice: string) {
  const url = process.env.MERCHANT_GATEWAY_URL
  check(url && url.startsWith('https://'), 'Owner must set MERCHANT_GATEWAY_URL on the store for recovery.')
  const p = await verify(query, owner)
  check(
    p.version === 1 &&
      p.method === 'sales' &&
      Number.isSafeInteger(p.time) &&
      Math.abs(Date.now() - p.time) < 60000 &&
      /^[a-f0-9]{32}$/.test(p.nonce) &&
      !!p.body &&
      Object.keys(p.body).length === 0,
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
  check(!response.error && Array.isArray(response.result), 'Check the gateway response.')
  const rows: GatewaySale[] = response.result
  const inv = rows.find(row => row?.request?.payload?.invoice === invoice)?.request.payload
  check(inv, 'Check the original invoice. No record found.')
  const sale = { invoice, user: inv.cashier, sats: decodeSession(inv.session).amount! }
  const result = await inspectInvoice(rows, sale, owner, network, Math.min(started, p.time))
  check(result.state === 'unpaid', 'Check the payment again. The gateway has not confirmed an expired, unused invoice.')
  return sale
}
