import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  apply,
  defaults,
  empty,
  menu,
  fresh,
  drawer,
  totals,
  taxBands,
  type Action,
  type Store
} from '../src/pos/store'
import { cashCommand, cashConflict, stageCash } from '../src/pos/offline'
import { catalogueCSV, withExtra } from '../src/pos/catalogue'
import { receiptHTML } from '../src/pos/print'
import { periodSales, insights, validDay, taxSummary } from '../src/pos/reports'
import { readReport } from '../src/pos/evidence'
import { readLabel, passportLink } from '../src/pos/passport'
import { cardReference } from '../src/pos/rewards/reference'
import { prices } from '../server/rates'
const at = Date.parse('2026-03-29T22:30:00Z')
const owner = 'owner',
  user = '02' + 'b'.repeat(64),
  device = 'till'
const item = { ...menu[0], stock: 2, tax: 2100, options: [{ name: 'Large', price: 100 }] }
const order = { ...empty(), note: '<warm>', service: 'Takeaway' as const, lines: [{ ...item, qty: 1, price: 450 }] }
function change(s: Store, id: string, action: Action, who = owner) {
  return apply(s, owner, who, { action, id, device }, at)
}
function shop() {
  let s = fresh({ ...defaults, kitchen: true, zone: 'Europe/Amsterdam' })
  s = change(s, 'catalogue', { type: 'item', item })
  s = change(s, 'team', { type: 'staff', key: user, name: 'Jo', active: true })
  return change(s, 'shift', { type: 'open', float: 100 }, user)
}
const action = {
  type: 'checkout' as const,
  basket: order,
  cash: 500,
  tender: 'Cash' as const,
  offline: { shift: 'shift', at, ...totals(order, defaults) }
}
test('queue reserves local stock and retries exactly once on the same shift', () => {
  const s = shop(),
    one = { id: 'one', action, device, at },
    two = { ...one, id: 'two' }
  assert.equal(stageCash(s, owner, user, [one], two).total, 450)
  assert.throws(() => stageCash(s, owner, user, [one, two], { ...one, id: 'third' }), /out of stock/)
  const paid = apply(s, owner, user, one, at)
  assert.equal(apply(paid, owner, user, one, at).sales.length, 1)
  assert.equal(stageCash(paid, owner, user, [one], two).cash, 500)
  for (const offline of [
    { ...action.offline, total: 440 },
    { ...action.offline, shift: 'other' },
    { ...action.offline, tax: 1 }
  ])
    assert.throws(() => change(s, 'bad', { ...action, offline }, user), /offline/)
  const voided = change(s, 'one', { type: 'void', basket: order, reason: 'Returned cash' }, user)
  assert.equal(apply(voided, owner, user, one, at).sales.length, 0)
})
test('receipt details, kitchen transitions, petty cash and owner-only request review', () => {
  let s = change(shop(), 'sale', action, user)
  assert.equal(s.sales[0].stage, 'Preparing')
  assert.throws(() => change(s, 'skip', { type: 'kitchen', sale: 'sale', stage: 'Collected' }, user))
  s = change(s, 'ready', { type: 'kitchen', sale: 'sale', stage: 'Ready' }, user)
  s = change(s, 'cash', { type: 'cash', direction: 'Petty cash', amount: 120, reason: 'Milk' }, user)
  assert.equal(drawer(s, s.shifts[0]), 430)
  s = change(s, 'req', { type: 'request', sale: 'sale', amount: 450, reason: 'Error' }, user)
  const a = { type: 'resolve', request: 'req', status: 'Approved', note: 'Checked' } as const
  assert.throws(() => change(s, 'deny', a, user), /Owner/)
  s = change(s, 'yes', a)
  assert.equal(drawer(s, s.shifts[0]), 430)
  assert.equal(s.requests[0].status, 'Approved')
  const html = receiptHTML(s.sales[0], '<script>', true)
  assert.ok(html.includes('80mm') && html.includes('&lt;script&gt;') && !html.includes('<script>'))
  const range = periodSales(s, 'Custom', '2026-03-30', '2026-03-30', at)
  assert.equal(insights(s, range).hours[0], 450)
  assert.equal(taxSummary(range.sales)[0].tax, 78)
  assert.equal(validDay('2026-02-29'), false)
})
test('reject forged modifiers, recalled goods, missing serial and concurrent catalogue edits', () => {
  const s = shop()
  const forged = { ...order, lines: [{ ...order.lines[0], options: [{ name: 'Large', price: 99 }] }] }
  assert.throws(() => change(s, 'fake', { ...action, basket: forged }, user), /extras/)
  for (const patch of [{ recall: 'Batch 5' }, { serialRequired: true, barcode: '09522156492290' }]) {
    const next = change(s, 'change', { type: 'item', expected: item, item: { ...item, ...patch } })
    assert.throws(() => change(next, 'blocked', action, user))
    assert.throws(() => change(next, 'stale', { type: 'item', item, expected: item }), /Product changed/)
  }
})
test('CSV supports quoted fields, rejects duplicates, and mixed tax allocates each cent once', () => {
  const header = 'name,category,price,stock,barcode\n'
  assert.equal(catalogueCSV(header + '"Coffee, large",Drink,4.50,20,401', [], () => 'new')[0].name, 'Coffee, large')
  assert.throws(() => catalogueCSV(header + 'A,A,1,1,401\nB,B,1,3,401', [], () => 'new'))
  const mixed = { ...order, discount: 101, lines: [...order.lines, { ...menu[1], qty: 1 }] }
  for (const included of [true, false]) {
    const c = { ...defaults, included },
      bands = taxBands(mixed, c)
    assert.equal(bands.length, 2)
    assert.equal(
      bands.reduce((a, b) => a + b.net + b.tax, 0),
      totals(mixed, c).total
    )
    assert.deepEqual(taxBands({ ...mixed, lines: [...mixed.lines].reverse() }, c), bands)
  }
})
test('reports are subject and time bound and retain uncertainty', () => {
  const p = readLabel('/01/09522156492290/21/A')
  const r = {
    reportVersion: '1',
    expectedSubject: { passportId: passportLink({ ...p, resolver: 'id.gs1.org' }), source: 'request-context' },
    checkedAt: new Date(at).toISOString(),
    checks: [
      { name: 'subjectBinding', status: 'pass' },
      { name: 'inclusion', status: 'fail' }
    ]
  }
  assert.equal(readReport(p, r, at).results[1].status, 'unknown')
  assert.equal(readReport(p, r, at).failed, 1)
  assert.throws(() => readReport({ ...p, serial: 'B' }, r, at))
  assert.throws(() => readReport(p, r, at + 300001))
  assert.throws(() => readReport(p, { ...r, checks: [...r.checks, ...r.checks] }, at))
  const code = 'mt-card:test:' + 'a'.repeat(32) + ':' + '1'.repeat(64) + '.1'
  assert.equal(cardReference(code).index, 1)
  assert.throws(() => cardReference(code + ':spoof'))
})
test('two distinct fresh rate sources must agree', async t => {
  const env = { ...process.env }
  try {
    process.env.RATE_URL = 'https://first.example/'
    process.env.SECOND_RATE_URL = 'https://second.example/'
    let price = 50.75
    t.mock.method(globalThis, 'fetch', async (url: URL) =>
      Response.json({
        'bitcoin-cash-sv': {
          eur: url.hostname === 'first.example' ? 50 : price,
          last_updated_at: Math.floor(Date.now() / 1000)
        }
      })
    )
    assert.equal((await prices('EUR')).rate, 5000)
    price = 54
    await assert.rejects(prices('EUR'), /providers/)
    process.env.SECOND_RATE_URL = process.env.RATE_URL
    await assert.rejects(prices('EUR'), /identical/)
  } finally {
    process.env = env
  }
})

test('product save keeps an unsubmitted extra and rejects partial or duplicate drafts', () => {
  assert.deepEqual(withExtra(item, { name: 'Oat', price: '0.50' }).options?.at(-1), { name: 'Oat', price: 50 })
  for (const price of ['.50', ',50', '0.50'])
    assert.equal(withExtra(item, { name: 'Oat', price }).options?.at(-1)?.price, 50)
  assert.throws(() => withExtra(item, { name: 'Oat', price: '.' }))
  assert.equal(withExtra(item, { name: '', price: '' }), item)
  assert.throws(() => withExtra(item, { name: 'oat', price: '' }))
  assert.throws(() => withExtra(item, { name: 'large', price: '1' }))
})

test('interrupted cash return only replays the cancellation, even after shift close', () => {
  const s = shop()
  const one = { id: 'lost-cash', action, device, at }
  const sold = apply(s, owner, user, { ...one, id: 'sold' }, at)
  const gone = apply(sold, owner, user, { ...one, id: 'last' }, at)
  assert.match(cashConflict(gone, one), /0 in shared stock/)
  const closed = change(gone, 'close', { type: 'close', count: 1000 }, user)
  const cmd = cashCommand({ ...one, returned: true })
  const returned = apply(closed, owner, user, cmd, at)
  assert.equal(apply(returned, owner, user, cmd, at), returned)
  assert.equal(apply(returned, owner, user, cashCommand(one), at), returned)
  assert.equal(returned.audit.filter(x => x.order === one.id).length, 1)
  assert.equal(returned.sales.length, 2)
  assert.throws(() => apply(closed, owner, owner, cmd, at), /original shift/)
})
