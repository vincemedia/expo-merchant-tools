import { matchingReward, stampAward, tiers } from './program'
import { blankProfile, validateProfile, type Profile } from './profile'
import { createClaim, checkClaim, type Claim } from './claim'
import { Hash, PrivateKey, Utils, type WalletInterface, Random, P2PKH } from '@bsv/sdk'
import { MessageBoxClient } from '@bsv/message-box-client'
import * as SecureStore from 'expo-secure-store'
import Storage from 'expo-sqlite/kv-store'
import { randomId, key } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { chain } from '../gateway'
import { broadcasterUrl, confirmSavedUpdate, requireSeen, verdict } from '../broadcaster'
import { check, type Sale, type Store } from '../store'
import { lookup, get, trace, balance } from './chain'
import { type Proof, type Card, build, transfer, verifyHolder, checkSavedUpdate, type Coin, ordinal } from './token'
const broadcaster = broadcasterUrl(chain, process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL)
const index = lookup(chain, {
  read: key => Storage.getItemSync(key),
  write: (key, value) => Storage.setItemSync(key, value)
})
const { load, unspent } = index
async function status(id: string) {
  const state = await verdict(broadcaster, id)
  check(
    state !== 'unknown',
    'The till’s broadcaster cannot see this transaction yet. Retry shortly or ask the owner to check the wallet network and broadcaster.'
  )
  requireSeen(state)
}
async function resolveHolder(
  origin: string,
  proof: Proof,
  challenge: string,
  purpose: 'profile' | 'redeem' = 'redeem'
) {
  const [id, vout] = proof.outpoint.split('.')
  const current = { tx: await load(id), index: Number(vout) }
  verifyHolder(proof, challenge, current, purpose)
  await trace(current, load, c => c.tx.id('hex') === origin && c.index === 1)
  await status(id)
  await unspent(current)
}
export type Activity = { at: number; delta: number; balance: number; purchase?: number; reward?: string }
type RecordCard = { card: Card; origin: string; tip: string; points: number; activity?: Activity[] }
type Pending = {
  beef: string
  ef: string
  updated: RecordCard
  recipient?: string
  keyID: string
  sale?: string
  reward?: string
  approval?: { outpoint: string; expires: number; cost: number; attempted?: boolean }
}
type Ledger = {
  fund?: string
  spent: number
  date: string
  seen: string[]
  cards: Record<string, RecordCard>
  profiles?: Record<string, string>
  pending?: Pending
  fulfil?: { txid: string; reward: string }
}
export function stampsDue(owner: string, user: string, device: string, store: Store, sale: Sale) {
  if (
    sale.payment ||
    !sale.paid ||
    sale.user !== user ||
    (sale.device && sale.device !== device) ||
    !store.items.some(i => i.id === store.program.reward && !i.archived)
  )
    return 0
  const ledger: Ledger | null = JSON.parse(Storage.getItemSync(['mt', chain, owner, user].join('.')) || 'null')
  if (ledger?.seen.includes(sale.id)) return 0
  return stampAward(store.program, sale)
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
  async function checkBalance() {
    const d = db()
    if (!d.fund) return 0
    const [id, n] = d.fund.split('.'),
      coin = { tx: await load(id), index: Number(n) }
    await status(id)
    await unspent(coin)
    const out = coin.tx.outputs[coin.index]
    check(out?.lockingScript.toHex() === new P2PKH().lock(await funding()).toHex(), 'Check funding address')
    return out.satoshis!
  }
  async function findFunding() {
    const addr = await funding()
    const rows = await (
      await get('https://api.whatsonchain.com/v1/bsv/' + chain + '/address/' + addr + '/unspent')
    ).json()
    check(Array.isArray(rows), 'Check the funding address')
    const candidates = rows.filter(
      x => x.value > 2 && /^[0-9a-f]{64}$/.test(x.tx_hash) && Number.isSafeInteger(x.tx_pos)
    )
    check(candidates.length === 1, 'Scan a specific funding output if there are zero or multiple deposits.')
    await funding(candidates[0].tx_hash + '.' + candidates[0].tx_pos)
    return checkBalance()
  }
  async function inspectCard(serial: string, outpoint: string) {
    check(/^[0-9a-f]{64}\.\d{1,8}$/.test(outpoint), 'Invalid card reference')
    const [id, n] = outpoint.split('.')
    const state = await balance({ tx: await load(id), index: Number(n) }, serial, index)
    await status(state.txid)
    return state
  }
  // An authenticated, operator-bound snapshot. Never export plaintext signing material.
  const backupKey = {
    protocolID: [2, 'merchant tools recovery'] as [2, string],
    keyID: k,
    counterparty: 'self' as const
  }
  // A transfer changes the holder output, so the new owner cannot inherit a profile or consent.
  async function openProfile(serial: string, request?: Claim, proof?: Proof) {
    const entry = db().cards[serial]
    check(entry, 'Use the issuing till for private details.')
    const expires = demo ? Date.now() + 180000 : request?.expires || 0
    const id = serial + '.' + (demo ? 'sample' : proof?.outpoint)
    const params = {
      protocolID: [2, 'merchant tools profile'] as [2, string],
      keyID: k + '.' + id,
      counterparty: 'self' as const
    }
    async function authorise() {
      if (demo) return
      check(
        request &&
          proof &&
          request.goal === 0 &&
          request.serial === serial &&
          request.network === chain &&
          request.reward === 'Private profile' &&
          createClaim(request).challenge === request.challenge &&
          proof.origin === serial &&
          request.tip === db().cards[serial]?.tip &&
          expires > Date.now() &&
          expires <= Date.now() + 195000,
        'Ask the customer to approve profile access again.'
      )
      await resolveHolder(entry.origin, proof, request.challenge, 'profile')
    }
    await authorise()
    const saved = db().profiles?.[id]
    let value = { ...blankProfile }
    if (saved) {
      const raw = demo
        ? saved
        : Utils.toUTF8(
            (await wallet.decrypt({ ...params, ciphertext: Utils.toArray(saved, 'base64') }, originator)).plaintext
          )
      value = JSON.parse(raw)
    }
    check(Date.now() < expires, 'Profile access expired.')
    return {
      value,
      expires,
      async write(next?: Profile) {
        const raw = next ? JSON.stringify(validateProfile(next, value)) : undefined
        await authorise()
        const encrypted =
          raw &&
          (demo
            ? raw
            : Utils.toBase64(
                (await wallet.encrypt({ ...params, plaintext: Utils.toArray(raw, 'utf8') }, originator)).ciphertext
              ))
        const latest = db()
        check(
          !latest.pending && !latest.fulfil && latest.profiles?.[id] === saved && Date.now() < expires,
          'Profile changed or expired. Open it again.'
        )
        latest.profiles ??= {}
        if (encrypted) latest.profiles[id] = encrypted
        else delete latest.profiles[id]
        save(latest)
      }
    }
  }
  async function backup() {
    const priv = await signer(),
      data = db()
    check(!data.pending && !data.fulfil, 'Finish the previous update first')
    const { ciphertext } = await wallet.encrypt(
      { ...backupKey, plaintext: Utils.toArray(JSON.stringify({ version: 1, k, issuer: priv.toHex(), data }), 'utf8') },
      originator
    )
    return Utils.toBase64(ciphertext)
  }
  const verifiedKey = k + '.checked'
  const snapshot = (data: Ledger) => Utils.toHex(Hash.sha256(Utils.toArray(JSON.stringify(data), 'utf8')))
  function lastVerified() {
    const saved = Storage.getItemSync(verifiedKey)
    if (!saved) return
    const [hash, at] = saved.split('/')
    if (hash === snapshot(db()) && Number(at) > 0) return Number(at)
  }
  async function checkCopy(ciphertext: string, verifyOnly: boolean) {
    check(
      !demo && (verifyOnly || (!(await SecureStore.getItemAsync(k)) && !Storage.getItemSync(k))),
      'Restore on an empty replacement till before creating its funding address.'
    )
    check((await wallet.getPublicKey({ identityKey: true }, originator)).publicKey === user, 'Wrong operator')
    check(
      (await wallet.getNetwork({}, originator)).network === (chain === 'main' ? 'mainnet' : 'testnet'),
      'Wrong network'
    )
    const { plaintext } = await wallet.decrypt(
      { ...backupKey, ciphertext: Utils.toArray(ciphertext.trim(), 'base64') },
      originator
    )
    const restored = JSON.parse(Utils.toUTF8(plaintext))
    check(
      restored.version === 1 && restored.k === k && /^[0-9a-f]{64}$/.test(restored.issuer),
      'Backup belongs to a different till'
    )
    const data: Ledger = restored.data
    check(!data.pending && !data.fulfil && Array.isArray(data.seen) && data.cards, 'Invalid snapshot')
    if (verifyOnly) {
      check((await SecureStore.getItemAsync(k)) === restored.issuer, 'This copy belongs to a different loyalty wallet.')
      check(snapshot(data) === snapshot(db()), 'This copy is out of date. Save a new backup on this till.')
    }
    const signingKey = PrivateKey.fromHex(restored.issuer),
      pub = signingKey.toPublicKey().toString()
    for (const [serial, entry] of Object.entries(data.cards)) {
      check(serial === entry.card.serial, 'Card reference mismatch')
      await status(entry.tip)
      const tx = await load(entry.tip)
      check(
        tx.outputs[0].lockingScript.toHex() === ordinal(pub, entry.card, entry.points).toHex(),
        'Card snapshot mismatch'
      )
      await unspent({ tx, index: 0 })
    }
    if (data.fund) {
      const [id, n] = data.fund.split('.')
      const tx = await load(id)
      check(
        tx.outputs[Number(n)]?.lockingScript.toHex() === new P2PKH().lock(signingKey.toAddress()).toHex(),
        'Backup funding key mismatch'
      )
      await status(id)
      await unspent({ tx, index: Number(n) })
    }
    if (verifyOnly) {
      check(snapshot(data) === snapshot(db()), 'The till changed. Verify a new backup.')
      Storage.setItemSync(verifiedKey, snapshot(data) + '/' + Date.now())
      return
    }
    await SecureStore.setItemAsync(k, restored.issuer, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY
    })
    save(data)
  }
  async function retry() {
    const d = db(),
      p = d.pending
    check(p, 'No saved transaction')
    const priv = await signer()
    checkSavedUpdate(p, priv.toPublicKey().toString(), d.fund)
    await confirmSavedUpdate(broadcaster, p.updated.tip, p.ef, async () => {
      if (!p.reward) return
      // The credential can move independently of the stamp output between
      // signing and a retry. Never post an old holder’s saved redemption.
      const approval = p.approval
      check(approval, 'Check this previous reward with the owner before continuing.')
      const [id, index] = approval.outpoint.split('.')
      const tx = await load(id)
      const moved = await lookup(chain).spent({ tx, index: Number(index) })
      if (moved || Date.now() >= approval.expires) {
        const latest = db()
        if (latest.pending?.updated.tip === p.updated.tip && latest.pending.approval?.attempted === false) {
          // It never left this device. An ambiguous POST must remain recoverable.
          delete latest.pending
          latest.spent -= approval.cost
          save(latest)
          throw Error('Card transferred or approval expired. Scan the current holder’s card and start again.')
        }
        throw Error('This approval ended. Check the saved transaction with the owner before serving a reward.')
      }
      check(db().pending?.updated.tip === p.updated.tip, 'Refresh the card before continuing.')
      approval.attempted = true
      save(d)
    })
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
    request?: Claim,
    relay?: { sale: string; earned: number; tip: string; purchase?: number }
  ) {
    const d = db(),
      p = s.program,
      existing = d.cards[serial]
    check(!d.pending && !d.fulfil, 'Finish the previous card update first')
    check(!serial || Object.hasOwn(d.cards, serial), 'Use a card from this till.')
    const before = snapshot(d)
    const redeem = !sale && !relay
    const tier = redeem && request ? matchingReward(s, request) : p
    const item = s.items.find(x => x.id === tier.reward && !x.archived)
    check(item, 'Choose a reward product first')
    const points = relay ? relay.earned : sale ? stampAward(p, sale) : -tier.goal
    if (relay)
      check(
        !sale &&
          existing?.tip === relay.tip &&
          Number.isSafeInteger(points) &&
          points > 0 &&
          !d.seen.includes(relay.sale),
        'Check the previous point update.'
      )
    if (sale) {
      const recorded = s.sales.find(x => x.id === sale.id)
      check(
        recorded?.paid &&
          !recorded.payment &&
          recorded.user === user &&
          recorded.device === sale.device &&
          recorded.total === sale.total &&
          recorded.tip === sale.tip &&
          sale.paid &&
          sale.user === user &&
          (!sale.device || sale.device === Storage.getItemSync('mt.device')) &&
          !d.seen.includes(sale.id) &&
          points > 0,
        'Choose an eligible sale from this till. Each receipt earns points once.'
      )
    }
    if (redeem)
      check(
        existing && existing.points >= tier.goal && item.stock > 0 && !item.recall && !item.serialRequired,
        'Not enough points or stock'
      )
    const card: Card = {
      v: 2,
      title: p.title,
      shop: s.config.name,
      color,
      goal: p.goal,
      reward: s.items.find(x => x.id === p.reward)!.name,
      ...(p.extras?.length
        ? { offers: tiers(p).map(t => [t.goal, s.items.find(x => x.id === t.reward)!.name] as [number, string]) }
        : {}),
      ...(redeem ? { collected: item.name } : {}),
      serial: existing?.card.serial ?? randomId()
    }
    const updated: RecordCard = {
      card,
      activity: [
        {
          at: Date.now(),
          delta: points,
          balance: (existing?.points || 0) + points,
          purchase: sale ? sale.total - sale.tip : relay?.purchase,
          reward: redeem ? item.name : undefined
        },
        ...(existing?.activity ?? [])
      ],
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
        check(proof && request && proof.origin === existing.card.serial, 'Scan the customer’s reward confirmation.')
        checkClaim(request, chain, serial, { txid: existing.tip, points: existing.points, goal: p.goal })
        check(
          request.goal === tier.goal &&
            request.reward === item.name &&
            createClaim(request).challenge === request.challenge,
          'Check the reward and start again.'
        )
        await resolveHolder(existing.origin, proof, request.challenge)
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
    if (redeem) check(request && Date.now() < request.expires, 'This code expired. Start a new reward.')
    updated.tip = tx.id('hex')
    updated.origin ||= updated.tip
    check(snapshot(db()) === before, 'The till changed. Refresh and try again.')
    d.pending = {
      updated,
      beef: tx.toHexAtomicBEEF(),
      ef: tx.toHexEF(),
      recipient: existing ? undefined : recipient,
      keyID,
      sale: sale?.id ?? relay?.sale,
      reward: redeem ? item.id : undefined,
      approval:
        redeem && proof && request
          ? { outpoint: proof.outpoint, expires: request.expires, cost, attempted: false }
          : undefined
    }
    d.spent += cost
    save(d)
    return retry()
  }
  return {
    db,
    example(s: Store, color: string) {
      check(demo && owner === 'owner' && user === 'owner', 'Practice only')
      const d = db(),
        serial = 'd'.repeat(32)
      if (!d.cards[serial]) {
        const item = s.items.find(i => i.id === s.program.reward)
        check(item, 'Choose a reward first.')
        const now = Date.now(),
          goal = s.program.goal
        const first = goal,
          second = goal + 5
        d.cards[serial] = {
          card: { v: 2, title: s.program.title, goal, reward: item.name, shop: s.config.name, color, serial },
          points: second,
          tip: randomId() + randomId(),
          origin: serial,
          activity: [
            { at: now - 86400000, delta: 5, balance: second, purchase: s.program.step * 5 },
            { at: now - 604800000, delta: first, balance: first, purchase: s.program.step * first }
          ]
        }
        save(d)
      }
      return serial
    },
    funding,
    checkBalance,
    findFunding,
    inspectCard,
    openProfile,
    backup,
    restore: (ciphertext: string) => checkCopy(ciphertext, false),
    verifyBackup: (ciphertext: string) => checkCopy(ciphertext, true),
    lastVerified,
    update,
    retry,
    done() {
      const d = db()
      delete d.fulfil
      save(d)
    }
  }
}
