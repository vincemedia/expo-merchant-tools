import { Hash, Utils } from '@bsv/sdk'
import { money, type Sale, type Store } from './store'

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
  return s.sales.filter(x => {
    if (filter === 'Paid' && !x.paid) return false
    if (filter === 'Pending' && x.paid) return false
    if (filter === 'Cash' && !(x.tender === 'Cash' || x.cash > 0)) return false
    if (filter === 'BSV' && x.tender !== 'BSV') return false
    if (filter === 'Split' && !(x.cash > 0 && x.tender !== 'Cash')) return false
    if (filter === 'Refund requested' && !s.requests.some(r => r.sale === x.id)) return false
    if (!term) return true
    if (term.startsWith('mt-receipt:')) return x === ref
    return [
      x.id,
      '#' + x.id.slice(-6),
      x.invoice,
      x.txid,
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
