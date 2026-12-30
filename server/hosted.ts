import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { encodePos, verify, type Signed, type Receipt } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { decodeSession } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { makeClient, receive, WrongPaymentAmount, type Ticket } from '../src/pos/transport'
import { empty, fresh, check, sats } from '../src/pos/store'
import { confirmed, paymentEvidence, verification, type Policy } from './verification'
import type { Payment, Checkout } from '../packages/payments'
import { db } from './db'
import { order, record, fail, Failure } from './paymentRecords'
import { prices } from './rates'
import { readCommand } from './request'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const chain = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
const terms = z.object({
  successUrl: z.string().url().max(2048).optional(),
  cancelUrl: z.string().url().max(2048).optional()
})
const input = order.extend(terms.shape)
type Row = {
  logo?: string
  color?: string
  payload: Payment
  request: Ticket['invoice']
  terms: z.infer<typeof terms> & { merchant?: string; policy?: Policy; reconcile?: boolean }
  expires: string
  frame: string | null
  expected_txid: string
  next_check: string
}
export function origin(raw: string) {
  const url = new URL(raw)
  if (
    url.username ||
    url.password ||
    !(
      url.protocol === 'https:' ||
      (chain === 'test' && url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname))
    )
  )
    fail(400, 'Use an HTTPS origin.')
  return url.origin
}
export function stamp(owner: string, id: string, invoice: string) {
  const secret = process.env.CHECKOUT_SECRET
  if (!secret || secret.length < 32) fail(503, 'Configure hosted checkout.')
  return createHmac('sha256', secret).update([owner, chain, id, invoice].join(':')).digest('hex')
}
// A dedicated, unfunded, gateway-approved RPC identity. Never use a receiving wallet here.
export function checkoutClient() {
  const secret = process.env.CHECKOUT_CASHIER_KEY
  if (
    !secret ||
    !/^([a-f0-9]{64})$/.test(secret) ||
    !['testnet', 'mainnet'].includes(process.env.BSV_NETWORK || 'testnet')
  )
    fail(503, 'Configure a checkout cashier.')
  const signer = Object.assign(new ProtoWallet(PrivateKey.fromHex(secret)), {
    getNetwork: async () => ({ network: chain === 'test' ? ('testnet' as const) : ('mainnet' as const) })
  })
  return makeClient(signer, 'merchanttools', chain, chain, 'ios')
}
async function gateway(owner: string) {
  const api = checkoutClient(),
    url = process.env.MERCHANT_GATEWAY_URL || ''
  const info = await api.info(url)
  check(info.owner === owner && info.user !== owner && info.cashier?.state === 'active', 'Check gateway cashier.')
  return { api, url, info }
}
async function lookup(tx: Tx, owner: string, id: string, scope?: string) {
  const [row] =
    await tx.execute<Row>(sql`SELECT p.payload,c.*,s.data->'config'->>'logo' AS logo,s.data->'program'->>'color' AS color FROM mt_payments p JOIN mt_checkouts c ON p.id=c.payment_id JOIN stores s ON p.owner=s.owner
 WHERE p.owner=${owner} AND p.id=${id} AND p.payload->>'network'=${chain} ${scope ? sql`AND p.location=${scope}` : sql.raw('')} FOR UPDATE OF p,c`)
  if (!row) fail(404, 'Unknown checkout.')
  return row
}
export async function createCheckout(
  owner: string,
  raw: unknown,
  at: (s: string) => string,
  transaction?: Tx,
  deadline = Infinity
): Promise<Checkout> {
  const { successUrl, cancelUrl, ...o } = input.parse(raw)
  at(o.locationId)
  if (!transaction && /^(?:(req|web)-[0-9a-f-]{36}|(?:btn|cart)-[a-f0-9]{64})$/.test(o.externalOrderId))
    fail(409, 'Reserved payment request')
  if (!process.env.CHECKOUT_ORIGIN) fail(503, 'Configure the checkout origin.')
  const root = origin(process.env.CHECKOUT_ORIGIN)
  for (const u of [successUrl, cancelUrl])
    if (
      u &&
      !process.env.CHECKOUT_RETURN_ORIGINS?.split(',')
        .map((x: string) => x.trim())
        .includes(origin(u))
    )
      fail(400, 'Return origin is not allowed.')
  const link = (p: Payment, expires: number) => ({
    payment: p,
    expires,
    url: root + '/pay.html#' + p.id + '.' + stamp(owner, p.id, p.invoice!)
  })
  const issue = async (tx: Tx) => {
    // Serialise competing creates for one order, without holding the shop lock over a gateway request.
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtextextended(${JSON.stringify([owner, o.locationId, o.externalOrderId])},0))`
    )
    const [existing] = await tx.execute<{ payload: Payment }>(
      sql`SELECT payload FROM mt_payments WHERE owner=${owner} AND location=${o.locationId} AND external_id=${o.externalOrderId} FOR UPDATE`
    )
    let p = existing?.payload
    if (p) {
      if (
        p.mode !== 'hosted' ||
        p.network !== chain ||
        p.amount !== o.amount ||
        p.currency !== o.currency ||
        JSON.stringify(p.productIds) !== JSON.stringify(o.productIds)
      )
        fail(409, 'Order already exists with different details.')
      const row = await lookup(tx, owner, p.id)
      if (row.terms.successUrl !== successUrl || row.terms.cancelUrl !== cancelUrl || p.status === 'cancelled')
        fail(409, 'Check original order.')
      if (p.status === 'accepted' || row.frame || +row.expires > Date.now()) return link(p, +row.expires)
    }
    const [shop] = await tx.execute(
      sql`SELECT 1 FROM stores WHERE owner=${owner} AND data->'config'->>'currency'=${o.currency}`
    )
    if (!shop) fail(409, 'Check shop currency.')
    const { api, url, info } = await gateway(owner)
    const { policy } = verification(chain)
    const quote = await prices(o.currency)
    const ticket = await api.issue(
      { gateway: url, api: root, user: info.user, owner, name: info.name },
      fresh(),
      {
        ...empty(),
        payment: { locationId: o.locationId },
        lines: [{ id: 'custom', name: 'Order', price: o.amount, qty: 1 }]
      },
      0,
      quote
    )
    const invoice = ticket.invoice.payload.invoice,
      expires = Math.min(ticket.invoice.payload.expires, quote.expires, deadline)
    check(expires > Date.now() + 30000, 'Stale quote')
    const now = Date.now()
    p = await record(
      tx,
      owner,
      {
        ...o,
        mode: 'hosted',
        network: chain,
        id: p?.id || randomUUID(),
        createdAt: p?.createdAt || now,
        updatedAt: now,
        status: 'pending',
        invoice,
        rate: quote.rate,
        source: quote.source,
        sats: sats(o.amount, quote.rate)
      },
      !existing
    )
    await tx.execute(sql`INSERT INTO invoices(invoice,order_id,owner) VALUES(${invoice},${ticket.id},${owner})`)
    await tx.execute(sql`INSERT INTO mt_checkouts(payment_id,terms,request,expires,timeline) VALUES(${p.id},${JSON.stringify({ successUrl, cancelUrl, merchant: info.name, policy })}::jsonb,${JSON.stringify(ticket.invoice)}::jsonb,${expires},${JSON.stringify([{ at: now, state: existing ? 'Unused quote renewed' : 'Quote issued' }])}::jsonb)
 ON CONFLICT(payment_id) DO UPDATE SET terms=excluded.terms,request=excluded.request,expires=excluded.expires,reason=NULL,checked=NULL,next_check=0,timeline=CASE WHEN jsonb_array_length(mt_checkouts.timeline)<180 THEN mt_checkouts.timeline||excluded.timeline ELSE mt_checkouts.timeline END`)
    return link(p, expires)
  }
  return transaction ? issue(transaction) : db.transaction(issue)
}
export async function cancelHosted(tx: Tx, owner: string, p: Payment) {
  const row = await lookup(tx, owner, p.id)
  if (p.status !== 'pending' || row.frame) fail(409, 'Check the submitted payment first.')
  await tx.execute(sql`UPDATE mt_checkouts SET request=NULL WHERE payment_id=${p.id}`)
  return record(tx, owner, { ...p, updatedAt: Date.now(), status: 'cancelled' })
}
// Commit the frame before any RPC that could move money. Lease short retries so
// a slow or lost reply never causes a new invoice or a second customer signature.
export async function refreshHosted(owner: string, id: string, scope?: string) {
  const row = await db.transaction(async tx => {
    const r = await lookup(tx, owner, id, scope)
    if (!r.frame || r.payload.status !== 'pending' || +r.next_check > Date.now()) return { ...r, frame: null }
    await tx.execute(sql`UPDATE mt_checkouts SET next_check=${Date.now() + 30000} WHERE payment_id=${id}`)
    return r
  })
  const p = row.payload
  if (!row.frame) return p
  let reason = 'gateway'
  try {
    const { api, url, info } = await gateway(owner)
    reason = 'invoice_mismatch'
    const inv = await verify(row.request, owner)
    check(
      inv.invoice === p.invoice &&
        inv.chain === chain &&
        inv.cashier === info.user &&
        inv.merchant === owner &&
        decodeSession(inv.session).amount === p.sats,
      'Invoice mismatch'
    )
    reason = 'gateway'
    const status = await api.gateway<{ receipt: Signed<Receipt> | null }>(url, 'status', { invoice: p.invoice })
    const receipt =
      status.receipt ??
      (await api.gateway<Signed<Receipt>>(url, 'settle', { invoice: p.invoice, frame: JSON.parse(row.frame) }))
    reason = 'receipt_mismatch'
    const r = await verify(receipt, owner)
    check(
      r.status === 'accepted' && r.txid === row.expected_txid && r.invoice === p.invoice && r.amount === p.sats,
      'Receipt mismatch'
    )
    reason = 'unknown'
    const evidence = await paymentEvidence(chain, r.txid, row.terms.policy, row.terms.reconcile)
    reason = evidence
    if (!confirmed(evidence)) return p
    reason = 'recording'
    return await db.transaction(async tx => {
      const current = await lookup(tx, owner, id, scope)
      if (current.payload.status === 'accepted') return current.payload
      check(!current.terms.reconcile || evidence === 'dual_verified', 'Recheck both sources')
      check(current.payload.status === 'pending' && current.expected_txid === r.txid, 'Payment changed')
      await tx.execute(sql`UPDATE invoices SET txid=${r.txid} WHERE owner=${owner} AND invoice=${r.invoice}`)
      await tx.execute(
        sql`UPDATE mt_checkouts SET frame=NULL,request=NULL,reason=${evidence},checked=${Date.now()},timeline=timeline||${JSON.stringify([{ at: Date.now(), state: evidence }])}::jsonb WHERE payment_id=${id}`
      )
      return record(tx, owner, { ...p, updatedAt: Date.now(), status: 'accepted', txid: r.txid, receipt })
    })
  } catch {
    return p
  } finally {
    // A provider that flagged a conflict may be offline on the next retry.
    // Once either source objects, require both to agree before fulfilment.
    const reconcile = !!process.env.BSV_SECOND_BROADCASTER_URL && ['conflict', 'rejected'].includes(reason)
    await db.execute(
      sql`UPDATE mt_checkouts SET next_check=${Date.now() + 3000},checked=${Date.now()},reason=${reason},
      terms=CASE WHEN ${reconcile} THEN terms||'{"reconcile":true}'::jsonb ELSE terms END,
      timeline=CASE WHEN reason IS DISTINCT FROM ${reason} AND jsonb_array_length(timeline)<200 THEN timeline||${JSON.stringify([{ at: Date.now(), state: reason }])}::jsonb ELSE timeline END WHERE payment_id=${id} AND frame IS NOT NULL`
    )
  }
}
export async function hosted(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.method !== 'POST') fail(405, 'POST required.')
    const { key, frame, invoice } = z
      .object({
        key: z.string().max(102),
        frame: z
          .string()
          .max(130000)
          .regex(/^[A-Za-z0-9+/]+=*$/)
          .optional(),
        invoice: z.string().max(128).optional()
      })
      .strict()
      .parse(await readCommand(req))
    const [id, mac, ...rest] = key.split('.'),
      owner = process.env.MERCHANT_ID?.toLowerCase() || ''
    if (!owner || !z.string().uuid().safeParse(id).success || rest.length || !/^[a-f0-9]{64}$/.test(mac))
      fail(404, 'Invalid checkout.')
    const row = await db.transaction(async tx => {
      const row = await lookup(tx, owner, id)
      if (!timingSafeEqual(Buffer.from(mac), Buffer.from(stamp(owner, id, row.payload.invoice!))))
        fail(404, 'Invalid checkout.')
      if (frame && row.payload.status === 'pending' && !row.frame) {
        check(row.payload.invoice === invoice, 'Wrong invoice')
        // These are rejected attempts, never receipts. Keep only the category and
        // time, with bounded history even if a link is repeatedly submitted.
        const reject = async (reason: string) => {
          await tx.execute(sql`UPDATE mt_checkouts SET reason=${reason},checked=${Date.now()},
            timeline=CASE WHEN reason IS DISTINCT FROM ${reason} AND jsonb_array_length(timeline)<160 THEN timeline||${JSON.stringify([{ at: Date.now(), state: reason }])}::jsonb ELSE timeline END WHERE payment_id=${id}`)
          return null
        }
        if (+row.expires <= Date.now()) return reject('late_response')
        let t: Ticket
        try {
          t = receive({ invoice: row.request } as Ticket, Buffer.from(frame, 'base64'))
        } catch (error) {
          if (error instanceof WrongPaymentAmount) return reject(error.direction)
          throw error
        }
        await tx.execute(
          sql`UPDATE mt_checkouts SET reason='submitted',timeline=timeline||${JSON.stringify([{ at: Date.now(), state: 'Customer response saved' }])}::jsonb,frame=${JSON.stringify(t.frame)},expected_txid=${t.txid} WHERE payment_id=${id}`
        )
        row.frame = 'saved'
      }
      return row
    })
    if (!row) fail(409, 'Response declined. Check the original order.')
    const p = row.frame ? await refreshHosted(owner, id) : row.payload
    const expired = Date.now() >= +row.expires && !row.frame && p.status === 'pending'
    res.end(
      JSON.stringify({
        brand: { logo: row.logo, color: row.color },
        status: expired ? 'expired' : p.status,
        submitted: !!row.frame || p.status === 'accepted',
        amount: p.amount,
        currency: p.currency,
        expires: +row.expires,
        invoice: p.invoice,
        code: !expired && !row.frame && p.status === 'pending' ? encodePos(row.request) : undefined,
        receipt:
          p.status === 'accepted'
            ? {
                merchant: row.terms.merchant || 'BSV payment',
                reference: p.invoice,
                network: chain,
                at: p.updatedAt,
                txid: p.txid,
                sats: p.sats
              }
            : undefined,
        returnUrl: p.status === 'accepted' ? row.terms.successUrl : row.terms.cancelUrl
      })
    )
  } catch (e) {
    res.statusCode = e instanceof Failure ? e.code : 400
    res.end(JSON.stringify({ error: 'Check the original order with the shop.' }))
  }
}
