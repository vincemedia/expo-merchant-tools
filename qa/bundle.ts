import { createServer } from 'node:http'
import assert from 'node:assert/strict'
import { ProtoWallet, PrivateKey } from '@bsv/sdk'
import { randomId, sign, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { defaults } from '../src/pos/store'
async function main() {
  assert.ok(process.env.TEST_DATABASE_URL, 'Use a disposable TEST_DATABASE_URL')
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
  const wallet = new ProtoWallet(PrivateKey.fromRandom())
  const owner = (await wallet.getPublicKey({ identityKey: true })).publicKey
  process.env.BSV_NETWORK = 'testnet'
  process.env.MERCHANT_ID = owner
  const server = createServer(require('../api/store.js'))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const addr = server.address()
    assert.ok(addr && typeof addr === 'object')
    const url = 'http://127.0.0.1:' + addr.port + '/api/store'
    const body = JSON.stringify(
      await sign(wallet, {
        method: 'mt.setup',
        nonce: randomId(),
        time: Date.now(),
        version: 1,
        body: { chain: 'test', owner, command: { id: randomId(), action: { type: 'settings', settings: defaults } } }
      } as Rpc)
    )
    const send = () => fetch(url, { method: 'POST', body, headers: { 'Content-Type': 'application/json' } })
    const result = await send()
    assert.equal(result.status, 200)
    assert.match(result.headers.get('x-request-id') || '', /^[a-f0-9-]{36}$/)
    const probe = await fetch(url, { method: 'HEAD' })
    assert.equal(probe.status, 204)
    assert.equal(probe.headers.get('x-store-network'), 'testnet')
    assert.deepEqual((await result.json()).result.config, defaults)
    assert.equal((await send()).status, 400)
    assert.equal((await fetch(url)).status, 405)
    console.log('Bundled API accepted signed setup, rejected repeated nonce and refused GET')
  } finally {
    server.close()
  }
}
main().then(
  () => process.exit(0),
  e => {
    console.error(e)
    process.exit(1)
  }
)
