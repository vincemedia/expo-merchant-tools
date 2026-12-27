import { drawer, saleParts, type Part, type Role } from './accounting'
import { calendar } from './calendar'
import type { Sale, Store } from './store'

export type Entry = {
  key: string
  source: string
  order?: string
  document?: string
  time: number
  day: string
  operator: string
  shift?: string
  reference?: string
  account: Role
  debit: number
  credit: number
}
type Header = Omit<Entry, 'account' | 'debit' | 'credit' | 'day'>
type Band = { rate: number; code: string; jurisdiction: string; registration: string; net: number; tax: number }
type Detail = Part & {
  order: string
  document: string
  day: string
  name: string
  sku: string
  quantity?: number
  unitPrice: number
  reference: string
}
export function journal(s: Store, inRange: (at: number) => boolean = () => true) {
  const local = calendar(s.config.zone)
  const entries: Entry[] = [],
    details: Detail[] = [],
    bands = new Map<string, Band>()
  const byID = new Map(s.sales.map(x => [x.id, x]))
  let refunds = 0,
    net = 0,
    tips = 0,
    tax = 0,
    gross = 0,
    extras = 0
  function post(h: Header, lines: Partial<Record<Role, number>>) {
    let balance = 0
    const day = local(h.time).day
    for (const [role, n] of Object.entries(lines)) {
      if (!Number.isSafeInteger(n)) throw Error('Invalid journal amount')
      balance += n
      if (n) entries.push({ ...h, day, account: role as Role, debit: Math.max(n, 0), credit: Math.max(-n, 0) })
    }
    if (balance) throw Error('Unbalanced journal entry')
  }
  function saleLines(sale: Sale, h: Header, parts: Part[], sign: 1 | -1) {
    let revenue = 0,
      tip = 0,
      vat = 0
    const day = local(h.time).day
    const { jurisdiction = '', registration = '' } = sale.config
    for (const p of parts) {
      const line = sale.lines[p.line]
      const gratuity = p.tip && sale.config.tipRate === undefined
      details.push({
        ...p,
        order: sale.id,
        document: h.document ?? sale.id,
        day,
        name: line?.name ?? p.code,
        sku: line?.id ?? '',
        quantity: sign > 0 ? line?.qty : undefined,
        unitPrice: line?.price ?? sale.tip,
        reference: h.reference ?? '',
        net: sign * p.net,
        tax: sign * p.tax
      })
      if (gratuity) {
        tip += p.net
        continue
      }
      if (p.tip) extras += sign * p.net
      revenue += p.net
      vat += p.tax
      const k = JSON.stringify([p.rate, p.code, jurisdiction, registration])
      const row = bands.get(k) ?? { rate: p.rate, code: p.code, jurisdiction, registration, net: 0, tax: 0 }
      row.net += sign * p.net
      row.tax += sign * p.tax
      bands.set(k, row)
    }
    tax += sign * vat
    net += sign * revenue
    tips += sign * tip
    return { Revenue: -sign * revenue, Tax: -sign * vat, Tips: -sign * tip }
  }
  for (const x of s.sales) {
    const time = x.postedAt ?? x.at
    if (x.payment || !x.paid || !inRange(time)) continue
    gross += x.total
    const h = {
      key: 'sale/' + x.id,
      source: 'sale',
      order: x.id,
      document: x.receiptNo,
      time,
      operator: x.user,
      shift: x.shift,
      reference: x.txid
    }
    const cash = Math.min(x.cash, x.total)
    post(h, {
      ...saleLines(x, h, saleParts(x), 1),
      Cash: cash,
      BSV: x.tender === 'BSV' ? x.total - cash : 0,
      Card: x.tender === 'Card' ? x.total - cash : 0
    })
  }
  for (const e of s.books ?? []) {
    if (!inRange(e.at)) continue
    const h = {
      key: e.type + '/' + e.id,
      source: e.type,
      order: 'sale' in e ? e.sale : undefined,
      document: e.number,
      time: e.at,
      operator: e.user,
      reference: 'reference' in e ? e.reference : undefined,
      shift: e.type === 'credit' ? e.shift : undefined
    }
    if (e.type === 'credit') {
      refunds += e.amount
      post(h, {
        ...saleLines(byID.get(e.sale)!, h, e.parts, -1),
        [e.method === 'Drawer' ? 'Cash' : 'Refund clearing']: -e.amount
      })
    }
    if (e.type === 'disposal')
      post(h, { BSV: -e.basis, Bank: e.proceeds - e.fee, Fees: e.fee, 'Gain or loss': e.basis - e.proceeds })
  }
  for (const m of s.movements ?? []) {
    if (!inRange(m.at) || m.direction === 'Refund') continue
    post(
      { key: 'cash/' + m.id, source: m.direction, time: m.at, operator: m.user, shift: m.shift, reference: m.reason },
      { Cash: m.amount, [m.direction === 'Petty cash' ? 'Petty cash' : 'Transfers']: -m.amount }
    )
  }
  for (const x of s.shifts) {
    if (!x.closed || x.count === undefined || !inRange(x.closed)) continue
    const difference = x.count - drawer(s, x)
    post(
      { key: 'count/' + x.id, source: 'count', time: x.closed, operator: x.user, shift: x.id, reference: x.note },
      { Cash: difference, 'Drawer difference': -difference }
    )
  }
  const accounts = s.books?.find(e => e.type === 'mapping')?.accounts ?? []
  const mapped = entries.map(e => {
    const a = accounts.find(a => a.role === e.account)
    return { ...e, code: a?.code ?? '', name: a?.name ?? e.account }
  })
  return {
    entries: mapped,
    bands: [...bands.values()],
    details,
    gross,
    refunds,
    net,
    tax,
    tips,
    extras,
    total: gross - refunds
  }
}
export type Journal = ReturnType<typeof journal>
