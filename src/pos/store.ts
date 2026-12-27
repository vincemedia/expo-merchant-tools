import { z } from 'zod'
import { passport, gtin, unitKey, sameBarcode } from './passport'
const id = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/)
const name = z.string().trim().min(1).max(80)
const amount = z.number().int().min(0).max(100_000_000)
const product = z.object({
  id,
  name,
  price: amount.positive(),
  stock: amount,
  barcode: z.string().trim().max(64),
  category: name
})
const settings = z.object({
  name,
  currency: z.enum(['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD']),
  tax: amount.max(10000),
  included: z.boolean()
})
const line = z.object({
  id,
  name,
  price: amount.positive(),
  qty: amount.min(1).max(999),
  passport: passport.optional()
})
const basket = z.object({ lines: z.array(line).min(1).max(200), discount: amount, tip: amount, tab: id.optional() })
const tender = z.enum(['BSV', 'Cash', 'Card'])
export const paymentMethods = (demo: boolean): Tender[] => (demo ? [...tender.options] : ['BSV', 'Cash'])
const quote = z.object({ rate: amount.positive(), source: name, expires: z.number().int().positive() })
const event = z.discriminatedUnion('type', [
  z.object({ type: z.literal('settings'), settings }),
  z.object({ type: z.literal('item'), item: product, expected: product.optional() }),
  z.object({ type: z.literal('staff'), key: z.string().regex(/^0[23][a-f0-9]{64}$/), name, active: z.boolean() }),
  z.object({ type: z.literal('open'), float: amount }),
  z.object({ type: z.literal('close'), count: amount }),
  z.object({ type: z.literal('hold'), name, basket }),
  z.object({ type: z.literal('void'), basket, reason: name }),
  z.object({ type: z.literal('request'), reason: name, amount: amount.positive(), sale: id.optional() }),
  z.object({
    type: z.literal('checkout'),
    basket,
    tender,
    cash: amount,
    quote: quote.optional(),
    invoice: id.optional()
  }),
  z.object({ type: z.literal('accept'), sale: id, txid: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.object({ type: z.literal('cancel'), sale: id }),
  z.object({
    type: z.literal('program'),
    reward: id,
    step: amount.positive(),
    goal: amount.min(2).max(30),
    title: name,
    color: z.enum(['Blue', 'Plum', 'Forest'])
  })
])
export const command = z.object({ id, action: event })
export type Action = z.infer<typeof event>
export type Item = z.infer<typeof product>
export type Basket = z.infer<typeof basket>
export type Settings = z.infer<typeof settings>
export type Quote = z.infer<typeof quote>
export type Tender = z.infer<typeof tender>
export const empty = (): Basket => ({ lines: [], tip: 0, discount: 0 })
export const defaults: Settings = { name: 'Caffeine Corner', currency: 'EUR', tax: 900, included: true }
export const menu: Item[] = [
  'Cappuccino',
  'Flat white',
  'Espresso',
  'Latte',
  'Iced coffee',
  'Matcha',
  'Mint tea',
  'Orange juice',
  'Croissant',
  'Banana bread',
  'Cookie',
  'Baguette'
].map((name, i) => ({
  name,
  id: 'p' + i,
  price: [350, 380, 250, 420, 460, 480, 300, 450, 280, 370, 230, 580][i],
  category: i < 5 ? 'Coffee' : i < 8 ? 'Drinks' : 'Food',
  stock: 40,
  barcode: String(1001 + i)
}))
export function check(value: unknown, message: string): asserts value {
  if (!value) throw Error(message)
}
export function totals(b: Basket, c: Settings) {
  const gross = b.lines.reduce((a, l) => a + l.price * l.qty, 0)
  check(gross <= 100000000 && b.discount <= gross, 'Check the basket value and discount')
  const net = gross - b.discount
  const tax = Math.round((net * c.tax) / (10000 + (c.included ? c.tax : 0)))
  const total = net + (c.included ? 0 : tax) + b.tip
  check(total <= 100000000, 'Amount over limit')
  return { gross, tax, total, subtotal: total - tax - b.tip }
}
export const sats = (cents: number, rate: number) =>
  Number((BigInt(cents) * 100000000n + BigInt(rate) - 1n) / BigInt(rate))
export function money(value: number, currency: string) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(value / 100)
}
export function parseAmount(raw: string) {
  const v = raw.trim().replace(',', '.')
  check(/^\d{1,7}(\.\d{0,2})?$/.test(v), 'Enter a positive amount with up to two decimals')
  return amount.parse(Math.round(Number(v) * 100))
}
export type Sale = Basket &
  ReturnType<typeof totals> & {
    id: string
    at: number
    shift: string
    user: string
    tender: Tender
    cash: number
    paid: boolean
    invoice?: string
    quote?: Quote
    sats: number
    txid?: string
    config: Settings
  }
type Shift = { id: string; user: string; at: number; float: number; closed?: number; count?: number }
export type Store = {
  config: Settings
  items: Item[]
  staff: Record<string, string>
  sales: Sale[]
  shifts: Shift[]
  tabs: { id: string; name: string; basket: Basket }[]
  audit: { id: string; at: number; user: string; shift?: string; detail: string }[]
  requests: { id: string; user: string; at: number; sale?: string; amount: number; reason: string }[]
  program: Extract<Action, { type: 'program' }>
}
export const fresh = (config = defaults, demo = false): Store => ({
  config,
  items: demo ? menu : [],
  staff: {},
  sales: [],
  shifts: [],
  tabs: [],
  audit: [],
  requests: [],
  program: { type: 'program', title: 'Roast Rewards', reward: 'p0', step: 500, goal: 10, color: 'Blue' }
})
export function drawer(s: Store, shift: Shift) {
  return (
    shift.float + s.sales.filter(x => x.shift === shift.id && x.paid).reduce((a, x) => a + Math.min(x.cash, x.total), 0)
  )
}
export function apply(
  old: Store,
  owner: string,
  user: string,
  input: z.infer<typeof command>,
  now: number,
  demo = false
): Store {
  const { id, action: a } = command.parse(input)
  const admin = user === owner
  check(admin || old.staff[user], 'Cashier access required')
  if (old.audit.some(e => e.id === id)) return old
  const s: Store = JSON.parse(JSON.stringify(old))
  const shift = s.shifts.find(x => x.user === user && !x.closed)
  let detail: string = a.type
  const manager = () => check(admin, 'Owner access required')
  const active = () => {
    check(shift, 'Open a shift first')
    return shift
  }
  const stock = (b: Basket, sign: number) => {
    for (const l of b.lines) {
      if (l.id === 'custom') continue
      const item = s.items.find(x => x.id === l.id)
      check(item, 'Unknown product')
      if (sign < 0) check(item.price === l.price && item.name === l.name, 'Product changed. Rebuild the basket.')
      item.stock += sign * l.qty
      check(item.stock >= 0, item.name + ' is out of stock')
    }
  }
  const consume = (b: Basket) => {
    if (b.tab) {
      check(
        s.tabs.some(t => t.id === b.tab),
        'This order was already taken'
      )
      s.tabs = s.tabs.filter(t => t.id !== b.tab)
    }
    if (a.type !== 'void' && b.lines.some(l => l.passport)) {
      // The store row is locked during apply. Recheck other tills' sales and
      // held orders here, even if a device still has an older catalogue.
      const used = new Set(
        [...s.sales, ...s.tabs.map(t => t.basket)].flatMap(x => x.lines.map(l => unitKey(l.passport)))
      )
      for (const l of b.lines) {
        if (!l.passport) continue
        const item = s.items.find(i => i.id === l.id)
        check(item && gtin(item.barcode) === l.passport.gtin, 'Product code changed. Scan the label again.')
        const key = unitKey(l.passport)
        if (!key) continue
        check(l.qty === 1 && !used.has(key), 'Serial already held, reserved or sold')
        used.add(key)
      }
    }
    const { total } = totals(b, s.config)
    detail += ' ' + id + ' · ' + money(total, s.config.currency) + ' · discount ' + money(b.discount, s.config.currency)
  }
  switch (a.type) {
    case 'settings':
      manager()
      check(
        a.settings.currency === s.config.currency ||
          (!s.sales.length && !s.shifts.length && !s.tabs.length && !s.items.length && !s.requests.length),
        'Currency locked after setup'
      )
      s.config = a.settings
      detail += ' ' + JSON.stringify(a.settings)
      break
    case 'staff':
      manager()
      check(a.key !== owner, 'Cannot change the owner')
      if (a.active) s.staff[a.key] = a.name
      else delete s.staff[a.key]
      detail += ' ' + a.name + (a.active ? ' approved ' : ' revoked ') + a.key
      break
    case 'item': {
      manager()
      check(
        a.item.id !== 'custom' && !s.items.some(i => i.id !== a.item.id && sameBarcode(i.barcode, a.item.barcode)),
        'Duplicate or reserved product code'
      )
      const i = s.items.findIndex(x => x.id === a.item.id)
      // Compare under the store lock. A sale on another till may have
      // changed the count while the owner was editing a price or restocking.
      if (a.expected) {
        const previous = a.expected
        check(
          i >= 0 && (Object.keys(previous) as (keyof Item)[]).every(k => s.items[i][k] === previous[k]),
          'Product changed on another till. Reload the product before saving.'
        )
      }
      if (i < 0) s.items.push(a.item)
      else s.items[i] = a.item
      detail +=
        ' ' +
        a.item.name +
        ' · ' +
        (a.expected && a.expected.stock !== a.item.stock ? a.expected.stock + ' → ' : '') +
        a.item.stock +
        ' in stock'
      break
    }
    case 'program':
      manager()
      check(
        [a.reward].every(k => s.items.some(i => i.id === k)),
        'Choose existing items'
      )
      s.program = a
      detail += ' ' + a.title
      break
    case 'open':
      check(!shift, 'Shift already open')
      s.shifts.unshift({ id, user, at: now, float: a.float })
      break
    case 'close': {
      const x = active()
      check(!s.sales.some(y => y.shift === x.id && !y.paid), 'Resolve pending payments before closing')
      x.count = a.count
      x.closed = now
      detail += ' · difference ' + money(x.count - drawer(s, x), s.config.currency)
      break
    }
    case 'hold':
      active()
      consume(a.basket)
      s.tabs.unshift({ id, name: a.name, basket: a.basket })
      break
    case 'void':
      active()
      consume(a.basket)
      detail += ' · ' + a.reason
      break
    case 'request':
      if (a.sale) {
        const sale = s.sales.find(x => x.id === a.sale && x.paid)
        check(
          sale &&
            (admin || sale.user === user) &&
            a.amount + s.requests.filter(x => x.sale === a.sale).reduce((v, x) => v + x.amount, 0) <= sale.total,
          'Check the remaining refundable amount'
        )
      } else manager()
      s.requests.unshift({ ...a, id, user, at: now })
      detail += ' ' + a.reason
      break
    case 'checkout': {
      const x = active()
      check(!s.sales.some(y => y.user === user && !y.paid), 'Resolve the existing payment first')
      check(paymentMethods(demo).includes(a.tender), 'Demo tender')
      consume(a.basket)
      const t = totals(a.basket, s.config)
      const bsv = a.tender === 'BSV'
      if (a.tender === 'Cash') check(a.cash >= t.total, 'Not enough cash')
      else check(a.cash < t.total, 'Check split amount')
      if (bsv)
        check(
          a.invoice && a.quote && a.quote.expires > now && !s.sales.some(y => y.invoice === a.invoice),
          'Expired quote or reused invoice'
        )
      stock(a.basket, -1)
      const sale = {
        ...a.basket,
        ...t,
        id,
        shift: x.id,
        user,
        at: now,
        config: s.config,
        tender: a.tender,
        cash: a.cash,
        paid: !bsv,
        quote: a.quote,
        invoice: a.invoice,
        sats: bsv ? sats(t.total - a.cash, a.quote!.rate) : 0
      }
      s.sales.unshift(sale)
      break
    }
    case 'cancel':
    case 'accept': {
      const sale = s.sales.find(x => x.id === a.sale)
      check(sale && sale.user === user && sale.tender === 'BSV', 'No matching invoice')
      if (a.type === 'cancel') {
        check(!sale.paid, 'Cannot void a paid order')
        stock(sale, 1)
        s.sales = s.sales.filter(y => y.id !== a.sale)
      } else {
        if (sale.paid && sale.txid === a.txid) return old
        check(!sale.paid && !s.sales.some(x => x.txid === a.txid), 'Payment already used')
        sale.paid = true
        sale.txid = a.txid
        sale.at = now
      }
      detail += ' ' + sale.id
      break
    }
  }
  s.audit.unshift({ id, at: now, user, shift: shift?.id ?? id, detail })
  return s
}
