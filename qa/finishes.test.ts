import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, defaults, fresh, command } from '../src/pos/store'
import { finishName, finishNames, loyaltyColors } from '../src/pos/rewards/finish'
import { art, hash } from '../src/pos/rewards/token'

const card = {
  shop: 'Caffeine Corner',
  title: 'Roast Rewards',
  reward: 'Cappuccino',
  color: '#145ae0',
  goal: 10,
  serial: '1234567890'
}

test('a new shop and restored Blue programme use Black, with five issuer choices', () => {
  let s = fresh(defaults, true)
  assert.equal(s.program.color, 'Black')
  assert.deepEqual(Object.keys(loyaltyColors), ['Black', 'Forest', 'Plum', 'Oxblood', 'Bronze'])
  assert.equal(new Set(Object.values(loyaltyColors)).size, 5)
  assert.equal(finishName('Blue'), 'Black')
  for (const color of [...finishNames, 'Blue']) {
    const input = { id: 'save' + color, action: { ...s.program, color } }
    s = apply(s, 'owner', 'owner', command.parse(input), Date.now())
    assert.equal(s.program.color, finishName(color))
  }
  assert.equal(command.safeParse({ id: 'invalid', action: { ...s.program, color: 'Custom' } }).success, false)
})

test('old card scripts still reconstruct, new cards embed the chosen metal and count points', () => {
  assert.equal(hash(art({ ...card, v: 2 }, 2)), '50405df7f2632a6b39f3f087d11f80cad21da3ae4471a853e21257ffc94d98f3')
  for (const color of Object.values(loyaltyColors)) {
    const c = { ...card, color, finish: 'metal-v1' as const }
    for (const svg of [art(c), art(c, 2)]) {
      assert.ok(svg.includes('fill="' + color + '"'))
      assert.match(svg, /<linearGradient/)
      assert.doesNotMatch(svg, /stamps|145ae0/)
    }
    assert.match(art(c, 1), /1 point ·/)
    assert.match(art(c, 2), /2 points ·/)
  }
})
