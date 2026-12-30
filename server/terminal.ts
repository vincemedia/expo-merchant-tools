import { sql } from 'drizzle-orm'
import { z } from 'zod'
import type { db } from './db'
import { createCheckout, cancelHosted } from './hosted'
import { order, fail } from './paymentRecords'
import type { Payment } from '../packages/payments'
import { authorizeLocation } from './payments'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export async function terminal(tx: Tx, owner: string, user: string, chain: string, query: unknown) {
  const [shop] = await tx.execute<{ currency: string; name: string }>(
    sql`SELECT data->'config'->>'currency' AS currency,data->'config'->>'name' AS name FROM stores WHERE owner=${owner}`
  )
  if (!shop) fail(409, 'Set up store')
  if (user !== owner) {
    const [staff] = await tx.execute(
      sql`SELECT 1 FROM shop_staff WHERE owner=${owner} AND id=${user} AND payload IS NOT NULL FOR SHARE`
    )
    if (!staff) fail(403, 'Check staff approval')
    authorizeLocation(user, 'browser')
  }
  const q = z
    .discriminatedUnion('action', [
      z.object({ action: z.literal('open') }),
      z.object({
        action: z.literal('charge'),
        id: z.string().uuid(),
        amount: order.shape.amount,
        currency: order.shape.currency
      }),
      z.object({ action: z.literal('cancel'), id: z.string().uuid() })
    ])
    .parse(query)
  const info = { ...shop, network: chain }
  if (q.action === 'open') return info
  const orderId = 'web-' + q.id
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtextextended(${owner + user},1))`)
  const [existing] = await tx.execute<{ payload: Payment; operator: string }>(
    sql`SELECT payload,operator FROM mt_payments WHERE owner=${owner} AND location='browser' AND external_id=${orderId} AND payload->>'network'=${chain} FOR UPDATE`
  )
  if (existing && existing.operator !== user) fail(403, 'Use your own order')
  if (existing?.payload.status === 'cancelled') return info
  if (q.action === 'cancel') {
    if (!existing) fail(404, 'Unknown order')
    await cancelHosted(tx, owner, existing.payload)
    return info
  }
  if (q.currency !== shop.currency) fail(409, 'Currency changed')
  const result = await createCheckout(
    owner,
    { locationId: 'browser', externalOrderId: orderId, amount: q.amount, currency: q.currency },
    x => x,
    tx
  )
  await tx.execute(sql`UPDATE mt_payments SET operator=${user} WHERE id=${result.payment.id}`)
  return { ...info, url: result.url }
}
