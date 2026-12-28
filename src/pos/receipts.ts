import { Hash, Utils } from '@bsv/sdk'
import { eligible, check, empty, money, totals, type Basket, type Sale, type Store } from './store'

export const filters = ['All sales', 'Paid', 'Pending', 'BSV', 'Cash', 'Split', 'Refund requested'] as const
export type Filter = (typeof filters)[number]
export function receiptPrefix(owner: string, chain: 'main' | 'test', demo: boolean) {
  const shop = Utils.toHex(Hash.sha256(Utils.toArray(owner, 'utf8'))).slice(0, 16)
  return 'mt-receipt:1:' + (demo ? 'demo' : chain) + ':' + shop + ':'
}
// A receipt code is a lookup key, never an authorisation. Only the signed-in
// operator's visible and paid sales can resolve a scanned reference.
export function receiptFor(sales: Sale[], prefix: string, value: string) {
  const raw = value.trim()
  if (!raw.startsWith(prefix)) return
  const id = raw.slice(prefix.length)
  if (!/^[a-zA-Z0-9-]{1,80}$/.test(id)) return
  return sales.find(s => s.id === id && s.paid)
}

export function searchSales(s: Store, raw: string, filter: Filter, prefix: string) {
  const term = raw.trim().toLowerCase()
  const ref = term.startsWith('mt-receipt:') ? receiptFor(s.sales, prefix, raw) : undefined
  const matchedDocuments = new Set<string>()
  if (term)
    for (const e of s.books ?? [])
      if ('sale' in e && e.number?.toLowerCase().includes(term)) matchedDocuments.add(e.sale)
  return s.sales.filter(x => {
    if (filter === 'Paid' && !x.paid) return false
    if (filter === 'Pending' && x.paid) return false
    if (filter === 'Cash' && !(x.tender === 'Cash' || x.cash > 0)) return false
    if (filter === 'BSV' && x.tender !== 'BSV') return false
    if (filter === 'Split' && !(x.cash > 0 && x.tender !== 'Cash')) return false
    if (
      filter === 'Refund requested' &&
      !s.otherRefunds?.[x.id] &&
      !s.requests.some(r => r.sale === x.id && r.status !== 'Declined')
    )
      return false
    if (!term || matchedDocuments.has(x.id)) return true
    if (term.startsWith('mt-receipt:')) return x === ref
    return [
      x.id,
      '#' + x.id.slice(-6),
      x.receiptNo,
      x.invoice,
      x.txid,
      x.payment?.registerReference,
      x.payment?.externalOrderId,
      x.tender,
      x.paid ? 'paid' : 'pending',
      x.cash ? 'cash' : '',
      money(x.total, x.config.currency),
      ...x.lines.flatMap(l => [l.name, l.passport?.gtin, l.passport?.serial])
    ]
      .join(' ')
      .toLowerCase()
      .includes(term)
  })
}

// Rebuild only catalogue quantities. Never copy a tender, discount, tip,
// held-order reference, unit identifier or past payment into the new basket.
export function repeatOrder(sale: Sale, store: Store, current: Basket) {
  check(sale.paid, 'Only paid orders can be repeated.')
  check(!current.lines.length && !current.tab, 'Hold or finish the current basket before repeating this order.')
  const basket = empty()
  for (const line of sale.lines) {
    check(!line.passport, 'This order includes labelled items. Scan fresh labels for a new sale.')
    check(line.id !== 'custom', 'This order includes a custom amount. Enter it again at the counter.')
    const item = store.items.find(i => i.id === line.id)
    check(item, line.name + ' is no longer in the catalogue.')
    const selected = {
      id: item.id,
      name: item.name,
      qty: line.qty,
      price: item.price + (line.options || []).reduce((n, o) => n + o.price, 0),
      ...(line.options && { options: line.options }),
      ...(item.tax !== undefined && { tax: item.tax })
    }
    eligible(item, selected)
    const previous = basket.lines.find(
      i => i.id === line.id && JSON.stringify(i.options) === JSON.stringify(line.options)
    )
    const qty = (previous?.qty ?? 0) + line.qty
    check(
      line.qty + basket.lines.filter(i => i.id === line.id).reduce((a, l) => a + l.qty, 0) <= item.stock,
      item.name + ' · ' + item.stock + ' left, ' + qty + ' needed.'
    )
    check(qty <= 999, 'Basket limit reached')
    if (previous) previous.qty = qty
    else basket.lines.push(selected)
  }
  const summary = totals(basket, store.config)
  check(summary.gross <= 80000000, 'Basket limit reached')
  return { basket, summary }
}
