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
