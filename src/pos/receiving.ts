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
