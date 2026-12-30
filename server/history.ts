import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { refreshHosted } from './hosted'
import { fail } from './paymentRecords'
export async function history(owner: string, chain: string, raw: unknown) {
  const { id, action, event, note } = z
    .object({
      id: z.string().uuid(),
      action: z.enum(['view', 'recheck', 'replay', 'note']),
      note: z.string().trim().min(1).max(240).optional(),
      event: z.string().uuid().optional()
    })
    .strict()
    .parse(raw)
  const [p] = await db.execute(
    sql`SELECT id FROM mt_payments WHERE owner=${owner} AND id=${id} AND payload->>'network'=${chain}`
  )
  if (!p) fail(404, 'Unknown payment')
  if (action === 'note') {
    if (!event || !note) fail(400, 'Missing note')
    const result = await db.execute(
      sql`INSERT INTO mt_notes(id,payment_id,note,created) VALUES(${event},${id},${note},${Date.now()}) ON CONFLICT(id) DO UPDATE SET note=excluded.note WHERE mt_notes.payment_id=excluded.payment_id AND mt_notes.note=excluded.note RETURNING id`
    )
    if (!result.length) fail(409, 'Check original note')
  }
  if (action === 'recheck') await refreshHosted(owner, id)
  if (action === 'replay' && event && process.env.WEBHOOK_URL) {
    await db.execute(
      sql`UPDATE mt_events SET attempts=0,delivered=NULL,due=now(),error=NULL WHERE id=${event} AND payment_id=${id} AND delivered IS NULL AND due<=now()`
    )
  }
  if (action === 'replay' && event)
    await db.execute(
      sql`UPDATE mt_deliveries SET attempts=0,due=now(),error=NULL WHERE id=${event} AND delivered IS NULL AND error IS NOT NULL AND event_id IN (SELECT id FROM mt_events WHERE payment_id=${id})`
    )
  const deliveries = await db.execute<{
    id: string
    target: string
    error: string | null
    history: { at: number; status: number }[]
  }>(
    sql`SELECT d.id,d.target,d.error,d.history FROM mt_deliveries d JOIN mt_events e ON d.event_id=e.id WHERE e.payment_id=${id}`
  )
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
    sql`SELECT 'Refund '||(payload->>'status') state, coalesce(payload->>'decidedAt',payload->>'createdAt') AS at FROM mt_refunds WHERE payment_id=${id}
    UNION ALL SELECT 'External refund reported',payload->'external'->>'reportedAt' FROM mt_refunds WHERE payment_id=${id} AND payload ? 'external'
    UNION ALL SELECT 'Owner note · '||note,created::text FROM mt_notes WHERE payment_id=${id}`
  )
  return [
    ...(c?.timeline ?? []),
    ...deliveries.flatMap(d =>
      d.history.map((h, i) => ({
        at: h.at,
        state: d.target + ' · ' + (h.status ? 'HTTP ' + h.status : 'offline'),
        retry: d.error && i === d.history.length - 1 ? d.id : undefined
      }))
    ),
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
