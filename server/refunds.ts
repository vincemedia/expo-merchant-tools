import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import type { Rpc, Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import type { Payment, Refund } from '../packages/payments'
import { reconcilePayment } from '../packages/accounting/settlement'
import { db } from './db'
import { ref, fail } from './paymentRecords'
import { check } from '../src/pos/store'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const request = z
  .object({
    paymentId: z.string().uuid(),
    externalRefundId: ref,
    amount: z.number().int().positive().max(100000000),
    reason: z.string().trim().min(1).max(240)
  })
  .strict()
const decision = request.extend({
  id: z.string().uuid(),
  currency: z.string().length(3),
  txid: z.string().regex(/^[a-f0-9]{64}$/),
  status: z.enum(['approved', 'declined'])
})
export async function requestRefund(owner: string, network: string, scope: string | undefined, raw: unknown) {
  const input = request.parse(raw)
  return db.transaction(async tx => {
    const [row] = await tx.execute<{ payload: Payment }>(
      sql`SELECT payload FROM mt_payments WHERE owner=${owner} AND id=${input.paymentId} FOR UPDATE`
    )
    const p = row?.payload
    if (!p || p.network !== network || (scope && p.locationId !== scope)) fail(404, 'Unknown payment.')
    if (p.status !== 'accepted' || !p.txid || p.mode !== 'hosted')
      fail(409, 'Use an accepted online payment. Review till returns on the till.')
    await reconcilePayment(p, owner)
    const rows = await tx.execute<{ payload: Refund }>(
      sql`SELECT payload FROM mt_refunds WHERE payment_id=${p.id} FOR UPDATE`
    )
    const previous = rows.find(r => r.payload.externalRefundId === input.externalRefundId)?.payload
    if (previous) {
      if (previous.amount !== input.amount || previous.reason !== input.reason)
        fail(409, 'Check original refund request.')
      return previous
    }
    const reserved = rows.reduce((sum, r) => sum + (r.payload.status === 'declined' ? 0 : r.payload.amount), 0)
    if (input.amount + reserved > p.amount) fail(409, 'Refund exceeds the remaining order amount.')
    const result: Refund = {
      ...input,
      id: randomUUID(),
      currency: p.currency,
      txid: p.txid!,
      locationId: p.locationId,
      externalOrderId: p.externalOrderId,
      status: 'requested',
      createdAt: Date.now()
    }
    await tx.execute(
      sql`INSERT INTO mt_refunds(id,payment_id,external_id,payload) VALUES(${result.id},${p.id},${input.externalRefundId},${JSON.stringify(result)}::jsonb)`
    )
    return result
  })
}
export async function readRefund(owner: string, network: string, scope: string | undefined, id: string) {
  const [row] = await db.execute<{ payload: Refund; decision: Signed<Rpc> | null }>(
    sql`SELECT r.payload,r.decision FROM mt_refunds r JOIN mt_payments p ON p.id=r.payment_id WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND r.id=${id}`
  )
  if (!row || (scope && row.payload.locationId !== scope)) fail(404, 'Unknown request.')
  return { ...row.payload, decision: row.decision }
}
// service() verifies the owner signature, network, freshness and nonce before this transaction.
export async function decideRefund(tx: Tx, owner: string, approval: Signed<Rpc>) {
  const input = decision.parse(approval.payload.body.refund)
  const [row] = await tx.execute<{ payload: Refund }>(
    sql`SELECT r.payload FROM mt_refunds r JOIN mt_payments p ON p.id=r.payment_id WHERE p.owner=${owner} AND p.payload->>'network'=${approval.payload.body.chain as string} AND r.id=${input.id} FOR UPDATE OF r`
  )
  const original = row?.payload
  check(
    original &&
      original.status === 'requested' &&
      original.paymentId === input.paymentId &&
      original.externalRefundId === input.externalRefundId &&
      original.currency === input.currency &&
      original.txid === input.txid &&
      original.amount === input.amount &&
      original.reason === input.reason,
    'Check original refund terms.'
  )
  const result: Refund = { ...original, status: input.status, decidedAt: Date.now() }
  await tx.execute(
    sql`UPDATE mt_refunds SET payload=${JSON.stringify(result)}::jsonb,decision=${JSON.stringify(approval)}::jsonb WHERE id=${input.id}`
  )
  return result
}

// A connector can report execution elsewhere. This never updates the signed owner decision.
export async function reportRefund(owner: string, network: string, scope: string | undefined, raw: unknown) {
  const input = z
    .object({
      id: z.string().uuid(),
      provider: z.string().regex(/^[A-Za-z0-9-]{1,60}$/),
      reference: ref,
      amount: request.shape.amount,
      currency: decision.shape.currency
    })
    .strict()
    .parse(raw)
  return db.transaction(async tx => {
    const [row] = await tx.execute<{ payload: Refund; payment: Payment; decision: Signed<Rpc> }>(
      sql`SELECT r.payload,r.decision,p.payload payment FROM mt_refunds r JOIN mt_payments p ON p.id=r.payment_id WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND r.id=${input.id} FOR UPDATE OF r`
    )
    if (!row || (scope && row.payment.locationId !== scope)) fail(404, 'Unknown refund')
    const r = row.payload
    if (r.status !== 'approved' || r.currency !== input.currency || r.amount !== input.amount)
      fail(409, 'Check original approval')
    const { verifiedRefund } = await import('../packages/accounting/refunds')
    await verifiedRefund(row.payment, { ...r, decision: row.decision }, owner)
    if (r.external) {
      if (r.external.provider !== input.provider || r.external.reference !== input.reference)
        fail(409, 'External record already linked')
      return r
    }
    const next: Refund = {
      ...r,
      external: { provider: input.provider, reference: input.reference, reportedAt: Date.now() }
    }
    await tx.execute(sql`UPDATE mt_refunds SET payload=${JSON.stringify(next)}::jsonb WHERE id=${r.id}`)
    return next
  })
}
