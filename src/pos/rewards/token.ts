import { LockingScript, P2PKH, PublicKey, PrivateKey, Transaction, Utils, Signature, Hash } from '@bsv/sdk'
import { cardLock } from './chain'
import { check } from '../store'
export const transfer: [2, string] = [2, '1sat ordinal transfer']
const hex = (text: string) => Utils.toHex(Utils.toArray(text, 'utf8'))
const safe = (name: string) => name.replace(/[<>&"']/g, '').slice(0, 32)
export const hash = (s: string) => Utils.toHex(Hash.sha256(Utils.toArray(s, 'utf8')))
export type Card = { title: string; shop: string; color: string; goal: number; reward: string; serial: string }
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
      (i < (points ?? 0) ? 1 : 0.28) +
      '"/>'
  ).join('')
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340"><rect width="600" height="340" rx="36" fill="' +
    (/^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '#145ae0') +
    '"/><g fill="white" font-family="sans-serif"><text x="38" y="52" font-size="21">' +
    safe(c.shop) +
    '</text><text x="36" y="107" font-weight="bold" font-size="39">' +
    safe(c.title) +
    '</text>' +
    dots +
    '<text x="38" y="302" font-size="20">' +
    (points === undefined ? 'Member #' + safe(c.serial).slice(0, 8) : points + ' stamps') +
    ' · ' +
    n +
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
    ...(points === undefined ? {} : { stamps: String(points), goal: String(c.goal) })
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
  check(Number.isSafeInteger(points) && points >= 0 && Number.isFinite(rate) && rate > 0, 'Invalid stamp or fee rate')
  check(prior ? !recipient : !!recipient, 'Unexpected card output')
  if (prior) check(prior.tx.outputs[prior.index]?.satoshis === 1, 'Invalid card state')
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
export type Proof = { origin: string; outpoint: string; challenge: string; publicKey: string; signature: number[] }
export function verifyHolder(proof: Proof, challenge: string, output: Coin) {
  check(
    proof.challenge === challenge && proof.outpoint === output.tx.id('hex') + '.' + output.index,
    'Rescan the current card'
  )
  const pk = PublicKey.fromString(proof.publicKey)
  const script = output.tx.outputs[output.index].lockingScript
  const pkh = Utils.toHex(pk.toHash() as number[])
  check(
    cardLock(script) === pkh &&
      pk.verify(
        Utils.toArray('merchant tools redeem ' + proof.outpoint + ' ' + challenge, 'utf8'),
        Signature.fromDER(proof.signature)
      ),
    'Current holder proof required'
  )
}
