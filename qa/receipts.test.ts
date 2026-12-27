import { test } from 'node:test'
import assert from 'node:assert/strict'
import { receiptPrefix, receiptFor, searchSales } from '../src/pos/receipts'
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
