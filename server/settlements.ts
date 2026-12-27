import { sql } from 'drizzle-orm'
import { db } from './db'
import type { Payment } from '../packages/payments'
import { settlementProvider } from '../packages/accounting/provider'
import { reconcilePayment } from '../packages/accounting/settlement'

// Rerun after delayed settlement. An existing reference cannot be moved to a different sale.
export async function syncSettlements(owner: string, network: Payment['network'], before = Date.now(), after = 0) {
  const origin = process.env.SETTLEMENT_ORIGIN || ''
  const provider = settlementProvider(origin, process.env.SETTLEMENT_TOKEN || '', network)
  const rows = await db.execute<{
    payload: Payment
  }>(sql`SELECT payload FROM mt_payments p LEFT JOIN mt_settlements s ON s.payment_id=p.id
 WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND p.payload->>'status'='accepted' AND s.payment_id IS NULL
 AND (p.payload->>'updatedAt')::bigint>=${after} AND (p.payload->>'updatedAt')::bigint<${before} ORDER BY p.id`)
  let converted = 0
  for (const { payload } of rows) {
    const entry = await reconcilePayment(payload, owner, provider)
    if (entry.state !== 'converted') continue
    const result = await db.execute(sql`INSERT INTO mt_settlements(payment_id,provider,reference,entry)
 VALUES (${payload.id},${origin},${entry.settlement.reference},${JSON.stringify(entry)}::jsonb)
 ON CONFLICT(payment_id) DO NOTHING RETURNING payment_id`)
    converted += result.length
  }
  return { checked: rows.length, converted }
}
