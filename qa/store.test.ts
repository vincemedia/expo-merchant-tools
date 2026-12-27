import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, fresh, empty, menu, totals, drawer, sats, parseAmount, type Action } from '../src/pos/store'
const basket = { ...empty(), lines: [{ ...menu[0], qty: 2 }], discount: 50 }
function till() {
  let s = fresh(undefined, true),
    seq = 0
  function send(action: Action, user = 'owner', id = String(++seq)) {
    s = apply(s, 'owner', user, { action, id }, 100)
    return s
  }
  send({ type: 'open', float: 1000 })
  return send
}
test('integer pricing, inclusive/exclusive tax and round-up', () => {
  const cfg = fresh().config
  assert.deepEqual(totals(basket, cfg), { gross: 700, tax: 54, total: 650, subtotal: 596 })
  assert.equal(totals(basket, { ...cfg, included: false }).total, 709)
  assert.equal(sats(1, 300), 333334)
  for (const x of ['', '-1', '1e9', '2.003']) assert.throws(() => parseAmount(x))
})
test('receipt replay, pending reservation, cancellation and close', () => {
  const send = till()
  const checkout: Action = {
    type: 'checkout',
    basket,
    tender: 'BSV',
    cash: 150,
    invoice: 'one',
    quote: { expires: 200, rate: 5000, source: 'Test' }
  }
  const pending = send(checkout)
  assert.equal(pending.items[0].stock, 38)
  assert.equal(pending.sales[0].paid, false)
  assert.throws(() => send(checkout))
  assert.throws(() => send({ type: 'close', count: 0 }))
  send({ type: 'cancel', sale: pending.sales[0].id })
  const id = send({ ...checkout, invoice: 'two' }).sales[0].id
  const accept: Action = { type: 'accept', sale: id, txid: 'f'.repeat(64) }
  send(accept)
  const s = send(accept)
  assert.equal(s.sales.length, 1)
  assert.equal(s.items[0].stock, 38)
  assert.equal(drawer(s, s.shifts[0]), 1150)
  assert.throws(() => send({ type: 'cancel', sale: id }))
  assert.throws(() => send({ ...accept, txid: '0'.repeat(64) }))
  assert.equal(send({ type: 'close', count: 1150 }).shifts[0].closed, 100)
})
test('cash change, request limits, stock controls and held order races', () => {
  const send = till(),
    cash: Action = { type: 'checkout', basket, tender: 'Cash', cash: 1000 }
  const id = send({ type: 'hold', name: 'window', basket }).tabs[0].id
  const pay = { ...cash, basket: { ...basket, tab: id } }
  const sale = send(pay, 'owner', 'receipt').sales[0]
  assert.equal(send(pay, 'owner', 'receipt').sales.length, 1)
  assert.throws(() => send(pay))
  const req: Action = { type: 'request', sale: sale.id, reason: 'Wrong drink', amount: 650 }
  const s = send(req)
  assert.equal(drawer(s, s.shifts[0]), 1650)
  assert.throws(() => send(req))
  assert.throws(() => send({ ...cash, cash: 649 }))
  assert.throws(() => send({ ...cash, basket: { ...basket, lines: [{ ...menu[0], qty: 50 }] } }))
})
test('owner permissions, audit and revocation', () => {
  const send = till(),
    key = '02' + 'a'.repeat(64)
  send({ type: 'staff', active: true, name: 'Ella', key })
  send({ type: 'open', float: 0 }, key)
  assert.throws(() => send({ type: 'item', item: menu[0] }, key))
  assert.throws(() => send({ type: 'request', amount: 100, reason: 'withdraw' }, key))
  const s = send({ type: 'void', basket, reason: 'Changed order' }, key)
  assert.match(s.audit[0].detail, /discount.*0.50.*Changed order/)
  send({ type: 'staff', active: false, name: 'Ella', key })
  assert.throws(() => send({ type: 'hold', name: 'test', basket }, key))
})

import { adjustmentAmount, splitSuggestions, cashSuggestions, tenderAmounts, validTender } from '../src/pos/checkout'
test('quick cash, exact change and split amounts stay in integer minor units', () => {
  assert.deepEqual(cashSuggestions(650), [1000, 2000])
  assert.deepEqual(cashSuggestions(1000), [1500, 2000])
  assert.deepEqual(cashSuggestions(0), [])
  assert.deepEqual(cashSuggestions(100_000_000), [])
  assert.deepEqual(tenderAmounts(650, ''), { cash: 0, due: 650, change: 0 })
  assert.deepEqual(tenderAmounts(650, '10'), { cash: 1000, due: 0, change: 350 })
  assert.deepEqual(tenderAmounts(650, '2,50'), { cash: 250, due: 400, change: 0 })
  assert.throws(() => tenderAmounts(650, '-2'))
})

import { paymentMethods, command } from '../src/pos/store'
test('live tills and practice reject other cryptocurrency tenders', () => {
  assert.deepEqual(paymentMethods(false), ['BSV', 'Cash'])
  assert.deepEqual(paymentMethods(true), ['BSV', 'Cash', 'Card'])
  for (const tender of ['Stablecoin', 'Other crypto', 'BTC']) {
    assert.equal(
      command.safeParse({ id: 'legacy', action: { type: 'checkout', basket, cash: 0, tender } }).success,
      false
    )
  }
})

test('discount shortcuts round once, tips use discounted items and totals use shop tax rules', () => {
  const gross = 350
  const discount = adjustmentAmount(gross, 90, 'Discount', 15)
  assert.equal(discount, 53)
  assert.equal(adjustmentAmount(gross, discount, 'Discount', 0), 0)
  const tip = adjustmentAmount(gross, discount, 'Tip', 10)
  assert.equal(tip, 30)
  const b = { ...empty(), lines: [{ ...menu[0], qty: 1 }], discount, tip }
  assert.equal(totals(b, fresh().config).total, 327)
  assert.equal(totals(b, { ...fresh().config, included: false }).total, 354)
})

import { stockList } from '../src/pos/inventory'

test('stock filters count low and sold out separately within a search', () => {
  const items = menu.slice(0, 5).map((i, index) => ({ ...i, stock: index }))
  const groups = stockList(items, ' coffee ')
  assert.deepEqual(
    groups.Low.map(i => i.stock),
    [1, 2, 3]
  )
  assert.deepEqual(
    groups.Out.map(i => i.stock),
    [0]
  )
  assert.equal(groups.All.length, 5)
  assert.equal(stockList(items, '1003').Low[0].name, 'Espresso')
  assert.equal(stockList(items, 'unlisted').Out.length, 0)
})
test('restocking from a stale product cannot undo a sale or a price edit', () => {
  const send = till()
  const original = menu[0]
  const save: Action = { type: 'item', item: { ...original, stock: 45 }, expected: original }
  const sold = send({ type: 'checkout', tender: 'Cash', cash: 700, basket })
  assert.throws(() => send(save), /Product changed/)
  const after = sold.items[0]
  const updated = send({ type: 'item', expected: after, item: { ...after, stock: 43 } })
  assert.equal(updated.items[0].stock, 43)
  assert.match(updated.audit[0].detail, /38 → 43/)
  send({ type: 'item', expected: updated.items[0], item: { ...updated.items[0], price: 400 } })
  assert.throws(() => send({ ...save, expected: updated.items[0] }), /Product changed/)
})

test('cash must be entered or selected and a split requires two positive portions', () => {
  const total = 650
  assert.equal(validTender(total, tenderAmounts(total, ' ').cash, true, false), false)
  assert.equal(validTender(total, 649, true, false), false)
  assert.equal(validTender(total, 650, true, false), true)
  assert.equal(validTender(total, 1000, true, false), true)
  assert.equal(validTender(total, 0, false, false), true)
  assert.equal(validTender(total, 100, false, false), false)
  assert.equal(validTender(total, 0, false, true), false)
  assert.equal(validTender(total, 650, false, true), false)
  assert.equal(validTender(total, 649, false, true), true)
  assert.equal(validTender(0, 0, true, false), true)
})
test('a concurrent shift or tax change cannot silently alter a reviewed sale', () => {
  const send = till()
  const checkout = { type: 'checkout', basket, tender: 'Cash', cash: 900 } as const
  const expected = { shift: '1', total: 650, tax: 54 }
  for (const change of [{ shift: 'old' }, { tax: 19 }, { total: 599 }])
    assert.throws(() => send({ ...checkout, expected: { ...expected, ...change } }), /shift and totals/)
  assert.equal(send({ ...checkout, expected }).sales.length, 1)
})
test('handover reconciles cash after change, split BSV, drawer movements and explained variances', async () => {
  const { handover, shiftReport } = await import('../src/pos/handover')
  const send = till()
  send({ type: 'checkout', basket, tender: 'Cash', cash: 1000 })
  send({ type: 'cash', direction: 'In', amount: 100, reason: 'Float' })
  send({ type: 'cash', direction: 'Out', amount: 200, reason: 'Safe' })
  send({ type: 'cash', direction: 'Petty cash', amount: 300, reason: 'Milk' })
  const reserved = send({
    type: 'checkout',
    basket,
    tender: 'BSV',
    cash: 150,
    invoice: 'one',
    quote: { expires: 200, rate: 5000, source: 'Test' }
  })
  assert.equal(handover(reserved, reserved.shifts[0]).pending, 1)
  send({ type: 'accept', sale: reserved.sales[0].id, txid: 'f'.repeat(64) })
  const cmd = { type: 'close', count: 1350, shift: '1', expected: 1400 } as const
  assert.throws(() => send(cmd), /add a note/)
  assert.throws(() => send({ ...cmd, expected: 1350 }), /drawer changed/)
  assert.throws(() => send({ ...cmd, shift: 'previous' }), /drawer changed/)
  const s = send({ ...cmd, note: 'Counted twice' })
  const h = handover(s, s.shifts[0])
  assert.deepEqual(
    [h.paid, h.gross, h.cash, h.bsv, h.sats, h.tax, h.discounts, h.expected, h.difference],
    [2, 1300, 800, 500, 10000000, 108, 100, 1400, -50]
  )
  assert.match(shiftReport(s, s.shifts[0], true), /Counted twice/)
  assert.match(s.audit[0].detail, /Counted twice/)
})
test('physical goods can only be received once across requests and never imply settlement', () => {
  const send = till()
  const s = send({ type: 'checkout', tender: 'Cash', cash: 700, basket })
  const sale = s.sales[0].id
  const req = send({ type: 'request', sale, reason: 'Wrong order', amount: 325 }).requests[0].id
  const row = { type: 'return', request: req, line: 0, previous: 0, qty: 1, restock: true } as const
  assert.throws(() => send(row), /approval/)
  send({ type: 'resolve', request: req, status: 'Approved', note: 'Checked' })
  const user = '02' + 'b'.repeat(64)
  send({ type: 'staff', key: user, name: 'Jo', active: true })
  assert.throws(() => send(row, user), /Owner/)
  const restocked = send(row, 'owner', 'unique')
  assert.equal(restocked.items[0].stock, 39)
  assert.equal(send(row, 'owner', 'unique').items[0].stock, 39)
  assert.throws(() => send(row), /already returned/)
  assert.throws(() => send({ type: 'resolve', request: req, status: 'Declined', note: 'Late' }))
  const other = send({ type: 'request', sale, reason: 'Second item', amount: 325 }).requests[0].id
  send({ type: 'resolve', request: other, status: 'Resolved', note: 'Checked' })
  assert.throws(() => send({ ...row, request: other, qty: 2, previous: 1 }))
  const current = restocked.items[0]
  send({ type: 'item', item: { ...current, recall: 'Unsafe' }, expected: current })
  assert.throws(() => send({ ...row, request: other, previous: 1 }), /separately/)
  const final = send({ ...row, request: other, previous: 1, restock: false })
  assert.equal(final.items[0].stock, 39)
  assert.equal(drawer(final, final.shifts[0]), 1650)
  assert.deepEqual(final.sales, JSON.parse(JSON.stringify(s.sales)))
  assert.equal(final.requests[0].returns?.[0].restock, false)
  assert.throws(() => send({ ...row, previous: 2 }))
})
test('archiving keeps receipts and stock while hiding stale baskets, low stock and rewards', () => {
  const send = till()
  const item = menu[1]
  const order = { ...empty(), lines: [{ ...item, qty: 1 }] }
  const a = { type: 'checkout', basket: order, tender: 'Cash', cash: 500 } as const
  const sold = send(a)
  const current = sold.items[1]
  const archive = { type: 'item', item: { ...current, archived: true }, expected: current } as const
  assert.throws(() => send({ ...archive, expected: menu[0], item: { ...menu[0], archived: true } }), /reward/)
  const tab = send({ type: 'hold', name: 'Window', basket: order }).tabs[0]
  assert.throws(() => send(archive), /held orders/)
  send({ type: 'void', basket: { ...order, tab: tab.id }, reason: 'Not needed' })
  const hidden = send(archive)
  assert.equal(stockList(hidden.items, 'flat').All.length, 0)
  assert.equal(stockList(hidden.items, 'flat').Archived[0].stock, current.stock)
  assert.equal(hidden.sales[0].lines[0].id, item.id)
  assert.throws(() => send(a), /archived/)
  assert.throws(() => send({ type: 'hold', name: 'Window', basket: order }), /archived/)
  assert.throws(() => send({ ...hidden.program, reward: item.id }))
  send({ type: 'item', item: current, expected: archive.item })
  assert.equal(send(a).items[1].stock, current.stock - 1)
})

test('split shortcuts leave a payable remainder, even on odd totals and tiny orders', () => {
  assert.deepEqual(splitSuggestions(1), [])
  assert.deepEqual(splitSuggestions(2), [1])
  assert.deepEqual(splitSuggestions(1000), [500])
  assert.deepEqual(splitSuggestions(1081), [540, 500, 1000])
  for (const total of [3, 500, 999, 10000, 50_000_000]) {
    for (const amount of splitSuggestions(total)) assert.equal(validTender(total, amount, false, true), true)
  }
})
