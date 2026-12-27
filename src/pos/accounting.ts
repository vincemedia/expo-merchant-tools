import { z } from 'zod'
import type { Item, Sale, Shift, Store } from './store'
import { calendar, validDay } from './calendar'
import { taxBands, tipTax } from './tax'

export const roles = [
  'Cash',
  'BSV',
  'Card',
  'Revenue',
  'Tax',
  'Tips',
  'Refund clearing',
  'Transfers',
  'Petty cash',
  'Drawer difference',
  'Bank',
  'Fees',
  'Gain or loss'
] as const
export type Role = (typeof roles)[number]
const text = z.string().trim().min(1).max(80)
const id = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/)
const cents = z.number().int().min(0).max(100000000)
const address = z.string().trim().min(1).max(240)
const units = z.number().int().nonnegative().safe()
export const bookActions = [
  z.object({
    type: z.literal('credit'),
    expected: id.optional(),
    request: id,
    reference: text,
    method: z.enum(['External', 'Drawer']),
    line: z.number().int().min(0).max(200).optional(),
    shift: id.optional()
  }),
  z.object({ type: z.literal('invoice'), sale: id, buyer: text, address, registration: text.optional() }),
  z.object({
    type: z.literal('mapping'),
    expected: id.optional(),
    accounts: z.array(z.object({ role: z.enum(roles), code: text, name: text })).max(roles.length)
  }),
  z.object({
    type: z.literal('disposal'),
    sale: id,
    reference: text,
    sats: units.positive(),
    proceeds: cents,
    fee: cents
  }),
  z.object({ type: z.literal('reconcile'), reference: text, sats: units, expected: units }),
  z.object({ type: z.literal('closeBooks'), through: z.string().date(), expected: id })
] as const
type Input = z.infer<(typeof bookActions)[number]>
export type Part = { line: number; code: string; rate: number; net: number; tax: number; tip?: boolean }
type Stamp = { id: string; user: string; at: number }
export type BookEvent = Stamp & { number?: string } & (
    | (Extract<Input, { type: 'credit' }> & { sale: string; parts: Part[]; amount: number; reason: string })
    | (Extract<Input, { type: 'disposal' }> & { basis: number })
    | Exclude<Input, { type: 'credit' | 'disposal' }>
  )
function requireBook(ok: unknown, msg: string): asserts ok {
  if (!ok) throw Error('Check ' + msg)
}
// Allocate cumulative totals in integer units. The last slice absorbs rounding.
function share(amount: number, used: number, total: number) {
  return total ? Number((2n * BigInt(amount) * BigInt(used) + BigInt(total)) / (2n * BigInt(total))) : 0
}
export function saleParts(sale: Sale, items: Item[] = []): Part[] {
  if (sale.parts) return sale.parts
  const parts: Part[] = []
  for (const band of taxBands(sale, sale.config)) {
    const base = band.net + (sale.config.included ? band.tax : 0)
    let weight = 0,
      allocated = 0,
      allocatedTax = 0
    sale.lines.forEach((l, line) => {
      if ((l.tax ?? sale.config.tax) !== band.rate) return
      weight += l.qty * l.price
      const through = share(base, weight, band.gross)
      const throughTax = share(band.tax, through, base)
      const tax = throughTax - allocatedTax
      const net = through - allocated - (sale.config.included ? tax : 0)
      const code =
        items.find(i => i.id === l.id)?.taxCode || sale.config.taxCode || (band.rate ? 'Standard' : 'Unclassified zero')
      parts.push({ line, code, rate: band.rate, net, tax })
      allocated = through
      allocatedTax = throughTax
    })
  }
  if (sale.tip) {
    const tax = tipTax(sale, sale.config)
    parts.push({
      line: sale.lines.length,
      tip: true,
      code: sale.config.tipRate === undefined ? 'Tips' : 'Business extra',
      rate: sale.config.tipRate ?? 0,
      net: sale.tip - tax,
      tax
    })
  }
  return parts.sort((a, b) => a.line - b.line)
}

export function remainingParts(s: Store, sale: Sale) {
  const remaining = saleParts(sale).map(p => ({ ...p }))
  for (const e of s.books ?? [])
    if (e.type === 'credit' && e.sale === sale.id)
      for (const p of e.parts) {
        remaining[p.line].net -= p.net
        remaining[p.line].tax -= p.tax
      }
  return remaining
}
export function creditParts(s: Store, sale: Sale, amount: number, line?: number): Part[] {
  const available = remainingParts(s, sale).filter(p => line === undefined || p.line === line)
  const total = available.reduce((a, p) => a + p.net + p.tax, 0)
  requireBook(amount > 0 && amount <= total, 'the remaining amount on the selected lines.')
  let weight = 0,
    allocated = 0
  return available
    .map(p => {
      weight += p.net + p.tax
      const through = share(amount, weight, total)
      const gross = through - allocated
      allocated = through
      const tax = share(p.tax, gross, p.net + p.tax)
      return { ...p, net: gross - tax, tax }
    })
    .filter(p => p.net + p.tax)
}
function serial(s: Store, prefix: string) {
  s.sequence = (s.sequence ?? 0) + 1
  return prefix + '-' + String(s.sequence).padStart(6, '0')
}
export function receipt(s: Store, sale: Sale, now: number) {
  sale.receiptNo = serial(s, 'R')
  if (s.closedThrough && calendar(s.config.zone)(sale.at).day <= s.closedThrough) sale.postedAt = now
}
export function lots(s: Store) {
  const balances = new Map(
    s.sales
      .filter(x => x.paid && !x.payment && x.tender === 'BSV')
      .map(x => [x.id, { sale: x, sats: x.sats, basis: x.total - x.cash }])
  )
  for (const e of s.books ?? [])
    if (e.type === 'disposal') {
      const lot = balances.get(e.sale)!
      lot.sats -= e.sats
      lot.basis -= e.basis
    }
  return [...balances.values()]
}
export function bookBalance(s: Store) {
  const n = lots(s).reduce((a, l) => a + l.sats, 0)
  requireBook(Number.isSafeInteger(n), 'BSV balance.')
  return n
}
export function recordBook(s: Store, a: Input, stamp: Stamp, shift?: Shift): BookEvent {
  const events = (s.books ??= [])
  if ('reference' in a)
    requireBook(!events.some(e => 'reference' in e && e.reference === a.reference), 'the reference. Already recorded.')
  let entry: BookEvent
  switch (a.type) {
    case 'credit': {
      const r = s.requests.find(x => x.id === a.request)
      const sale = s.sales.find(x => x.id === r?.sale && x.paid)
      requireBook(sale && r && (r.status === 'Approved' || r.status === 'Resolved'), 'the original sale and approval.')
      requireBook(
        !events.some(e => e.type === 'credit' && e.request === r.id),
        'this request. Credit already recorded.'
      )
      requireBook(
        a.expected === events.find(e => e.type === 'credit' && e.sale === sale.id)?.id,
        'other credits on this sale. Refresh and review the tax adjustment.'
      )
      const parts = creditParts(s, sale, r.amount, a.line)
      if (a.method === 'Drawer') {
        requireBook(shift && shift.id === a.shift, 'the active owner drawer.')
        const balance = drawer(s, shift)
        requireBook(r.amount <= balance, 'the cash left in this drawer.')
        ;(s.movements ??= []).unshift({
          ...stamp,
          shift: shift.id,
          amount: -r.amount,
          reason: r.reason,
          direction: 'Refund'
        })
      }
      entry = { ...a, ...stamp, number: serial(s, 'C'), sale: sale.id, parts, amount: r.amount, reason: r.reason }
      r.status = 'Resolved'
      r.reviewer = stamp.user
      r.updated = stamp.at
      break
    }
    case 'invoice': {
      const sale = s.sales.find(x => x.id === a.sale && x.paid)
      requireBook(sale?.config.address && sale.config.legalName, 'seller name and address on the original sale.')
      requireBook(!events.some(e => e.type === 'invoice' && e.sale === a.sale), 'the existing invoice for this order.')
      entry = { ...a, ...stamp, number: serial(s, 'I') }
      break
    }
    case 'mapping':
      requireBook(
        a.expected === events.find(e => e.type === 'mapping')?.id,
        'changes to account mapping. Refresh before saving.'
      )
      requireBook(new Set(a.accounts.map(x => x.role)).size === a.accounts.length, 'duplicate account roles.')
      entry = { ...a, ...stamp }
      break
    case 'disposal': {
      const lot = lots(s).find(l => l.sale.id === a.sale)
      requireBook(lot && a.sats <= lot.sats && a.proceeds >= a.fee, 'lot balance, proceeds and fees.')
      entry = { ...a, ...stamp, basis: share(lot.basis, a.sats, lot.sats) }
      break
    }
    case 'reconcile':
      requireBook(a.expected === bookBalance(s), 'the latest BSV balance.')
      entry = { ...a, ...stamp }
      break
    case 'closeBooks': {
      const day = calendar(s.config.zone)
      requireBook(a.expected === s.audit[0]?.id, 'changes from other tills. Refresh before closing.')
      requireBook(
        s.config.zone && validDay(a.through) && a.through < day(stamp.at).day && a.through > (s.closedThrough ?? ''),
        'the shop time zone and last completed day.'
      )
      requireBook(
        !s.shifts.some(x => !x.closed && day(x.at).day <= a.through) &&
          !s.sales.some(x => !x.paid && day(x.at).day <= a.through),
        'open shifts and pending payments before closing.'
      )
      s.closedThrough = a.through
      entry = { ...a, ...stamp }
      break
    }
  }
  events.unshift(entry)
  return entry
}
export function drawer(s: Store, shift: Shift) {
  return (
    shift.float +
    (s.movements || []).filter(m => m.shift === shift.id).reduce((a, m) => a + m.amount, 0) +
    s.sales.filter(x => x.shift === shift.id && x.paid).reduce((a, x) => a + Math.min(x.cash, x.total), 0)
  )
}
