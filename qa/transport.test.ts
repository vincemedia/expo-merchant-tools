import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeClient, type TillSigner } from '../src/pos/transport'

test('both selected profile and live wallet must match the till before signing', async () => {
  let signatures = 0
  let network: 'testnet' | 'mainnet' = 'mainnet'
  const wallet: TillSigner = {
    getNetwork: async () => ({ network }),
    getPublicKey: async () => {
      throw Error('Should never request identity')
    },
    createSignature: async () => {
      signatures++
      throw Error('Should never sign')
    }
  }
  const till = (profile: string) => makeClient(wallet, 'localhost', profile, 'test', 'android')
  await assert.rejects(till('test').info('https://merchant.invalid'), /Wallet network mismatch/)
  network = 'testnet'
  await assert.rejects(till('main').info('https://merchant.invalid'), /Wallet network mismatch/)
  assert.equal(signatures, 0)
})
