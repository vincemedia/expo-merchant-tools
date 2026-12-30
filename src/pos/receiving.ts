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
        at: timestamp.positive().max(8640000000000000).optional(),
        fee: timestamp.optional(),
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
export type Entry = Activity['rows'][number]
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
export type Recorded = {
  txid: string
  reference: string
  sats: number
  at: number
  amount?: number
  currency?: string
  invoice?: string
  location?: string
  saleId?: string
  paymentId?: string
  order?: string
  channel?: 'standalone' | 'terminal' | 'integrated' | 'hosted'
  rate?: number
  source?: string
  settlement?: import('../../packages/accounting/settlement').Settlement
}
export function observedAt(source?: string) {
  const match = source?.match(/^[^/]+\/(\d{13})\/[^/]+$/)
  return match ? Number(match[1]) : undefined
}
export function tillReceipts(s: Store, practice = false): Recorded[] {
  return s.sales
    .filter(x => x.paid && x.tender === 'BSV' && (x.txid || practice))
    .map(x => ({
      txid: x.txid || x.id,
      reference: x.payment?.registerReference || x.payment?.externalOrderId || x.receiptNo || x.id,
      sats: x.sats,
      at: x.postedAt ?? x.at,
      amount: x.total - x.cash,
      currency: x.config.currency,
      saleId: x.id,
      invoice: x.invoice,
      location: x.payment?.locationId,
      order: x.payment?.externalOrderId,
      paymentId: x.payment?.paymentId,
      channel: x.payment ? (x.payment.externalOrderId ? 'integrated' : 'terminal') : 'standalone',
      rate: x.quote?.rate,
      source: x.quote?.source
    }))
}
export function mergePayments(local: Recorded[], payments: import('../../server/dashboard').DashboardPayment[]) {
  const receipts = new Map(local.map(r => [r.txid, r]))
  check(receipts.size === local.length, 'Duplicate till receipt')
  const seen = new Set<string>()
  for (const p of payments) {
    check(
      p.status === 'accepted' && p.txid && p.sats && !seen.has(p.txid),
      'Payment list changed. Refresh the statement.'
    )
    seen.add(p.txid)
    const r = receipts.get(p.txid)
    check(
      !r ||
        (p.mode !== 'hosted' &&
          r.channel !== 'standalone' &&
          r.sats === p.sats &&
          r.amount === p.amount &&
          r.currency === p.currency &&
          (!r.invoice || p.invoice === r.invoice)),
      'Check the original register receipt.'
    )
    receipts.set(p.txid, {
      txid: p.txid,
      reference: p.registerReference || p.externalOrderId,
      sats: p.sats,
      at: p.updatedAt,
      amount: p.amount,
      currency: p.currency,
      invoice: p.invoice,
      source: p.source,
      rate: p.rate,
      saleId: p.saleId,
      ...r,
      order: p.externalOrderId,
      location: p.locationId,
      channel: p.mode,
      paymentId: p.id,
      settlement: p.settlement
    })
  }
  return [...receipts.values()]
}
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
      'Paid UTC',
      'Wallet UTC',
      'Network fee sat',
      'Original minor',
      'Currency',
      'Rate minor per BSV',
      'Source',
      'Channel',
      'Invoice'
    ],
    ...result.map(({ txid, issue, wallet, receipt }) => [
      issue,
      txid,
      wallet ? (wallet.outgoing ? 'out' : 'in') : '',
      wallet?.status ?? '',
      wallet?.sats ?? '',
      receipt?.sats ?? '',
      receipt?.reference ?? '',
      receipt ? new Date(receipt.at).toISOString() : '',
      wallet?.at ? new Date(wallet.at).toISOString() : '',
      wallet?.fee,
      receipt?.amount,
      receipt?.currency,
      receipt?.rate,
      receipt?.source,
      receipt?.channel,
      receipt?.invoice
    ])
  ]
}
