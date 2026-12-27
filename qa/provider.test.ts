import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import { settlementProvider } from '../packages/accounting/provider'
import type { Payment } from '../packages/payments'
test('read-only provider rejects mismatched, oversized and unavailable responses and keeps missing proceeds pending', async () => {
  const p = {
    id: randomUUID(),
    network: 'test',
    txid: 'a'.repeat(64),
    sats: 50,
    status: 'accepted',
    currency: 'EUR'
  } as Payment
  const data = {
    paymentId: p.id,
    txid: p.txid,
    sats: 50,
    currency: 'EUR',
    reference: 'bank-7',
    gross: 100,
    fee: 2,
    net: 98,
    at: 1
  }
  const token = randomUUID()
  let response = Response.json(data)
  const provider = settlementProvider('https://provider.invalid', token, 'test', async (url, init) => {
    assert.equal(url, 'https://provider.invalid/v1/settlements/test/' + p.id)
    assert.equal(init?.redirect, 'error')
    assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer ' + token)
    return response
  })
  assert.deepEqual(await provider.lookup(p), data)
  await assert.rejects(provider.lookup({ ...p, network: 'main' }))
  for (response of [
    Response.json({ ...data, fee: 1 }),
    Response.json({ ...data, sats: 51 }),
    new Response('x'.repeat(9000)),
    new Response(null, { status: 500 })
  ])
    await assert.rejects(provider.lookup(p))
  response = new Response(null, { status: 404 })
  assert.equal(await provider.lookup(p), undefined)
  assert.throws(() => settlementProvider('http://provider.invalid', token, 'main'))
})
