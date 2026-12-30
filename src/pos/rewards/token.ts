import { metalV1 } from './finish'
import { LockingScript, P2PKH, PublicKey, PrivateKey, Transaction, Utils, Signature, Hash } from '@bsv/sdk'
import { z } from 'zod'
import { cardLock } from './chain'
import { check } from '../store'
export const transfer: [2, string] = [2, '1sat ordinal transfer']
const hex = (text: string) => Utils.toHex(Utils.toArray(text, 'utf8'))
const safe = (name: string) => name.replace(/[<>&"']/g, '').slice(0, 32)
export const hash = (s: string) => Utils.toHex(Hash.sha256(Utils.toArray(s, 'utf8')))
export type Card = {
  v?: 2
  finish?: 'metal-v1'
  title: string
  shop: string
  color: string
  goal: number
  reward: string
  serial: string
  offers?: [number, string][]
  collected?: string
}
// Existing outputs are verified byte for byte. Only opt new inscriptions into the metallic artwork.
const sheen =
  '<defs><linearGradient id="m" y2="35%">' +
  metalV1
    .map(([offset, opacity]) => '<stop offset="' + offset + '" stop-color="white" stop-opacity="' + opacity + '"/>')
    .join('') +
  '</linearGradient></defs><rect width="600" height="340" rx="36" fill="url(#m)"/>'
export function art(c: Card, points?: number) {
  const n = Math.min(30, c.goal),
    cols = Math.min(n, 10)
  const dots = Array.from(
    { length: n },
    (_, i) =>
      '<circle cx="' +
      (55 + (i % cols) * 52) +
      '" cy="' +
      (160 + Math.floor(i / cols) * 39) +
      '" r="15" fill="white" opacity="' +
      (i < Math.floor(((points ?? 0) * n) / c.goal) ? 1 : 0.28) +
      '"/>'
  ).join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340"><rect width="600" height="340" rx="36" fill="' +
    (/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : c.finish === 'metal-v1' ? '#101012' : '#145ae0') +
    '"/>' +
    (c.finish === 'metal-v1' ? sheen : '') +
    '<g fill="white" font-family="sans-serif"><text x="38" y="52" font-size="21">' +
    safe(c.shop) +
    '</text><text x="36" y="107" font-weight="bold" font-size="39">' +
    safe(c.title) +
    '</text>' +
    dots +
    '<text x="38" y="302" font-size="20">' +
    (points === undefined
      ? 'Member #' + safe(c.serial).slice(0, 8)
      : points + (c.finish === 'metal-v1' ? (points === 1 ? ' point' : ' points') : ' stamps')) +
    ' · ' +
    c.goal +
    ' for ' +
    safe(c.reward).slice(0, 19) +
    '</text></g></svg>'
  )
}
export function ordinal(pub: string, c: Card, points?: number) {
  const meta = {
    app: 'Merchant Tools',
    type: 'ord',
    name: c.title + ' #' + c.serial.slice(0, 8),
    collection: c.shop,
    card: c.serial,
    ...(points === undefined
      ? {}
      : {
          stamps: String(points),
          goal: String(c.goal),
          ...(c.v === 2 ? { reward: c.reward } : {}),
          ...(c.offers ? { offers: JSON.stringify(c.offers) } : {}),
          ...(c.collected ? { collected: c.collected } : {})
        })
  }
  const fields = Object.entries(meta).flat().map(hex).join(' ')
  return LockingScript.fromASM(
    'OP_0 OP_IF ' +
      hex('ord') +
      ' OP_1 ' +
      hex('image/svg+xml') +
      ' OP_0 ' +
      hex(art(c, points)) +
      ' OP_ENDIF ' +
      new P2PKH().lock(PublicKey.fromString(pub).toAddress()).toASM() +
      ' OP_RETURN ' +
      hex('1PuQa7K62MiKCtssSLKy1kh56WWU7MtUR5') +
      ' ' +
      hex('SET') +
      ' ' +
      fields
  )
}
export type Coin = { tx: Transaction; index: number }
export async function build({
  key,
  fund,
  prior,
  card,
  recipient,
  points,
  rate,
  budget
}: {
  key: PrivateKey
  fund: Coin
  prior?: Coin
  card: Card
  recipient?: string
  points: number
  rate: number
  budget: number
}) {
  const pk = key.toPublicKey().toString(),
    lock = new P2PKH().lock(key.toAddress())
  const source = fund.tx.outputs[fund.index]
  check(source?.lockingScript.toHex() === lock.toHex() && source.satoshis! > 2, 'Use a funding output for this till')
  check(
    Number.isSafeInteger(points) && points >= 0 && Number.isFinite(rate) && rate > 0,
    'Invalid point count or fee rate'
  )
  check(prior ? !recipient : !!recipient, 'Unexpected card output')
  check(Number.isSafeInteger(budget) && budget > 0 && budget <= 1500, 'Invalid loyalty budget')
  if (prior) {
    const previous = prior.tx.outputs[prior.index]
    check(
      prior.index === 0 &&
        previous?.satoshis === 1 &&
        cardLock(previous.lockingScript) === Utils.toHex(key.toPublicKey().toHash() as number[]),
      'Invalid card state'
    )
  }
  const spent = prior ? 0 : 2
  let fee = 1
  for (let attempt = 0; attempt < 6; attempt++) {
    const tx = new Transaction()
    for (const coin of prior ? [prior, fund] : [fund])
      tx.addInput({
        sourceTransaction: coin.tx,
        sourceOutputIndex: coin.index,
        unlockingScriptTemplate: new P2PKH().unlock(key)
      })
    tx.addOutput({ satoshis: 1, lockingScript: ordinal(pk, card, points) })
    if (recipient) tx.addOutput({ satoshis: 1, lockingScript: ordinal(recipient, card) })
    const change = source.satoshis! - fee - spent
    check(fee + spent <= budget, 'Loyalty spending limit reached')
    check(change >= 2, 'Top up the loyalty wallet')
    tx.addOutput({ satoshis: change, lockingScript: lock })
    await tx.sign()
    const needed = Math.ceil((tx.toBinary().length * rate) / 1000)
    if (fee >= needed) return { tx, fee, cost: fee + spent }
    fee = needed
  }
  throw Error('Could not size the loyalty fee')
}
const proofSchema = z
  .object({
    origin: z.string().regex(/^[0-9a-f]{32}$/),
    outpoint: z.string().regex(/^[0-9a-f]{64}\.(0|[1-9]\d{0,8})$/),
    challenge: z.string().regex(/^[0-9a-f]{32}$/),
    publicKey: z.string().regex(/^0[23][a-f0-9]{64}$/i),
    signature: z.array(z.number().int().min(0).max(255)).min(8).max(72)
  })
  .strict()
export type Proof = z.infer<typeof proofSchema>
export function readProof(raw: string, challenge: string, serial: string) {
  try {
    if (raw.length <= 1024) {
      const proof = proofSchema.parse(JSON.parse(raw))
      if (proof.challenge === challenge && proof.origin === serial) return proof
    }
  } catch {
    // Never echo scanned material into errors or logs.
  }
  throw Error('Scan the confirmation shown after the customer approves this reward. Check that the codes match.')
}
export function verifyHolder(proof: Proof, challenge: string, output: Coin, purpose: 'profile' | 'redeem' = 'redeem') {
  check(
    proof.challenge === challenge && proof.outpoint === output.tx.id('hex') + '.' + output.index,
    'Rescan the current card'
  )
  const pk = PublicKey.fromString(proof.publicKey)
  check(output.tx.outputs[output.index]?.satoshis === 1, 'Invalid membership output')
  const script = output.tx.outputs[output.index].lockingScript
  const pkh = Utils.toHex(pk.toHash() as number[])
  check(
    cardLock(script) === pkh &&
      pk.verify(
        Utils.toArray('merchant tools ' + purpose + ' ' + proof.outpoint + ' ' + challenge, 'utf8'),
        Signature.fromDER(proof.signature)
      ),
    'Current holder proof required'
  )
}

// A pending update can outlive an app restart. Bind delivery, broadcast
// and the local card checkpoint to the same transaction before any retry.
export function checkSavedUpdate(
  p: {
    beef: string
    ef: string
    updated: { card: Card; points: number; tip: string }
    recipient?: string
  },
  issuer: string,
  fund?: string
) {
  const tx = Transaction.fromAtomicBEEF(Utils.toArray(p.beef, 'hex'))
  const { card, points, tip } = p.updated
  const change = p.recipient ? 2 : 1
  const input = tx.inputs.at(-1)
  check(
    tx.id('hex') === tip &&
      tx.toHexEF() === p.ef &&
      tx.outputs.length === change + 1 &&
      tx.outputs[0].satoshis === 1 &&
      tx.outputs[0].lockingScript.toHex() === ordinal(issuer, card, points).toHex() &&
      tx.outputs[change].lockingScript.toHex() === new P2PKH().lock(PublicKey.fromString(issuer).toAddress()).toHex() &&
      input &&
      (input.sourceTXID ?? input.sourceTransaction?.id('hex')) + '.' + input.sourceOutputIndex === fund,
    'Saved loyalty transaction does not match this till. Ask the owner to review.'
  )
}
