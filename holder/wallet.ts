import { Script, Utils, PublicKey, type WalletInterface } from '@bsv/sdk'
import { balance, cardLock, metadata, lookup } from '../src/pos/rewards/chain'
import { checkClaim, type RequestCode } from '../src/pos/rewards/claim'

export type Wallet = Pick<WalletInterface, 'getNetwork' | 'getPublicKey' | 'listOutputs' | 'createSignature'>
export type Card = {
  title: string
  shop: string
  serial: string
  outpoint: string
  script: string
  instructions: string
}
export type Session = { network: 'main' | 'test'; identity: string; cards: Card[] }
export type Stamps = Awaited<ReturnType<typeof balance>>
export type Chain = ReturnType<typeof lookup>
export async function connect(wallet: Wallet, request?: RequestCode, reader?: Chain): Promise<Session> {
  const { network } = await wallet.getNetwork({})
  if (network !== 'mainnet' && network !== 'testnet') throw Error('Use a mainnet or testnet wallet.')
  const { publicKey: identity } = await wallet.getPublicKey({ identityKey: true })
  if (request?.serial && request.credential) {
    // The till supplies derivation instructions, never an authoritative script.
    // Bind the wallet to the actual original output before offering approval.
    const net = network === 'mainnet' ? 'main' : 'test'
    if (net !== request.network) throw Error('Use the same wallet network as the till.')
    const { origin, issuer, keyID } = request.credential
    const api = reader ?? lookup(net)
    const tx = await api.load(origin)
    const out = tx.outputs[1]
    if (tx.id('hex') !== origin || out?.satoshis !== 1) throw Error('Invalid membership output.')
    const fields = metadata(out.lockingScript)
    if (fields.app !== 'Merchant Tools' || fields.card !== request.serial || fields.stamps !== undefined)
      throw Error('This request is for another card.')
    const params = { protocolID: [2, '1sat ordinal transfer'] as [2, string], keyID, counterparty: issuer }
    const { publicKey } = await wallet.getPublicKey({ ...params, forSelf: true })
    if (cardLock(out.lockingScript) !== Utils.toHex(PublicKey.fromString(publicKey).toHash() as number[]))
      throw Error('Use the wallet that showed its identity at this till.')
    await api.unspent({ tx, index: 1 })
    return {
      network: net,
      identity,
      cards: [
        {
          title: fields.name || 'Loyalty card',
          shop: fields.collection || 'Shop',
          serial: request.serial,
          outpoint: origin + '.1',
          script: out.lockingScript.toHex(),
          instructions: JSON.stringify(params)
        }
      ]
    }
  }
  const cards: Card[] = []
  const seen = new Set<string>()
  for (let offset = 0; ;) {
    const { outputs, totalOutputs } = await wallet.listOutputs({
      basket: 'collectibles',
      includeCustomInstructions: true,
      include: 'locking scripts',
      limit: 100,
      offset
    })
    const before = seen.size
    for (const o of outputs) {
      if (seen.has(o.outpoint)) continue
      seen.add(o.outpoint)
      if (
        !o.spendable ||
        o.satoshis !== 1 ||
        !o.customInstructions ||
        !o.lockingScript ||
        !/^([a-f0-9]{64})\.(0|[1-9]\d{0,7})$/.test(o.outpoint)
      )
        continue
      try {
        const script = Script.fromHex(o.lockingScript)
        cardLock(script)
        const fields = metadata(script)
        if (fields.app !== 'Merchant Tools' || !/^([a-f0-9]{32})$/.test(fields.card) || fields.stamps !== undefined)
          continue
        cards.push({
          serial: fields.card,
          shop: fields.collection?.slice(0, 80) || 'Loyalty card',
          title: fields.name?.slice(0, 100) || fields.card.slice(0, 8),
          outpoint: o.outpoint,
          script: o.lockingScript.toLowerCase(),
          instructions: o.customInstructions
        })
      } catch {
        /* Unrelated or malformed collectibles must not hide valid cards. */
      }
    }
    offset += outputs.length
    if (offset >= totalOutputs || seen.size === before) break
  }
  return { network: network === 'mainnet' ? 'main' : 'test', identity, cards }
}

export async function inspect(card: Card, api: Chain) {
  const [id, n] = card.outpoint.split('.')
  const coin = { tx: await api.load(id), index: Number(n) }
  if (coin.tx.outputs[coin.index]?.lockingScript.toHex() !== card.script)
    throw Error('The card changed. Refresh your wallet and try again.')
  return balance(coin, card.serial, api)
}

// A claim is the only path to a signature. The displayed code is a comparison aid,
// never authorisation. Sign the full challenge using the key for this exact output.
export async function signClaim(
  wallet: Wallet,
  session: Session,
  card: Card,
  request: RequestCode,
  api: Chain,
  active: () => boolean
) {
  const checkActive = () => {
    if (!active() || Date.now() >= request.expires) throw Error('This request has ended. Ask for a new code.')
  }
  checkActive()
  const latest = await inspect(card, api)
  checkActive()
  checkClaim(request, session.network, card.serial, latest)
  if (
    (await wallet.getNetwork({})).network !== (session.network === 'main' ? 'mainnet' : 'testnet') ||
    (await wallet.getPublicKey({ identityKey: true })).publicKey !== session.identity
  )
    throw Error('Wallet changed. Connect again.')
  const { protocolID, keyID, counterparty } = JSON.parse(card.instructions)
  if (
    !Array.isArray(protocolID) ||
    protocolID.length !== 2 ||
    protocolID[0] !== 2 ||
    protocolID[1] !== '1sat ordinal transfer' ||
    typeof keyID !== 'string' ||
    !keyID ||
    keyID.length > 800 ||
    typeof counterparty !== 'string' ||
    !/^0[23][a-f0-9]{64}$/i.test(counterparty)
  )
    throw Error('This wallet cannot sign for that card. Open the wallet that holds it.')
  const params = { protocolID: [2, '1sat ordinal transfer'] as [2, string], keyID, counterparty }
  const { publicKey } = await wallet.getPublicKey({ ...params, forSelf: true })
  if (cardLock(Script.fromHex(card.script)) !== Utils.toHex(PublicKey.fromString(publicKey).toHash() as number[]))
    throw Error('Open the wallet that holds this card.')
  checkActive()
  const { signature } = await wallet.createSignature({
    ...params,
    data: Utils.toArray(
      'merchant tools ' +
        (request.serial && request.goal === 0 ? 'profile' : 'redeem') +
        ' ' +
        card.outpoint +
        ' ' +
        request.challenge,
      'utf8'
    )
  })
  checkActive()
  return JSON.stringify({
    origin: card.serial,
    challenge: request.challenge,
    outpoint: card.outpoint,
    publicKey,
    signature
  })
}
