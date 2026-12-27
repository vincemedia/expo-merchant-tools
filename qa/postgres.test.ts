import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { sign, randomId, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { defaults, empty, menu, type Action, type Store } from '../src/pos/store'
test(
  'two clients race for final stock, replay and denied access',
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
    const w = new ProtoWallet(PrivateKey.fromRandom()),
      other = new ProtoWallet(PrivateKey.fromRandom())
    const owner = (await w.getPublicKey({ identityKey: true })).publicKey,
      key = (await other.getPublicKey({ identityKey: true })).publicKey
    process.env.MERCHANT_ID = owner
    process.env.BSV_NETWORK = 'testnet'
    const { service } = await import('../server/service'),
      { client } = await import('../server/db')
    async function call(action?: Action, who = w, id = randomId()) {
      const req = await sign(who, {
        version: 1,
        method: 'mt.store',
        time: Date.now(),
        nonce: randomId(),
        body: { owner, chain: 'test', command: action ? { id, action } : undefined }
      } as Rpc)
      return (await service(req)) as Store
    }
    try {
      await call({ type: 'settings', settings: defaults })
      await call({ type: 'item', item: { ...menu[0], stock: 1 } })
      await assert.rejects(call(undefined, other))
      await call({ type: 'staff', key, name: 'Ella', active: true })
      await call({ type: 'open', float: 0 }, other)
      await call({ type: 'open', float: 0 })
      const a: Action = {
        type: 'checkout',
        tender: 'Cash',
        cash: 350,
        basket: { ...empty(), lines: [{ ...menu[0], qty: 1 }] }
      }
      const results = await Promise.allSettled([call(a, w, 'one'), call(a, other, 'two')])
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
      const s = await call()
      assert.equal(s.items[0].stock, 0)
      assert.equal(s.sales.length, 1)
      const replay = await call(a, s.sales[0].user === owner ? w : other, s.sales[0].id)
      assert.equal(replay.sales.length, 1)
      await assert.rejects(call({ type: 'item', item: menu[1] }, other))
    } finally {
      await client.end()
    }
  }
)
