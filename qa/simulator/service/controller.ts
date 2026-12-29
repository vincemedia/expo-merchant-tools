// Test-only, in-memory counterparty. It never opens a socket or broadcasts.
import {
  sign,
  verify,
  randomId,
  type Signer,
  type Rpc,
  type Signed,
  type MerchantRequest,
  type Receipt
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import type { PaymentFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import assert from 'node:assert/strict'
export const emptyState = () => ({})
export class PosService {
  private cashiers = new Map<string, string>()
  private invites = new Set<string>()
  private sales = new Map<string, { request: Signed<MerchantRequest>; receipt?: Signed<Receipt> }>()
  constructor(
    private options: {
      merchant: string
      wallet: Signer
      url: string
      chain: string
      name: string
      accept: (frame: PaymentFrame, amount: number) => Promise<string>
    }
  ) {
    assert.equal(options.chain, 'test')
    assert.equal(options.url, 'https://gateway.invalid')
  }
  async call(signed: Signed<Rpc>) {
    const { method, body } = await verify(signed)
    const { wallet, merchant, chain, name, url, accept } = this.options
    const id = signed.identityKey
    if (['invite', 'approve', 'revoke', 'cashiers', 'sales'].includes(method)) assert.equal(id, merchant)
    switch (method) {
      case 'info':
        return { chain, name, merchant, cashier: { state: this.cashiers.get(id) } }
      case 'invite': {
        const code = randomId()
        this.invites.add(code)
        return sign(wallet, {
          kind: 'invite',
          merchant,
          chain,
          name,
          id: code,
          expires: Date.now() + 60000,
          service: url
        })
      }
      case 'enroll':
        assert.ok(this.invites.delete(String(body.invite)))
        this.cashiers.set(id, 'pending')
        return {}
      case 'approve':
        assert.equal(this.cashiers.get(String(body.cashier)), 'pending')
        this.cashiers.set(String(body.cashier), 'active')
        return {}
      case 'revoke':
        assert.ok(this.cashiers.has(String(body.cashier)))
        this.cashiers.set(String(body.cashier), 'revoked')
        return {}
      case 'cashiers':
        return [...this.cashiers].map(([identity, state]) => ({ identity, state }))
      case 'sales':
        return [...this.sales.values()].map(s => ({ ...s, pending: false }))
    }
    assert.equal(this.cashiers.get(id), 'active')
    if (method === 'invoice') {
      const invoice = randomId()
      const request = await sign<MerchantRequest>(wallet, {
        kind: 'payment',
        merchant,
        name,
        chain,
        invoice,
        cashier: id,
        session: String(body.session),
        subtotal: Number(body.subtotal),
        tip: Number(body.tip),
        expires: Date.now() + 300000
      })
      this.sales.set(invoice, { request })
      return request
    }
    const sale = this.sales.get(String(body.invoice))!
    assert.equal(sale.request.payload.cashier, id)
    if (method === 'status') return { receipt: sale.receipt || null, pending: false }
    assert.equal(method, 'settle')
    if (!sale.receipt) {
      const frame = body.frame as PaymentFrame
      const amount = decodeSession(sale.request.payload.session).amount!
      const txid = await accept({ ...frame, transaction: Uint8Array.from(frame.transaction) }, amount)
      sale.receipt = await sign<Receipt>(wallet, { invoice: String(body.invoice), status: 'accepted', txid, amount })
    }
    return sale.receipt
  }
}
