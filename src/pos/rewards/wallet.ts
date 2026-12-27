import { Transaction, PrivateKey, Utils, type WalletInterface, Random, P2PKH } from '@bsv/sdk'
import { MessageBoxClient } from '@bsv/message-box-client'
import * as SecureStore from 'expo-secure-store'
import Storage from 'expo-sqlite/kv-store'
import { randomId, key } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { chain } from '../gateway'
import { check, type Sale, type Store } from '../store'
import { type Proof, type Card, build, transfer, verifyHolder, type Coin, ordinal } from './token'
const broadcaster =
  process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL ||
  (chain === 'main' ? 'https://arcade-us-1.bsvblockchain.tech' : 'https://arcade-v2-testnet-us-1.bsvblockchain.tech')
const lookup = 'https://api.whatsonchain.com/v1/bsv/' + chain
const validTx = /^[a-f0-9]{64}$/
async function get(url: string, options: RequestInit = {}) {
  const r = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) })
  check(r.ok, 'Chain data unavailable. Try again.')
  return r
}
async function load(id: string) {
  check(validTx.test(id), 'Invalid transaction')
  const hex = (await (await get(lookup + '/tx/' + id + '/beef')).text()).trim()
  const tx = Transaction.fromHexBEEF(hex, id)
  check(tx.id('hex') === id, 'Transaction mismatch')
  return tx
}
async function unspent({ tx, index }: Coin) {
  const utxo = { txid: tx.id('hex'), vout: index }
  const [r] = await (
    await get(lookup + '/utxos/spent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ utxos: [utxo] })
    })
  ).json()
  check(
    r?.error === '' && r?.utxo?.txid === utxo.txid && r.utxo.vout === index && r.spentIn === undefined,
    'Output spent or unavailable. Refresh before continuing.'
  )
}
async function status(id: string) {
  const r = await (await get(broadcaster + '/tx/' + id)).json()
  check(
    r.txid === id &&
      !r.competingTxs?.length &&
      ['SEEN_ON_NETWORK', 'SEEN_MULTIPLE_NODES', 'STUMP_PROCESSING', 'MINED', 'IMMUTABLE'].includes(r.txStatus),
    'Awaiting network verification'
  )
}
async function resolveHolder(origin: string, proof: Proof, challenge: string) {
  const [id, vout] = proof.outpoint.split('.')
  const current = { tx: await load(id), index: Number(vout) }
  verifyHolder(proof, challenge, current)
  await unspent(current)
  let { tx, index } = current
  // Trace sat positions back through transfers, including transactions with extra funding inputs.
  for (let depth = 0; depth < 100; depth++) {
    check(tx.outputs[index]?.satoshis === 1, 'Lost card origin')
    if (tx.id('hex') === origin) {
      check(index === 1, 'Wrong credential')
      return
    }
    let offset = tx.outputs.slice(0, index).reduce((a, o) => a + o.satoshis!, 0)
    let prev: Coin | undefined
    for (const input of tx.inputs) {
      const source = input.sourceTransaction ?? (await load(input.sourceTXID!))
      const value = source.outputs[input.sourceOutputIndex].satoshis!
      if (offset < value) {
        check(value === 1, 'Card was merged')
        prev = { tx: source, index: input.sourceOutputIndex }
        break
      }
      offset -= value
    }
    check(prev, 'Card ancestry unavailable')
    tx = prev.tx
    index = prev.index
  }
  throw Error('Card history needs review')
}
type RecordCard = { card: Card; origin: string; tip: string; points: number }
type Pending = {
  beef: string
  ef: string
  updated: RecordCard
  recipient?: string
  keyID: string
  sale?: string
  reward?: string
}
type Ledger = {
  fund?: string
  spent: number
  date: string
  seen: string[]
  cards: Record<string, RecordCard>
  pending?: Pending
  fulfil?: { txid: string; reward: string }
}
export function rewards(user: string, demo: boolean, wallet: WalletInterface, originator: string) {
  const k = 'mt.' + chain + '.' + user
  const db = (): Ledger => JSON.parse(Storage.getItemSync(k) || 'null') ?? { spent: 0, date: '', cards: {}, seen: [] }
  const save = (data: Ledger) => Storage.setItemSync(k, JSON.stringify(data))
  async function signer() {
    check(!demo, 'Practice only')
    const net = await wallet.getNetwork({}, originator)
    check(net.network === (chain === 'main' ? 'mainnet' : 'testnet'), 'Wrong wallet network')
    check((await wallet.getPublicKey({ identityKey: true }, originator)).publicKey === user, 'Wrong operator')
    const stored = await SecureStore.getItemAsync(k)
    if (stored) return PrivateKey.fromHex(stored)
    check(!db().fund && !Object.keys(db().cards).length, 'Restore the original loyalty wallet')
    const priv = PrivateKey.fromRandom()
    await SecureStore.setItemAsync(k, priv.toHex(), { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY })
    return priv
  }
  async function funding(outpoint?: string) {
    const priv = await signer()
    if (outpoint) {
      const d = db()
      check(!d.pending, 'Resolve pending update first')
      const [id, n] = outpoint.trim().split(/[.:_]/),
        tx = await load(id),
        index = Number(n)
      check(
        tx.outputs[index]?.lockingScript.toHex() === new P2PKH().lock(priv.toAddress()).toHex() &&
          tx.outputs[index].satoshis! > 2,
        'Check funding output'
      )
      await unspent({ tx, index })
      d.fund = id + '.' + index
      save(d)
    }
    return priv.toAddress(chain === 'main' ? 'mainnet' : 'testnet')
  }
  async function retry() {
    const d = db(),
      p = d.pending
    check(p, 'No saved transaction')
    await signer()
    await get(broadcaster + '/tx', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: p.ef })
    await status(p.updated.tip)
    if (p.recipient) {
      const inbox = new MessageBoxClient({ walletClient: wallet, host: 'https://message-box-us-1.bsvb.tech' })
      await inbox.sendMessage({
        recipient: p.recipient,
        messageBox: 'collectibles_inbox',
        body: JSON.stringify({
          type: 'collectible',
          version: 1,
          transaction: Utils.toArray(p.beef, 'hex'),
          outputIndex: 1,
          protocolID: transfer,
          keyID: p.keyID,
          name: p.updated.card.title
        })
      })
    }
    d.cards[p.updated.card.serial] = p.updated
    d.fund = p.updated.tip + '.' + (p.recipient ? 2 : 1)
    if (p.sale) d.seen.push(p.sale)
    if (p.reward) d.fulfil = { txid: p.updated.tip, reward: p.reward }
    delete d.pending
    save(d)
    return p.updated
  }
  async function update(
    s: Store,
    color: string,
    serial: string,
    recipient: string,
    sale?: Sale,
    proof?: Proof,
    challenge = ''
  ) {
    const d = db(),
      p = s.program,
      existing = d.cards[serial]
    check(!d.pending && !d.fulfil, 'Finish the previous card update first')
    const item = s.items.find(x => x.id === p.reward)
    check(item, 'Choose a reward product first')
    const redeem = !sale
    const points = redeem ? -p.goal : Math.floor((sale.total - sale.tip) / p.step)
    if (sale)
      check(
        sale.paid && sale.user === user && !d.seen.includes(sale.id) && points > 0,
        'Choose an eligible, unstamped sale from this till'
      )
    if (redeem) check(existing && existing.points >= p.goal && item.stock > 0, 'Not enough stamps or stock')
    const card: Card = {
      title: p.title,
      shop: s.config.name,
      color,
      goal: p.goal,
      reward: item.name,
      serial: existing?.card.serial ?? randomId()
    }
    const updated: RecordCard = {
      card,
      points: (existing?.points || 0) + points,
      tip: randomId() + randomId(),
      origin: existing?.origin || ''
    }
    if (demo) {
      updated.origin ||= updated.tip
      d.cards[card.serial] = updated
      if (sale) d.seen.push(sale.id)
      if (redeem) d.fulfil = { txid: updated.tip, reward: item.id }
      save(d)
      return updated
    }
    const priv = await signer()
    check(d.fund, 'Fund the separate loyalty wallet first')
    const [id, n] = d.fund.split('.'),
      fund = { tx: await load(id), index: Number(n) }
    await unspent(fund)
    let prior: Coin | undefined
    const keyID = Utils.toBase64(Random(16))
    let pub: string | undefined
    if (existing) {
      prior = { tx: await load(existing.tip), index: 0 }
      check(
        prior.tx.outputs[0].lockingScript.toHex() ===
          ordinal(priv.toPublicKey().toString(), existing.card, existing.points).toHex(),
        'Invalid card state'
      )
      await unspent(prior)
      await status(existing.tip)
      if (redeem) {
        check(proof && challenge && proof.origin === existing.card.serial, 'Scan holder proof')
        await resolveHolder(existing.origin, proof, challenge)
      }
    } else {
      check(sale, 'A paid sale is required')
      pub = (
        await wallet.getPublicKey(
          { protocolID: transfer, keyID, counterparty: key(recipient), forSelf: false },
          originator
        )
      ).publicKey
    }
    const date = new Date().toISOString().slice(0, 10)
    if (d.date !== date) {
      d.date = date
      d.spent = 0
    }
    const { satoshis, bytes } = (await (await get(broadcaster + '/policy')).json()).policy.miningFee
    const { tx, cost } = await build({
      key: priv,
      fund,
      prior,
      card,
      recipient: pub,
      points: updated.points,
      rate: Math.max(100, Math.ceil((1000 * satoshis) / bytes)),
      budget: Math.min(1500, 15000 - d.spent)
    })
    updated.tip = tx.id('hex')
    updated.origin ||= updated.tip
    d.pending = {
      updated,
      beef: tx.toHexAtomicBEEF(),
      ef: tx.toHexEF(),
      recipient: existing ? undefined : recipient,
      keyID,
      sale: sale?.id,
      reward: redeem ? item.id : undefined
    }
    d.spent += cost
    save(d)
    return retry()
  }
  return {
    db,
    funding,
    update,
    retry,
    done() {
      const d = db()
      delete d.fulfil
      save(d)
    }
  }
}
