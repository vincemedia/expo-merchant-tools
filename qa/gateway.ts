// Run against a sibling checkout. No merchant keys, real funds, broadcast or live service.
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { PrivateKey, ProtoWallet, Transaction, P2PKH, PublicKey } from '@bsv/sdk'
import { decodePaymentRequest, encodePos, type Invite, type Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { FRAME_VERSION, sealFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import QRCode from 'qrcode'
import assert from 'node:assert/strict'
import { makeClient, receive } from '../src/pos/transport'
import { empty, fresh, menu } from '../src/pos/store'

async function main() {
  const { PosService, emptyState } = await import(pathToFileURL(resolve(process.argv[2], 'service/controller.ts')).href)
  const owner = new ProtoWallet(PrivateKey.fromRandom()),
    cashier = new ProtoWallet(PrivateKey.fromRandom()),
    buyer = new ProtoWallet(PrivateKey.fromRandom())
  const merchant = (await owner.getPublicKey({ identityKey: true })).publicKey
  const url = 'https://gateway.invalid'
  let state = emptyState(),
    credits = 0
  const service = new PosService({
    merchant,
    url,
    chain: 'test',
    wallet: owner,
    name: 'Café',
    store: {
      load: async () => structuredClone(state),
      save: async (v: unknown) => {
        state = structuredClone(v)
      }
    },
    accept: async (frame: Parameters<typeof sealFrame>[0], amount: number) => {
      const { publicKey } = await owner.getPublicKey({
        protocolID: [2, '3241645161d8'],
        keyID: frame.derivationPrefix + ' ' + frame.derivationSuffix,
        counterparty: frame.senderIdentityKey,
        forSelf: true
      })
      const tx = Transaction.fromAtomicBEEF(frame.transaction)
      assert.equal(
        tx.outputs[frame.outputIndex].lockingScript.toHex(),
        new P2PKH().lock(PublicKey.fromString(publicKey).toAddress()).toHex()
      )
      assert.equal(tx.outputs[frame.outputIndex].satoshis, amount)
      credits++
      return tx.id('hex')
    }
  })
  const original = global.fetch
  global.fetch = async (input, init) => {
    assert.equal(input, url + '/rpc')
    const req = JSON.parse(String(init?.body))
    const result = await service.call(req)
    if (req.payload.method === 'settle') throw Error('Simulated network loss')
    return Response.json({ result })
  }
  try {
    const admin = makeClient(owner, 'localhost', 'test', 'test', 'ios'),
      till = makeClient(cashier, 'localhost', 'test', 'test', 'android')
    const info = await till.info(url)
    const cfg = { gateway: url, api: '', user: info.user, owner: info.owner, name: 'Ella' }
    const invitation = await admin.gateway<Signed<Invite>>(url, 'invite')
    await till.gateway(url, 'enroll', { name: 'Ella', invite: invitation.payload.id })
    await admin.gateway(url, 'approve', { cashier: info.user })
    assert.equal((await till.info(url)).cashier?.state, 'active')
    const ticket = await till.issue(cfg, fresh(), { ...empty(), lines: [{ ...menu[0], qty: 2 }], discount: 50 }, 0, {
      rate: 5000,
      expires: Date.now() + 100000,
      source: 'Fixture'
    })
    const code = encodePos(ticket.invoice)
    QRCode.create(code, { errorCorrectionLevel: 'Q' })
    const session = await decodePaymentRequest(code)
    const { derivationPrefix, derivationSuffix } = session
    const dest = await buyer.getPublicKey({
      protocolID: [2, '3241645161d8'],
      keyID: derivationPrefix + ' ' + derivationSuffix,
      counterparty: merchant,
      forSelf: false
    })
    const tx = new Transaction()
    tx.addOutput({
      satoshis: session.amount!,
      lockingScript: new P2PKH().lock(PublicKey.fromString(dest.publicKey).toAddress())
    })
    const frame = sealFrame(
      {
        kind: 'bsv',
        version: FRAME_VERSION,
        transaction: Uint8Array.from(tx.toAtomicBEEF()),
        outputIndex: 0,
        derivationPrefix,
        derivationSuffix,
        senderIdentityKey: (await buyer.getPublicKey({ identityKey: true })).publicKey
      },
      session.psk
    )
    const saved = receive(ticket, frame)
    await assert.rejects(till.settle(cfg, saved, false), /Simulated network loss/)
    const result = await till.settle(cfg, JSON.parse(JSON.stringify(saved)), true)
    assert.equal(result.receipt.payload.txid, tx.id('hex'))
    assert.equal(credits, 1)
    console.log('Passed signed pairing, QR invoice, BRC-29 output and lost-response settlement recovery')
  } finally {
    global.fetch = original
  }
}
void main()
