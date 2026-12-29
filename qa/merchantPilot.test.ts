import test from 'node:test'
import assert from 'node:assert/strict'
import { apply, fresh, type Sale } from '../src/pos/store'
import { matchesMode, publicTrials, instructions } from '../src/pos/compatibility'

const paid = {
  id: 'a',
  at: 10,
  paid: true,
  tender: 'BSV',
  invoice: 'inv',
  txid: 'f'.repeat(64),
  sats: 100,
  total: 120,
  cash: 0,
  user: 'owner',
  shift: 'start'
} as Sale
test('wallet evidence requires an owner, live store and matching paid BSV receipt, never exposes the receipt', () => {
  const s = fresh()
  const record = {
    id: 'register',
    action: {
      type: 'walletTrial' as const,
      sale: 'a',
      wallet: 'Browser',
      version: '1.2',
      route: 'Payment link' as const,
      loyalty: false,
      network: 'test' as const
    }
  }
  s.staff.cashier = 'Alex'
  for (const sale of [
    { ...paid, paid: false },
    { ...paid, tender: 'Cash' as const },
    { ...paid, txid: undefined }
  ]) {
    assert.throws(() => apply({ ...s, sales: [sale] }, 'owner', 'owner', record, 50))
  }
  s.sales = [paid]
  assert.throws(() => apply(s, 'owner', 'cashier', record, 50))
  assert.throws(() => apply(s, 'owner', 'owner', record, 50, true))
  const next = apply(s, 'owner', 'owner', record, 50)
  assert.deepEqual(publicTrials(next.walletTrials!, 'main'), [])
  assert.deepEqual(publicTrials(next.walletTrials!, 'test'), [
    { wallet: 'Browser', version: '1.2', route: 'Payment link', loyalty: false, network: 'test', date: '1970-01-01' }
  ])
  assert.deepEqual(
    apply(next, 'owner', 'owner', { id: 'remove', action: { type: 'removeTrial', sale: 'a' } }, 60).walletTrials,
    []
  )
})
test('rehearsal credit stays with the right location and checkout route', () => {
  const terminal = { ...paid, payment: { locationId: 'shop' } }
  assert.ok(matchesMode(paid, {}))
  assert.ok(!matchesMode(paid, { mode: 'Payment terminal' }))
  assert.ok(matchesMode(terminal, { mode: 'Payment terminal', location: 'shop' }))
  assert.ok(!matchesMode(terminal, { mode: 'Integrated checkout', location: 'shop' }))
  assert.ok(!matchesMode(terminal, { mode: 'Payment terminal', location: 'other' }))
  assert.match(instructions('BSV Browser', 'Payment link'), /inside BSV Browser/)
  assert.match(instructions('BSV Desktop', 'Payment link'), /Unlock/)
  assert.match(instructions('Other', 'Two-way QR'), /signed response/)
})

import { terminalActivity, paymentRows } from '../src/pos/terminalActivity'
test('terminal day follows the shop clock and keeps unresolved older payments visible', () => {
  const s = fresh(),
    now = Date.parse('2026-03-10T00:30Z')
  s.config.zone = 'America/New_York'
  const row = { ...paid, config: s.config, payment: { locationId: 'shop', registerReference: 'A1' }, at: now - 3600000 }
  s.sales = [
    row,
    { ...row, at: now, user: 'second', id: 'b', payment: { locationId: 'shop', externalOrderId: 'Order' } },
    { ...row, id: 'c', at: now - 86400000 },
    { ...row, id: 'd', payment: { locationId: 'other' } },
    { ...row, id: 'e', at: now - 86400000, paid: false },
    { ...row, id: 'f', payment: undefined }
  ]
  const all = terminalActivity(s, 'shop', undefined, now)
  assert.equal(all.today, '2026-03-09')
  assert.equal(all.total, 240)
  assert.equal(all.sats, 200)
  assert.deepEqual(
    all.pending.map(x => x.id),
    ['e']
  )
  assert.deepEqual(
    paymentRows(all.paid)
      .slice(1)
      .map(row => row[2]),
    ['Order', 'A1']
  )
  assert.equal(terminalActivity(s, 'shop', 'owner', now).total, 120)
})

import { registerMatch, RegisterConflict } from '../src/pos/terminalActivity'
import { empty } from '../src/pos/store'
test('a keyed reference cannot bypass prior payment review or override an unfinished invoice', () => {
  const s = apply(fresh(), 'owner', 'owner', { id: 'start', action: { type: 'open', float: 0 } }, 20)
  const row = { ...paid, config: s.config, payment: { locationId: 'north', registerReference: 'Shop-123' } }
  s.sales = [row]
  assert.equal(registerMatch(s, 'north', ' shop-123 ', 120, 25), row)
  assert.equal(registerMatch(s, 'south', 'Shop-123', 120, 25), undefined)
  assert.equal(registerMatch(s, 'north', 'Shop-123', 121, 25), undefined)
  assert.equal(registerMatch(s, 'north', 'Shop-123', 120, 86400001), undefined)
  assert.equal(registerMatch(s, 'north', '', 120, 25), undefined)
  const request = (duplicateOf?: string) =>
    apply(
      s,
      'owner',
      'owner',
      {
        id: 'next',
        action: {
          type: 'checkout',
          basket: {
            ...empty(),
            payment: { ...row.payment, duplicateOf },
            lines: [{ id: 'custom', name: 'External', qty: 1, price: 120 }]
          },
          cash: 0,
          tender: 'BSV',
          invoice: 'next',
          quote: { rate: 5000, expires: 1000, source: 'lab' }
        }
      },
      30
    )
  assert.throws(() => request(), RegisterConflict)
  assert.throws(() => request('stale'), RegisterConflict)
  assert.match(request('a').audit[0].detail, /different order confirmed against a/)
  s.sales.push({ ...row, id: 'other', at: 26 })
  assert.throws(() => request('a'), RegisterConflict)
  s.sales.push({ ...row, id: 'pending', paid: false, user: 'another', total: 999 })
  assert.throws(() => request('other'), /unfinished payment/)
})
