import { finishNames } from './rewards/finish'
import { tiers, voucherID, voucherStatus, type Voucher } from './rewards/program'
import { sats } from './sats'
export { sats } from './sats'
import { totals } from './tax'
export { totals, taxBands } from './tax'
import { cashlessEligible, registerMatch, RegisterConflict } from './terminalActivity'
import { drawer, bookActions, recordBook, receipt, type BookEvent, saleParts } from './accounting'
import { z } from 'zod'
import { passport, gtin, unitKey, sameBarcode } from './passport'
const id = z.string().regex(/^[a-zA-Z0-9-]{1,80}$/)
const name = z.string().trim().min(1).max(80)
const amount = z.number().int().min(0).max(100_000_000)
const photo = z
  .string()
  .max(32000)
  .regex(/^data:image\/jpeg;base64,[a-zA-Z0-9+/]+=*$/)
  .optional()
const rate = amount.max(10000).optional()
const options = z
  .array(z.object({ name, price: amount }))
  .max(12)
  .optional()
const day = z.string().date().optional()
const product = z
  .object({
    id,
    name,
    price: amount.positive(),
    stock: amount,
    barcode: z.string().trim().max(64),
    category: name,
    photo,
    options,
    groups: z
      .array(
        z.object({
          name,
          required: z.boolean(),
          multi: z.boolean(),
          choices: z
            .array(z.object({ name, price: amount, preset: z.boolean().optional() }))
            .min(1)
            .max(12)
        })
      )
      .max(8)
      .optional(),
    tax: rate,
    taxCode: name.optional(),
    archived: z.boolean().optional(),
    serialRequired: z.boolean().optional(),
    rank: amount.optional(),
    batch: name.optional(),
    made: day,
    expiry: day,
    recall: name.optional()
  })
  .refine(v => !v.made || !v.expiry || v.made <= v.expiry, 'Expiry must follow production')
const settings = z.object({
  name,
  currency: z.enum(['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD']),
  tax: amount.max(10000),
  included: z.boolean(),
  legalName: name.optional(),
  address: z.string().trim().min(1).max(240).optional(),
  registration: name.optional(),
  jurisdiction: name.optional(),
  taxCode: name.optional(),
  tipRate: rate,
  zone: z
    .string()
    .max(64)
    .refine(v => {
      try {
        new Intl.DateTimeFormat('en', { timeZone: v })
        return true
      } catch {
        return false
      }
    })
    .optional(),
  logo: photo,
  footer: z.string().max(160).optional(),
  kitchen: z.boolean().optional()
})
const line = z.object({
  id,
  name,
  price: amount.positive(),
  qty: amount.min(1).max(999),
  itemNote: z.string().trim().max(120).optional(),
  unitDiscount: amount.optional(),
  passport: passport.optional(),
  options,
  tax: rate
})
export const registerNumber = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9#][A-Za-z0-9# ._/-]{0,59}$/)
const payment = z
  .object({
    locationId: id,
    registerReference: registerNumber.optional(),
    duplicateOf: id.optional(),
    paymentId: z.string().uuid().optional(),
    externalOrderId: z.string().min(1).max(120).optional()
  })
  .strict()
const basket = z.object({
  payment: payment.optional(),
  note: z.string().max(240).optional(),
  service: z.enum(['Eat in', 'Takeaway']).optional(),
  lines: z.array(line).min(1).max(200),
  discount: amount,
  tip: amount,
  tab: id.optional()
})
const tender = z.enum(['BSV', 'Cash', 'Card'])
export const paymentMethods = (demo: boolean): Tender[] => (demo ? [...tender.options] : ['BSV', 'Cash'])
const quote = z.object({ rate: amount.positive(), source: name, expires: z.number().int().positive() })
const event = z.discriminatedUnion('type', [
  ...bookActions,
  z.object({
    type: z.literal('walletTrial'),
    sale: id,
    wallet: z
      .string()
      .trim()
      .regex(/^[\p{L}\p{N} ._-]{1,40}$/u),
    version: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9._+-]{1,30}$/),
    route: z.enum(['Payment link', 'Two-way QR']),
    network: z.enum(['test', 'main']),
    loyalty: z.boolean()
  }),
  z.object({ type: z.literal('removeTrial'), sale: id }),
  z.object({ type: z.literal('settings'), settings }),
  z.object({
    type: z.literal('item'),
    item: product,
    expected: product.optional(),
    movement: z.enum(['Delivery', 'Waste', 'Damage', 'Correction']).optional()
  }),
  z.object({ type: z.literal('import'), items: z.array(product).min(1).max(100) }),
  z.object({
    type: z.literal('cash'),
    direction: z.enum(['In', 'Out', 'Petty cash']),
    amount: amount.positive(),
    reason: name
  }),
  z.object({
    type: z.literal('resolve'),
    request: id,
    status: z.enum(['Approved', 'Declined', 'Resolved']),
    note: name
  }),
  z.object({
    type: z.literal('return'),
    request: id,
    line: amount.max(199),
    qty: amount.min(1).max(999),
    previous: amount.max(999),
    restock: z.boolean()
  }),
  z.object({ type: z.literal('kitchen'), sale: id, stage: z.enum(['Ready', 'Collected']) }),
  z.object({ type: z.literal('staff'), key: z.string().regex(/^0[23][a-f0-9]{64}$/), name, active: z.boolean() }),
  z.object({ type: z.literal('open'), float: amount, cashless: z.literal(true).optional() }),
  z.object({
    type: z.literal('close'),
    cashless: z.literal(true).optional(),
    count: amount,
    shift: id.optional(),
    expected: z.number().int().nonnegative().safe().optional(),
    note: name.optional()
  }),
  z.object({ type: z.literal('hold'), name, basket }),
  z.object({ type: z.literal('returnOffline'), shift: id, total: amount.positive() }),
  z.object({ type: z.literal('void'), basket, reason: name }),
  z.object({ type: z.literal('request'), reason: name, amount: amount.positive(), sale: id.optional() }),
  z.object({
    type: z.literal('checkout'),
    basket,
    tender,
    expected: z.object({ shift: id, total: amount, tax: amount }).optional(),
    offline: z.object({ shift: id, total: amount, tax: amount, at: z.number().int().positive() }).optional(),
    cash: amount,
    quote: quote.optional(),
    invoice: id.optional()
  }),
  z.object({ type: z.literal('accept'), sale: id, txid: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.object({ type: z.literal('cancel'), sale: id }),
  z.object({ type: z.literal('release'), sale: id, invoice: id, returned: amount, reason: name }),
  z.object({
    type: z.literal('issueVoucher'),
    digest: z.string().regex(/^[a-f0-9]{64}$/),
    reward: id,
    days: amount.min(1).max(365),
    serial: z
      .string()
      .regex(/^[a-f0-9]{32}$/)
      .optional()
  }),
  z.object({ type: z.literal('cancelVoucher'), digest: z.string().regex(/^[a-f0-9]{64}$/) }),
  z.object({
    type: z.literal('useVoucher'),
    code: z.string().max(64),
    serial: z
      .string()
      .regex(/^[a-f0-9]{32}$/)
      .optional()
  }),
  z.object({
    type: z.literal('program'),
    reward: id,
    step: amount.positive(),
    perStep: amount.min(1).max(100).optional(),
    goal: amount.min(2).max(99999),
    extras: z
      .array(z.object({ reward: id, goal: amount.min(2).max(99999) }))
      .max(19)
      .optional(),
    title: name,
    color: z.preprocess(v => (v === 'Blue' ? 'Black' : v), z.enum(finishNames))
  })
])
export const command = z.object({ id, device: id.optional(), action: event })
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
export function lineName(l: Basket['lines'][number]) {
  return [l.name, ...(l.options || []).map(o => o.name)].join(' + ') + (l.itemNote ? ' · ' + l.itemNote : '')
}
export type Line = Basket['lines'][number]
export type Group = NonNullable<Item['groups']>[number]
export function allChoices(item: Item) {
  return [...(item.options ?? []), ...(item.groups ?? []).flatMap(g => g.choices)].map(({ name, price }) => ({
    name,
    price
  }))
}
export function checkGroups(item: Item) {
  const choices = allChoices(item)
  check(choices.length <= 12, 'Use up to 12 choices and extras in total.')
  check(
    new Set(choices.map(c => c.name.trim().toLowerCase())).size === choices.length,
    'Duplicate extra or choice name'
  )
  const groups = item.groups || []
  check(new Set(groups.map(g => g.name.trim().toLowerCase())).size === groups.length, 'Choose different group names.')
  for (const g of groups) {
    check(g.name.trim() && g.choices.length, 'Name each group and add a choice.')
    check(g.multi || g.choices.filter(c => c.preset).length <= 1, 'Choose one default for ' + g.name)
  }
}
export function rewardChoices(item: Item) {
  const choices = (item.groups || [])
    .filter(g => g.required)
    .flatMap(g => {
      const choice = g.choices.find(c => c.preset && c.price === 0) ?? g.choices.find(c => c.price === 0)
      check(choice, 'Add a no-cost ' + g.name + ' choice for the free product.')
      return [{ name: choice.name, price: 0 }]
    })
  return choices.length ? choices : undefined
}
export function discounts(b: Basket) {
  return b.lines.reduce((sum, l) => sum + (l.unitDiscount || 0) * l.qty, b.discount)
}
export function eligible(item: Item, l: Basket['lines'][number]) {
  check(!item.archived, 'Product changed. This product is archived.')
  const choices = l.options || []
  const allowed = allChoices(item)
  for (const g of item.groups || []) {
    const n = g.choices.filter(o => choices.some(x => x.name === o.name)).length
    check(!g.required || n > 0, 'Choose ' + g.name)
    check(g.multi || n <= 1, 'Choose only one ' + g.name)
  }
  check(
    new Set(choices.map(o => o.name)).size === choices.length &&
      choices.every(o => allowed.some(x => x.name === o.name && x.price === o.price)),
    'Product changed. Check extras.'
  )
  check(
    item.name === l.name &&
      item.price + choices.reduce((a, v) => a + v.price, 0) === l.price + (l.unitDiscount || 0) &&
      item.tax === l.tax,
    'Product changed. Rebuild the basket.'
  )
  check(!item.serialRequired || !!l.passport?.serial, 'Scan the unique product label')
  check(!item.recall, 'Recalled product. Do not sell.')
}
export function money(value: number, currency: string) {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(value / 100)
}
export function parseAmount(raw: string) {
  const v = raw
    .trim()
    .replace(',', '.')
    .replace(/^\.(?=\d)/, '0.')
  check(/^\d{1,7}(\.\d{0,2})?$/.test(v), 'Enter a positive amount with up to two decimals')
  return amount.parse(Math.round(Number(v) * 100))
}
export type Sale = Basket &
  ReturnType<typeof totals> & {
    id: string
    at: number
    shift: string
    device?: string
    user: string
    tender: Tender
    cash: number
    paid: boolean
    receiptNo?: string
    postedAt?: number
    parts?: ReturnType<typeof saleParts>
    stage?: 'Preparing' | 'Ready' | 'Collected'
    invoice?: string
    quote?: Quote
    sats: number
    txid?: string
    config: Settings
  }
export type Shift = {
  cashHandled?: boolean
  operator?: string
  note?: string
  id: string
  user: string
  at: number
  float: number
  closed?: number
  count?: number
}
export type Store = {
  walletTrials?: import('./compatibility').Trial[]
  revision?: string
  books?: BookEvent[]
  sequence?: number
  closedThrough?: string
  config: Settings
  movements?: {
    id: string
    shift: string
    user: string
    at: number
    amount: number
    reason: string
    direction: string
  }[]
  items: Item[]
  staff: Record<string, string>
  kitchen?: Pick<Sale, 'id' | 'at' | 'lines' | 'note' | 'service' | 'stage'>[]
  sales: Sale[]
  shifts: Shift[]
  tabs: { id: string; name: string; basket: Basket }[]
  audit: {
    id: string
    at: number
    user: string
    shift?: string
    detail: string
    device?: string
    product?: string
    before?: number
    after?: number
    movement?: string
    released?: { user: string; invoice: string; cash: number }
    order?: string
    discount?: number
  }[]
  releases?: { order: string; invoice: string }[]
  // Amounts reserved by another operator on this cashier's own receipts.
  otherRefunds?: Record<string, number>
  requests: {
    id: string
    user: string
    at: number
    sale?: string
    amount: number
    reason: string
    status?: 'Approved' | 'Declined' | 'Resolved'
    note?: string
    returns?: { line: number; qty: number; restock: boolean; at: number; user: string }[]
    reviewer?: string
    updated?: number
  }[]
  vouchers?: Voucher[]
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
  program: {
    type: 'program',
    title: 'Roast Rewards',
    reward: 'p0',
    step: 500,
    goal: 10,
    color: 'Black',
    ...(demo
      ? {
          extras: [
            { reward: 'p8', goal: 15 },
            { reward: 'p11', goal: 25 }
          ]
        }
      : {})
  }
})
export function requestedAmount(s: Store, sale: string) {
  return (
    (s.otherRefunds?.[sale] ?? 0) +
    s.requests.filter(r => r.sale === sale && r.status !== 'Declined').reduce((n, r) => n + r.amount, 0)
  )
}
export function returned(s: Store, sale: string, line: number) {
  return s.requests
    .filter(r => r.sale === sale)
    .flatMap(r => r.returns ?? [])
    .reduce((n, row) => n + (row.line === line ? row.qty : 0), 0)
}
export function canRestock(item: Item | undefined, line: Sale['lines'][number]) {
  return (
    !!item && !item.archived && !item.recall && !item.serialRequired && !item.expiry && !line.passport && !item.batch
  )
}
export { drawer } from './accounting'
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
  const metadata: Partial<Store['audit'][number]> = { device: input.device }
  const manager = () => check(admin, 'Owner access required')
  const active = () => {
    check(shift, 'Open a shift first')
    return shift
  }
  if ('basket' in a && a.basket.payment) check(a.type === 'checkout', 'Payment requests cannot be held or edited.')
  const stock = (b: Basket, sign: number) => {
    for (const l of b.lines) {
      if (l.id === 'custom') {
        check(!l.passport && !l.options && l.tax === undefined && !l.unitDiscount, 'Invalid custom amount')
        continue
      }
      const item = s.items.find(x => x.id === l.id)
      check(item, 'Unknown product')
      if (sign < 0) eligible(item, l)
      item.stock += sign * l.qty
      check(item.stock >= 0, item.name + ' is out of stock')
    }
  }
  const consume = (b: Basket) => {
    metadata.order = b.tab || id
    metadata.discount = discounts(b)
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
    detail +=
      ' ' + id + ' · ' + money(total, s.config.currency) + ' · discount ' + money(discounts(b), s.config.currency)
  }
  switch (a.type) {
    case 'credit':
    case 'invoice':
    case 'disposal':
    case 'mapping':
    case 'closeBooks':
    case 'reconcile': {
      manager()
      const entry = recordBook(s, a, { id, user, at: now }, shift)
      detail += ' ' + (entry.number ?? '') + ('reference' in a ? ' · ' + a.reference : '')
      if ('sale' in entry) metadata.order = entry.sale
      break
    }
    case 'walletTrial':
    case 'removeTrial': {
      manager()
      check(!demo, 'Use a paid BSV receipt')
      const records = (s.walletTrials ?? []).filter(x => x.sale !== a.sale)
      if (a.type === 'walletTrial') {
        const sale = s.sales.find(x => x.id === a.sale)
        check(sale?.paid && sale.txid && sale.invoice && sale.tender === 'BSV', 'Use a paid BSV receipt')
        check(records.length < 50, 'Remove an older wallet version first')
        const { wallet, version, route, network, loyalty } = a
        records.unshift({
          sale: a.sale,
          wallet,
          version,
          route,
          network,
          loyalty,
          date: new Date(sale.at).toISOString().slice(0, 10)
        })
        detail += ' ' + wallet + ' ' + version + ' ' + route
      }
      metadata.order = a.sale
      s.walletTrials = records
      break
    }
    case 'settings':
      manager()
      check(
        a.settings.currency === s.config.currency ||
          (!s.sales.length && !s.shifts.length && !s.tabs.length && !s.items.length && !s.requests.length),
        'Currency locked after setup'
      )
      check(
        !s.closedThrough || s.config.zone === a.settings.zone,
        'Check the shop time zone. Closed periods use the original zone.'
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
    case 'import': {
      manager()
      for (const i of a.items) {
        check(!i.serialRequired || !!gtin(i.barcode), 'Use a valid GTIN for serial scanning')
        checkGroups(i)
        check(
          i.id !== 'custom' && !s.items.some(x => x.id === i.id || sameBarcode(x.barcode, i.barcode)),
          'Duplicate product or barcode'
        )
        s.items.push(i)
      }
      detail += ' · ' + a.items.length + ' new products'
      break
    }
    case 'cash': {
      const current = active()
      const amount = a.direction === 'In' ? a.amount : -a.amount
      check(drawer(s, current) + amount >= 0, 'Not enough cash in drawer')
      ;(s.movements ??= []).unshift({
        id,
        at: now,
        shift: current.id,
        user,
        amount,
        reason: a.reason,
        direction: a.direction
      })
      detail += ' · ' + a.direction + ' · ' + money(amount, s.config.currency) + ' · ' + a.reason
      break
    }
    case 'return': {
      manager()
      const request = s.requests.find(x => x.id === a.request)
      const sale = s.sales.find(x => x.id === request?.sale && x.paid)
      check(
        sale && request && (request.status === 'Approved' || request.status === 'Resolved'),
        'Check the refund approval first.'
      )
      const line = sale.lines[a.line]
      const previous = returned(s, sale.id, a.line)
      check(
        line && line.id !== 'custom' && previous === a.previous && previous + a.qty <= line.qty,
        'Check how many items were already returned.'
      )
      const item = s.items.find(x => x.id === line.id)
      check(item, 'Check the original product.')
      const before = item.stock
      if (a.restock) {
        check(canRestock(item, line), 'Check this product separately. Keep it out of stock.')
        item.stock = amount.parse(item.stock + a.qty)
      }
      ;(request.returns ??= []).push({ line: a.line, qty: a.qty, restock: a.restock, at: now, user })
      const movement = a.restock ? 'Returned to stock' : 'Kept out of stock'
      Object.assign(metadata, { product: item.id, order: sale.id, before, after: item.stock, movement })
      detail += ' · ' + a.qty + ' × ' + lineName(line) + ' · ' + movement + ' · ' + request.id
      break
    }
    case 'resolve': {
      manager()
      const r = s.requests.find(x => x.id === a.request)
      check(r && !['Declined', 'Resolved'].includes(r.status || '') && r.status !== a.status, 'Check request status')
      check(!r.returns?.length || a.status !== 'Declined', 'Check the goods already returned.')
      Object.assign(r, { status: a.status, note: a.note, reviewer: user, updated: now })
      detail += ' · ' + a.request + ' · ' + a.status + ' · ' + a.note
      break
    }
    case 'kitchen': {
      const x = s.sales.find(x => x.id === a.sale)
      check(x?.paid && x.stage === (a.stage === 'Ready' ? 'Preparing' : 'Ready'), 'Check ticket status')
      x.stage = a.stage
      detail += ' · ' + x.id + ' · ' + a.stage
      break
    }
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
          i >= 0 && JSON.stringify(product.parse(s.items[i])) === JSON.stringify(previous),
          'Product changed on another till. Reload the product before saving.'
        )
      }
      check(i < 0 || a.expected, 'Product changed on another till. Reload the product before saving.')
      checkGroups(a.item)
      const promised =
        tiers(s.program).some(t => t.reward === a.item.id) ||
        s.vouchers?.some(v => v.reward === a.item.id && voucherStatus(v, now) === 'Available')
      if (promised) {
        rewardChoices(a.item)
        // A safety change in Stock takes precedence. Redemption checks serial tracking again.
        check(
          !tiers(s.program).some(
            t => t.reward !== a.item.id && s.items.some(i => i.id === t.reward && i.name === a.item.name)
          ),
          'Choose distinct reward names.'
        )
      }
      check(!a.item.serialRequired || !!gtin(a.item.barcode), 'Use a valid GTIN for serial scanning')
      if (!!a.item.archived !== !!s.items[i]?.archived) {
        if (a.item.archived) {
          check(!promised, 'Choose a different loyalty reward or cancel outstanding vouchers before archiving.')
          check(
            ![...s.tabs.map(t => t.basket), ...s.sales.filter(x => !x.paid)].some(b =>
              b.lines.some(l => l.id === a.item.id)
            ),
            'Resolve pending payments and held orders for this product first.'
          )
        }
        detail += a.item.archived ? ' · Archived' : ' · Restored'
      }
      const before = s.items[i]?.stock ?? 0
      if (before !== a.item.stock) {
        const movement = a.movement ?? 'Correction'
        check(
          movement === 'Correction' || (movement === 'Delivery' ? a.item.stock > before : a.item.stock < before),
          'Check quantity and movement type'
        )
        Object.assign(metadata, { product: a.item.id, before, after: a.item.stock, movement })
        detail += ' · ' + movement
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
    case 'issueVoucher': {
      manager()
      const item = s.items.find(i => i.id === a.reward)
      check(item && !item.archived && !item.recall && !item.serialRequired, 'Choose an available product.')
      rewardChoices(item)
      s.vouchers ??= []
      check(!s.vouchers.some(v => v.id === a.digest), 'This voucher already exists.')
      s.vouchers.unshift({ id: a.digest, reward: item.id, serial: a.serial, at: now, expires: now + a.days * 86400000 })
      detail = 'Issued product voucher · ' + item.name
      break
    }
    case 'cancelVoucher': {
      manager()
      const v = s.vouchers?.find(v => v.id === a.digest)
      check(v && voucherStatus(v, now) === 'Available', 'Check voucher status.')
      v.cancelled = now
      detail = 'Cancelled product voucher · ' + v.reward
      break
    }
    case 'useVoucher': {
      active()
      const digest = voucherID(a.code)
      const v = s.vouchers?.find(v => v.id === digest)
      check(
        v && voucherStatus(v, now) === 'Available' && (!v.serial || v.serial === a.serial),
        'Check the voucher, card and expiry date.'
      )
      const item = s.items.find(i => i.id === v.reward)
      check(item && !item.archived && !item.recall && !item.serialRequired && item.stock > 0, 'Check product stock.')
      // Consume the voucher and record a normal zero-total receipt in one store transaction.
      v.used = now
      v.sale = id
      const result = apply(
        s,
        owner,
        user,
        {
          id,
          device: input.device,
          action: {
            type: 'checkout',
            tender: 'Cash',
            cash: 0,
            basket: {
              lines: [
                { id: item.id, name: item.name, tax: item.tax, price: item.price, qty: 1, options: rewardChoices(item) }
              ],
              discount: item.price,
              tip: 0
            }
          }
        },
        now,
        demo
      )
      result.audit[0].detail = 'Redeemed product voucher · ' + item.name
      return result
    }
    case 'program': {
      manager()
      const names = new Set<string>()
      for (const t of tiers(a)) {
        const item = s.items.find(i => i.id === t.reward && !i.archived)
        check(item && !item.serialRequired, 'Choose existing items without serial tracking')
        check(!names.has(item.name.trim().toLowerCase()), 'Choose distinct reward names.')
        names.add(item.name.trim().toLowerCase())
        rewardChoices(item)
      }
      const [first, ...extras] = tiers(a).sort((a, b) => a.goal - b.goal)
      s.program = { ...a, ...first, ...(a.extras ? { extras } : {}) }
      detail += ' ' + a.title
      break
    }
    case 'open':
      check(!shift, 'Shift already open')
      if (a.cashless) {
        check(a.float === 0, 'Check the starting cash.')
        detail += ' · cashless terminal'
      }
      s.shifts.unshift({ id, user, operator: admin ? 'Owner' : s.staff[user], at: now, float: a.float })
      break
    case 'close': {
      const x = active()
      check(!s.sales.some(y => y.shift === x.id && !y.paid), 'Resolve pending payments before closing')
      const expected = drawer(s, x)
      if (a.cashless) {
        check(
          a.shift === x.id && a.count === 0 && expected === 0 && cashlessEligible(s, x),
          'Cash activity found. Refresh and count the drawer.'
        )
        detail += ' · cashless terminal'
      }
      check(
        (!a.shift || a.shift === x.id) && (a.expected === undefined || a.expected === expected),
        'Shift or drawer changed. Refresh and count again.'
      )
      check(a.count === expected || a.note, 'Check the cash difference and add a note.')
      if (a.note) x.note = a.note
      x.count = a.count
      x.closed = now
      detail += ' · difference ' + money(x.count - expected, s.config.currency) + (x.note ? ' · ' + x.note : '')
      break
    }
    case 'hold':
      active()
      check(
        !a.basket.lines.some(l => s.items.some(i => i.id === l.id && i.archived)),
        'Product changed. Remove archived items before holding.'
      )
      consume(a.basket)
      s.tabs.unshift({ id, name: a.name, basket: a.basket })
      break
    case 'returnOffline':
      check(
        s.shifts.some(x => x.id === a.shift && x.user === user),
        'Check the original shift.'
      )
      s.shifts.find(x => x.id === a.shift)!.cashHandled = true
      metadata.shift = a.shift
      metadata.order = id
      detail = 'Offline cash returned · ' + money(a.total, s.config.currency) + ' · ' + id
      break
    case 'void':
      active()
      consume(a.basket)
      detail += ' · ' + a.reason
      break
    case 'request':
      if (a.sale) {
        const sale = s.sales.find(x => x.id === a.sale && x.paid && !x.payment)
        check(
          sale && (admin || sale.user === user) && a.amount + requestedAmount(s, a.sale) <= sale.total,
          'Check the remaining refundable amount'
        )
      } else manager()
      s.requests.unshift({ ...a, id, user, at: now })
      detail += ' ' + a.reason
      break
    case 'checkout': {
      const x = active()
      if (s.sales.some(y => y.user === user && !y.paid))
        throw new RegisterConflict('Resolve the existing payment first')
      check(paymentMethods(demo).includes(a.tender), 'Demo tender')
      if (a.basket.payment) {
        const { payment: p, lines, tab, tip, discount } = a.basket
        check(
          a.tender === 'BSV' &&
            !a.cash &&
            !tab &&
            !tip &&
            !discount &&
            lines.length === 1 &&
            lines[0].id === 'custom' &&
            lines[0].qty === 1 &&
            !(p.paymentId && p.registerReference) &&
            !!p.paymentId === !!p.externalOrderId,
          'Invalid terminal payment'
        )
        const prior = registerMatch(s, p.locationId, p.registerReference, lines[0].price, now)
        if (prior && !prior.paid)
          throw new RegisterConflict(
            'This register receipt has an unfinished payment. Check Payments with the owner before continuing.'
          )
        if (prior && !admin && prior.user !== user)
          throw new RegisterConflict('Another cashier took this payment. Ask the owner to check the original receipt.')
        if (prior?.id !== p.duplicateOf)
          throw new RegisterConflict('Check the latest payment for this register receipt before requesting another.')
        if (prior) detail += ' · different order confirmed against ' + prior.id
      }
      consume(a.basket)
      const t = totals(a.basket, s.config)
      if (a.expected)
        check(
          a.expected.shift === x.id && a.expected.total === t.total && a.expected.tax === t.tax,
          'Check the shift and totals again before accepting payment.'
        )
      if (a.offline)
        check(
          a.tender === 'Cash' &&
            t.total > 0 &&
            x.id === a.offline.shift &&
            t.total === a.offline.total &&
            t.tax === a.offline.tax &&
            a.offline.at >= x.at &&
            a.offline.at <= now + 60000 &&
            !a.basket.tab &&
            !a.basket.lines.some(l => l.passport),
          'Check the offline shift or total with the owner.'
        )
      const bsv = a.tender === 'BSV'
      if (a.tender === 'Cash') check(a.cash >= t.total, 'Not enough cash')
      else check(a.cash < t.total, 'Check split amount')
      if (bsv)
        check(
          a.invoice && a.quote && a.quote.expires > now && !s.sales.some(y => y.invoice === a.invoice),
          'Expired quote or reused invoice'
        )
      if (a.cash) x.cashHandled = true
      stock(a.basket, -1)
      // Reprints use the current logo. Never duplicate a JPEG on every sale.
      const receiptConfig = { ...s.config }
      delete receiptConfig.logo
      const sale: Sale = {
        device: input.device,
        ...a.basket,
        ...t,
        id,
        shift: x.id,
        user,
        at: a.offline?.at ?? now,
        config: receiptConfig,
        tender: a.tender,
        cash: a.cash,
        paid: !bsv,
        stage: s.config.kitchen && !a.basket.payment ? ('Preparing' as const) : undefined,
        quote: a.quote,
        invoice: a.invoice,
        sats: bsv ? sats(t.total - a.cash, a.quote!.rate) : 0
      }
      sale.parts = saleParts(sale, s.items)
      if (sale.paid) receipt(s, sale, now)
      s.sales.unshift(sale)
      break
    }
    case 'release': {
      manager()
      const sale = s.sales.find(x => x.id === a.sale)
      check(
        sale && sale.tender === 'BSV' && !sale.paid && sale.invoice === a.invoice,
        'Check the original unpaid invoice.'
      )
      check(a.returned === sale.cash, 'Check that all cash has been returned.')
      stock(sale, 1)
      s.sales = s.sales.filter(y => y.id !== sale.id)
      metadata.order = sale.id
      metadata.released = { user: sale.user, invoice: a.invoice, cash: sale.cash }
      detail =
        'Released unpaid #' +
        sale.id.slice(-6) +
        ' · cash returned ' +
        money(sale.cash, sale.config.currency) +
        ' · ' +
        a.reason
      break
    }
    case 'cancel':
    case 'accept': {
      const sale = s.sales.find(x => x.id === a.sale)
      check(
        sale && (sale.user === user || (a.type === 'accept' && admin)) && sale.tender === 'BSV',
        'No matching invoice'
      )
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
        if (!sale.payment) receipt(s, sale, now)
      }
      metadata.order = sale.id
      detail += ' ' + sale.id
      break
    }
  }
  s.audit.unshift({ ...metadata, id, at: now, user, shift: shift?.id ?? id, detail })
  return s
}
