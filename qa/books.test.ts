import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, defaults, drawer, empty, fresh, menu, type Action, type Settings } from '../src/pos/store'
import { creditParts, lots, saleParts } from '../src/pos/accounting'
import { journal } from '../src/pos/journal'
import { periodSales } from '../src/pos/reports'
const basket = {
  ...empty(),
  lines: [
    { ...menu[0], qty: 2 },
    { ...menu[1], qty: 1 }
  ]
}
const cash = { type: 'checkout', basket, tender: 'Cash', cash: 2000 } as const
const at = Date.UTC(2026, 1, 1, 12)
function fixture(config: Partial<Settings> = {}) {
  let s = fresh({ ...defaults, zone: 'UTC', ...config }, true),
    i = 0
  s.staff.alex = 'Alex'
  function send(action: Action, user = 'owner', id = String(++i), now = at) {
    s = apply(s, 'owner', user, { id, action }, now)
    return s
  }
  send({ type: 'open', float: 0 })
  return send
}
test('numbered receipts, separate approvals, partial credit against a line and counted cash', () => {
  const send = fixture({ legalName: 'Shop', address: '1 Example Place' })
  const sale = send(cash).sales[0]
  assert.equal(sale.receiptNo, 'R-000001')
  const invoice: Action = { type: 'invoice', sale: sale.id, buyer: 'Customer', address: '12 Place' }
  assert.throws(() => send(invoice, 'alex'), /Owner/)
  assert.equal(send(invoice).books![0].number, 'I-000002')
  assert.throws(() => send(invoice), /existing/)
  const request = send({ type: 'request', sale: sale.id, reason: 'Flat white', amount: 380 }).requests[0].id
  const approved = send({ type: 'resolve', request, status: 'Approved', note: 'Checked' })
  assert.equal(journal(approved).total, 1080)
  const credit: Action = { type: 'credit', request, reference: 'counter-1', method: 'Drawer', shift: '1', line: 1 }
  assert.throws(() => send(credit, 'alex'), /Owner/)
  assert.throws(() => send({ ...credit, shift: 'old' }), /drawer/)
  const paid = send(credit, 'owner', 'c')
  assert.equal(send(credit, 'owner', 'c'), paid)
  assert.throws(() => send({ ...credit, reference: 'duplicate' }), /already recorded/)
  assert.equal(paid.books![0].number, 'C-000003')
  assert.equal(drawer(paid, paid.shifts[0]), 700)
  const book = journal(paid)
  assert.deepEqual([book.total, book.net, book.tax, book.refunds], [700, 642, 58, 380])
  assert.equal(
    book.entries.filter(x => x.account === 'Cash').reduce((n, e) => n + e.debit - e.credit, 0),
    700
  )
  assert.equal(book.details.at(-1)?.name, 'Flat white')
  assert.equal(paid.items[1].stock, 39)
})
test('cent allocation sums to original totals across discounts, zero codes, tips and changing tax settings', () => {
  for (const included of [true, false])
    for (const tipRate of [undefined, 2100])
      for (const discount of [0, 1, 99, 357, 730]) {
        const send = fixture({ included, tipRate })
        const extra = { ...menu[1], tax: 0, taxCode: 'Exempt' }
        send({ type: 'item', item: extra, expected: menu[1] })
        const result = send({
          ...cash,
          basket: { ...basket, discount, tip: 99, lines: [basket.lines[0], { ...extra, qty: 1 }] }
        })
        const sale = result.sales[0]
        const b = journal(result)
        assert.equal(b.net + b.tips + b.tax, b.total)
        assert.equal(b.tax, sale.tax)
        assert.equal(b.bands[1].code, 'Exempt')
        assert.equal(b.tips, tipRate ? 0 : 99)
        assert.deepEqual(saleParts(sale), sale.parts)
        assert.throws(() => creditParts(result, sale, sale.total, 1))
        send({ type: 'settings', settings: { ...result.config, tax: 2000 } })
        for (const amount of [1, sale.total - 1]) {
          const request = send({ type: 'request', sale: sale.id, amount, reason: 'Partial' }).requests[0].id
          const before = send({ type: 'resolve', request, status: 'Resolved', note: 'Checked' })
          if (amount !== 1)
            assert.throws(
              () => send({ type: 'credit', request, method: 'External', reference: 'stale' }),
              /other credits/
            )
          const after = journal(
            send({
              type: 'credit',
              expected: before.books?.[0]?.id,
              request,
              method: 'External',
              reference: 'ref-' + amount
            })
          )
          if (amount !== 1) assert.deepEqual([after.total, after.net, after.tips, after.tax], [0, 0, 0, 0])
        }
      }
})
test('BSV lots recognise only paid sales and never release more units or basis than received', () => {
  const send = fixture()
  const pending = send({
    ...cash,
    tender: 'BSV',
    cash: 280,
    invoice: 'one',
    quote: { expires: at + 10, rate: 5000, source: 'test' }
  })
  const sale = pending.sales[0].id
  assert.equal(lots(pending).length, 0)
  const paid = send({ type: 'accept', sale, txid: 'f'.repeat(64) })
  const total = paid.sales[0].sats
  const first: Action = {
    type: 'disposal',
    sale,
    reference: 'external-1',
    sats: Math.floor(total / 3),
    proceeds: 300,
    fee: 10
  }
  const partial = send(first)
  assert.throws(() => send({ ...first, reference: 'over', sats: total }), /lot balance/)
  const rest = lots(partial)[0]
  const last = send({ ...first, sats: rest.sats, reference: 'external-2', proceeds: 600 })
  assert.equal(lots(last)[0].basis, 0)
  assert.equal(
    journal(last)
      .entries.filter(e => e.account === 'BSV')
      .reduce((n, e) => n + e.debit - e.credit, 0),
    0
  )
  assert.throws(() => send({ type: 'reconcile', reference: 'old', sats: 0, expected: 10 }), /latest/)
  send({ type: 'reconcile', reference: 'bank', sats: 0, expected: 0 })
})
test('close guards, mapped cash movement, drawer variance and correction in next period', () => {
  const send = fixture()
  const sale = send(cash).sales[0]
  const day = '2026-02-01',
    tomorrow = at + 86400000
  const close: Action = { type: 'closeBooks', through: day, expected: sale.id }
  assert.throws(() => send(close, 'owner', 'a', tomorrow), /open shifts/)
  send({ type: 'cash', direction: 'Petty cash', amount: 50, reason: 'Milk' })
  send({ type: 'mapping', accounts: [{ role: 'Cash', name: 'Till', code: '001' }] })
  assert.throws(() => send({ type: 'mapping', accounts: [] }), /changes to account mapping/)
  const counted = send({ type: 'close', count: 1020, note: 'short' })
  assert.throws(() => send(close, 'owner', 'a', tomorrow), /other tills/)
  const closed = send({ ...close, expected: counted.audit[0].id }, 'owner', 'a', tomorrow)
  const j = journal(closed)
  assert.equal(
    j.entries.filter(e => e.code === '001').reduce((n, e) => n + e.debit - e.credit, 0),
    1020
  )
  assert.throws(() => send({ type: 'settings', settings: { ...closed.config, zone: 'America/New_York' } }), /zone/)
  const request = send({ type: 'request', sale: sale.id, amount: 380, reason: 'Drink' }, 'owner', 'b', tomorrow)
    .requests[0].id
  send({ type: 'resolve', request, status: 'Approved', note: 'OK' }, 'owner', 'c', tomorrow)
  const after = send({ type: 'credit', request, reference: 'bank', method: 'External' }, 'owner', 'd', tomorrow)
  assert.deepEqual(journal(after, periodSales(after, 'Custom', day, day).inRange), j)
  assert.equal(journal(after, periodSales(after, 'Today', '', '', tomorrow).inRange).total, -380)
})

import { accountingExport, journalRows, lineRows, taxRows, encodeCSV, layouts } from '../src/pos/exports'
test('adapter preserves stable posting keys, escaped text, dated tax bands and signed numeric credits', () => {
  const send = fixture()
  send(cash)
  const ctx = { owner: 'owner', network: 'testnet', demo: true }
  const before = send({ type: 'cash', direction: 'In', amount: 1, reason: '=BAD()' })
  const range = periodSales(before, 'All sales', '', '', at)
  assert.throws(() => journalRows(accountingExport(before, range, ctx), 'Signed amounts'), /Map/)
  const state = send({
    type: 'mapping',
    accounts: (['Cash', 'Revenue', 'Tax', 'Transfers'] as const).map((role, i) => ({
      role,
      name: role,
      code: '00' + i
    }))
  })
  const data = accountingExport(state, range, ctx)
  assert.ok(data.entries[0].key.startsWith('practice/owner/sale/'))
  assert.equal(data.total, 1080)
  assert.equal(taxRows(data)[1][4], 89)
  assert.equal(lineRows(data).length, 3)
  for (const format of layouts) {
    const rows = journalRows(data, format)
    assert.ok(rows.every(r => r.length === rows[0].length))
    assert.equal(rows.length, data.entries.length + 1)
  }
  assert.equal(encodeCSV([[-0.5, '-0.5', '=SUM(1,2)', 'a"b']]), `"-0.5","'-0.5","'=SUM(1,2)","a""b"`)
  assert.match(encodeCSV(journalRows(data, 'Signed amounts')), /"-9.91"/)
})

import { documentText } from '../src/pos/documents'
import { receiptHTML } from '../src/pos/print'
test('invoice and credit show the original seller, buyer and receipt without reusing sale taxes', () => {
  const send = fixture({ legalName: 'Original seller', address: 'Example road', registration: 'REG' })
  const sale = send(cash).sales[0]
  const invoice = send({ type: 'invoice', sale: sale.id, buyer: '<script>', address: 'Billing address' }).books![0]
  if (invoice.type !== 'invoice') throw Error()
  const text = documentText(sale, invoice, true)
  assert.match(text, /R-000001/)
  assert.match(text, /Original seller/)
  assert.match(text, /Billing address/)
  assert.ok(receiptHTML(sale, text).includes('&lt;script&gt;'))
  const request = send({ type: 'request', sale: sale.id, reason: 'Wrong drink', amount: 380 }).requests[0].id
  send({ type: 'resolve', request, status: 'Approved', note: 'Verified' })
  const credit = send({ type: 'credit', request, reference: 'credit-1', method: 'External', line: 1 }).books![0]
  if (credit.type !== 'credit') throw Error()
  const note = documentText(sale, credit, false, invoice)
  assert.match(note, /Original invoice I-000002/)
  assert.match(note, /Flat white/)
  assert.doesNotMatch(note, /Cappuccino/)
  assert.match(note, /0\.31/)
  assert.doesNotMatch(receiptHTML(sale, note), /0\.89/)
})
