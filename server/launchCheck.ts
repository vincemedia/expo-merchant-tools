import { reviewScope } from './liveReview'
import type { Rpc, Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { broadcasterUrl, verdict } from '../src/pos/broadcaster'
import { maintenance, type Statement } from '../src/pos/receiving'
import { db, client } from './db'
import { launch, type Launch } from './launch'
import { onlineTill } from './onlineTill'
import { receiverStatement } from './recovery'
import { system, testPrice } from './system'
import { ready } from './readiness'

export function recoveryIssues(state: Launch, statement: Statement, now: number) {
  const issues = maintenance(statement.health, now)
  const { drill, backup } = statement.health
  if (!drill || drill > now + 60000 || now - drill > 30 * 86400000)
    issues.push('Restore an encrypted backup in isolation and record the result. Repeat at least every 30 days.')
  const t = state.trial,
    receipt = statement.receipt
  if (statement.chain === 'test') {
    if (
      t?.state !== 'accepted' ||
      !receipt ||
      receipt.invoice !== t.invoice ||
      receipt.txid !== t.txid ||
      receipt.amount !== t.sats ||
      t.currency !== state.currency
    )
      issues.push('Match the test receipt with the receiving wallet. Check the original payment before trying again.')
    else {
      if (statement.sats < receipt.amount)
        issues.push('The available balance is below the test payment. Reconcile wallet activity in Money.')
      if (backup < t.at || !drill || drill < t.at)
        issues.push('Back up and restore again with the test payment included.')
    }
  }
  return issues
}
export async function launchCheck(owner: string, network: 'main' | 'test', request: Signed<Rpc>) {
  const state = await db.transaction(tx => launch(tx, owner, network, { action: 'status' }))
  const base = broadcasterUrl(network, process.env.BSV_BROADCASTER_URL)
  const trial = state.trial
  const [wallet, till, price, health, store, networkOK] = await Promise.all([
    receiverStatement(owner, network, request).catch(() => undefined),
    onlineTill(owner, network).catch(() => undefined),
    testPrice(owner),
    system(owner, network),
    ready(),
    (trial?.state === 'accepted'
      ? verdict(base, trial.txid!).then(v => v === 'seen')
      : fetch(base + '/health', { redirect: 'error', signal: AbortSignal.timeout(6000) }).then(
          async r => r.ok && (await r.json()).healthy === true
        )
    ).catch(() => false)
  ])
  const at = Date.now()
  const issues: string[] = []
  if (!store.configured) issues.push('Complete your business settings.')
  if (till?.state !== 'active') issues.push('Check and approve your online cashier.')
  if (!process.env.CHECKOUT_ORIGIN?.startsWith('https://') || (process.env.CHECKOUT_SECRET?.length || 0) < 32)
    issues.push('Set the HTTPS checkout address and a private link secret.')
  if (!price.expires || price.expires <= at || price.currency !== state.currency)
    issues.push(price.error || 'Refresh the exchange rate.')
  if (!networkOK) issues.push('Check the broadcaster and payment status before accepting an order.')
  for (const job of health.jobs)
    if (job.stale || job.failures || job.last > at + 60000)
      issues.push('Restart the ' + job.task + ' worker and check System.')
  if (health.orders.late || health.hooks.some(x => x.failed))
    issues.push('Resolve overdue payments or failed deliveries in System.')
  if (
    !state.route ||
    (state.route !== 'terminal' && !state.connections.some(c => c.route === state.route && c.used && c.expires > at))
  )
    issues.push('Choose how to sell and test your connection.')
  let review: string | undefined
  if (network === 'main' && till) {
    const [record] =
      await client`SELECT review_ref FROM mt_launch WHERE owner=${owner} AND network='main' AND review_scope=${reviewScope(owner, state, till.id)}`
    review = record?.review_ref
    if (!review) issues.push('Complete the independent release review and record it on the live host.')
  }
  const recovery = wallet
    ? recoveryIssues(state, wallet, at)
    : ['Check the gateway address, owner wallet, clock and signed statement support.']
  return {
    at,
    network,
    issues,
    recovery,
    wallet,
    review,
    checkout: process.env.CHECKOUT_ORIGIN?.match(/^https:\/\/[a-zA-Z0-9.:-]+$/)?.[0],
    until: Math.min(at + 60000, price.expires || at),
    state
  }
}
export type LaunchCheck = Awaited<ReturnType<typeof launchCheck>>
