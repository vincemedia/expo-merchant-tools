import test from 'node:test'
import assert from 'node:assert/strict'
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { sign } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { verifyStatement, matchesReceipt, maintenance, type Statement } from '../src/pos/receiving'
import type { Sale } from '../src/pos/store'

test('owner statement binds current request, network, origin, receipt and amount', async () => {
  const secret = PrivateKey.fromRandom(),
    owner = secret.toPublicKey().toString(),
    at = Date.now(),
    gateway = 'https://gateway.test'
  const receipt = { invoice: 'a'.repeat(32), txid: 'b'.repeat(64), amount: 123, status: 'accepted' as const }
  const data: Statement = {
    kind: 'mt.statement',
    sats: 123,
    chain: 'test',
    nonce: 'request',
    at,
    gateway,
    health: { checked: at, backup: at, expiry: at + 86400000 * 90 },
    receipt
  }
  const signed = await sign(new ProtoWallet(secret), data)
  const original = await verifyStatement(signed, owner, gateway, 'test', 'request', at)
  const sale = { ...receipt, paid: true, tender: 'BSV', sats: 123 } as unknown as Sale
  assert.ok(matchesReceipt(original, sale))
  for (const change of [{ paid: false }, { invoice: 'bad' }, { sats: 124 }, { txid: 'wrong' }])
    assert.ok(!matchesReceipt(original, { ...sale, ...change }))
  assert.deepEqual(maintenance(data.health, at), [])
  assert.equal(maintenance({ checked: 0, backup: 0, expiry: 0 }, at).length, 3)
  await assert.rejects(verifyStatement(signed, owner, gateway, 'main', 'request'))
  await assert.rejects(verifyStatement(signed, owner, gateway, 'test', 'other'))
  await assert.rejects(verifyStatement(signed, owner, gateway, 'test', 'request', at + 61000))
  await assert.rejects(verifyStatement(signed, owner, 'https://other.test', 'test', 'request'))
  await assert.rejects(
    verifyStatement({ ...signed, payload: { ...data, sats: 456 } }, owner, gateway, 'test', 'request')
  )
})

import { allActions, verifyActivity, reconcileWallet, statementRows, type Activity } from '../src/pos/receiving'
test('wallet comparison checks the signer and every page before marking missing transactions', async () => {
  const secret = PrivateKey.fromRandom(),
    owner = secret.toPublicKey().toString()
  const tx = (n: number) => ({ txid: String(n).repeat(64), sats: 45, status: 'completed', outgoing: false })
  const page: Activity = {
    kind: 'mt.activity',
    gateway: 'https://gateway.test',
    nonce: 'request',
    chain: 'test',
    at: Date.now(),
    offset: 0,
    total: 2,
    rows: [tx(1)]
  }
  const signed = await sign(new ProtoWallet(secret), page)
  await verifyActivity(signed, owner, page.gateway, page.chain, page.nonce, 0)
  await assert.rejects(verifyActivity(signed, owner, page.gateway, page.chain, page.nonce, 1))
  await assert.rejects(verifyActivity(signed, owner, page.gateway, 'main', page.nonce, 0))
  await assert.rejects(allActions(async offset => ({ ...page, offset })))
  await assert.rejects(allActions(async offset => ({ ...page, offset, rows: [] })))
  const actions = await allActions(async offset => ({ ...page, offset, rows: [tx(offset + 1)] }))
  const rows = reconcileWallet(
    [...actions, tx(3), { ...tx(4), outgoing: true }],
    [1, 2, 5].map(n => ({ txid: tx(n).txid, at: page.at, sats: n === 2 ? 50 : 45, reference: String(n) }))
  )
  assert.deepEqual(
    rows.map(x => x.issue),
    ['Amount differs', 'No receipt', 'Outgoing', 'Missing from wallet', 'Matched']
  )
  assert.equal(statementRows(rows).length, 6)
})
