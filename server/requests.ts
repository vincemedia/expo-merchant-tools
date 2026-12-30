import { menuLink } from './menu'
import { randomUUID, timingSafeEqual } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { cancelHosted, createCheckout, origin, stamp } from './hosted'
import { fail, order } from './paymentRecords'
import type { Payment } from '../packages/payments'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const uuid = z.string().uuid()
const terms = z
  .object({
    amount: order.shape.amount,
    currency: order.shape.currency,
    reference: z.string().trim().max(80),
    memo: z.string().trim().max(160),
    listed: z.boolean().optional(),
    repeatDays: z.number().int().min(1).max(365).optional(),
    partial: z.boolean().default(false),
    mode: z.enum(['private', 'fixed', 'minimum']).default('private'),
    goal: order.shape.amount.optional(),
    days: z.number().int().min(1).max(365)
  })
  .strict()
type RequestRow = { id: string; terms: z.infer<typeof terms>; due: string; cancelled: boolean; created: string }
export type Bill = RequestRow & { next?: string; menu?: string; url: string; paid: number; pending: boolean }
export function share(owner: string, id: string) {
  const root = origin(process.env.CHECKOUT_ORIGIN || '')
  return root + '/pay.html#r.' + id + '.' + stamp(owner, 'request', id)
}
export async function lock(tx: Tx, owner: string, chain: string, id: string) {
  const [r] = await tx.execute<RequestRow>(
    sql`SELECT id,terms,due,cancelled,created FROM mt_requests WHERE id=${id} AND owner=${owner} AND network=${chain} FOR UPDATE`
  )
  if (!r) fail(404, 'Unknown request')
  if (r.terms.mode && r.terms.mode !== 'private') return { r, paid: 0, active: undefined }
  const rows = await tx.execute<{ payload: Payment; submitted: boolean; expires: string }>(sql`
  SELECT p.payload,c.frame IS NOT NULL submitted,c.expires FROM mt_contributions a JOIN mt_payments p ON p.id=a.payment_id
  JOIN mt_checkouts c ON p.id=c.payment_id WHERE a.request_id=${id} FOR UPDATE OF p,c`)
  const paid = rows.reduce((n, x) => n + (x.payload.status === 'accepted' ? x.payload.amount : 0), 0)
  return { r, paid, active: rows.find(x => x.payload.status === 'pending') }
}
export async function manageRequests(tx: Tx, owner: string, chain: string, raw: unknown) {
  const op = z
    .discriminatedUnion('action', [
      z.object({ action: z.literal('list'), outstanding: z.boolean().optional() }),
      z.object({ action: z.literal('extend'), id: uuid, due: z.number().int().positive().safe() }),
      z.object({ action: z.literal('renew'), id: uuid }),
      z.object({ action: z.literal('create'), id: uuid, terms }),
      z.object({ action: z.literal('cancel'), id: uuid })
    ])
    .parse(raw)
  if (op.action === 'create') {
    if (op.terms.repeatDays && op.terms.mode !== 'private') fail(400, 'Only private requests can repeat')
    if (op.terms.listed && (op.terms.mode !== 'fixed' || !op.terms.reference)) fail(400, 'Choose a product name')
    const now = Date.now()
    const rows = await tx.execute(sql`INSERT INTO mt_requests(id,owner,network,terms,due,created)
    SELECT ${op.id},owner,${chain},${JSON.stringify(op.terms)}::jsonb,${now + op.terms.days * 86400000},${now} FROM stores
    WHERE owner=${owner} AND data->'config'->>'currency'=${op.terms.currency}
    ON CONFLICT(id) DO UPDATE SET terms=mt_requests.terms WHERE mt_requests.owner=excluded.owner AND mt_requests.network=excluded.network AND mt_requests.terms=excluded.terms RETURNING id`)
    if (!rows.length) fail(409, 'Check original request or currency')
  } else if (op.action === 'renew') {
    const { r, paid } = await lock(tx, owner, chain, op.id)
    if (!r.terms.repeatDays || r.cancelled || r.terms.mode !== 'private' || paid !== r.terms.amount)
      fail(409, 'Check original request')
    const now = Date.now()
    const result = await tx.execute(sql`INSERT INTO mt_requests(id,owner,network,terms,due,created,previous)
    SELECT ${randomUUID()},owner,${chain},${JSON.stringify(r.terms)}::jsonb,${now + r.terms.days * 86400000},${now},${r.id} FROM stores WHERE owner=${owner} AND data->'config'->>'currency'=${r.terms.currency}
    ON CONFLICT(previous) DO UPDATE SET previous=excluded.previous RETURNING id`)
    if (!result.length) fail(409, 'Check shop currency')
  } else if (op.action === 'extend') {
    const { r, paid, active } = await lock(tx, owner, chain, op.id)
    const now = Date.now()
    if (
      !r.terms.partial ||
      r.cancelled ||
      !paid ||
      paid >= r.terms.amount ||
      active?.submitted ||
      +r.due !== op.due ||
      +r.due > now
    )
      fail(409, 'Refresh this request before extending the balance.')
    await tx.execute(sql`UPDATE mt_requests SET due=${now + 7 * 86400000} WHERE id=${r.id}`)
  } else if (op.action === 'cancel') {
    const { r, paid, active } = await lock(tx, owner, chain, op.id)
    if (paid || active?.submitted) fail(409, 'Check the original payment')
    if (active) await cancelHosted(tx, owner, active.payload)
    await tx.execute(sql`UPDATE mt_requests SET cancelled=true WHERE id=${r.id}`)
  }
  const outstanding = op.action === 'extend' || (op.action === 'list' && op.outstanding)
  const total = sql`coalesce(sum((p.payload->>'amount')::int) FILTER (WHERE p.payload->>'status'='accepted'),0)`
  const bills = await tx.execute<
    RequestRow & { paid: number; pending: boolean }
  >(sql`SELECT r.id,r.terms,r.due,r.created,r.cancelled,(SELECT id FROM mt_requests child WHERE child.previous=r.id) AS next,
  ${total}::float8 paid,
  coalesce(bool_or(c.frame IS NOT NULL),false) pending FROM mt_requests r LEFT JOIN mt_contributions a ON a.request_id=r.id
  LEFT JOIN mt_payments p ON p.id=a.payment_id LEFT JOIN mt_checkouts c ON c.payment_id=p.id
  WHERE r.owner=${owner} AND r.network=${chain} GROUP BY r.id
  ${
    outstanding
      ? sql`HAVING NOT r.cancelled AND r.terms->>'mode'='private' AND r.terms->>'partial'='true'
    AND ${total}>0 AND ${total}<(r.terms->>'amount')::int`
      : sql.raw('')
  }
  ORDER BY r.created DESC LIMIT 100`)
  return bills.map(b => ({ ...b, menu: b.terms.listed ? menuLink(owner) : undefined, url: share(owner, b.id) }))
}
// Resolve a private request only after the buyer explicitly asks for a price.
// Serializing on the parent prevents two tabs reserving the same balance.
export async function resolveRequest(raw: unknown) {
  const { key, amount, attempt, expectedPaid } = z
    .object({
      key: z.string().max(112),
      attempt: uuid.optional(),
      expectedPaid: z.number().int().nonnegative().optional(),
      amount: order.shape.amount.optional()
    })
    .strict()
    .parse(raw)
  const owner = process.env.MERCHANT_ID?.toLowerCase() || '',
    chain = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
  const id = uuid.parse(key.split('.')[1])
  const expected = share(owner, id).split('#')[1]
  if (!owner || Buffer.byteLength(key) !== expected.length || !timingSafeEqual(Buffer.from(key), Buffer.from(expected)))
    fail(404, 'Unknown link')
  return db.transaction(async tx => {
    const { r, paid, active } = await lock(tx, owner, chain, id)
    if (r.terms.mode && r.terms.mode !== 'private') {
      const [totals] = await tx.execute<{ raised: string; recent: number }>(sql`SELECT
       coalesce(sum((payload->>'amount')::int) FILTER(WHERE payload->>'status'='accepted'),0) raised,
       count(*) FILTER(WHERE (payload->>'createdAt')::bigint>${Date.now() - 60000})::int recent
       FROM mt_contributions JOIN mt_payments ON payment_id=id WHERE request_id=${id}`)
      if (!amount)
        return {
          ...r.terms,
          remaining: r.terms.amount,
          paid: r.terms.goal ? Number(totals.raised) : undefined,
          due: +r.due,
          cancelled: r.cancelled
        }
      if (
        !attempt ||
        r.cancelled ||
        +r.due <= Date.now() ||
        totals.recent >= 30 ||
        amount < r.terms.amount ||
        (r.terms.mode === 'fixed' && amount !== r.terms.amount)
      )
        fail(409, 'Check button')
      const externalOrderId = 'btn-' + stamp(owner, id, attempt)
      const checkout = await createCheckout(
        owner,
        { locationId: 'buttons', externalOrderId, amount, currency: r.terms.currency },
        s => s,
        tx,
        +r.due
      )
      await tx.execute(sql`INSERT INTO mt_contributions VALUES(${id},${checkout.payment.id}) ON CONFLICT DO NOTHING`)
      return { url: checkout.url }
    }
    const remaining = r.terms.amount - paid
    const state = {
      ...r.terms,
      paid,
      remaining,
      due: Number(r.due),
      cancelled: r.cancelled,
      submitted: !!active?.submitted,
      reserved: active && (active.submitted || +active.expires > Date.now()) ? active.payload.amount : undefined
    }
    if (!amount) return state
    if (
      r.cancelled ||
      (r.terms.partial && expectedPaid !== paid) ||
      !remaining ||
      amount > remaining ||
      (!r.terms.partial && amount !== remaining) ||
      (+r.due <= Date.now() && !active?.submitted)
    )
      fail(409, 'Request closed')
    const change = active && active.payload.amount !== amount
    if (change) {
      if (active.submitted || +active.expires > Date.now()) fail(409, 'Check current quote')
      await cancelHosted(tx, owner, active.payload)
    }
    const result = await createCheckout(
      owner,
      {
        locationId: 'requests',
        externalOrderId: (!change ? active?.payload.externalOrderId : undefined) ?? 'req-' + randomUUID(),
        amount,
        currency: r.terms.currency
      },
      s => s,
      tx,
      +r.due
    )
    await tx.execute(sql`INSERT INTO mt_contributions VALUES(${id},${result.payment.id}) ON CONFLICT DO NOTHING`)
    return { url: result.url }
  })
}
