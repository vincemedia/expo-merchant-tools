import { calendar } from './calendar'
import type { Sale, Store } from './store'
import type { CounterLayout } from './counterLayout'

export const isTerminal = (layout?: CounterLayout) => !!layout?.mode && layout.mode !== 'Standalone POS'
export const referenceOf = (x: Sale) =>
  x.payment?.registerReference || x.payment?.externalOrderId || '#' + x.id.slice(-6)
export function terminalActivity(s: Store, location: string, user?: string, now = Date.now()) {
  const day = calendar(s.config.zone || 'UTC'),
    today = day(now).day
  const rows = s.sales
    .filter(x => x.payment?.locationId === location && (!user || x.user === user))
    .sort((a, b) => b.at - a.at)
  const paid = rows.filter(x => x.paid && day(x.at).day === today)
  return {
    today,
    paid,
    pending: rows.filter(x => !x.paid),
    sats: paid.reduce((n, x) => n + x.sats, 0),
    total: paid.reduce((n, x) => n + x.total, 0)
  }
}
export function paymentRows(rows: Sale[]) {
  return [
    [
      'sale',
      'location',
      'register reference',
      'received UTC',
      'currency',
      'amount minor',
      'sats',
      'transaction',
      'invoice',
      'rate minor',
      'source'
    ],
    ...rows.map(x => [
      x.id,
      x.payment?.locationId,
      referenceOf(x),
      new Date(x.at).toISOString(),
      x.config.currency,
      x.total,
      x.sats,
      x.txid,
      x.invoice,
      x.quote?.rate,
      x.quote?.source
    ])
  ]
}

export class RegisterConflict extends Error {}
export function registerMatch(
  s: Store,
  location: string,
  reference: string | undefined,
  amount: number,
  now = Date.now()
) {
  const key = reference?.trim().toUpperCase()
  if (!key) return
  const day = calendar(s.config.zone || 'UTC'),
    today = day(now).day
  let latest: Sale | undefined
  for (const x of s.sales) {
    const p = x.payment
    if (!p || p.locationId !== location || p.externalOrderId || p.registerReference?.trim().toUpperCase() !== key)
      continue
    if (!x.paid) return x
    if (
      x.total === amount &&
      x.config.currency === s.config.currency &&
      day(x.at).day === today &&
      (!latest || x.at > latest.at)
    )
      latest = x
  }
  return latest
}

// A balanced drawer may still have been used. Keep the count for any cash activity.
export function cashlessEligible(s: Store, x: Store['shifts'][number]) {
  return (
    !x.float &&
    !x.cashHandled &&
    !s.movements?.some(m => m.shift === x.id) &&
    !s.sales.some(y => y.shift === x.id && (y.cash > 0 || y.tender === 'Cash')) &&
    !s.audit.some(e => e.shift === x.id && (e.released?.cash || e.detail.startsWith('Offline cash returned')))
  )
}
