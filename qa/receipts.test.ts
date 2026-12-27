import { test } from 'node:test'
import assert from 'node:assert/strict'
import { receiptPrefix, receiptFor, searchSales, repeatOrder } from '../src/pos/receipts'
import { apply, fresh, empty, menu } from '../src/pos/store'
import QRCode from 'qrcode'

test('QR lookup uses an exact visible paid sale from this shop, network and mode', () => {
  let s = fresh(undefined, true)
  const prefix = receiptPrefix('owner', 'test', true)
  s = apply(s, 'owner', 'owner', { id: 'shift', action: { type: 'open', float: 0 } }, 0, true)
  const id = 'a'.repeat(32)
  s = apply(
    s,
    'owner',
    'owner',
    {
      id,
      action: {
        type: 'checkout',
        basket: { ...empty(), lines: [{ ...menu[0], qty: 1 }] },
        tender: 'BSV',
        cash: 150,
        invoice: 'one',
        quote: { rate: 5000, source: 'demo', expires: 300 }
      }
    },
    1,
    true
  )
  const code = prefix + id
  QRCode.create(code, { errorCorrectionLevel: 'H' })
  assert.equal(receiptFor(s.sales, prefix, code), undefined)
  assert.equal(searchSales(s, '', 'Pending', prefix).length, 1)
  s = apply(s, 'owner', 'owner', { id: 'pay', action: { type: 'accept', sale: id, txid: 'b'.repeat(64) } }, 2, true)
  assert.equal(receiptFor(s.sales, prefix, code)?.id, id)
  assert.equal(receiptFor([], prefix, code), undefined)
  for (const value of [
    receiptPrefix('other', 'test', true) + id,
    receiptPrefix('owner', 'main', false) + id,
    code + '?',
    code.slice(0, -1),
    'bsvpos1:' + id
  ]) {
    assert.equal(receiptFor(s.sales, prefix, value), undefined)
  }
  assert.notEqual(receiptPrefix('owner', 'main', false), receiptPrefix('owner', 'test', false))
  for (const f of ['Paid', 'Cash', 'BSV', 'Split', 'All sales'] as const)
    assert.equal(searchSales(s, 'cappuccino', f, prefix).length, 1)
  assert.equal(searchSales(s, code, 'Paid', prefix)[0].id, id)
  assert.equal(searchSales(s, '', 'Pending', prefix).length, 0)
  assert.equal(searchSales(s, '', 'Refund requested', prefix).length, 0)
  s = apply(
    s,
    'owner',
    'owner',
    { id: 'refund', action: { type: 'request', sale: id, amount: 10, reason: 'demo' } },
    3,
    true
  )
  assert.equal(searchSales(s, '', 'Refund requested', prefix)[0].id, id)
})

test('repeat an order at current prices without reusing discounts, tips, tender or unit identity', () => {
  const s = fresh(undefined, true)
  const line = { id: menu[0].id, price: 350, name: menu[0].name, qty: 1 }
  const basket = { ...empty(), lines: [line, line], discount: 50, tip: 100 }
  const started = apply(s, 'owner', 'owner', { id: 'start', action: { type: 'open', float: 0 } }, 0)
  const sale = apply(
    started,
    'owner',
    'owner',
    { id: 'sale', action: { type: 'checkout', basket, tender: 'Cash', cash: 1000 } },
    1
  ).sales[0]
  const store = { ...s, items: [{ ...menu[0], price: 400, name: 'Large coffee' }] }
  const draft = repeatOrder(sale, store, empty())
  assert.deepEqual(draft.basket, { ...empty(), lines: [{ id: line.id, name: 'Large coffee', price: 400, qty: 2 }] })
  assert.equal(draft.summary.total, 800)
  assert.equal(sale.total, 750)
  assert.throws(() => repeatOrder(sale, store, basket), /finish/)
  assert.throws(() => repeatOrder({ ...sale, paid: false }, store, empty()), /paid/)
  assert.throws(() => repeatOrder(sale, { ...store, items: [] }, empty()), /catalogue/)
  assert.throws(() => repeatOrder(sale, { ...store, items: [{ ...menu[0], stock: 1 }] }, empty()), /2 needed/)
  assert.throws(() => repeatOrder({ ...sale, lines: [{ ...line, id: 'custom' }] }, store, empty()), /custom/)
  assert.throws(
    () =>
      repeatOrder(
        { ...sale, lines: [{ ...line, passport: { gtin: '09522156492290', resolver: 'id.gs1.org', serial: '01' } }] },
        store,
        empty()
      ),
    /fresh labels/
  )
})
