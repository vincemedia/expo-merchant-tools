import { verify, type Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { z } from 'zod'
import { check, type Quote, type Store } from './store'
import { bookBalance } from './accounting'
import { calendar } from './calendar'
import type { Config } from './transport'

export async function receivingBalance(
  c: Config,
  info: () => Promise<{ owner: string; user: string }>,
  read: () => Promise<number>
) {
  check(c.gateway && c.user === c.owner && c.owner !== 'owner', 'Owner wallet required')
  const connected = await info()
  check(connected.user === c.owner && connected.owner === c.owner, 'Check the receiving wallet identity')
  const sats = await read()
  check(Number.isSafeInteger(sats) && sats >= 0, 'Wallet balance is unavailable')
  return { sats, at: Date.now() }
}
export function summary(s: Store, now = Date.now()) {
  const local = calendar(s.config.zone),
    day = local(now).day
  let today = 0,
    terminal = 0
  for (const sale of s.sales) {
    if (!sale.paid || sale.tender !== 'BSV') continue
    if (local(sale.postedAt ?? sale.at).day === day) today += sale.sats
    if (sale.payment) terminal += sale.sats
  }
  const expected = bookBalance(s) + terminal
  check(Number.isSafeInteger(expected) && Number.isSafeInteger(today), 'Check BSV totals')
  return { today, terminal, expected }
}
export function valuation(sats: number, q?: Quote, now = Date.now()) {
  if (
    !q ||
    !Number.isSafeInteger(q.expires) ||
    q.expires <= now ||
    q.expires > now + 120000 ||
    !Number.isSafeInteger(q.rate) ||
    q.rate <= 0
  )
    return
  const minor = Number((BigInt(sats) * BigInt(q.rate) + 50000000n) / 100000000n)
  return Number.isSafeInteger(minor) ? minor : undefined
}

const timestamp = z.number().int().nonnegative().safe()
const statementSchema = z.object({
  kind: z.literal('mt.statement'),
  nonce: z.string(),
  chain: z.enum(['test', 'main']),
  gateway: z.string(),
  at: timestamp,
  sats: timestamp,
  health: z.object({ checked: timestamp, backup: timestamp, drill: timestamp.optional(), expiry: timestamp }),
  receipt: z
    .object({
      invoice: z.string().regex(/^[a-f0-9]{32}$/),
      txid: z.string().regex(/^[a-f0-9]{64}$/),
      amount: timestamp.positive(),
      status: z.literal('accepted')
    })
    .nullable()
})
export type Statement = z.infer<typeof statementSchema>
export async function verifyStatement(
  envelope: Signed<Statement>,
  owner: string,
  gateway: string,
  chain: string,
  nonce: string,
  now = Date.now()
) {
  const data = statementSchema.parse(await verify(envelope, owner))
  check(
    data.chain === chain && data.gateway === gateway && data.nonce === nonce && Math.abs(data.at - now) <= 60000,
    'Check the receiving statement origin and clock'
  )
  return data
}
export function matchesReceipt(statement?: Statement, sale?: Store['sales'][number]) {
  const r = statement?.receipt
  return !!(
    r &&
    sale?.paid &&
    sale.tender === 'BSV' &&
    sale.txid === r.txid &&
    sale.invoice === r.invoice &&
    sale.sats === r.amount
  )
}
export function maintenance(health: Statement['health'], now = Date.now()) {
  const issues: string[] = []
  if (!health.checked || now - health.checked > 36 * 3600000 || health.checked > now + 60000)
    issues.push('Maintenance check overdue. Ask the operator to run shop health.')
  if (!health.backup || now - health.backup > 36 * 3600000 || health.backup > now + 60000)
    issues.push('No recent encrypted backup recorded. Run a backup before closing.')
  if (health.expiry - now < 30 * 86400000) issues.push('Check the storage certificate and renew it before expiry.')
  return issues
}

const activitySchema = z.object({
  kind: z.literal('mt.activity'),
  nonce: z.string(),
  chain: z.enum(['main', 'test']),
  gateway: z.string(),
  at: timestamp,
  offset: timestamp,
  total: timestamp,
  rows: z
    .array(
      z.object({
        txid: z.string().regex(/^[a-f0-9]{64}$/),
        sats: z.number().int().safe(),
        outgoing: z.boolean(),
        status: z.string().min(1).max(64)
      })
    )
    .max(200)
})
export type Activity = z.infer<typeof activitySchema>
export async function verifyActivity(
  envelope: Signed<Activity>,
  owner: string,
  gateway: string,
  chain: string,
  nonce: string,
  offset: number
) {
  const data = activitySchema.parse(await verify(envelope, owner))
  check(
    data.chain === chain &&
      data.gateway === gateway &&
      data.nonce === nonce &&
      data.offset === offset &&
      Math.abs(Date.now() - data.at) <= 60000,
    'Check the wallet statement origin and clock'
  )
  return data
}
type Entry = Activity['rows'][number]
export async function allActions(read: (offset: number) => Promise<Activity>) {
  const entries: Entry[] = []
  let total: number | undefined
  const ids = new Set<string>()
  do {
    const page = await read(entries.length)
    total ??= page.total
    check(
      total === page.total &&
        page.offset === entries.length &&
        entries.length + page.rows.length <= total &&
        (total === 0 || page.rows.length > 0),
      'Wallet activity changed. Refresh the statement.'
    )
    for (const entry of page.rows) {
      check(!ids.has(entry.txid), 'Wallet activity changed. Refresh the statement.')
      ids.add(entry.txid)
      entries.push(entry)
    }
  } while (entries.length < total)
  return entries
}
type Recorded = { txid: string; reference: string; sats: number; at: number }
export function reconcileWallet(actions: Entry[], receipts: Recorded[]) {
  const expected = new Map(receipts.map(r => [r.txid, r]))
  check(expected.size === receipts.length, 'Multiple receipts for one transaction. Check the original orders.')
  const result = actions.map<{ txid: string; issue: string; receipt?: Recorded; wallet?: Entry }>(a => {
    const r = expected.get(a.txid)
    expected.delete(a.txid)
    const issue = a.outgoing
      ? 'Outgoing'
      : !r
        ? 'No receipt'
        : a.sats !== r.sats
          ? 'Amount differs'
          : !['completed', 'unproven', 'sending'].includes(a.status)
            ? 'Check status'
            : 'Matched'
    return { txid: a.txid, issue, receipt: r, wallet: a }
  })
  for (const r of expected.values()) result.push({ txid: r.txid, issue: 'Missing from wallet', receipt: r })
  return result.sort((a, b) => Number(a.issue === 'Matched') - Number(b.issue === 'Matched'))
}
export function statementRows(result: ReturnType<typeof reconcileWallet>) {
  return [
    [
      'Comparison',
      'Transaction ID',
      'Direction',
      'Wallet status',
      'Wallet sat',
      'Receipt sat',
      'Reference',
      'Paid UTC'
    ],
    ...result.map(({ txid, issue, wallet, receipt }) => [
      issue,
      txid,
      wallet ? (wallet.outgoing ? 'out' : 'in') : '',
      wallet?.status ?? '',
      wallet?.sats ?? '',
      receipt?.sats ?? '',
      receipt?.reference ?? '',
      receipt ? new Date(receipt.at).toISOString() : ''
    ])
  ]
}
