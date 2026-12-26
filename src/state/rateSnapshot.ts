// What a payment was worth in money at the time it happened, so a receipt
// written months later can still say (src/activity/receipt.ts,
// src/settings/statement.ts).
//
// Bitcoin's price moves, and a receipt that converts an old payment at today's
// rate is worse than one that converts nothing: it looks like a record and
// isn't. Nothing in the wallet's own ledger keeps a price — the shared core
// stores satoshis — so this phone remembers one itself, for payments it sees
// while they are new. Older payments have none, and the documents say so in
// as many words rather than quietly using today's.
//
// App-local AsyncStorage, this installation's own (__tests__/isolation.test.js),
// capped: a rate is a convenience, not the record. The record is the satoshis.
// The taking of them is a hook of its own (src/state/useRateMemory.ts), so
// what is kept can be read and tested without a wallet around it.
import AsyncStorage from '@react-native-async-storage/async-storage'

export interface RateSnapshot {
  /** when this phone took the rate, ISO */
  at: string
  /** dollars for one BSV */
  usdPerBsv: number
  /** the wallet's display currency at the time, or USD where that was BitcoinSV */
  currency: string
  /** that currency for one BSV */
  perBsv: number
}

const KEY = 'bitcoinsv.rates.v1'
/** How many payments to remember a rate for: a few years of ordinary use. */
const CAP = 600

let state: Record<string, RateSnapshot> = {}

const load = AsyncStorage.getItem(KEY)
  .then(raw => {
    // what was taken while this was still reading wins: it is newer
    if (raw) state = { ...(JSON.parse(raw) as Record<string, RateSnapshot>), ...state }
  })
  .catch(() => {})

const persist = () => void load.then(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}))

/** The rate remembered for a payment, by txid where it has one. */
export const rateFor = (id?: string): RateSnapshot | undefined => (id ? state[id] : undefined)

/** Testing seam: the rates as they stand. */
export const allRates = (): Record<string, RateSnapshot> => state

/** Remember the rate for payments that have none, oldest dropped past the cap. */
export function rememberRates(entries: [string, RateSnapshot][]): void {
  const fresh = entries.filter(([id]) => !state[id])
  if (fresh.length === 0) return
  state = { ...state, ...Object.fromEntries(fresh) }
  const ids = Object.keys(state)
  if (ids.length > CAP) {
    const oldestFirst = ids.sort((a, b) => (state[a].at < state[b].at ? -1 : 1))
    for (const id of oldestFirst.slice(0, ids.length - CAP)) delete state[id]
  }
  persist()
}

/** A payment as this needs to see it. */
export interface Dated {
  id: string
  txid?: string
  createdAt?: string
}

/** The key a payment's rate is kept under: its transaction, until it has one. */
export const rateKey = (it: Dated): string => it.txid ?? it.id
