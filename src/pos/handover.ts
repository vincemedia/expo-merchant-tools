import { discounts, drawer, money, type Shift, type Store } from './store'

export function handover(s: Store, x: Shift) {
  const orders = s.sales.filter(v => v.shift === x.id)
  const paid = orders.filter(v => v.paid)
  const moves = (s.movements ?? []).filter(v => v.shift === x.id)
  const movement = (direction: string) => moves.reduce((n, v) => n + (v.direction === direction ? v.amount : 0), 0)
  const expected = drawer(s, x)
  return {
    operator: x.operator || s.staff[x.user] || x.user.slice(-8),
    paid: paid.length,
    pending: orders.length - paid.length,
    gross: paid.reduce((n, v) => n + v.total, 0),
    cash: paid.reduce((n, v) => n + Math.min(v.cash, v.total), 0),
    bsv: paid.reduce((n, v) => n + (v.tender === 'BSV' ? v.total - v.cash : 0), 0),
    sats: paid.reduce((n, v) => n + v.sats, 0),
    card: paid.reduce((n, v) => n + (v.tender === 'Card' ? v.total - v.cash : 0), 0),
    tax: paid.reduce((n, v) => n + v.tax, 0),
    tips: paid.reduce((n, v) => n + (v.config.tipRate === undefined ? v.tip : 0), 0),
    discounts: paid.reduce((n, v) => n + discounts(v), 0),
    refunds: -movement('Refund'),
    added: movement('In'),
    removed: movement('Out'),
    petty: movement('Petty cash'),
    moves,
    expected,
    difference: x.count === undefined ? undefined : x.count - expected
  }
}
export function shiftTitle(s: Store, x: Shift) {
  const stamp = (at: number) =>
    new Date(at).toLocaleString('en-GB', { timeZone: s.config.zone, dateStyle: 'medium', timeStyle: 'short' })
  return [x.operator || s.staff[x.user] || x.user.slice(-8), stamp(x.at), x.closed ? stamp(x.closed) : 'Open'].join(
    ' · '
  )
}
export function shiftReport(s: Store, x: Shift, demo: boolean) {
  const h = handover(s, x),
    m = (n: number) => money(n, s.config.currency)
  return [
    (demo ? 'Practice · ' : '') + s.config.name + ' · ' + s.config.currency,
    shiftTitle(s, x) + ' · ' + (s.config.zone || Intl.DateTimeFormat().resolvedOptions().timeZone),
    'Shift #' + x.id,
    h.paid + ' paid · ' + m(h.gross) + (h.pending ? ' · ' + h.pending + ' pending' : ''),
    'Cash sales after change · ' + m(h.cash),
    'BSV · ' + m(h.bsv) + ' · ' + h.sats + ' sat',
    ...(h.card ? ['Practice card · ' + m(h.card)] : []),
    'Tax · ' + m(h.tax),
    'Tips · ' + m(h.tips),
    'Discounts · ' + m(h.discounts),
    'Starting cash · ' + m(x.float),
    'Cash refunds · ' + m(h.refunds),
    'Cash in · ' + m(h.added),
    'Cash out · ' + m(h.removed),
    'Petty cash · ' + m(h.petty),
    'Expected drawer · ' + m(h.expected),
    ...(x.count === undefined ? [] : ['Counted · ' + m(x.count), 'Difference · ' + m(h.difference!)]),
    ...(x.note ? [x.note] : []),
    ...h.moves.map(v => v.direction + ' · ' + m(v.amount) + ' · ' + v.reason)
  ].join('\n')
}
