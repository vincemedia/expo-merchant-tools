import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Transaction, P2PKH, PrivateKey, Utils, Spend } from '@bsv/sdk'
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
