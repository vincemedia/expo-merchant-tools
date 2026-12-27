import { test } from 'node:test'
import assert from 'node:assert/strict'
import { UnlockingScript, Transaction, P2PKH, PrivateKey, Utils, Spend } from '@bsv/sdk'
import { build, verifyHolder, type Card } from '../src/pos/rewards/token'
export const card: Card = {
  shop: 'Caffeine Corner',
  title: 'Roast Rewards',
  reward: 'Cappuccino',
  color: '#145ae0',
  goal: 10,
  serial: '1234567890'
}
test('two linked outputs, controlled re-inscription, ownership challenge and fee caps', async () => {
  const key = PrivateKey.fromRandom(),
    holder = PrivateKey.fromRandom(),
    recipient = holder.toPublicKey().toString()
  const tx = new Transaction()
  tx.addOutput({ satoshis: 20000, lockingScript: new P2PKH().lock(key.toAddress()) })
  const args = { key, fund: { tx, index: 0 }, recipient, card, points: 8, rate: 100, budget: 1000 }
  await assert.rejects(build({ ...args, budget: 2 }))
  const mint = await build(args)
  assert.equal(mint.tx.outputs[1].satoshis, 1)
  const proof = {
    challenge: 'nonce',
    origin: mint.tx.id('hex'),
    publicKey: recipient,
    outpoint: mint.tx.id('hex') + '.1',
    signature: [] as number[]
  }
  proof.signature = holder
    .sign(Utils.toArray('merchant tools redeem ' + proof.outpoint + ' nonce', 'utf8'))
    .toDER() as number[]
  verifyHolder(proof, 'nonce', { tx: mint.tx, index: 1 })
  assert.throws(() => verifyHolder(proof, 'wrong', { tx: mint.tx, index: 1 }))
  const next = await build({
    ...args,
    recipient: undefined,
    points: 10,
    prior: { tx: mint.tx, index: 0 },
    fund: { tx: mint.tx, index: 2 }
  })
  assert.equal(next.tx.inputs[0].sourceOutputIndex, 0)
  assert.equal(next.tx.outputs[0].satoshis, 1)
  assert.ok(next.fee >= Math.ceil(next.tx.toBinary().length / 10))
  for (const [inputIndex, input] of next.tx.inputs.entries()) {
    const prev = mint.tx.outputs[input.sourceOutputIndex]
    assert.ok(
      new Spend({
        sourceTXID: mint.tx.id('hex'),
        sourceOutputIndex: input.sourceOutputIndex,
        sourceSatoshis: prev.satoshis!,
        lockingScript: prev.lockingScript,
        transactionVersion: next.tx.version,
        otherInputs: next.tx.inputs.filter((_, i) => i !== inputIndex),
        inputIndex,
        unlockingScript: input.unlockingScript!,
        inputSequence: input.sequence!,
        outputs: next.tx.outputs,
        lockTime: next.tx.lockTime
      }).validate()
    )
  }
})

import { balance, trace } from '../src/pos/rewards/chain'
import { ordinal } from '../src/pos/rewards/token'
test('a transferred credential resolves the latest merchant state and a copied card fails ancestry', async () => {
  const key = PrivateKey.fromRandom(),
    customer = PrivateKey.fromRandom(),
    receiver = PrivateKey.fromRandom()
  const tx = new Transaction()
  tx.addOutput({ satoshis: 20000, lockingScript: new P2PKH().lock(key.toAddress()) })
  const args = { key, card, points: 10, rate: 100, budget: 1500 }
  const { tx: mint } = await build({ ...args, fund: { tx, index: 0 }, recipient: customer.toPublicKey().toString() })
  const { tx: updated } = await build({
    ...args,
    points: 0,
    fund: { tx: mint, index: 2 },
    prior: { tx: mint, index: 0 }
  })
  const moved = new Transaction()
  moved.addInput({
    sourceTransaction: mint,
    sourceOutputIndex: 1,
    unlockingScriptTemplate: new P2PKH().unlock(customer)
  })
  moved.addOutput({ satoshis: 1, lockingScript: ordinal(receiver.toPublicKey().toString(), card) })
  await moved.sign()
  const coin = { tx: moved, index: 0 }
  const isOrigin = (c: typeof coin) => c.tx.id('hex') === mint.id('hex') && c.index === 1
  const load = async (id: string) => {
    assert.equal(id, updated.id('hex'))
    return updated
  }
  assert.equal(await trace(coin, load, isOrigin), mint)
  const { points, goal, txid } = await balance(coin, card.serial, {
    unspent: async () => {},
    spent: async c => (c.tx === mint ? updated.id('hex') : null),
    load
  })
  assert.deepEqual({ points, goal, txid }, { points: 0, goal: 10, txid: updated.id('hex') })
  const fake = new Transaction()
  fake.addOutput(moved.outputs[0])
  await assert.rejects(trace({ tx: fake, index: 0 }, load, isOrigin))
  await assert.rejects(
    balance(coin, card.serial, {
      unspent: async () => {
        throw Error('spent')
      },
      spent: async () => null,
      load
    })
  )
})

import { checkSavedUpdate, readProof } from '../src/pos/rewards/token'
test('holder QR is limited to the active card, current challenge and bounded signature data', () => {
  const challenge = '1'.repeat(32),
    origin = '2'.repeat(32)
  const proof = {
    challenge,
    origin,
    outpoint: 'a'.repeat(64) + '.1',
    publicKey: '02' + 'b'.repeat(64),
    signature: Array(71).fill(1)
  }
  assert.deepEqual(readProof(JSON.stringify(proof), challenge, origin), proof)
  for (const field of [
    { challenge: origin },
    { origin: challenge },
    { signature: [-1] },
    { signature: Array(73).fill(1) },
    { outpoint: 'bad' },
    { extra: true }
  ]) {
    assert.throws(() => readProof(JSON.stringify({ ...proof, ...field }), challenge, origin))
  }
  assert.throws(() => readProof(' '.repeat(1025), challenge, origin))
})
test('saved loyalty updates bind both encodings, the issuer, funding and stamp count', async () => {
  const key = PrivateKey.fromRandom(),
    holder = PrivateKey.fromRandom()
  const tx = new Transaction()
  tx.addOutput({ satoshis: 20000, lockingScript: new P2PKH().lock(key.toAddress()) })
  const recipient = holder.toPublicKey().toString()
  const { tx: mint } = await build({ key, fund: { tx, index: 0 }, card, points: 5, recipient, rate: 100, budget: 1500 })
  const saved = {
    beef: mint.toHexAtomicBEEF(),
    ef: mint.toHexEF(),
    recipient,
    updated: { card, points: 5, tip: mint.id('hex') }
  }
  const issuer = key.toPublicKey().toString(),
    fund = tx.id('hex') + '.0'
  checkSavedUpdate(saved, issuer, fund)
  assert.throws(() => checkSavedUpdate({ ...saved, ef: '' }, issuer, fund))
  assert.throws(() => checkSavedUpdate({ ...saved, updated: { ...saved.updated, points: 6 } }, issuer, fund))
  assert.throws(() => checkSavedUpdate(saved, recipient, fund))
  assert.throws(() => checkSavedUpdate(saved, issuer, tx.id('hex') + '.1'))
})

test('wallet and chain round trips retain the card metadata even after a transfer with unrelated output zero', async () => {
  const key = PrivateKey.fromRandom(),
    pub = key.toPublicKey().toString()
  const mint = new Transaction()
  mint.addOutput({ satoshis: 1, lockingScript: ordinal(pub, card, 11) })
  mint.addOutput({ satoshis: 1, lockingScript: ordinal(pub, card) })
  const other = new Transaction()
  other.addOutput({ satoshis: 1, lockingScript: new P2PKH().lock(key.toAddress()) })
  const moved = new Transaction()
  moved.addInput({ sourceTransaction: other, sourceOutputIndex: 0, unlockingScriptTemplate: new P2PKH().unlock(key) })
  moved.addInput({ sourceTransaction: mint, sourceOutputIndex: 1, unlockingScriptTemplate: new P2PKH().unlock(key) })
  moved.addOutput({ satoshis: 1, lockingScript: new P2PKH().lock(key.toAddress()) })
  moved.addOutput({ satoshis: 1, lockingScript: ordinal(pub, card) })
  await moved.sign()
  const result = await balance({ tx: Transaction.fromHex(moved.toHex()), index: 1 }, card.serial, {
    load: async id => {
      if (id === other.id('hex')) return other
      assert.equal(id, mint.id('hex'))
      return Transaction.fromHex(mint.toHex())
    },
    unspent: async () => {},
    spent: async () => null
  })
  assert.equal(result.shop, card.shop)
  assert.equal(result.points, 11)
})

test('1,001 linked states survive restart, tampered cache, stale ownership and indexer failover', async () => {
  const { readers } = await import('../src/pos/rewards/chain')
  const pub = PrivateKey.fromRandom().toPublicKey().toString()
  const mint = new Transaction()
  const script = ordinal(pub, card, 1)
  mint.addOutput({ satoshis: 1, lockingScript: script })
  mint.addOutput({ satoshis: 1, lockingScript: ordinal(pub, card) })
  const coin = { tx: mint, index: 1 },
    chain = new Map<string, Transaction>([[mint.id('hex'), mint]]),
    edges = new Map<string, string>()
  let last = mint
  for (let i = 1; i <= 1000; i++) {
    const tx = new Transaction()
    tx.addInput({
      sourceTXID: last.id('hex'),
      sourceOutputIndex: 0,
      unlockingScript: new UnlockingScript()
    })
    tx.addOutput({ satoshis: 1, lockingScript: i === 1000 ? ordinal(pub, card, 7) : script })
    chain.set(tx.id('hex'), tx)
    edges.set(last.id('hex'), tx.id('hex'))
    last = tx
  }
  const data = new Map<string, string>()
  let calls = 0
  const api = {
    network: 'test' as const,
    history: {
      read: (k: string) => data.get(k) || null,
      write: (k: string, v: string) => {
        data.set(k, v)
      }
    },
    load: async (id: string) => {
      calls++
      return chain.get(id)!
    },
    spent: async ({ tx, index }: typeof coin) => {
      calls++
      return index === 1 ? null : edges.get(tx.id('hex')) || null
    },
    unspent: async () => {
      calls++
    }
  }
  assert.equal((await balance(coin, card.serial, api)).points, 7)
  assert.equal(calls, 2002)
  calls = 0
  const fallback = readers(
    {
      ...api,
      load: async () => {
        throw Error('down')
      }
    },
    api
  )
  assert.equal((await balance(coin, card.serial, { ...api, ...fallback })).txid, last.id('hex'))
  assert.equal(calls, 3)
  data.set([...data.keys()][5], last.toHex())
  assert.equal((await balance(coin, card.serial, api)).points, 7)
  await assert.rejects(
    balance(coin, card.serial, {
      ...api,
      unspent: async () => {
        throw Error('transferred')
      }
    }),
    /transferred/
  )
})
