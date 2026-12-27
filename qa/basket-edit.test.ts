import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, checkGroups, discounts, empty, eligible, fresh, menu, totals, type Item } from '../src/pos/store'
import { editLine } from '../src/pos/basketEdit'
import { rewardOrder } from '../src/pos/rewards/fulfil'
import { repeatOrder } from '../src/pos/receipts'

const dairy = { name: 'Whole milk', price: 0, preset: true },
  oat = { name: 'Oat', price: 50 }
const item: Item = {
  ...menu[0],
  groups: [
    { name: 'Milk', required: true, multi: false, choices: [dairy, oat] },
    {
      name: 'Flavour',
      required: false,
      multi: true,
      choices: [
        { name: 'Vanilla', price: 20 },
        { name: 'Honey', price: 30 }
      ]
    }
  ]
}
const line = { id: item.id, name: item.name, qty: 3, price: item.price, options: [dairy] }
const original = { ...empty(), lines: [line] }
const special = { ...line, qty: 1, options: [oat], price: 375, unitDiscount: 25, itemNote: 'Extra hot' }
function shop() {
  const s = fresh(undefined, true)
  s.items = [item, ...s.items.slice(1)]
  return apply(s, 'owner', 'owner', { action: { type: 'open', float: 0 }, id: 'open' }, 1)
}
test('split one drink, audit item and order discounts, allocate tax and reprice a repeat', () => {
  const s = shop()
  const basket = { ...editLine(original, 0, special, item, 'split'), discount: 50 }
  assert.equal(original.lines[0].qty, 3)
  assert.deepEqual(
    basket.lines.map(l => l.qty),
    [2, 1]
  )
  assert.equal(discounts(basket), 75)
  assert.equal(totals(basket, s.config).total, 1025)
  const next = apply(
    s,
    'owner',
    'owner',
    { action: { type: 'checkout', basket, tender: 'Cash', cash: 1025 }, id: 'sale' },
    2
  )
  const sale = next.sales[0]
  assert.equal(
    sale.parts!.reduce((sum, p) => sum + p.net + p.tax, 0),
    1025
  )
  assert.equal(next.audit.find(e => e.id === 'sale')?.discount, 75)
  assert.equal(next.items[0].stock, 37)
  assert.equal(sale.lines[1].itemNote, 'Extra hot')
  const again = repeatOrder(sale, next, empty()).basket
  assert.equal(discounts(again), 0)
  assert.equal(again.lines[1].itemNote, undefined)
  assert.equal(totals(again, s.config).total, 1100)
})
test('required groups, single selection, multi selection, unique choices and prices are checked', () => {
  assert.throws(() => eligible(item, { ...line, options: [] }), /Choose Milk/)
  assert.throws(() => eligible(item, { ...line, options: [dairy, oat] }), /only one/)
  assert.throws(() => eligible(item, { ...special, unitDiscount: 0 }), /changed/)
  assert.throws(() => checkGroups({ ...item, options: [oat] }), /Duplicate/)
  assert.throws(
    () => checkGroups({ ...item, groups: [{ ...item.groups![0], choices: [dairy, { ...oat, preset: true }] }] }),
    /default/
  )
  eligible(item, { ...line, options: [dairy, ...item.groups![1].choices], price: 400 })
})
test('duplicated lines stay independent, stock and labelled units stay protected', () => {
  const two = editLine(original, 0, line, item, 'duplicate')
  assert.equal(two.lines.length, 2)
  assert.equal(editLine(two, 0, undefined).lines.length, 1)
  assert.throws(() => editLine(original, 0, line, { ...item, stock: 5 }, 'duplicate'), /stock/)
  const tagged = {
    ...line,
    qty: 1,
    passport: { resolver: 'id.gs1.org' as const, gtin: '09506000134352', serial: 'xyz' }
  }
  assert.throws(() => editLine({ ...empty(), lines: [tagged] }, 0, tagged, item, 'duplicate'), /serial/)
})
test('free products include a valid no-cost required choice and consume a single unit', () => {
  const s = shop()
  const order = rewardOrder(s, { txid: 'a'.repeat(64), reward: item.id })
  const next = apply(s, 'owner', 'owner', order, 2)
  assert.equal(next.sales[0].total, 0)
  assert.equal(next.sales[0].lines[0].options![0].name, dairy.name)
  assert.equal(next.items[0].stock, 39)
  assert.throws(
    () =>
      apply(
        s,
        'owner',
        'owner',
        {
          id: 'change',
          action: { type: 'item', expected: item, item: { ...item, groups: [{ ...item.groups![0], choices: [oat] }] } }
        },
        2
      ),
    /no-cost/
  )
})
