import { test } from 'node:test'
import assert from 'node:assert/strict'
import { diagnostics, inspectShop, rehearsal } from '../src/pos/shopChecks'
import { empty, fresh } from '../src/pos/store'

test('test checkout cannot overwrite a draft or be started on mainnet', () => {
  assert.throws(() => rehearsal('main', empty()), /testnet/)
  const basket = rehearsal('test', empty())
  assert.equal(basket.lines[0].price, 100)
  assert.throws(() => rehearsal('test', basket), /current/)
  assert.throws(() => rehearsal('test', { ...empty(), tab: 'held' }), /current/)
})
test('unreachable store and stale rate do not hide a gateway result or report an unpaired cashier as ready', async () => {
  const c = {
    user: 'merchant',
    owner: 'merchant',
    gateway: 'https://gateway.invalid',
    api: 'https://store.invalid',
    name: 'Cafe'
  }
  const checks = await inspectShop(
    {
      info: async () => ({ ...c, chain: 'test', merchant: c.owner, cashier: { state: 'pending' } }),
      discover: async () => {
        throw Error('offline')
      },
      quote: async () => ({ source: 'rate', rate: 1, expires: Date.now() - 1 }),
      gateway: async <T>() => [{ identity: 'staff', state: 'active' }] as T
    },
    c,
    fresh()
  )
  assert.match(checks.issues.store!, /settings/)
  assert.match(checks.issues.rate!, /expired/)
  assert.doesNotMatch(diagnostics(checks, 'test', false), /https|offline|Cafe|gateway.invalid/)
  const { issues, ...flags } = checks
  assert.deepEqual(flags, { store: false, gateway: true, cashier: false, recovery: false, team: false, quoteUntil: 0 })
})
