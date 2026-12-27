import { saleParts, type BookEvent, type Part } from './accounting'
import { lineName, money, type Sale } from './store'
export function seller(s: Sale) {
  const c = s.config
  return [c.legalName || c.name, c.address, c.registration && 'Tax ID ' + c.registration, c.jurisdiction].filter(
    Boolean
  )
}
export function taxText(s: Sale, parts: Part[] = saleParts(s)) {
  const rows = new Map<string, { net: number; tax: number }>()
  for (const p of parts) {
    const key = p.tip && s.config.tipRate === undefined ? 'Tips' : p.code + ' · ' + p.rate / 100 + '%'
    const r = rows.get(key) ?? { net: 0, tax: 0 }
    r.net += p.net
    r.tax += p.tax
    rows.set(key, r)
  }
  return [...rows].map(
    ([label, r]) => label + ' · Net ' + money(r.net, s.config.currency) + ' · Tax ' + money(r.tax, s.config.currency)
  )
}
export type Invoice = Extract<BookEvent, { type: 'invoice' }>
export type Credit = Extract<BookEvent, { type: 'credit' }>
export function documentText(s: Sale, e: Invoice | Credit, demo: boolean, original?: Invoice) {
  const credit = e.type === 'credit'
  const invoice = credit ? original : e
  const m = (n: number) => money(n, s.config.currency)
  const parts = credit ? e.parts : saleParts(s)
  const date = (n: number) => new Date(n).toLocaleString('en-GB', { timeZone: s.config.zone })
  return [
    demo ? 'DEMO · No funds moved' : '',
    (credit ? 'Credit note ' : 'Invoice ') + e.number,
    'Issued ' + date(e.at),
    'Sale ' + date(s.at),
    'Receipt ' + (s.receiptNo ?? s.id),
    credit && original && 'Original invoice ' + original.number,
    ...seller(s),
    invoice && 'Bill to ' + invoice.buyer,
    invoice?.address,
    invoice?.registration && 'Customer tax ID ' + invoice.registration,
    credit && e.reason,
    credit && 'Reference ' + e.reference,
    ...parts.map(p => {
      const line = s.lines[p.line]
      const item = line
        ? lineName(line) + (line.unitDiscount ? ' (discount ' + m(line.unitDiscount * line.qty) + ')' : '')
        : p.code
      const quantity = !credit && line ? line.qty + ' × ' + m(line.price) + ' · ' : ''
      return quantity + item + ' · ' + p.code + ' ' + p.rate / 100 + '% · Net ' + m(p.net) + ' · Tax ' + m(p.tax)
    }),
    !credit && s.discount > 0 && 'Discount applied ' + m(s.discount),
    ...taxText(s, parts),
    'Total tax ' + m(parts.reduce((a, p) => a + p.tax, 0)),
    credit ? 'Credit ' + m(e.amount) : 'Paid ' + m(s.total),
    'Order ' + s.id
  ]
    .filter(Boolean)
    .join('\n')
}
