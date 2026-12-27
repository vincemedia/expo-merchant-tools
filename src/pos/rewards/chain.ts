import { Transaction, Utils, type Script } from '@bsv/sdk'
import { check } from '../store'
import type { Coin } from './token'

const validTx = /^[a-f0-9]{64}$/
export async function get(url: string, options: RequestInit = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    const r = await fetch(url, { ...options, signal: controller.signal, redirect: 'error' })
    check(r.ok, 'Chain data unavailable. Try again.')
    return r
  } finally {
    clearTimeout(timer)
  }
}

// Require the actual lock after the inscription. A matching byte string
// inside artwork or trailing MAP data must never establish ownership.
export function cardLock(script: Script) {
  const a = script.chunks
  check(
    a[0]?.op === 0 &&
      a[1]?.op === 99 &&
      Utils.toHex(a[2]?.data ?? []) === '6f7264' &&
      a[3]?.op === 81 &&
      a[4]?.data &&
      a[5]?.op === 0 &&
      a[6]?.data &&
      a[7]?.op === 104 &&
      a[8]?.op === 118 &&
      a[9]?.op === 169 &&
      a[10]?.data?.length === 20 &&
      a[11]?.op === 136 &&
      a[12]?.op === 172 &&
      a[13]?.op === 106,
    'Unsupported card lock'
  )
  return Utils.toHex(a[10].data)
}
function metadata(script: Script) {
  const chunks = script.chunks.slice(16)
  const fields: Record<string, string> = Object.create(null)
  for (let i = 0; i < chunks.length; i += 2) {
    fields[Utils.toUTF8(chunks[i].data ?? [])] = Utils.toUTF8(chunks[i + 1]?.data ?? [])
  }
  return fields
}
export function lookup(network: 'main' | 'test') {
  const base = 'https://api.whatsonchain.com/v1/bsv/' + network
  async function load(id: string) {
    check(validTx.test(id), 'Invalid transaction')
    const hex = (await (await get(base + '/tx/' + id + '/beef')).text()).trim()
    check(hex.length <= 32000000 && hex.length % 2 === 0 && /^[a-f0-9]+$/i.test(hex), 'Invalid BEEF')
    const tx = Transaction.fromHexBEEF(hex, id)
    check(tx.id('hex') === id, 'Transaction mismatch')
    return tx
  }
  async function spent({ tx, index }: Coin) {
    const utxo = { txid: tx.id('hex'), vout: index }
    const rows = await (
      await get(base + '/utxos/spent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utxos: [utxo] })
      })
    ).json()
    const r = rows[0]
    check(
      Array.isArray(rows) &&
        rows.length === 1 &&
        r?.error === '' &&
        r.utxo?.txid === utxo.txid &&
        r.utxo.vout === index,
      'Output status unavailable'
    )
    if (r.spentIn === undefined) return null
    check(
      validTx.test(r.spentIn?.txid) && r.spentIn.txid !== utxo.txid && r.spentIn.status !== 'Unknown UTXO',
      'Unknown output'
    )
    return r.spentIn.txid as string
  }
  async function unspent(c: Coin) {
    check((await spent(c)) === null, 'Output spent. Refresh before continuing.')
  }
  return { load, spent, unspent }
}

// Follow the satoshi through fee inputs and change. A copy of the same
// inscription on another satoshi has a different origin.
export async function trace(coin: Coin, load: (id: string) => Promise<Transaction>, isOrigin: (c: Coin) => boolean) {
  let { tx, index } = coin
  for (let depth = 0; depth < 100; depth++) {
    check(tx.outputs[index]?.satoshis === 1, 'Lost card origin')
    if (isOrigin({ tx, index })) return tx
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

// Independently resolve the customer's balance without the merchant API.
export async function balance(coin: Coin, serial: string, api: ReturnType<typeof lookup>) {
  await api.unspent(coin)
  let tx = await trace(
    coin,
    api.load,
    ({ tx, index }) =>
      index === 1 && tx.outputs[0]?.satoshis === 1 && metadata(tx.outputs[0].lockingScript).card === serial
  )
  const issuer = cardLock(tx.outputs[0].lockingScript)
  for (let n = 0; n < 100; n++) {
    const out = tx.outputs[0],
      fields = metadata(out.lockingScript)
    check(
      out.satoshis === 1 &&
        cardLock(out.lockingScript) === issuer &&
        fields.card === serial &&
        /^\d+$/.test(fields.stamps) &&
        /^\d+$/.test(fields.goal),
      'Invalid reward state'
    )
    const next = await api.spent({ tx, index: 0 })
    if (!next) return { points: Number(fields.stamps), goal: Number(fields.goal), txid: tx.id('hex') }
    const update = await api.load(next),
      first = update.inputs[0]
    check(
      first?.sourceOutputIndex === 0 && (first.sourceTXID ?? first.sourceTransaction?.id('hex')) === tx.id('hex'),
      'Invalid update'
    )
    tx = update
  }
  throw Error('Card history needs review')
}
