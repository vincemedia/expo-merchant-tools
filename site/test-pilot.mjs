import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { score } from '../scripts/score-pilot.mjs'
const header = readFileSync('docs/pilot-sessions.csv', 'utf8')
const rows = Array.from({ length: 10 }, (_, i) => [
  i + 1,
  i < 5 ? 'ios' : 'android',
  i % 2 ? 'manual' : 'ai',
  300,
  60,
  600,
  'yes',
  0
])
const csv = (r = rows) => header + r.map(row => row.join(',')).join('\n')
assert.equal(score(csv()).pass, true)
for (const field of [3, 4, 5]) {
  const slow = structuredClone(rows)
  slow[0][field]++
  assert.equal(score(csv(slow)).pass, true)
  slow[1][field] = ''
  assert.equal(score(csv(slow)).pass, false)
}
for (const [field, value] of [
  [6, 'no'],
  [7, 1],
  [1, 'android'],
  [2, 'manual']
]) {
  const bad = structuredClone(rows)
  bad[0][field] = value
  assert.equal(score(csv(bad)).pass, false)
}
assert.throws(() => score(header))
assert.throws(() => score(csv().replace('1,ios', '2,ios')))
assert.throws(() => score(csv().replace(',300,', ',-1,')))
console.log('Verified pilot thresholds, missing results and mandatory safety checks')
