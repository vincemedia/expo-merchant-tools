import { loyaltyColors } from '../src/pos/rewards/finish'
import { resolve } from 'node:path'
import {
  LockingScript,
  P2PKH,
  PrivateKey,
  ProtoWallet,
  Random,
  Spend,
  Transaction,
  UnlockingScript,
  Utils,
  type WalletInterface
} from '@bsv/sdk'
import { sign, verify } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { details, type Handoff } from '../src/pos/rewards/handoff'
import { connect, inspect, signClaim } from '../holder/wallet'
import { apply, empty, fresh, type Action } from '../src/pos/store'
import { createClaim, claimLifetime, readClaim } from '../src/pos/rewards/claim'
import { lookup } from '../src/pos/rewards/chain'
import { ordinal, readProof, transfer, type Card } from '../src/pos/rewards/token'
import { rewards } from '../src/pos/rewards/wallet'
import { rewardOrder } from '../src/pos/rewards/fulfil'

const mockKeys = new Map<string, string>(),
  mockLedger = new Map<string, string>()
const mockDeliver = jest.fn()
jest.mock('../src/pos/rewards/indexer', () => ({ paceRead: async () => {}, pauseReads: () => {} }))
jest.mock('expo-secure-store', () => ({
  getItemAsync: async (k: string) => mockKeys.get(k),
  setItemAsync: async (k: string, v: string) => mockKeys.set(k, v)
}))
jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (k: string) => mockLedger.get(k),
  setItemSync: (k: string, v: string) => mockLedger.set(k, v)
}))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('@bsv/message-box-client', () => ({
  MessageBoxClient: class {
    sendMessage = mockDeliver
  }
}))

const originator = 'merchant.tools'
const identity = async (w: ProtoWallet) => (await w.getPublicKey({ identityKey: true })).publicKey
const makeWallet = () =>
  Object.assign(new ProtoWallet(PrivateKey.fromRandom()), { getNetwork: async () => ({ network: 'testnet' as const }) })
const origin = 'https://shop.example'
const originalFetch = global.fetch
afterEach(() => {
  global.fetch = originalFetch
  mockDeliver.mockReset()
})

// A closed test chain. Only the two deposits bypass script validation. Network
// calls still encode and decode the real ARC, BEEF and spent-output formats.
function localChain() {
  const txs = new Map<string, Transaction>(),
    spent = new Map<string, string>()
  function deposit(address: string) {
    const tx = new Transaction()
    tx.addOutput({ satoshis: 50000, lockingScript: new P2PKH().lock(address) })
    txs.set(tx.id('hex'), tx)
    return tx
  }
  function publish(tx: Transaction) {
    const id = tx.id('hex')
    expect(txs.has(id)).toBe(false)
    const used = new Set<string>()
    let value = 0
    for (const [inputIndex, input] of tx.inputs.entries()) {
      const sourceTXID = input.sourceTXID ?? input.sourceTransaction!.id('hex')
      const point = sourceTXID + '.' + input.sourceOutputIndex
      expect(spent.has(point) || used.has(point)).toBe(false)
      used.add(point)
      const prev = txs.get(sourceTXID)!
      input.sourceTransaction = prev
      const output = prev.outputs[input.sourceOutputIndex]
      value += output.satoshis!
      expect(
        new Spend({
          sourceTXID,
          sourceOutputIndex: input.sourceOutputIndex,
          sourceSatoshis: output.satoshis!,
          lockingScript: output.lockingScript,
          transactionVersion: tx.version,
          otherInputs: tx.inputs.filter((_, i) => i !== inputIndex),
          inputIndex,
          unlockingScript: input.unlockingScript!,
          inputSequence: input.sequence!,
          outputs: tx.outputs,
          lockTime: tx.lockTime
        }).validate()
      ).toBe(true)
    }
    expect(value).toBeGreaterThan(tx.outputs.reduce((sum, o) => sum + o.satoshis!, 0))
    used.forEach(point => spent.set(point, id))
    txs.set(id, tx)
  }
  const controls = { pauseNext: false }
  const response = (data: unknown, status = 200) => ({
    ok: status === 200,
    status,
    json: async () => data,
    text: async () => data
  })
  global.fetch = jest.fn(async (url: string, options?: RequestInit) => {
    const path = new URL(url).pathname.split('/')
    const last = path.at(-1)!
    if (last === 'policy') return response({ policy: { miningFee: { satoshis: 100, bytes: 1000 } } })
    if (last === 'beef') return response(txs.get(path.at(-2)!)!.toHexBEEF())
    if (last === 'spent') {
      const [utxo] = JSON.parse(String(options?.body)).utxos
      const id = spent.get(utxo.txid + '.' + utxo.vout)
      return response([{ utxo, error: '', spentIn: id ? { txid: id, status: 'Mined' } : undefined }])
    }
    if (last === 'tx') {
      publish(Transaction.fromHexEF(String(options?.body)))
      return response({})
    }
    if (path.at(-2) === 'tx' && controls.pauseNext && !txs.has(last)) {
      controls.pauseNext = false
      throw Error('Network interrupted')
    }
    if (path.at(-2) === 'tx') return response({ txid: last, txStatus: 'MINED' }, txs.has(last) ? 200 : 404)
    throw Error('Unexpected request ' + url)
  }) as unknown as typeof fetch
  return { deposit, publish, txs, spent, controls }
}
type Delivery = { transaction: number[]; outputIndex: number; keyID: string; protocolID: [2, string] }
function customer(chain: ReturnType<typeof localChain>) {
  const wallet = makeWallet()
  let basket: {
    outpoint: string
    spendable: boolean
    satoshis: number
    lockingScript: string
    customInstructions: string
    tags: string[]
  }[] = []
  function insert(txBytes: number[], index: number, instructions: string) {
    const tx = Transaction.fromAtomicBEEF(txBytes),
      output = tx.outputs[index]
    expect(chain.txs.has(tx.id('hex'))).toBe(true)
    basket.push({
      outpoint: tx.id('hex') + '.' + index,
      spendable: true,
      satoshis: output.satoshis!,
      lockingScript: output.lockingScript.toHex(),
      customInstructions: instructions,
      tags: []
    })
  }
  const adapter = Object.assign(wallet, {
    listOutputs: async () => {
      const outputs = basket.filter(o => !chain.spent.has(o.outpoint))
      return { outputs, totalOutputs: outputs.length }
    },
    internalizeAction: async ({ tx, outputs: [o] }: Parameters<WalletInterface['internalizeAction']>[0]) => {
      expect(o.insertionRemittance?.basket).toBe('collectibles')
      insert(Array.from(tx), o.outputIndex, o.insertionRemittance!.customInstructions!)
      return { accepted: true }
    }
  })
  return { keys: wallet.keyDeriver!, wallet: adapter as unknown as WalletInterface, insert, raw: () => basket[0] }
}

const desktopRoot = process.env.BSV_DESKTOP
const desktop = desktopRoot
  ? require(resolve(desktopRoot, 'src/lib/pages/Dashboard/Collectibles/collectiblesWallet.ts'))
  : undefined
const model = desktopRoot
  ? require(resolve(desktopRoot, 'src/lib/pages/Dashboard/Collectibles/collectiblesModel.ts'))
  : undefined
async function receive(to: ReturnType<typeof customer>, sender: string, body: string) {
  const d: Delivery = JSON.parse(body)
  if (desktop) {
    const inbox = { listMessages: async () => [{ messageId: 'msg', sender, body }], acknowledgeMessage: jest.fn() }
    expect(await desktop.receiveCollectibles({ wallet: to.wallet, originator, inbox })).toBe(1)
    expect(inbox.acknowledgeMessage).toHaveBeenCalledTimes(1)
    expect(model.toCollectible(to.raw(), 'collectibles').picture.kind).toBe('inline')
  } else
    to.insert(
      d.transaction,
      d.outputIndex,
      JSON.stringify({ protocolID: d.protocolID, keyID: d.keyID, counterparty: sender })
    )
}

// Use Desktop's own receive, transfer signing, delivery and recipient import
// with an isolated wallet funding input. No user's profile or funds are opened.
async function send(
  chain: ReturnType<typeof localChain>,
  a: ReturnType<typeof customer>,
  b: ReturnType<typeof customer>,
  card: Card
) {
  const feeKey = PrivateKey.fromRandom(),
    fee = chain.deposit(feeKey.toAddress('testnet'))
  const tx = new Transaction()
  const wallet = Object.assign(a.wallet, {
    createAction: async ({ inputs, outputs, options }: Parameters<WalletInterface['createAction']>[0]) => {
      expect(options?.randomizeOutputs).toBe(false)
      const [id, n] = inputs![0].outpoint.split('.')
      tx.addInput({
        sourceTransaction: chain.txs.get(id)!,
        sourceOutputIndex: Number(n),
        unlockingScript: new UnlockingScript()
      })
      tx.addInput({ sourceTransaction: fee, sourceOutputIndex: 0, unlockingScriptTemplate: new P2PKH().unlock(feeKey) })
      tx.addOutput({ lockingScript: LockingScript.fromHex(outputs![0].lockingScript), satoshis: outputs![0].satoshis })
      tx.addOutput({ lockingScript: fee.outputs[0].lockingScript, satoshis: 49000 })
      await tx.sign()
      return { signableTransaction: { reference: 'transfer', tx: tx.toAtomicBEEF() } }
    },
    signAction: async ({ spends }: Parameters<WalletInterface['signAction']>[0]) => {
      tx.inputs[0].unlockingScript = UnlockingScript.fromHex(spends[0].unlockingScript)
      chain.publish(tx)
      return { txid: tx.id('hex'), tx: tx.toAtomicBEEF() }
    }
  })
  const recipient = (await connect(b.wallet)).identity
  if (!desktop) {
    const from = a.raw(),
      [id, index] = from.outpoint.split('.')
    const params = JSON.parse(from.customInstructions)
    const priv = a.keys.derivePrivateKey(params.protocolID, params.keyID, params.counterparty)
    const keyID = Utils.toBase64(Random(16))
    const { publicKey } = await wallet.getPublicKey({
      protocolID: transfer,
      keyID,
      counterparty: recipient,
      forSelf: false
    })
    tx.addInput({
      sourceTransaction: chain.txs.get(id)!,
      sourceOutputIndex: Number(index),
      unlockingScriptTemplate: new P2PKH().unlock(priv)
    })
    tx.addInput({ sourceTransaction: fee, sourceOutputIndex: 0, unlockingScriptTemplate: new P2PKH().unlock(feeKey) })
    tx.addOutput({ lockingScript: ordinal(publicKey, card), satoshis: 1 })
    tx.addOutput({ lockingScript: fee.outputs[0].lockingScript, satoshis: 49000 })
    await tx.sign()
    chain.publish(tx)
    b.insert(
      Array.from(tx.toAtomicBEEF()),
      0,
      JSON.stringify({ protocolID: transfer, keyID, counterparty: (await connect(wallet)).identity })
    )
    return
  }
  const item = model.toCollectible(a.raw(), 'collectibles')
  const result = await desktop.sendToIdentity({ wallet, originator, item, recipient })
  const sender = (await connect(a.wallet)).identity
  const inbox = { sendMessage: jest.fn() }
  await desktop.deliverCollectible(inbox, recipient, result.delivery)
  const [msg] = inbox.sendMessage.mock.calls[0]
  expect(msg).toMatchObject({ recipient, messageBox: 'collectibles_inbox' })
  await receive(b, sender, msg.body)
  expect((await connect(a.wallet)).cards).toHaveLength(0)
}

async function lifecycle(transfer: boolean) {
  const chain = localChain(),
    wallet = makeWallet(),
    user = await identity(wallet)
  const directory = new Map<string, import('../src/pos/rewards/identity').Membership>()
  const link = {
    device: 'register',
    find: async (target: string) => directory.get(target) ?? null,
    register: async (
      _sale: string,
      _device: string,
      target: string,
      member: import('../src/pos/rewards/identity').Membership
    ) => {
      if (directory.has(target)) return false
      directory.set(target, member)
      return true
    }
  }
  const open = () => rewards(user, user, false, wallet as unknown as WalletInterface, originator, link)
  const w = open(),
    deposit = chain.deposit(await w.funding())
  await w.funding(deposit.id('hex') + '.0')
  const a = customer(chain),
    b = customer(chain),
    api = lookup('test')
  const recipient = (await connect(a.wallet)).identity
  let s = fresh(undefined, true),
    seq = 0
  function action(action: Action, id = 'qa' + ++seq) {
    s = apply(s, user, user, { id, action }, Date.now())
    return s.sales[0]
  }
  action({ type: 'open', float: 0 })
  function buy(price = 500, tip = 0) {
    return action({
      type: 'checkout',
      basket: { ...empty(), lines: [{ id: 'custom', name: 'Custom', price, qty: 1 }], tip },
      tender: 'Cash',
      cash: price + tip
    })
  }
  const color = loyaltyColors[s.program.color]
  const small = buy(499, 100)
  await expect(w.update(s, color, '', recipient, small)).rejects.toThrow(/eligible/)
  expect(await w.findMember('bsv-wallet://contact/add?identityKey=' + recipient)).toEqual({ identity: recipient })
  const first = buy()
  for (const disallowed of [
    { ...first, paid: false },
    { ...first, user: 'someone' },
    { ...first, device: 'elsewhere' }
  ])
    await expect(w.update(s, color, '', recipient, disallowed)).rejects.toThrow(/eligible/)
  await expect(w.update(s, color, '', recipient, { ...first, total: 50000 })).rejects.toThrow(/eligible/)
  await expect(w.update(s, color, 'f'.repeat(32), recipient, first)).rejects.toThrow(/this till/)
  mockDeliver.mockRejectedValueOnce(Error('Inbox unavailable'))
  const mint = await w.update(s, color, '', recipient, first)
  expect(mint.card).toMatchObject({ color: loyaltyColors.Black, finish: 'metal-v1' })
  expect(mint.undelivered).toBeTruthy()
  expect(w.db().pending).toBeUndefined()
  expect((await open().findMember(recipient)).state?.points).toBe(1)
  await expect(open().resend(mint.card.serial, (await connect(b.wallet)).identity)).rejects.toThrow(/original/)
  await open().resend(mint.card.serial, recipient)
  expect(w.db().cards[mint.card.serial].undelivered).toBeUndefined()
  expect(chain.txs.size).toBe(2)
  expect(directory.size).toBe(1)
  expect(JSON.stringify([...directory])).not.toContain(recipient)
  expect(JSON.stringify(w.db())).not.toContain(recipient)
  const found = await open().findMember('bsv-wallet://contact/add?identityKey=' + recipient)
  expect(found.state?.points).toBe(1)
  const remote = rewards(user, 'other', false, wallet as unknown as WalletInterface, originator, link)
  expect((await remote.findMember(recipient)).member?.serial).toBe(mint.card.serial)
  const duplicate = buy()
  await expect(w.update(s, color, '', recipient, duplicate)).rejects.toThrow(/already has/)
  const [msg] = mockDeliver.mock.calls[1]
  expect(msg).toMatchObject({ recipient, messageBox: 'collectibles_inbox' })
  await receive(a, user, msg.body)
  const serial = mint.card.serial
  const session = await connect(a.wallet),
    card = session.cards[0]
  expect(card.serial).toBe(serial)
  expect((await inspect(card, api)).points).toBe(1)
  await expect(w.update(s, color, serial, '', first)).rejects.toThrow(/eligible/)
  for (let n = 2; n <= 10; n++) {
    const sale = buy()
    const grant = { sale: sale.id, earned: 1, tip: w.db().cards[serial].tip }
    const next =
      transfer && n === 6
        ? await w.update(s, color, serial, '', undefined, undefined, undefined, grant)
        : await w.update(s, color, serial, n === 2 ? recipient : '', sale)
    if (transfer && n === 6)
      await expect(w.update(s, color, serial, '', undefined, undefined, undefined, grant)).rejects.toThrow(/previous/)
    expect(await inspect(card, api)).toMatchObject({ points: n, txid: next.tip })
    if (n === 9) await expect(w.update(s, color, serial, '')).rejects.toThrow(/enough/)
  }
  const tip = w.db().cards[serial].tip
  const claim = createClaim({
    network: 'test',
    serial,
    tip,
    nonce: Utils.toHex(Random(16)),
    reward: s.items[0].name,
    goal: 10,
    expires: Date.now() + claimLifetime
  })
  const request = readClaim(origin + '/card.html#' + claim.fragment, origin)
  const linked = createClaim({ ...claim, credential: found.member })
  const qr = readClaim(origin + '/card.html#' + linked.fragment, origin)
  expect(qr.challenge).not.toBe(claim.challenge)
  expect(qr.fragment).not.toContain(recipient)
  const noBasket = jest.spyOn(a.wallet, 'listOutputs').mockRejectedValue(Error('Collectibles disabled'))
  const direct = await connect(a.wallet, qr, api)
  expect(noBasket).not.toHaveBeenCalled()
  noBasket.mockRestore()
  await expect(connect(b.wallet, qr, api)).rejects.toThrow(/wallet/)
  const directProof = readProof(
    await signClaim(a.wallet, direct, direct.cards[0], qr, api, () => true),
    qr.challenge,
    serial
  )
  await expect(w.update(s, color, serial, recipient, undefined, undefined, linked)).rejects.toThrow(/confirmation/)
  await expect(w.update(s, color, serial, '', undefined, directProof, claim)).rejects.toThrow()
  expect((await w.findMember(recipient)).state?.points).toBe(10)
  const proof = async (c: typeof a) => {
    const current = await connect(c.wallet)
    expect(current.cards).toHaveLength(1)
    expect(await inspect(current.cards[0], api)).toMatchObject({ points: 10, txid: tip })
    return readProof(
      await signClaim(c.wallet, current, current.cards[0], request, api, () => true),
      claim.challenge,
      serial
    )
  }
  const profileRequest = createClaim({ ...claim, reward: 'Private profile', goal: 0, nonce: Utils.toHex(Random(16)) })
  const unlock = async (c: typeof a) => {
    const session = await connect(c.wallet)
    const raw = await signClaim(c.wallet, session, session.cards[0], profileRequest, api, () => true)
    return readProof(raw, profileRequest.challenge, serial)
  }
  const access = await unlock(a)
  const initial = await w.openProfile(serial, profileRequest, access)
  expect(initial.value.newsletter).toBe(false)
  await initial.write({ ...initial.value, email: 'sample@example.org', first: 'Mina', newsletter: true })
  expect(JSON.stringify(w.db())).not.toContain('sample@example.org')
  const reopened = await open().openProfile(serial, profileRequest, access)
  expect(reopened.value).toMatchObject({ email: 'sample@example.org', newsletter: true })
  await expect(w.update(s, color, serial, '', undefined, access, profileRequest)).rejects.toThrow()
  const old = await proof(a)
  await expect(w.openProfile(serial, profileRequest, old)).rejects.toThrow()
  if (!transfer) {
    await reopened.write({ ...reopened.value, newsletter: false })
    const after = await w.openProfile(serial, profileRequest, access)
    expect(after.value.newsletter).toBe(false)
    await after.write()
    expect((await w.openProfile(serial, profileRequest, access)).value.email).toBe('')
  }
  let valid = transfer ? old : directProof
  if (transfer) {
    chain.controls.pauseNext = true
    const spentBefore = w.db().spent
    await expect(w.update(s, color, serial, '', undefined, old, claim)).rejects.toThrow(/interrupted/)
    expect(w.db().pending?.approval?.attempted).toBe(false)
    await send(chain, a, b, mint.card)
    await expect(w.findMember(recipient)).rejects.toThrow(/spent/)
    await expect(connect(a.wallet, qr, api)).rejects.toThrow(/spent/)
    const movedSale = buy()
    await expect(open().retry()).rejects.toThrow(/transferred/)
    await expect(w.update(s, color, serial, recipient, movedSale)).rejects.toThrow(/spent/)
    expect(w.db().pending).toBeUndefined()
    expect(w.db().spent).toBe(spentBefore)
    await expect(signClaim(a.wallet, session, card, request, api, () => true)).rejects.toThrow(/spent/)
    await expect(w.update(s, color, serial, '', undefined, old, claim)).rejects.toThrow(/spent/)
    await expect(reopened.write(reopened.value)).rejects.toThrow(/spent/)
    const newHolder = await w.openProfile(serial, profileRequest, await unlock(b))
    expect(newHolder.value).toMatchObject({ email: '', first: '', newsletter: false })
    valid = await proof(b)
  }
  const noStock = { ...s, items: s.items.map(i => ({ ...i, stock: 0 })) }
  await expect(w.update(noStock, color, serial, '', undefined, valid, claim)).rejects.toThrow(/stock/)
  await expect(w.update(s, color, serial, '', undefined, valid, { ...claim, expires: Date.now() - 1 })).rejects.toThrow(
    /expired/
  )
  expect(w.db().cards[serial].points).toBe(10)
  const before = s.items[0].stock
  const handoff: Handoff = await sign<Handoff['payload']>(makeWallet(), {
    kind: 'mt.reward.v1',
    network: 'test',
    device: 'second',
    owner: user,
    serial,
    tip,
    expires: claim.expires,
    fragment: transfer ? claim.fragment : linked.fragment,
    proof: JSON.stringify(valid)
  })
  const scanned = JSON.parse(JSON.stringify(handoff))
  await verify(scanned)
  const relayed = details(scanned)
  expect(relayed.proof).toEqual(valid)
  expect(() => details(scanned, claim.expires + 1)).toThrow(/Expired/)
  const redeem = () =>
    open().update(s, color, serial, '', undefined, transfer ? relayed.proof : valid, transfer ? relayed.claim : linked)
  const used = await redeem()
  expect(used.points).toBe(0)
  const holder = transfer ? b : a
  expect(await inspect((await connect(holder.wallet)).cards[0], api)).toMatchObject({ points: 0, txid: used.tip })
  await expect(redeem()).rejects.toThrow(/previous/)
  const free = rewardOrder(s, open().db().fulfil!)
  const receipt = action(free.action, free.id)
  expect(receipt).toMatchObject({ total: 0, paid: true, cash: 0, discount: s.items[0].price })
  expect(s.items[0].stock).toBe(before - 1)
  action(free.action, free.id)
  expect(s.items[0].stock).toBe(before - 1)
  expect(s.sales.filter(x => x.id === free.id)).toHaveLength(1)
  open().done()
  await expect(redeem()).rejects.toThrow(/enough/)
  const refill = buy(5500)
  const refilled = await w.update(s, color, serial, '', refill)
  expect(refilled.points).toBe(11)
  await expect(redeem()).rejects.toThrow(/balance changed/)
  const freshClaim = createClaim({
    ...claim,
    tip: refilled.tip,
    nonce: Utils.toHex(Random(16)),
    expires: Date.now() + claimLifetime
  })
  const refreshed = await connect(holder.wallet)
  const signed = await signClaim(holder.wallet, refreshed, refreshed.cards[0], freshClaim, api, () => true)
  const newProof = readProof(signed, freshClaim.challenge, serial)
  const remaining = await w.update(s, color, serial, '', undefined, newProof, freshClaim)
  expect(remaining.points).toBe(1)
  expect((await inspect(refreshed.cards[0], api)).points).toBe(1)
  const second = rewardOrder(s, w.db().fulfil!)
  expect(action(second.action, second.id).total).toBe(0)
  w.done()
  expect(s.items[0].stock).toBe(before - 2)
  const lastSale = buy(8000)
  const topped = await w.update(s, color, serial, '', lastSale)
  const extra = createClaim({
    ...claim,
    reward: s.items[8].name,
    goal: 15,
    tip: topped.tip,
    nonce: Utils.toHex(Random(16)),
    expires: Date.now() + claimLifetime
  })
  const chosen = readProof(
    await signClaim(holder.wallet, refreshed, refreshed.cards[0], extra, api, () => true),
    extra.challenge,
    serial
  )
  await expect(w.update(s, color, serial, '', undefined, chosen, { ...extra, goal: 10 })).rejects.toThrow()
  const final = await w.update(s, color, serial, '', undefined, chosen, extra)
  expect(final.points).toBe(2)
  expect(w.db().fulfil?.reward).toBe('p8')
  const last = await inspect(refreshed.cards[0], api)
  expect(last.changes?.[0]).toMatchObject({ delta: -15, balance: 2, reward: 'Croissant' })
  expect(last.offers?.[1]).toEqual([15, 'Croissant'])
  expect(await w.checkBalance()).toBe(50000 - w.db().spent)
}
test('ten paid stamps, interrupted delivery, reward handover, refill and proof replay', () => lifecycle(false), 60000)
test(
  (desktop ? 'BSV Desktop' : 'Customer') + ' sends a full card, former holder loses access and recipient redeems once',
  () => lifecycle(true),
  60000
)
