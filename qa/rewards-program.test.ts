import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fresh, apply, type Action } from '../src/pos/store'
import { matchingReward, stampAward, tiers, voucherID, voucherStatus } from '../src/pos/rewards/program'
import { createClaim, readClaim } from '../src/pos/rewards/claim'
const code = '1234-abcd-0000-1234-EF12'
const serial = '1'.repeat(32)
const digest = voucherID(code)
function shop() {
  let state = fresh(undefined, true),
    i = 0
  function send(action: Action, user = 'owner', id = 'cmd' + ++i, now = 1000) {
    state = apply(state, 'owner', user, { action, id }, now, true)
    return state
  }
  return {
    send,
    get s() {
      return state
    }
  }
}
test('product reward tiers stay ordered, distinct and owner controlled', () => {
  const { send, s } = shop()
  const p = {
    ...s.program,
    goal: 1300,
    extras: [
      { goal: 175, reward: 'p1' },
      { goal: 850, reward: 'p2' }
    ]
  }
  const next = send(p)
  assert.equal(stampAward({ ...next.program, perStep: 3 }, { total: 1499, tip: 500 }), 3)
  assert.equal(stampAward(next.program, { total: 1500, tip: 500 }), 2)
  assert.throws(() => send({ ...p, perStep: 0 }))
  assert.throws(() => send({ ...p, perStep: 101 }))
  assert.deepEqual(
    tiers(next.program).map(t => t.goal),
    [175, 850, 1300]
  )
  assert.equal(matchingReward(next, { goal: 850, reward: 'Espresso' }).reward, 'p2')
  assert.throws(() => matchingReward(next, { goal: 175, reward: 'Espresso' }))
  assert.throws(() => send({ ...p, reward: 'p1' }))
  assert.throws(() => send({ ...p, goal: 0 }))
  assert.throws(() => send({ ...p, goal: 100000 }))
  assert.throws(() => send(p, 'staff'))
  const request = createClaim({
    goal: 1300,
    reward: 'Cappuccino',
    serial,
    network: 'test',
    nonce: serial,
    tip: 'b'.repeat(64),
    expires: Date.now() + 150000
  })
  assert.deepEqual(readClaim(request.fragment, ''), request)
  const profile = createClaim({ ...request, reward: 'Private profile', goal: 0 })
  assert.deepEqual(readClaim(profile.fragment, ''), profile)
  assert.throws(() => readClaim(profile.fragment.replace('p1.', 'r1.'), ''))
})
test('voucher code is secret, one-use across tills, stock and zero receipt are atomic', () => {
  const a = shop()
  const issue: Action = { type: 'issueVoucher', digest, reward: 'p1', serial, days: 2 }
  const use: Action = { type: 'useVoucher', serial, code }
  const staff = '02' + 'b'.repeat(64)
  a.send({ type: 'staff', key: staff, name: 'Sam', active: true })
  a.send({ type: 'open', float: 0 }, staff)
  a.send({ type: 'open', float: 0 })
  assert.throws(() => a.send(issue, staff))
  a.send(issue)
  assert.throws(() => a.send({ ...use, serial: undefined }))
  assert.throws(() => a.send({ ...use, code: '1'.repeat(20) }))
  assert.throws(() => a.send({ type: 'cancelVoucher', digest }, staff))
  const stock = a.s.items[1].stock
  const result = a.send({ ...use, code: 'mt-voucher:' + code.toLowerCase() }, staff, 'once')
  assert.equal(result.sales[0].total, 0)
  assert.equal(result.sales[0].paid, true)
  assert.equal(result.items[1].stock, stock - 1)
  assert.equal(voucherStatus(result.vouchers![0]), 'Used')
  assert.equal(JSON.stringify(result).includes('1234abcd'), false)
  assert.equal(a.send(use, staff, 'once').sales.length, 1)
  assert.throws(() => a.send(use))
  assert.throws(() => a.send(issue))
})
test('expired, cancelled or unavailable vouchers cannot be spent', () => {
  const a = shop()
  const issue: Action = { type: 'issueVoucher', digest, reward: 'p1', days: 1 }
  const use: Action = { type: 'useVoucher', code }
  a.send(issue)
  assert.throws(() => a.send(use))
  a.send({ type: 'open', float: 0 })
  assert.throws(() => a.send(use, 'owner', 'late', 86401000))
  a.s.items[1].stock = 0
  assert.throws(() => a.send(use))
  assert.equal(a.s.vouchers![0].used, undefined)
  a.send({ type: 'cancelVoucher', digest })
  assert.throws(() => a.send(use))
  assert.equal(a.s.sales.length, 0)
})

import { walletIdentity, identityTarget } from '../src/pos/rewards/identity'
import { contactAddLinkFor } from '@bsv/expo-wallet-toolbox/core/identity/contactLink'
test('wallet scans accept Desktop and Browser identifiers, never payment or pairing links', () => {
  const id = '0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798'
  const link = contactAddLinkFor(id)
  for (const value of [id, ' ' + id.toUpperCase() + ' ', link, link.replace('wallet', 'browser')])
    assert.equal(walletIdentity(value), id)
  for (const value of [
    id.slice(1),
    '02' + 'ff'.repeat(32),
    'bitcoin:' + id,
    link + '&identityKey=' + id,
    'https://x/?identityKey=' + id,
    'bsv-wallet://pair?identityKey=' + id
  ])
    assert.throws(() => walletIdentity(value), /public identity/)
  assert.equal(identityTarget('main', 'shop', link), identityTarget('main', 'shop', id))
  assert.notEqual(identityTarget('main', 'shop', id), identityTarget('test', 'shop', id))
  assert.notEqual(identityTarget('main', 'shop', id), identityTarget('main', 'other', id))
})
