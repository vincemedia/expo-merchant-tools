import { calendar } from './calendar'
import type { Sale, Store } from './store'
import type { CounterLayout } from './counterLayout'

export const isTerminal = (layout?: CounterLayout) => !!layout?.mode && layout.mode !== 'Standalone POS'
export const referenceOf = (x: Sale) =>
  x.payment?.registerReference || x.payment?.externalOrderId || '#' + x.id.slice(-6)
export function terminalActivity(s: Store, location: string, user?: string, now = Date.now()) {
  const day = calendar(s.config.zone),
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
