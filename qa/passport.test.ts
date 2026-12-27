import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readLabel, catalogueCode, sameBarcode, verificationLink } from '../src/pos/passport'
import { apply, fresh, menu, empty, type Action } from '../src/pos/store'
const gtin = '09522156492290'
const link = 'https://dpp.bsvblockchain.tech/passport/01/' + gtin + '/21/792B7797E3D8'
const passport = readLabel(link)
test('DPP label match checks GTIN, exact serial and resolver without following the QR', () => {
  assert.equal(passport.serial, '792B7797E3D8')
  assert.equal(catalogueCode(link), gtin)
  assert.ok(sameBarcode(gtin.slice(1), gtin))
  assert.equal(readLabel('/01/' + gtin + '/21/00ab%2F9').serial, '00ab/9')
  assert.equal(readLabel('https://id.gs1.org/01/' + gtin).serial, undefined)
  const verify = new URL(verificationLink(readLabel(link + '?track=123')))
  assert.equal(verify.origin, 'https://dpp.bsvb.net')
  assert.equal(verify.searchParams.get('link'), 'https://dpp.bsvblockchain.tech/01/' + gtin + '/21/792B7797E3D8')
  for (const v of [
    link.replace('2290', '2291'),
    link.replace('https', 'http'),
    link.replace('.tech', '.tech.bad'),
    link + '/21/X',
    link + '%00',
    link + '%ZZ',
    link.replace('792B7797E3D8', '%2e%2e'),
    link + '%E2%80%AE',
    'bsvpos1:example'
  ])
    assert.throws(() => readLabel(v))
})
test('one serial per item across holds and sales, including equivalent resolver links', () => {
  let s = fresh(),
    seq = 0
  const send = (action: Action) => (s = apply(s, 'owner', 'owner', { id: String(++seq), action }, 100))
  const item = { ...menu[0], barcode: gtin.slice(1) }
  send({ type: 'item', item })
  assert.throws(() => send({ type: 'item', item: { ...menu[1], barcode: gtin } }))
  send({ type: 'open', float: 0 })
  const line = { ...item, qty: 1, passport },
    basket = { ...empty(), lines: [line] }
  const pay: Action = { type: 'checkout', basket, tender: 'Cash', cash: item.price }
  assert.throws(() => send({ ...pay, basket: { ...basket, lines: [{ ...line, qty: 2 }] }, cash: 700 }), /Serial/)
  assert.throws(() => send({ ...pay, basket: { ...basket, lines: [{ ...line, id: 'custom' }] } }), /Product code/)
  assert.throws(() => send({ ...pay, basket: { ...basket, lines: [line, line] }, cash: 700 }), /Serial/)
  const tab = send({ type: 'hold', name: 'Pickup', basket }).tabs[0].id
  assert.throws(() => send(pay), /Serial/)
  send({ ...pay, basket: { ...basket, tab } })
  assert.equal(s.sales[0].lines[0].passport?.serial, passport.serial)
  assert.throws(
    () =>
      send({
        ...pay,
        basket: { ...basket, lines: [{ ...line, passport: readLabel('01/' + gtin + '/21/' + passport.serial) }] }
      }),
    /Serial/
  )
  assert.equal(s.items[0].stock, 39)
})
test('a voided hold and a cancelled BSV invoice release their unit for resale', () => {
  let s = fresh(),
    seq = 0
  const send = (action: Action) => (s = apply(s, 'owner', 'owner', { id: String(++seq), action }, 100))
  const item = { ...menu[0], barcode: gtin }
  send({ type: 'item', item })
  send({ type: 'open', float: 0 })
  const basket = { ...empty(), lines: [{ ...item, qty: 1, passport }] }
  const tab = send({ type: 'hold', name: 'Pickup', basket }).tabs[0].id
  send({ type: 'void', basket: { ...basket, tab }, reason: 'No pickup' })
  const sale = send({
    type: 'checkout',
    tender: 'BSV',
    basket,
    cash: 0,
    quote: { rate: 5000, expires: 200, source: 'fixture' },
    invoice: 'sample'
  }).sales[0].id
  assert.throws(() => send({ type: 'hold', name: 'Reserved', basket }), /Serial/)
  send({ type: 'cancel', sale })
  assert.equal(s.items[0].stock, item.stock)
  send({ type: 'checkout', tender: 'Cash', basket, cash: item.price })
  assert.equal(s.items[0].stock, item.stock - 1)
})
