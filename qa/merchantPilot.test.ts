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
