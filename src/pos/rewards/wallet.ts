import { PrivateKey, Utils, type WalletInterface, Random, P2PKH } from '@bsv/sdk'
import { MessageBoxClient } from '@bsv/message-box-client'
import * as SecureStore from 'expo-secure-store'
import Storage from 'expo-sqlite/kv-store'
import { randomId, key } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { chain } from '../gateway'
import { broadcasterUrl, requireSeen, verdict } from '../broadcaster'
import { check, type Sale, type Store } from '../store'
import { lookup, get, trace } from './chain'
import { type Proof, type Card, build, transfer, verifyHolder, checkSavedUpdate, type Coin, ordinal } from './token'
const broadcaster = broadcasterUrl(chain, process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL)
const { load, unspent } = lookup(chain)
async function status(id: string) {
  requireSeen(await verdict(broadcaster, id))
}
async function resolveHolder(origin: string, proof: Proof, challenge: string) {
  const [id, vout] = proof.outpoint.split('.')
  const current = { tx: await load(id), index: Number(vout) }
  verifyHolder(proof, challenge, current)
  await trace(current, load, c => c.tx.id('hex') === origin && c.index === 1)
  await status(id)
  await unspent(current)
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
export function rewards(owner: string, user: string, demo: boolean, wallet: WalletInterface, originator: string) {
  const k = ['mt', chain, owner, user].join('.')
  const db = (): Ledger => JSON.parse(Storage.getItemSync(k) || 'null') ?? { spent: 0, date: '', cards: {}, seen: [] }
  const save = (data: Ledger) => Storage.setItemSync(k, JSON.stringify(data))
  async function signer() {
    check(!demo, 'Practice only')
    const net = await wallet.getNetwork({}, originator)
    check(net.network === (chain === 'main' ? 'mainnet' : 'testnet'), 'Wrong wallet network')
    check((await wallet.getPublicKey({ identityKey: true }, originator)).publicKey === user, 'Wrong operator')
    const stored = await SecureStore.getItemAsync(k)
    if (stored) {
      check(/^[0-9a-f]{64}$/i.test(stored), 'Restore the original loyalty wallet')
      return PrivateKey.fromHex(stored)
    }
    const data = db()
    check(
      !data.fund && !data.pending && !data.fulfil && !Object.keys(data.cards).length,
      'Restore the original loyalty wallet'
    )
    const priv = PrivateKey.fromRandom()
    await SecureStore.setItemAsync(k, priv.toHex(), { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY })
    return priv
  }
  async function funding(outpoint?: string) {
    const priv = await signer()
    if (outpoint) {
      const d = db()
      check(!d.pending, 'Resolve pending update first')
      check(
        /^[0-9a-f]{64}[.:_](0|[1-9]\d{0,8})$/.test(outpoint.trim()),
        'Use the funding transaction ID and output index'
      )
      const [id, n] = outpoint.trim().split(/[.:_]/),
        tx = await load(id),
        index = Number(n)
      check(
        tx.outputs[index]?.lockingScript.toHex() === new P2PKH().lock(priv.toAddress()).toHex() &&
          tx.outputs[index].satoshis! > 2,
        'Check funding output'
      )
      await status(id)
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
    const priv = await signer()
    checkSavedUpdate(p, priv.toPublicKey().toString(), d.fund)
    const id = p.updated.tip
    let state = await verdict(broadcaster, id)
    if (state === 'unknown') {
      // Only a missing transaction needs submitting. A lost POST response is
      // ambiguous, so always read the same txid before committing any changes.
      await get(broadcaster + '/tx', { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: p.ef }).catch(
        () => undefined
      )
    }
    for (const delay of [0, 1000, 2500, 4000]) {
      if (state !== 'unknown' && state !== 'pending') break
      await new Promise(resolve => setTimeout(resolve, delay))
      state = await verdict(broadcaster, id)
    }
    requireSeen(state)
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
    await status(id)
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
      if (existing.tip !== id) await status(existing.tip)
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
    check(
      Number.isSafeInteger(bytes) && bytes > 0 && Number.isSafeInteger(satoshis) && satoshis > 0,
      'Invalid fee policy'
    )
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
