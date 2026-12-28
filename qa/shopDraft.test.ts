import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, fresh, totals, empty } from '../src/pos/store'
import { draftItems, draftSettings, readShopDraft, validateDraft } from '../src/pos/shopDraft'

const tea = { name: 'Tea', category: 'Drinks', price: '3.50', stock: 8 }
const input = {
  version: 1,
  name: 'Daylight',
  currency: 'GBP',
  taxPercent: '8.25',
  included: false,
  footer: 'Thank you',
  products: [tea]
}
test('shop draft round-trips into a standalone shop, preserves stock and uses till pricing', () => {
  const d = readShopDraft('```json\n' + JSON.stringify(input) + '\n```')
  const cfg = draftSettings(d)
  const store = fresh(cfg)
  const items = draftItems(d, cfg, [], () => 'tea')
  assert.equal(store.items.length, 0)
  const cmd = { id: 'a'.repeat(32), action: { type: 'import' as const, items } }
  const next = apply(store, 'owner', 'owner', cmd, Date.now())
  assert.equal(next.items[0].stock, 8)
  assert.equal(totals({ ...empty(), lines: [{ ...items[0], qty: 2 }] }, cfg).total, 758)
  assert.throws(() => draftItems(d, cfg, next.items, () => 'other'))
  assert.throws(() => draftItems(d, { ...cfg, currency: 'EUR' }, [], () => 'other'))
  assert.throws(() => draftItems(d, { ...cfg, included: true }, [], () => 'other'))
  assert.throws(() => apply(store, 'owner', 'other', cmd, Date.now()))
})
test('untrusted drafts reject unexpected fields, ambiguous prices, duplicate names and excessive data', () => {
  for (const patch of [
    { network: 'main' },
    { version: 2 },
    { name: 'Store\nName' },
    { taxPercent: '-1' },
    { currency: 'XYZ' },
    { products: [tea, { ...tea, name: ' TEA ' }] },
    { products: [{ ...tea, stock: 1.2 }] },
    { products: [{ ...tea, price: '1.234' }] },
    { products: [{ ...tea, price: '0' }] },
    { products: [{ ...tea, url: 'https://example.com' }] },
    { products: [] },
    { products: Array(41).fill(tea) }
  ])
    assert.throws(() => validateDraft({ ...input, ...patch }))
  assert.throws(() => readShopDraft(' '.repeat(65000)))
  assert.throws(() => readShopDraft('broken'))
})
