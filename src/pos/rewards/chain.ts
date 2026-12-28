import { z } from 'zod'
import { Transaction, Utils, Script } from '@bsv/sdk'
import { paceRead, pauseReads } from './indexer'
import { check } from '../store'
import type { Coin } from './token'

const validTx = /^[a-f0-9]{64}$/
export async function get(url: string, options: RequestInit = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 15000)
  try {
    // A card scan reads successive outputs. Public indexers can throttle
    // adjacent requests, including the read-only POST for spent status.
    const readable =
      !options.method || options.method === 'GET' || (options.method === 'POST' && url.endsWith('/utxos/spent'))
    const indexer = url.startsWith('https://api.whatsonchain.com/')
    for (let attempt = 0; ; attempt++) {
      if (indexer) await paceRead(controller.signal)
      const r = await fetch(url, { ...options, signal: controller.signal, redirect: 'error' })
      if (r.ok) return r
      const unindexed = indexer && url.endsWith('/beef') && r.status === 404
      check(
        readable && attempt < 2 && (r.status === 429 || r.status === 503 || unindexed),
        unindexed
          ? 'This card update is still being indexed. Wait a moment and try again.'
          : 'Chain data unavailable. Try again.'
      )
      const retry = r.headers?.get('Retry-After')
      const delay = retry && /^\d+$/.test(retry) ? Number(retry) * 1000 : retry ? Date.parse(retry) - Date.now() : 0
      check(!Number.isFinite(delay) || delay <= 5000, 'Chain data is busy. Please wait before trying again.')
      const wait = Math.max(2000 * 2 ** attempt, delay || 0)
      if (indexer) pauseReads(wait)
      else await new Promise(resolve => setTimeout(resolve, wait))
    }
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
export function metadata(script: Script) {
  // Binary scripts from wallets and chain data fold the entire top-level
  // OP_RETURN suffix into one chunk. Fresh ASM scripts keep the pushes apart.
  const tail = script.chunks[13]
  check(tail?.op === 106, 'Missing card data')
  const map = tail.data ? Script.fromBinary(tail.data).chunks : script.chunks.slice(14)
  check(
    Utils.toUTF8(map[0]?.data ?? []) === '1PuQa7K62MiKCtssSLKy1kh56WWU7MtUR5' &&
      Utils.toUTF8(map[1]?.data ?? []) === 'SET' &&
      map.length % 2 === 0,
    'Invalid card data'
  )
  const chunks = map.slice(2)
  const fields: Record<string, string> = Object.create(null)
  for (let i = 0; i < chunks.length; i += 2) {
    fields[Utils.toUTF8(chunks[i].data ?? [])] = Utils.toUTF8(chunks[i + 1]?.data ?? [])
  }
  return fields
}
export type Reader = {
  load: (id: string) => Promise<Transaction>
  spent: (coin: Coin) => Promise<string | null>
  unspent: (coin: Coin) => Promise<void>
}
export type History = { read: (key: string) => string | null; write: (key: string, value: string) => void }
type Chain = Reader & { history?: History; network?: 'main' | 'test' }
// A provider failure may fall back to another reader. Never reinterpret a
// positive spend or a negative ownership check as a provider failure.
export function readers(primary: Reader, backup: Reader): Reader {
  const load = async (id: string) => primary.load(id).catch(() => backup.load(id))
  const spent = async (c: Coin) => primary.spent(c).catch(() => backup.spent(c))
  return {
    load,
    spent,
    async unspent(c) {
      check((await spent(c)) === null, 'Output spent. Refresh before continuing.')
    }
  }
}
export function lookup(network: 'main' | 'test', history?: History, alternate?: Reader): Chain {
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
  const primary = { load, spent, unspent }
  return { ...(alternate ? readers(primary, alternate) : primary), network, history }
}

// Follow the satoshi through fee inputs and change. A copy of the same
// inscription on another satoshi has a different origin.
export async function trace(coin: Coin, load: (id: string) => Promise<Transaction>, isOrigin: (c: Coin) => boolean) {
  let { tx, index } = coin
  const seen = new Set<string>()
  while (true) {
    const ref = tx.id('hex') + '.' + index
    check(!seen.has(ref), 'Invalid card ancestry')
    seen.add(ref)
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
}

// Independently resolve the customer's balance without the merchant API.
export async function balance(coin: Coin, serial: string, api: ReturnType<typeof lookup>) {
  await api.unspent(coin)
  let tx = await trace(coin, api.load, ({ tx, index }) => {
    if (index !== 1 || tx.outputs[0]?.satoshis !== 1) return false
    // An intermediate transfer may put an unrelated output in slot zero.
    try {
      return metadata(tx.outputs[0].lockingScript).card === serial
    } catch {
      return false
    }
  })
  const issuer = cardLock(tx.outputs[0].lockingScript)
  const origin = tx.id('hex')
  const history = api.network && api.history
  const prefix = ['mt-history-v1', api.network, serial, issuer, origin].join('.')
  function validate(t: Transaction, parent?: string) {
    const out = t.outputs[0],
      fields = metadata(out.lockingScript)
    if (parent) {
      const first = t.inputs[0]
      check(
        first?.sourceOutputIndex === 0 && (first.sourceTXID ?? first.sourceTransaction?.id('hex')) === parent,
        'Invalid update'
      )
    }
    check(
      out.satoshis === 1 &&
        cardLock(out.lockingScript) === issuer &&
        fields.card === serial &&
        /^\d+$/.test(fields.stamps) &&
        Number.isSafeInteger(Number(fields.stamps)) &&
        /^\d+$/.test(fields.goal) &&
        Number(fields.goal) >= 2 &&
        Number(fields.goal) <= 99999,
      'Invalid reward state'
    )
    return fields
  }
  let fields = validate(tx)
  const changes: { delta: number; balance: number; reward?: string }[] = []
  function record(data: Record<string, string>) {
    const balance = Number(data.stamps)
    const delta = balance - (changes.at(-1)?.balance ?? 0)
    changes.push({ delta, balance, ...(delta < 0 && data.collected ? { reward: data.collected.slice(0, 80) } : {}) })
  }
  record(fields)
  // Persist raw transactions, never a trusted balance or unspent verdict.
  // Rebuild every link to the mint and independently fetch the checkpoint tip.
  const path = new Set([origin])
  if (history) {
    try {
      let cached = tx
      while (true) {
        const parent = cached.id('hex')
        const raw = history.read(prefix + '.' + parent)
        if (!raw) break
        const update = Transaction.fromHex(raw)
        record(validate(update, parent))
        cached = update
        check(!path.has(cached.id('hex')), 'Invalid checkpoint')
        path.add(cached.id('hex'))
      }
      if (cached !== tx) {
        const tip = await api.load(cached.id('hex'))
        check(tip.id('hex') === cached.id('hex'), 'Invalid checkpoint')
        fields = validate(tip)
        tx = tip
      }
    } catch {
      changes.length = 1
      path.clear()
      path.add(origin)
    }
  }
  while (true) {
    const next = await api.spent({ tx, index: 0 })
    if (!next)
      return {
        points: Number(fields.stamps),
        ...(fields.offers
          ? {
              offers: z
                .array(z.tuple([z.number().int().min(2).max(99999), z.string().max(80)]))
                .max(20)
                .parse(JSON.parse(fields.offers))
            }
          : {}),
        ...({ changes: changes.reverse() } as { changes?: typeof changes }),
        goal: Number(fields.goal),
        txid: tx.id('hex'),
        shop: fields.collection?.slice(0, 80),
        ...(fields.reward ? { reward: fields.reward.slice(0, 80) } : {})
      }
    check(!path.has(next), 'Invalid update')
    const update = await api.load(next)
    check(update.id('hex') === next, 'Transaction mismatch')
    const parent = tx.id('hex')
    fields = validate(update, parent)
    record(fields)
    path.add(next)
    if (history)
      try {
        history.write(prefix + '.' + parent, update.toHex())
      } catch {
        /* Storage is optional. */
      }
    tx = update
  }
}
