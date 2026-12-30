import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import type { db } from './db'
import { connections, issue, pair } from './pairing'
import { lock, manageRequests, share } from './requests'
import { check } from '../src/pos/store'
import { reconcilePayment } from '../packages/accounting/settlement'
import type { Payment } from '../packages/payments'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const route = z.enum(['terminal', 'register', 'checkout'])
const query = z.discriminatedUnion('action', [
  z.object({ action: z.literal('status') }).strict(),
  z.object({ action: z.literal('trial') }).strict(),
  z.object({ action: z.literal('route'), route }).strict(),
  issue,
  z.object({ action: z.literal('revoke'), id: z.string().uuid() }).strict()
])
export type LaunchCommand = z.infer<typeof query>
type State = { trial: string | null; route: z.infer<typeof route> | null; currency: string }
async function rehearsal(tx: Tx, owner: string, chain: string, state: State, start: boolean) {
  if (chain !== 'test') {
    check(!start, 'Test orders require testnet')
    return
  }
  let id = state.trial
  let bill = id ? await lock(tx, owner, chain, id) : undefined
  if (
    start &&
    (!bill ||
      (bill.paid && bill.r.terms.currency !== state.currency) ||
      (!bill.paid &&
        !bill.active?.submitted &&
        (bill.r.cancelled || +bill.r.due <= Date.now() || bill.r.terms.currency !== state.currency)))
  ) {
    if (bill && !bill.paid && !bill.r.cancelled) await manageRequests(tx, owner, chain, { action: 'cancel', id })
    id = randomUUID()
    await manageRequests(tx, owner, chain, {
      action: 'create',
      id,
      terms: {
        amount: 100,
        currency: state.currency,
        reference: 'First testnet payment',
        memo: 'Use a separate testnet buyer wallet.',
        days: 1
      }
    })
    await tx.execute(sql`UPDATE mt_launch SET trial=${id} WHERE owner=${owner} AND network=${chain}`)
    bill = await lock(tx, owner, chain, id)
  }
  if (!id || !bill) return
  const { r, paid, active } = bill
  if (paid) {
    const [row] = await tx.execute<{
      payload: Payment
    }>(sql`SELECT p.payload FROM mt_contributions a JOIN mt_payments p ON p.id=a.payment_id
      JOIN mt_checkouts c ON c.payment_id=p.id WHERE a.request_id=${id} AND p.owner=${owner} AND p.payload->>'network'=${chain}
      AND p.payload->>'status'='accepted' AND c.reason='verified' AND c.expected_txid=p.payload->>'txid'`)
    check(
      row && paid === 100 && row.payload.amount === paid && row.payload.currency === r.terms.currency,
      'Check the test receipt'
    )
    await reconcilePayment(row.payload, owner)
    if (row.payload.currency !== state.currency) return { state: 'closed' as const }
    return {
      state: 'accepted' as const,
      invoice: row.payload.invoice,
      txid: row.payload.txid,
      sats: row.payload.sats,
      at: row.payload.updatedAt,
      currency: r.terms.currency
    }
  }
  if (active?.submitted) return { state: 'submitted' as const }
  if (r.cancelled || +r.due <= Date.now() || r.terms.currency !== state.currency) return { state: 'closed' as const }
  return { state: 'open' as const, url: share(owner, id), due: +r.due }
}
export async function launch(tx: Tx, owner: string, chain: string, raw: unknown) {
  const cmd = query.parse(raw)
  await tx.execute(sql`INSERT INTO mt_launch(owner,network) VALUES(${owner},${chain}) ON CONFLICT DO NOTHING`)
  const [state] =
    await tx.execute<State>(sql`SELECT l.trial,l.route,s.data->'config'->>'currency' AS currency FROM mt_launch l JOIN stores s USING(owner)
    WHERE l.owner=${owner} AND l.network=${chain} FOR UPDATE OF l`)
  if (cmd.action === 'route') {
    state.route = cmd.route
    await tx.execute(sql`UPDATE mt_launch SET route=${cmd.route} WHERE owner=${owner} AND network=${chain}`)
  }
  if (cmd.action === 'pair') {
    check(state.route === cmd.route, 'Check the selected integration')
    await pair(tx, owner, chain, cmd)
  }
  if (cmd.action === 'revoke')
    await tx.execute(
      sql`UPDATE mt_pairings SET revoked=${Date.now()} WHERE owner=${owner} AND network=${chain} AND id=${cmd.id} AND revoked IS NULL`
    )
  // A damaged receipt or a missing checkout secret must never prevent revocation.
  const trial =
    cmd.action === 'trial'
      ? await rehearsal(tx, owner, chain, state, true)
      : await rehearsal(tx, owner, chain, state, false).catch(() => ({
          state: 'unverified' as const,
          url: undefined,
          invoice: undefined,
          txid: undefined
        }))
  return {
    route: state.route,
    currency: state.currency,
    trial,
    connections: await connections(tx, owner, chain)
  }
}
export type Launch = Awaited<ReturnType<typeof launch>>
