import { test } from 'node:test'
import assert from 'node:assert/strict'
import { connectForPayment, walletLink } from '../holder/handoff'

test('wallet handoff preserves a private fragment and rejects untrusted scheme shapes', () => {
  const url = 'https://shop.invalid/pay.html#order.key'
  assert.equal(walletLink('mywallet://pay', url), 'mywallet://pay?url=' + encodeURIComponent(url))
  for (const s of ['javascript://pay', 'https://pay', 'data://pay', 'mywallet://pay?to=other', undefined])
    assert.equal(walletLink(s, url), undefined)
  assert.equal(walletLink('mine://pay', url.replace('https', 'http')), undefined)
})
test('wait for an unlocked wallet, time out without asking for a signature', async () => {
  let unlocked = false
  const wallet = {
    waitForAuthentication: async () => {
      unlocked = true
      return { authenticated: true as const }
    },
    getNetwork: async () => {
      assert(unlocked)
      return { network: 'testnet' as const }
    }
  }
  assert.equal(await connectForPayment(wallet), 'testnet')
  await assert.rejects(connectForPayment({ ...wallet, waitForAuthentication: () => new Promise(() => {}) }, 5))
})

import { providerVersion } from '../holder/handoff'
test('a provider version is optional and cannot stall or inject content into the guide', async () => {
  const getVersion = async () => ({ version: 'wallet-1.0' })
  assert.equal(await providerVersion({ getVersion }), 'wallet-1.0')
  assert.equal(await providerVersion({ getVersion: async () => ({ version: '<script>' }) }), undefined)
  assert.equal(await providerVersion({ getVersion: () => new Promise(() => {}) }, 5), undefined)
})
