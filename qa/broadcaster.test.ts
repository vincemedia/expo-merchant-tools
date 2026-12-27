import { test } from 'node:test'
import assert from 'node:assert/strict'
import { broadcasterUrl, confirmSavedUpdate, requireSeen, transactionStatus, verdict } from '../src/pos/broadcaster'

test('only an exact transaction seen without competition is final for the till', async t => {
  const id = 'a'.repeat(64)
  const base = broadcasterUrl('test', 'https://test.invalid/')
  assert.notEqual(broadcasterUrl('main'), broadcasterUrl('test'))
  for (const url of ['http://test.invalid', 'https://user:test@test.invalid', 'https://example.org?foo'])
    assert.throws(() => broadcasterUrl('test', url))
  let response: Response
  t.mock.method(global, 'fetch', (url: string, init: RequestInit) => {
    assert.equal(url, base + '/tx/' + id)
    assert.equal(init.redirect, 'error')
    return response
  })
  for (const txStatus of ['SEEN_ON_NETWORK', 'SEEN_MULTIPLE_NODES', 'STUMP_PROCESSING', 'MINED', 'IMMUTABLE']) {
    response = Response.json({ txid: id, txStatus, competingTxs: [] })
    requireSeen(await verdict(base, id))
    response = Response.json({ txid: id, txStatus })
    assert.equal(await transactionStatus(base, id), ['MINED', 'IMMUTABLE'].includes(txStatus) ? 'mined' : 'seen')
  }
  for (const txStatus of ['ACCEPTED_BY_NETWORK', 'REJECTED', 'DOUBLE_SPEND_ATTEMPTED', 'PENDING_RETRY', 'UNKNOWN']) {
    response = Response.json({ txid: id, txStatus })
    const state = await verdict(base, id)
    assert.throws(() => requireSeen(state))
  }
  response = Response.json({ txid: id, txStatus: 'MINED', competingTxs: ['b'.repeat(64)] })
  assert.equal(await verdict(base, id), 'conflict')
  response = new Response(null, { status: 404 })
  assert.equal(await verdict(base, id), 'unknown')
  for (const body of [{ txid: 'b'.repeat(64) }, { competingTxs: {} }, { txStatus: null }]) {
    response = Response.json({ txid: id, txStatus: 'MINED', ...body })
    await assert.rejects(verdict(base, id))
  }
})

test('saved updates survive a lost response and never advance on POST alone', async t => {
  const id = 'a'.repeat(64),
    root = 'https://test.invalid'
  const calls: string[] = []
  let responses: (Response | Error)[] = []
  const missing = () => new Response(null, { status: 404 })
  const seen = () => Response.json({ txid: id, txStatus: 'SEEN_ON_NETWORK' })
  const rejected = () => Response.json({ txid: id, txStatus: 'REJECTED' })
  t.mock.method(global, 'fetch', (url: string, opts: RequestInit) => {
    calls.push(opts.method === 'POST' ? String(opts.body) : url)
    const r = responses.shift()
    if (r instanceof Error) throw r
    return r
  })
  const read = root + '/tx/' + id
  responses = [missing(), new Error('lost'), seen()]
  await confirmSavedUpdate(root, id, 'saved')
  assert.deepEqual(calls.splice(0), [read, 'saved', read])
  responses = [missing(), seen(), rejected()]
  await assert.rejects(confirmSavedUpdate(root, id, 'saved'), /owner/)
  assert.deepEqual(calls.splice(0), [read, 'saved', read])
  responses = [seen()]
  await confirmSavedUpdate(root, id, 'saved')
  assert.deepEqual(calls.splice(0), [read])
  responses = [rejected()]
  await assert.rejects(confirmSavedUpdate(root, id, 'saved'), /owner/)
  assert.deepEqual(calls, [read])
})
