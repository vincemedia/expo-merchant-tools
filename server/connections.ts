import { createHash, randomUUID, timingSafeEqual } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { signature, type PaymentEvent } from '../packages/payments'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const name = z.string().regex(/^[A-Za-z0-9-]{1,80}$/)
const secret = z.string().min(32).max(512)
const hooks = z
  .array(
    z
      .object({
        name,
        url: z
          .string()
          .url()
          .refine(raw => {
            const u = new URL(raw)
            return u.protocol === 'https:' && !u.username && !u.password && !u.hash
          }),
        secret,
        locations: z.array(name).min(1),
        events: z
          .array(z.enum(['payment.accepted', 'payment.requested', 'payment.pending', 'payment.cancelled']))
          .min(1)
      })
      .strict()
  )
  .max(12)
const grants = z
  .array(
    z
      .object({
        name,
        location: name,
        token: secret,
        expires: z.string().datetime(),
        permissions: z.array(z.enum(['read', 'create', 'cancel', 'refund', 'events'])).min(1)
      })
      .strict()
  )
  .max(100)
function distinct<T extends { name: string }>(rows: T[], credentials: string[]) {
  if (new Set(rows.map(r => r.name)).size !== rows.length || new Set(credentials).size !== credentials.length)
    throw Error('Use distinct credentials')
  return rows
}
export function destinations() {
  const rows = hooks.parse(JSON.parse(process.env.MT_WEBHOOKS || '[]'))
  return distinct(
    rows,
    rows.map(r => r.secret)
  )
}
export function access() {
  const rows = grants.parse(JSON.parse(process.env.MT_GRANTS || '[]'))
  return distinct(
    rows,
    rows.map(r => r.token)
  )
}
export function allowed(grant: ReturnType<typeof access>[number], path: string, post: boolean) {
  const permission = path.startsWith('refunds')
    ? 'refund'
    : !post
      ? path === 'events' || path === 'changes'
        ? 'events'
        : 'read'
      : path.endsWith('/cancel')
        ? 'cancel'
        : ['payments', 'checkouts', 'checkouts/refresh'].includes(path)
          ? 'create'
          : null
  return permission !== null && grant.permissions.includes(permission) && Date.parse(grant.expires) > Date.now()
}
export function matches(token: string, secret?: string) {
  return (
    !!secret &&
    secret.length >= 32 &&
    Buffer.byteLength(secret) === Buffer.byteLength(token) &&
    timingSafeEqual(Buffer.from(secret), Buffer.from(token))
  )
}
const fingerprint = (url: string) => createHash('sha256').update(url).digest('hex')
export async function subscribe(tx: Tx, event: PaymentEvent) {
  for (const h of destinations()) {
    if (!h.locations.includes(event.payment.locationId) || !h.events.includes(event.type)) continue
    await tx.execute(
      sql`INSERT INTO mt_deliveries(id,event_id,target,endpoint) VALUES(${randomUUID()},${event.id},${h.name},${fingerprint(h.url)})`
    )
  }
}
export async function deliver(owner: string, network: string) {
  const counts = await Promise.all(
    destinations().map(async h => {
      const rows = await db.execute<{ id: string; event: PaymentEvent; attempts: number }>(sql`
 WITH batch AS (SELECT d.id,e.event FROM mt_deliveries d JOIN mt_events e ON d.event_id=e.id JOIN mt_payments p ON p.id=e.payment_id
 WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND d.target=${h.name} AND d.endpoint=${fingerprint(h.url)}
 AND p.location IN (${sql.join(
   h.locations.map(v => sql`${v}`),
   sql`,`
 )})
 AND e.event->>'type' IN (${sql.join(
   h.events.map(v => sql`${v}`),
   sql`,`
 )})
 AND d.due<=now() AND d.delivered IS NULL AND d.attempts<10 ORDER BY d.due LIMIT 8 FOR UPDATE OF d SKIP LOCKED)
 UPDATE mt_deliveries d SET attempts=d.attempts+1,due=now()+interval '60 seconds'
 FROM batch b WHERE d.id=b.id RETURNING d.id,d.attempts,b.event`)
      await Promise.all(
        rows.map(async r => {
          const body = JSON.stringify(r.event),
            time = String(Math.floor(Date.now() / 1000))
          let code = 0
          try {
            const response = await fetch(h.url, {
              method: 'POST',
              redirect: 'error',
              signal: AbortSignal.timeout(6000),
              headers: {
                'content-type': 'application/json',
                'x-mt-signature': signature(h.secret, time, body),
                'x-mt-time': time,
                'x-mt-id': r.event.id,
                'x-mt-delivery': r.id
              },
              body
            })
            code = response.status
            await response.body?.cancel()
          } catch {}
          const ok = code >= 200 && code < 300
          await db.execute(sql`UPDATE mt_deliveries SET delivered=CASE WHEN ${ok} THEN now() END,error=${ok ? null : 'HTTP ' + code},
 history=history||${JSON.stringify([{ at: Date.now(), status: code }])}::jsonb,due=now()+make_interval(secs=>${Math.min(3600, 15 * 2 ** r.attempts)})
 WHERE id=${r.id} AND attempts=${r.attempts} AND delivered IS NULL`)
        })
      )
      return rows.length
    })
  )
  return counts.reduce((x, y) => x + y, 0)
}
