import { test } from 'node:test'
import assert from 'node:assert/strict'
import { PrivateKey, ProtoWallet, Transaction } from '@bsv/sdk'
import { claimLifetime, checkClaim, createClaim, matchingCode, readClaim, timeLeft } from '../src/pos/rewards/claim'
import { ordinal, readProof, transfer, verifyHolder } from '../src/pos/rewards/token'
import { connect, inspect, signClaim, type Wallet } from '../holder/wallet'

const origin = 'https://shop.example'
const now = Date.now()
const details = {
  serial: '1'.repeat(32),
  nonce: 'a'.repeat(32),
  tip: 'b'.repeat(64),
  goal: 10,
  reward: 'Café ☕ / 茶 🥐',
  network: 'test' as const,
  expires: now + claimLifetime
}
test('reward links bind the card, network, balance, deadline and item and preserve international names', () => {
  const request = createClaim(details)
  const url = origin + '/card.html#' + request.fragment
  assert.deepEqual(readClaim(url, origin, now), request)
  assert.equal(timeLeft(request.expires, now), '3:00')
  assert.equal(timeLeft(request.expires, request.expires - 100), '0:01')
  assert.equal(timeLeft(request.expires, request.expires + 1), '0:00')
  assert.match(matchingCode(request), /^[0-9A-F]{6}$/)
  for (const change of [
    { goal: 9 },
    { network: 'main' as const },
    { reward: 'Cake' },
    { expires: now + 1000 },
    { serial: '2'.repeat(32) },
    { nonce: '3'.repeat(32) },
    { tip: '4'.repeat(64) }
  ]) {
    assert.notEqual(createClaim({ ...details, ...change }).challenge, request.challenge)
  }
  assert.throws(() => readClaim(url, origin, request.expires), /expired/)
  assert.throws(() => readClaim(url, origin, now - 30000), /time/)
  for (const bad of [
    url + '.x',
    url.replace(origin, 'https://other.example'),
    url.replace('card.html', 'login'),
    url.replace('.10.', '.01.'),
    '#123456',
    url.replace('r1.', 'r2.'),
    url.replace('https://', 'https://foo@')
  ])
    assert.throws(() => readClaim(bad, origin, now))
  const state = { txid: details.tip, points: 10, goal: 10 }
  checkClaim(request, 'test', details.serial, state, now)
  assert.throws(() => checkClaim(request, 'main', details.serial, state, now))
  assert.throws(() => checkClaim(request, 'test', '9'.repeat(32), state, now))
  assert.throws(() => checkClaim(request, 'test', details.serial, { ...state, points: 9 }, now))
  assert.throws(() => checkClaim(request, 'test', details.serial, { ...state, txid: 'c'.repeat(64) }, now))
  assert.throws(() => checkClaim(request, 'test', details.serial, state, request.expires))
  const old = readClaim(origin + '/card.html#' + details.nonce, origin, now)
  assert.equal(old.challenge, details.nonce)
  assert.equal(old.serial, undefined)
  assert.throws(() => checkClaim(old, 'test', details.serial, { ...state, points: 9 }, now))
})

test('a wallet signs a matching one-time message that the till verifies against the actual 1Sat output', async () => {
  const issuer = PrivateKey.fromRandom().toPublicKey().toString()
  const wallet = new ProtoWallet(PrivateKey.fromRandom())
  const params = { protocolID: transfer, keyID: 'proof-test', counterparty: issuer }
  const { publicKey } = await wallet.getPublicKey({ ...params, forSelf: true })
  const product = { ...details, shop: 'River Café', title: 'Rewards', color: '#ffaf00' }
  const tx = new Transaction()
  tx.addOutput({ satoshis: 1, lockingScript: ordinal(issuer, product, 12) })
  tx.addOutput({ satoshis: 1, lockingScript: ordinal(publicKey, product) })
  const tip = tx.id('hex')
  const member = {
    satoshis: 1,
    spendable: true,
    outpoint: tip + '.1',
    lockingScript: tx.outputs[1].lockingScript.toHex(),
    customInstructions: JSON.stringify(params)
  }
  let signatures = 0
  const adapter: Wallet = {
    getNetwork: async () => ({ network: 'testnet' }),
    listOutputs: async ({ offset }) => ({
      totalOutputs: 2,
      outputs: (offset ? [member] : [{ ...member, outpoint: tip + '.3', lockingScript: '00' }]).map(o => ({
        ...o,
        tags: [],
        labels: [],
        description: 'card'
      }))
    }),
    getPublicKey: p => wallet.getPublicKey(p),
    createSignature: p => {
      signatures++
      return wallet.createSignature(p)
    }
  }
  const chain = {
    load: async (id: string) => {
      assert.equal(id, tip)
      return Transaction.fromHex(tx.toHex())
    },
    spent: async () => null,
    unspent: async () => {}
  }
  const session = await connect(adapter)
  assert.equal(session.cards.length, 1)
  const card = session.cards[0]
  assert.equal(card.shop, product.shop)
  const status = await inspect(card, chain)
  assert.equal(status.points, 12)
  assert.equal(status.shop, product.shop)
  const request = createClaim({ ...details, tip })
  const active = () => true
  await assert.rejects(signClaim(adapter, session, card, request, chain, () => false))
  await assert.rejects(
    signClaim(
      adapter,
      session,
      card,
      request,
      {
        ...chain,
        unspent: async () => {
          throw Error('spent')
        }
      },
      active
    )
  )
  await assert.rejects(signClaim(adapter, session, card, { ...request, expires: now - 1 }, chain, active))
  await assert.rejects(signClaim(adapter, session, card, { ...request, goal: 13 }, chain, active))
  await assert.rejects(signClaim(adapter, { ...session, identity: issuer }, card, request, chain, active))
  await assert.rejects(
    signClaim(
      adapter,
      session,
      { ...card, instructions: JSON.stringify({ ...params, keyID: 'wrong' }) },
      request,
      chain,
      active
    )
  )
  assert.equal(signatures, 0)
  const raw = await signClaim(adapter, session, card, request, chain, active)
  const proof = readProof(raw, request.challenge, details.serial)
  verifyHolder(proof, request.challenge, { tx, index: 1 })
  assert.equal(signatures, 1)
  const other = createClaim({ ...details, tip, reward: 'Another reward' })
  assert.throws(() => readProof(raw, other.challenge, details.serial))
  assert.throws(() => verifyHolder({ ...proof, challenge: other.challenge }, other.challenge, { tx, index: 1 }))
  assert.throws(() => readProof(raw, request.challenge, 'a'.repeat(32)))
})
