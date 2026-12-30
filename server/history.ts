import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { refreshHosted } from './hosted'
import { fail } from './paymentRecords'
export async function history(owner: string, chain: string, raw: unknown) {
  const { id, action, event } = z
    .object({
      id: z.string().uuid(),
      action: z.enum(['view', 'recheck', 'replay']),
      event: z.string().uuid().optional()
    })
    .strict()
    .parse(raw)
  const [p] = await db.execute(
    sql`SELECT id FROM mt_payments WHERE owner=${owner} AND id=${id} AND payload->>'network'=${chain}`
  )
  if (!p) fail(404, 'Unknown payment')
  if (action === 'recheck') await refreshHosted(owner, id)
  if (action === 'replay' && event && process.env.WEBHOOK_URL) {
    await db.execute(
      sql`UPDATE mt_events SET attempts=0,delivered=NULL,due=now(),error=NULL WHERE id=${event} AND payment_id=${id} AND delivered IS NULL AND due<=now()`
    )
  }
  const [c] = await db.execute<{ timeline: { at: number; state: string }[] }>(
    sql`SELECT timeline FROM mt_checkouts WHERE payment_id=${id}`
  )
  const events = await db.execute<{
    id: string
    state: string
    at: string
    attempts: number
    history: { at: number; status: number }[]
    delivered: string | null
  }>(
    sql`SELECT id,event->>'type' state,event->'payment'->>'updatedAt' AS at,attempts,history,delivered FROM mt_events WHERE payment_id=${id}`
  )
  const changes = await db.execute<{ state: string; at: string }>(
    sql`SELECT 'Refund '||(payload->>'status') state, payload->>'createdAt' AS at FROM mt_refunds WHERE payment_id=${id}`
  )
  return [
    ...(c?.timeline ?? []),
    ...changes.map(r => ({ state: r.state, at: +r.at })),
    ...events.flatMap(e => [
      { state: e.state, at: +e.at },
      ...e.history.map((h, i) => ({
        state: h.status ? 'Webhook HTTP ' + h.status : 'Webhook offline',
        at: h.at,
        retry: process.env.WEBHOOK_URL && !e.delivered && i === e.history.length - 1 ? e.id : undefined
      }))
    ])
  ].sort((a, b) => a.at - b.at)
}
