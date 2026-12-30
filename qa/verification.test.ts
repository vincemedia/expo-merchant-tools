import { test } from 'node:test'
import assert from 'node:assert/strict'
import { confirmed, paymentEvidence, paymentHealth, verification } from '../server/verification'
import { transactionStatus } from '../src/pos/broadcaster'

test('store verification preserves explicit negative results and the issued policy', async t => {
  const id = 'a'.repeat(64)
  const original = process.env
  process.env = {
    ...original,
    BSV_BROADCASTER_URL: 'https://first.invalid',
    BSV_SECOND_BROADCASTER_URL: '',
    BSV_VERIFICATION: 'network'
  }
  t.after(() => {
    process.env = original
  })
  const seen = 'SEEN_ON_NETWORK'
  let first = seen,
    second = seen
  const calls: string[] = []
  t.mock.method(global, 'fetch', async (url: string) => {
    calls.push(url)
    const status = url.startsWith('https://first.invalid/') ? first : second
    if (status === 'offline') throw Error('timeout')
    if (status === 'missing') return new Response(null, { status: 404 })
    if (status === 'busy') return new Response(null, { status: 503 })
    if (url.endsWith('/health')) return Response.json({ healthy: true })
    return Response.json({
      txid: status === 'wrong' ? 'b'.repeat(64) : id,
      txStatus: status,
      competingTxs: status === 'conflict' ? ['c'.repeat(64)] : []
    })
  })
  const check = () => paymentEvidence('test', id)
  assert.equal(await check(), 'verified')
  assert.deepEqual(calls, ['https://first.invalid/tx/' + id])
  process.env.BSV_VERIFICATION = 'dual'
  assert.throws(() => verification('test'))
  process.env.BSV_SECOND_BROADCASTER_URL = 'https://first.invalid/other'
  assert.throws(() => verification('test'))
  process.env.BSV_SECOND_BROADCASTER_URL = 'https://second.invalid'
  assert.equal(await check(), 'dual_verified')
  first = 'offline'
  assert.equal(await check(), 'awaiting_dual')
  assert.equal(await paymentHealth('test'), false)
  process.env.BSV_VERIFICATION = 'network'
  assert.equal(await paymentHealth('test'), true)
  assert.equal(await paymentEvidence('test', id, 'dual'), 'awaiting_dual')
  for (first of ['offline', 'missing', 'busy']) assert.equal(await check(), 'backup_verified')
  await assert.rejects(transactionStatus('https://first.invalid', id))
  for (first of ['ACCEPTED_BY_NETWORK', 'wrong', 'conflict', 'REJECTED', 'DOUBLE_SPEND_ATTEMPTED'])
    assert.equal(confirmed(await check()), false, first)
  first = seen
  for (second of ['wrong', 'conflict', 'REJECTED']) assert.equal(confirmed(await check()), false, second)
  second = 'missing'
  assert.equal(await paymentEvidence('test', id, 'multiple'), 'awaiting_multiple')
  process.env.BSV_VERIFICATION = 'multiple'
  assert.equal(await check(), 'awaiting_multiple')
  for (first of ['SEEN_MULTIPLE_NODES', 'MINED', 'IMMUTABLE']) assert.equal(await check(), 'verified')
  process.env.BSV_VERIFICATION = 'other'
  assert.throws(() => verification('test'))
})
