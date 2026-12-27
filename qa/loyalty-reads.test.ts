import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Transaction, P2PKH, PrivateKey } from '@bsv/sdk'
import { get, lookup } from '../src/pos/rewards/chain'

test('card reads recover from a temporary rate limit and do not infer ownership from an outage', async t => {
  const tx = new Transaction()
  tx.addOutput({ satoshis: 1, lockingScript: new P2PKH().lock(PrivateKey.fromRandom().toAddress()) })
  const api = lookup('test'),
    coin = { tx, index: 0 }
  const fetcher = t.mock.method(
    global,
    'fetch',
    async () => new Response(null, { status: 429, headers: { 'Retry-After': '60' } })
  )
  fetcher.mock.mockImplementationOnce(async () => new Response(null, { status: 429 }))
  fetcher.mock.mockImplementationOnce(
    async () =>
      Response.json([
        { utxo: { txid: tx.id('hex'), vout: 0 }, error: '', spentIn: { txid: 'f'.repeat(64), status: 'Mined' } }
      ]),
    1
  )
  await assert.rejects(api.unspent(coin), /spent/)
  assert.equal(fetcher.mock.calls.length, 2)
  await assert.rejects(api.unspent(coin), /busy/)
  assert.equal(fetcher.mock.calls.length, 3)
  await assert.rejects(get('https://example.test/tx', { method: 'POST' }), /unavailable/)
  assert.equal(fetcher.mock.calls.length, 4)
})
