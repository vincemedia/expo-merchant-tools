import { randomUUID, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { readCommand, BodyTooLarge } from './request'
import { signature, type Payment, type PaymentEvent } from '../packages/payments'
import { check, type Sale } from '../src/pos/store'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const location = z.string().regex(/^[A-Za-z0-9-]{1,80}$/)
const ref = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}$/)
const order = z
  .object({
    locationId: location,
    externalOrderId: ref,
    amount: z.number().int().min(1).max(100000000),
    currency: z.string().regex(/^[A-Z]{3}$/),
    productIds: z.array(ref).max(200).optional()
  })
  .strict()
const uuid = z.string().uuid()
const network = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
export function authorizeLocation(user: string, place: string) {
  const map = z.record(z.string(), z.array(location)).parse(JSON.parse(process.env.TILL_LOCATIONS || '{}'))
  check(!process.env.TILL_LOCATIONS || map[user]?.includes(place), 'Check your assigned location.')
  return location.parse(place)
}
export async function waiting(tx: Tx, owner: string, user: string, place: string) {
  const rows = await tx.execute<{ payload: Payment }>(
    sql`SELECT payload FROM mt_payments WHERE owner=${owner} AND location=${authorizeLocation(user, place)} AND payload->>'status'='requested' AND payload->>'network'=${network} ORDER BY (payload->>'createdAt')::bigint,id LIMIT 50`
  )
  return { orders: rows.map(r => r.payload) }
}
async function record(tx: Tx, owner: string, p: Payment, create = false) {
  const e: PaymentEvent = { version: 1, id: randomUUID(), type: `payment.${p.status}`, payment: p }
  if (create)
    await tx.execute(
      sql`INSERT INTO mt_payments(id,owner,location,external_id,payload) VALUES (${p.id},${owner},${p.locationId},${p.externalOrderId},${JSON.stringify(p)}::jsonb)`
    )
  else
    await tx.execute(
      sql`UPDATE mt_payments SET payload=${JSON.stringify(p)}::jsonb WHERE owner=${owner} AND id=${p.id}`
    )
  await tx.execute(sql`INSERT INTO mt_events(id,payment_id,event) VALUES (${e.id},${p.id},${JSON.stringify(e)}::jsonb)`)
  return p
}
export async function transition(
  tx: Tx,
  owner: string,
  sale: Sale,
  status: 'pending' | 'cancelled' | 'accepted',
  receipt?: unknown
) {
  const link = sale.payment
  if (!link) return
  const now = Date.now()
  const { locationId, externalOrderId } = link
  let p: Payment
  const create = status === 'pending' && !link.paymentId
  if (create) {
    authorizeLocation(sale.user, locationId)
    p = {
      locationId,
      externalOrderId: 'terminal#' + sale.id,
      id: randomUUID(),
      network,
      amount: sale.total,
      currency: sale.config.currency,
      mode: 'terminal',
      createdAt: now,
      updatedAt: now,
      status
    }
  } else {
    const [row] = await tx.execute<{ payload: Payment }>(
      sql`SELECT payload FROM mt_payments WHERE owner=${owner} AND location=${locationId} AND external_id=${externalOrderId ?? 'terminal#' + sale.id} FOR UPDATE`
    )
    p = row?.payload
    check(
      p &&
        p.network === network &&
        p.amount === sale.total &&
        p.currency === sale.config.currency &&
        (!link.paymentId || p.id === link.paymentId),
      'Check the original payment request.'
    )
    if (status === 'pending') {
      authorizeLocation(sale.user, locationId)
      check(p.status === 'requested', 'This order is already taken or cancelled.')
    } else {
      if (status === 'accepted' && p.status === 'accepted' && p.txid === sale.txid) return
      check(
        p.status === 'pending' && p.saleId === sale.id && p.invoice === sale.invoice,
        'Check the original payment request.'
      )
    }
  }
  await record(
    tx,
    owner,
    {
      ...p,
      updatedAt: now,
      status,
      saleId: sale.id,
      invoice: sale.invoice,
      txid: sale.txid,
      sats: sale.sats,
      source: sale.quote!.source,
      rate: sale.quote!.rate,
      receipt
    },
    create
  )
}
function matches(token: string, secret?: string) {
  return (
    !!secret &&
    secret.length >= 32 &&
    Buffer.byteLength(secret) === Buffer.byteLength(token) &&
    timingSafeEqual(Buffer.from(secret), Buffer.from(token))
  )
}
class Failure extends Error {
  constructor(
    public code: number,
    msg: string
  ) {
    super(msg)
  }
}
function fail(code: number, msg: string): never {
  throw new Failure(code, msg)
}
export async function dispatch(owner: string) {
  const secret = process.env.WEBHOOK_SECRET,
    url = new URL(process.env.WEBHOOK_URL || 'https://invalid')
  if (
    !process.env.WEBHOOK_URL ||
    !secret ||
    secret.length < 32 ||
    url.username ||
    url.password ||
    url.protocol !== 'https:'
  )
    fail(503, 'Configure an HTTPS webhook and secret.')
  const rows = await db.execute<{ id: string; event: PaymentEvent; attempts: number }>(
    sql`UPDATE mt_events SET attempts=attempts+1,due=now()+interval '60 seconds' WHERE id IN (SELECT e.id FROM mt_events e JOIN mt_payments p ON p.id=e.payment_id WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND e.due<=now() AND e.delivered IS NULL AND e.attempts<10 ORDER BY e.due LIMIT 8 FOR UPDATE OF e SKIP LOCKED) RETURNING id,event,attempts`
  )
  await Promise.all(
    rows.map(async row => {
      const body = JSON.stringify(row.event),
        time = String(Math.floor(Date.now() / 1000))
      let code = 0
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-mt-signature': signature(secret, time, body),
            'x-mt-time': time,
            'x-mt-id': row.id
          },
          body,
          redirect: 'error',
          signal: AbortSignal.timeout(6000)
        })
        code = response.status
        await response.body?.cancel()
      } catch {
        /* Retry without logging credentials or customer data. */
      }
      const ok = code >= 200 && code < 300
      await db.execute(
        sql`UPDATE mt_events SET delivered=CASE WHEN ${ok} THEN now() END, error=${ok ? null : 'HTTP ' + code}, history=history||${JSON.stringify([{ at: Date.now(), status: code }])}::jsonb, due=now()+make_interval(secs=>${Math.min(3600, 15 * 2 ** row.attempts)}) WHERE id=${row.id} AND attempts=${row.attempts} AND delivered IS NULL`
      )
    })
  )
  return { processed: rows.length }
}
export async function paymentApi(req: IncomingMessage, res: ServerResponse, url: URL) {
  try {
    const send = (v: unknown) => res.end(JSON.stringify(v))
    const owner = process.env.MERCHANT_ID?.toLowerCase()
    if (!owner) fail(503, 'Pair the store first.')
    const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1] || ''
    const path = url.pathname.slice('/api/v1/'.length),
      post = req.method === 'POST',
      query = url.searchParams
    const admin = matches(token, process.env.POS_API_TOKEN)
    const scope = admin
      ? undefined
      : Object.entries(z.record(location, z.string()).parse(JSON.parse(process.env.POS_LOCATION_KEYS || '{}'))).find(
          ([, v]) => matches(token, v)
        )?.[0]
    if (!admin && !scope) fail(401, 'Check API credentials.')
    if (!post && req.method !== 'GET') fail(405, 'Unsupported method.')
    const filter = sql`owner=${owner} AND payload->>'network'=${network} ${scope ? sql`AND location=${scope}` : sql.raw('')}`
    const at = (s: string) => {
      if (scope && s !== scope) fail(403, 'Check location.')
      return location.parse(s)
    }
    if (post && path === 'dispatch' && admin) return send(await dispatch(owner))
    if (post && path === 'payments') {
      const o = order.parse(await readCommand(req))
      at(o.locationId)
      return send(
        await db.transaction(async tx => {
          const [shop] = await tx.execute(sql`SELECT data FROM stores WHERE owner=${owner} FOR UPDATE`)
          if ((shop?.data as any)?.config?.currency !== o.currency)
            fail(409, 'Set up the store and check its currency.')
          const [r] = await tx.execute<{ payload: Payment }>(
            sql`SELECT payload FROM mt_payments WHERE ${filter} AND location=${o.locationId} AND external_id=${o.externalOrderId}`
          )
          if (r) {
            const p = r.payload
            if (
              p.amount !== o.amount ||
              p.currency !== o.currency ||
              JSON.stringify(p.productIds) !== JSON.stringify(o.productIds)
            )
              fail(409, 'Order already exists with different details.')
            return p
          }
          return record(
            tx,
            owner,
            {
              ...o,
              network,
              id: randomUUID(),
              createdAt: Date.now(),
              updatedAt: Date.now(),
              mode: 'integrated',
              status: 'requested'
            },
            true
          )
        })
      )
    }
    if (!post && path === 'payments') {
      const loc = query.get('locationId'),
        cursor = query.get('after')
      const start = z.coerce
          .number()
          .int()
          .nonnegative()
          .safe()
          .parse(query.get('from') || 0),
        end = z.coerce
          .number()
          .int()
          .positive()
          .safe()
          .parse(query.get('until') || Number.MAX_SAFE_INTEGER)
      const where = sql`${filter} ${loc ? sql`AND location=${at(loc)}` : sql.raw('')} AND (payload->>'updatedAt')::bigint>=${start} AND (payload->>'updatedAt')::bigint<${end}`
      return send(
        await db.transaction(
          async tx => {
            const rows = await tx.execute<{ payload: Payment }>(
              sql`SELECT payload FROM mt_payments WHERE ${where} ${cursor ? sql`AND id>${uuid.parse(cursor)}` : sql.raw('')} ORDER BY id LIMIT 101`
            )
            const totals = await tx.execute(
              sql`SELECT location AS "locationId",payload->>'currency' AS currency,count(*)::int AS count,sum((payload->>'amount')::bigint)::text AS amount,sum((payload->>'sats')::bigint)::text AS sats FROM mt_payments WHERE ${where} AND payload->>'status'='accepted' GROUP BY 1,2 ORDER BY 1,2`
            )
            return {
              payments: rows.slice(0, 100).map(x => x.payload),
              next: rows.length > 100 ? rows[99].payload.id : undefined,
              totals
            }
          },
          { isolationLevel: 'repeatable read' }
        )
      )
    }
    if (!post && path === 'events')
      return send(
        await db.execute(
          sql`SELECT event,attempts,delivered,error,history FROM mt_events WHERE payment_id IN (SELECT id FROM mt_payments WHERE ${filter} AND id=${uuid.parse(query.get('paymentId'))}) ORDER BY (event->'payment'->>'updatedAt')::bigint`
        )
      )
    if (admin && post && /^events\/[^/]+\/replay$/.test(path)) {
      const rows = await db.execute(
        sql`UPDATE mt_events SET attempts=0,delivered=NULL,due=now(),error=NULL WHERE id=${uuid.parse(path.split('/')[1])} AND payment_id IN (SELECT id FROM mt_payments WHERE ${filter}) RETURNING id`
      )
      return send({ queued: !!rows.length })
    }
    if (
      (!post && (path === 'lookup' || /^payments\/[^/]+$/.test(path))) ||
      (post && /^payments\/[^/]+\/cancel$/.test(path))
    ) {
      const cond =
        path === 'lookup'
          ? sql`location=${at(location.parse(query.get('locationId')))} AND external_id=${ref.parse(query.get('externalOrderId'))}`
          : sql`id=${uuid.parse(path.split('/')[1])}`
      return send(
        await db.transaction(async tx => {
          const [r] = await tx.execute<{ payload: Payment }>(
            sql`SELECT payload FROM mt_payments WHERE ${filter} AND ${cond} FOR UPDATE`
          )
          if (!r) fail(404, 'Unknown payment.')
          if (!post || r.payload.status === 'cancelled') return r.payload
          if (r.payload.status !== 'requested') fail(409, 'Check this invoice on the till before cancelling.')
          return record(tx, owner, { ...r.payload, status: 'cancelled', updatedAt: Date.now() })
        })
      )
    }
    fail(404, 'Unknown endpoint.')
  } catch (e) {
    res.statusCode =
      e instanceof Failure
        ? e.code
        : e instanceof BodyTooLarge
          ? 413
          : e instanceof z.ZodError || e instanceof SyntaxError
            ? 400
            : 500
    res.end(
      JSON.stringify({
        error: e instanceof Failure ? e.message : res.statusCode === 500 ? 'Service unavailable.' : 'Invalid request.'
      })
    )
  }
}
