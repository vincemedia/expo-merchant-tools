import {
  verifyActivity,
  allActions,
  reconcileWallet,
  tillReceipts,
  mergePayments,
  type Activity,
  verifyStatement,
  type Statement
} from './receiving'
import { pairCode, readInvite } from './pairing'
import { mergeStore, type Patch } from './sync'
import { Transaction, Random, Utils, type WalletInterface } from '@bsv/sdk'
import {
  key,
  randomId,
  serviceUrl,
  sign,
  verify,
  encodePos,
  decodePos,
  type MerchantRequest,
  type Receipt,
  type Signed,
  type Rpc,
  type Signer
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { decodeSession, encodeSession, mintSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { unsealFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import { check, sats, totals, type Store, type Action, type Quote, type Basket } from './store'
export class RejectedSale extends Error {}
export type TillSigner = Signer & Pick<WalletInterface, 'getNetwork'>
export type Config = { gateway: string; api: string; owner: string; user: string; name: string }
export type Ticket = {
  capability?: string
  id: string
  action: Extract<Action, { type: 'checkout' }>
  invoice: Signed<MerchantRequest>
  frame?: Record<string, unknown>
  txid?: string
  receipt?: Signed<Receipt>
}
export type Job = { device?: string; id: string; action: Action }
export function makeClient(
  wallet: TillSigner,
  origin: string,
  network: string,
  chain: 'main' | 'test',
  os: 'ios' | 'android'
) {
  async function rpc<T>(url: string, method: string, body: Record<string, unknown> = {}, nonce = randomId()) {
    check(
      network === chain && (await wallet.getNetwork({}, origin)).network === (chain === 'main' ? 'mainnet' : 'testnet'),
      'Wallet network mismatch'
    )
    const req = await sign(wallet, { method, version: 1, body, nonce, time: Date.now() } as Rpc, origin)
    const controller = new AbortController(),
      timer = setTimeout(() => controller.abort(), 15000)
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
        signal: controller.signal,
        redirect: 'error'
      })
      const response = await res.json()
      if (method === 'mt.store' && res.status === 409 && response.rejected === true)
        throw new RejectedSale(response.error)
      check(res.ok && !response.error, response.error || 'Service unavailable')
      return response.result as T
    } finally {
      clearTimeout(timer)
    }
  }
  function gateway<T>(url: string, method: string, body?: Record<string, unknown>) {
    return rpc<T>(serviceUrl(url) + '/rpc', method, body)
  }
  async function store(c: Config, command?: Job, ticket?: Partial<Ticket>, previous?: Store) {
    return mergeStore(
      previous,
      await rpc<Store | Patch | { unchanged: true }>(serviceUrl(c.api) + '/api/store', 'mt.store', {
        chain,
        owner: c.owner,
        command,
        recovery:
          command?.action.type === 'release'
            ? await sign(
                wallet,
                { method: 'sales', version: 1, body: {}, nonce: randomId(), time: Date.now() } as Rpc,
                origin
              )
            : undefined,
        capability: ticket?.capability,
        invoice: ticket?.invoice,
        receipt: ticket?.receipt,
        since: previous?.revision
      })
    )
  }
  async function info(gatewayUrl: string) {
    const result = await gateway<{ name: string; chain: string; merchant: string; cashier?: { state: string } }>(
      gatewayUrl,
      'info'
    )
    check(result.chain === chain, 'Gateway network mismatch')
    const user = key((await wallet.getPublicKey({ identityKey: true }, origin)).publicKey)
    return { ...result, user, owner: key(result.merchant) }
  }
  async function issue(c: Config, s: Store, basket: Basket, cash: number, quote: Quote): Promise<Ticket> {
    const total = totals(basket, s.config).total
    check(cash < total && quote.expires > Date.now(), 'Refresh the quote')
    const amount = sats(total - cash, quote.rate)
    const session = encodeSession(
      mintSession({
        identityKey: c.owner,
        network: chain,
        amount,
        derivationPrefix: Utils.toBase64(Random(16)),
        derivationSuffix: Utils.toBase64(Random(16)),
        supportsAwdl: false,
        supportsNearby: false,
        supportsBle: false,
        os
      })
    )
    const tip = Math.min(amount - 1, sats(basket.tip, quote.rate))
    const invoice = await gateway<Signed<MerchantRequest>>(c.gateway, 'invoice', {
      session,
      subtotal: amount - tip,
      tip
    })
    const { payload: p } = await decodePos(encodePos(invoice))
    check(
      p.kind === 'payment' &&
        p.merchant === c.owner &&
        p.cashier === c.user &&
        p.chain === chain &&
        p.session === session &&
        (p.tip ?? 0) === tip,
      'Invoice mismatch'
    )
    return {
      id: randomId(),
      capability: randomId() + randomId(),
      invoice,
      action: { type: 'checkout', basket, tender: 'BSV', cash, invoice: p.invoice, quote }
    }
  }
  // A ticket can survive a restart and an expired quote. Recheck its
  // signed destination and order binding without issuing a new invoice.
  async function checkTicket(c: Config, t: Ticket, s: Store) {
    const p = await verify(t.invoice, c.owner)
    const session = decodeSession(p.session)
    const sale = s.sales.find(x => x.id === t.id)
    check(
      p.kind === 'payment' &&
        p.merchant === c.owner &&
        p.cashier === c.user &&
        p.chain === chain &&
        session.network === chain &&
        session.identityKey === c.owner &&
        !session.asset &&
        p.invoice === t.action.invoice &&
        t.action.tender === 'BSV' &&
        sale &&
        sale.user === c.user &&
        sale.tender === 'BSV' &&
        sale.invoice === p.invoice &&
        (!sale.paid || (!t.frame && !t.txid) || (t.txid && t.txid === sale.txid)) &&
        sale.sats === session.amount &&
        sale.cash === t.action.cash &&
        sale.quote &&
        sale.sats === sats(sale.total - sale.cash, sale.quote.rate),
      'Invalid saved invoice'
    )
    return p
  }
  async function settle(c: Config, t: Ticket, mode: 'submit' | 'retry' | 'check', s: Store) {
    const p = await checkTicket(c, t, s)
    check(t.frame && t.txid && /^[a-f0-9]{64}$/.test(t.txid), 'Invalid saved payment')
    const previous =
      !t.receipt && mode !== 'submit'
        ? (await gateway<{ receipt: Signed<Receipt> | null }>(c.gateway, 'status', { invoice: p.invoice })).receipt
        : null
    // Background checks can only recover an existing merchant receipt.
    // Only the cashier can initiate or retry submission of a saved frame.
    if (mode === 'check' && !t.receipt && !previous) return
    const receipt =
      t.receipt ??
      previous ??
      (await gateway<Signed<Receipt>>(c.gateway, 'settle', { invoice: p.invoice, frame: t.frame }))
    const r = await verify(receipt, c.owner)
    check(
      r.status === 'accepted' &&
        r.txid === t.txid &&
        r.invoice === p.invoice &&
        r.amount === decodeSession(p.session).amount,
      'Receipt mismatch. Ask the owner to review.'
    )
    return { ...t, receipt }
  }
  return {
    info,
    historical: (c: Config, query: import('./statements/rates').RateQuery) =>
      rpc<import('./statements/rates').Sample[]>(serviceUrl(c.api) + '/api/store', 'mt.history', {
        owner: c.owner,
        chain,
        query
      }),
    compare: async (c: Config, s: Store, refunds?: import('../../packages/payments').Refund[]) => {
      check(
        c.user === c.owner && (await wallet.getPublicKey({ identityKey: true }, origin)).publicKey === c.owner,
        'Owner wallet required'
      )
      const url = serviceUrl(c.gateway)
      const actions = await allActions(async offset => {
        const nonce = randomId()
        const signed = await rpc<Signed<Activity>>(url + '/rpc', 'mt.activity', { offset }, nonce)
        return verifyActivity(signed, c.owner, url, chain, nonce, offset)
      })
      const payments: import('../../server/dashboard').DashboardPayment[] = []
      let more = true,
        moreRefunds = !!refunds
      for (let page = 0; more || moreRefunds; page++) {
        const d = await rpc<import('../../server/dashboard').Dashboard>(
          serviceUrl(c.api) + '/api/store',
          'mt.dashboard',
          { owner: c.owner, chain, query: { page, refundPage: page, status: 'accepted' } }
        )
        check(d.network === chain, 'Wrong store network')
        if (more) payments.push(...d.payments)
        if (moreRefunds) refunds?.push(...d.refunds)
        more = more && d.more
        moreRefunds = moreRefunds && d.moreRefunds
      }
      check(
        !refunds || new Set(refunds.map(r => r.id)).size === refunds.length,
        'Refund list changed. Refresh the statement.'
      )
      const receipts = mergePayments(tillReceipts(s), payments)
      return reconcileWallet(actions, receipts)
    },
    statement: async (c: Config, invoice?: string) => {
      check(
        c.user === c.owner &&
          (await wallet.getPublicKey({ identityKey: true }, origin).then(x => x.publicKey)) === c.owner,
        'Owner wallet required'
      )
      const nonce = randomId(),
        gatewayUrl = serviceUrl(c.gateway)
      const signed = await rpc<Signed<Statement>>(gatewayUrl + '/rpc', 'mt.statement', { invoice }, nonce)
      return verifyStatement(signed, c.owner, gatewayUrl, chain, nonce)
    },
    collect: async (c: Config, invoice: string) => {
      const r = await rpc<{ frame: string | null }>(serviceUrl(c.api) + '/api/store', 'mt.collect', {
        owner: c.owner,
        chain,
        collect: invoice
      })
      return r.frame ? Uint8Array.from(Utils.toArray(r.frame, 'base64')) : undefined
    },
    handoff: (payload: import('./rewards/handoff').Handoff['payload']) => sign(wallet, payload, origin),
    grant: async (c: Config, grant: import('../../server/rewards').Grant) => {
      const result = await rpc<{
        approved: boolean
        earned?: number
        purchase?: number
        membership?: import('./rewards/identity').Membership | null
        registered?: boolean
      }>(serviceUrl(c.api) + '/api/store', 'mt.reward', {
        owner: c.owner,
        chain,
        grant
      })
      check(result.approved, 'Check loyalty permissions on both tills.')
      return result
    },
    identity: async () => key((await wallet.getPublicKey({ identityKey: true }, origin)).publicKey),
    orders: async (c: Config, location: string) =>
      (
        await rpc<{ orders: import('../../packages/payments').Payment[] }>(
          serviceUrl(c.api) + '/api/store',
          'mt.orders',
          { owner: c.owner, chain, location }
        )
      ).orders,
    async enableOwner(c: Config, name: string) {
      const current = await info(c.gateway)
      check(current.user === c.owner && current.owner === c.owner && c.user === c.owner, 'Owner wallet required')
      if (current.cashier?.state === 'active') return
      if (current.cashier?.state !== 'pending') {
        const invitation = await gateway<Signed<import('@bsv/expo-wallet-toolbox/core/pos/protocol').Invite>>(
          c.gateway,
          'invite'
        )
        const v = await readInvite(encodePos(invitation), chain)
        check(v.merchant === c.owner && v.service === serviceUrl(c.gateway), 'Check the merchant invitation')
        await gateway(c.gateway, 'enroll', { invite: v.id, name })
      }
      await gateway(c.gateway, 'approve', { cashier: c.user })
      const verified = await info(c.gateway)
      check(
        verified.owner === c.owner && verified.cashier?.state === 'active',
        'Check approval in Team before taking BSV.'
      )
    },
    async invitation(c: Config) {
      const raw = await gateway<Signed<import('@bsv/expo-wallet-toolbox/core/pos/protocol').Invite>>(
        c.gateway,
        'invite'
      )
      return pairCode(raw, c, chain, wallet, origin)
    },
    discover: async (api: string, owner: string, diagnostics?: string) =>
      rpc<{ configured: boolean; name?: string; recoveryReady?: boolean }>(serviceUrl(api) + '/api/store', 'mt.setup', {
        chain,
        owner,
        diagnostics,
        recovery: diagnostics
          ? await sign(
              wallet,
              { method: 'info', version: 1, body: {}, nonce: randomId(), time: Date.now() } as Rpc,
              origin
            )
          : undefined
      }),
    create: (c: Config, settings: Store['config'], device: string) =>
      rpc<Store>(serviceUrl(c.api) + '/api/store', 'mt.setup', {
        owner: c.owner,
        chain,
        command: { id: randomId(), device, action: { type: 'settings', settings } }
      }),
    checkTicket,
    gateway,
    store,
    issue,
    settle,
    probe: (c: Config) =>
      rpc<Quote & { healthy: boolean }>(serviceUrl(c.api) + '/api/store', 'mt.quote', {
        owner: c.owner,
        chain,
        diagnostics: 'readiness'
      }),
    quote: (c: Config) => rpc<Quote>(serviceUrl(c.api) + '/api/store', 'mt.quote', { owner: c.owner, chain })
  }
}
export class WrongPaymentAmount extends Error {
  constructor(public direction: 'short_response' | 'excess_response') {
    super('Wrong payment amount')
  }
}
export function receive(t: Ticket, bytes: Uint8Array): Ticket {
  const p = t.invoice.payload,
    s = decodeSession(p.session)
  check(!t.frame && Date.now() < p.expires, 'Expired or already submitted')
  const f = unsealFrame(bytes, s.psk)
  check(
    f.kind === 'bsv' &&
      !f.token &&
      f.derivationPrefix === s.derivationPrefix &&
      f.derivationSuffix === s.derivationSuffix,
    'Wrong payment session'
  )
  const tx = Transaction.fromAtomicBEEF(f.transaction)
  const value = tx.outputs[f.outputIndex]?.satoshis
  check(
    s.amount !== undefined && value !== undefined && Number.isSafeInteger(value) && value >= 0,
    'Invalid payment output'
  )
  if (value !== s.amount) throw new WrongPaymentAmount(value < s.amount ? 'short_response' : 'excess_response')
  // The reference gateway uses the v5 BSV JSON shape. The wallet transport has
  // newer versions for tokens. Only plain BSV fields cross this boundary.
  const frame = {
    version: 5,
    kind: 'bsv',
    senderIdentityKey: key(f.senderIdentityKey),
    outputIndex: f.outputIndex,
    derivationPrefix: f.derivationPrefix,
    derivationSuffix: f.derivationSuffix,
    transaction: Array.from(f.transaction)
  }
  return { ...t, frame, txid: tx.id('hex') }
}
