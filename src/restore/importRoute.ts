// Import's routing, apart from its screens: what a pasted secret is, where it
// goes once the core has looked at it, and how a finished sweep is told.
//
// Two things can come in. This wallet's own key (its recovery phrase, a
// 64-hex private key, key slices) is RESTORED: it becomes the wallet on this
// phone. A key from another wallet (a WIF, or an old wallet's phrase with
// coins on its own paths) is SWEPT: its coins are spent into this wallet and
// the key itself is not kept. A phrase can be either, so the core decides
// (decideMnemonicImport) before anything is stored.
//
// Decisions of 2026-11-10 (product owner):
//  - no wallet here and an old phrase with coins: the phrase becomes this
//    wallet's key, then its coins are swept in;
//  - a wallet here and an old phrase with coins: the coins are swept into the
//    wallet that's here, and nothing is replaced;
//  - a WIF with no wallet here: make a wallet first.
//
// Decision of 2026-11-10, later the same day (product owner): Import never
// replaces a wallet that is on this phone, and never offers to. With a wallet
// here every import is a sweep into it. A BSV Wallet backup can't be
// swept (its coins aren't on an old wallet's paths), so it is refused, with
// the way to restore it: forget this wallet first.

import { appT } from '../i18n'

/** What the pasted text is, as far as its shape says. */
export type ImportInput = 'phrase' | 'hex' | 'wif' | 'shares'

/** The core's answer for a phrase (MnemonicImportDecision's kind). */
export type PhraseDecision = 'restore' | 'sweep' | 'empty'

export type ImportRoute =
  /** Store it as this phone's wallet. Only when no wallet is here. */
  | 'restore'
  /** Preview, then spend the external key's coins into the wallet that's here. */
  | 'sweep'
  /** Preview, then store the phrase as this phone's wallet and sweep its old coins in. */
  | 'restore-then-sweep'
  /** A WIF with no wallet to sweep into. */
  | 'need-wallet'
  /** A BSV Wallet backup, and a wallet is here: refused, nothing is replaced. */
  | 'own-backup'
  /** An old wallet's phrase with no coins found, and a wallet is here: nothing to do. */
  | 'nothing'

/**
 * Where an import goes. `decision` is needed for a phrase only; a failed
 * check never reaches here (the caller shows "try again": it must not guess).
 */
export function routeImport(args: { input: ImportInput; hasWallet: boolean; decision?: PhraseDecision }): ImportRoute {
  const { input, hasWallet, decision } = args
  if (input === 'wif') return hasWallet ? 'sweep' : 'need-wallet'
  if (input === 'phrase') {
    if (!decision) throw new Error('A phrase needs the core’s decision before it is routed')
    if (decision === 'sweep') return hasWallet ? 'sweep' : 'restore-then-sweep'
    if (!hasWallet) return 'restore'
    return decision === 'restore' ? 'own-backup' : 'nothing'
  }
  // a hex key or key slices: this wallet's own format, never an old wallet's
  return hasWallet ? 'own-backup' : 'restore'
}

const HEX_64 = /^[0-9a-fA-F]{64}$/
/** One unbroken base58 run: what a WIF is made of, and no recovery word is. */
const BASE58_RUN = /^[1-9A-HJ-NP-Za-km-z]{16,}$/
const HEX_RUN = /^[0-9a-fA-F]{16,}$/

/**
 * The shape of what's in the field. `isWif` is the core's check (base58check
 * and the network byte), passed in so this stays free of the wallet core.
 */
export function inputKind(text: string, isWif: (t: string) => boolean): Exclude<ImportInput, 'shares'> | null {
  const t = text.trim()
  if (!t) return null
  if (HEX_64.test(t)) return 'hex'
  if (isWif(t)) return 'wif'
  const words = t.split(/\s+/)
  if (words.length >= 12 && words.every(w => /^[a-zA-Z]+$/.test(w))) return 'phrase'
  return null
}

/**
 * On its way to being a private key, hex or WIF: one long run with no spaces.
 * It is masked from here, so a key being typed or pasted isn't left on screen.
 */
export function keyish(text: string): boolean {
  const t = text.trim()
  return HEX_RUN.test(t) || BASE58_RUN.test(t)
}

/**
 * Whether words are an Electrum-format seed (what ElectrumSV makes itself),
 * from the hex of HMAC-SHA512("Seed version", words): '01' is a standard seed,
 * '100' and '101' its other kinds. The same word list as BIP-39, but another
 * checksum, another seed and other paths, none of which the core reads
 * (out for launch, decision of 2026-11-10). The caller computes the hash, so
 * this stays free of the wallet core.
 */
export function isElectrumSeedVersion(versionHex: string): boolean {
  const h = versionHex.toLowerCase()
  return h.startsWith('01') || h.startsWith('100') || h.startsWith('101')
}

/** One derivation path of the scan (the core's SweepPathSpec). */
export interface PathSpecLike {
  name: string
  receive: string
  change?: string | null
}

/**
 * Old wallets' paths that the core's default list doesn't have yet (product
 * owner, 2026-11-10). Simply Cash keeps coins on the Bitcoin Cash coin type:
 * address i is m/44'/145'/0'/0/i, change m/44'/145'/0'/1/i. The other common
 * layout, m/44'/0'/0'/0 (change /1), is the core's "BIP-44 (coin 0)".
 */
export const EXTRA_SWEEP_PATHS: readonly PathSpecLike[] = [{ name: 'Simply Cash', receive: "m/44'/145'/0'/0" }]

/**
 * The paths a look scans: this app's extra ones first, then the core's. A
 * path the core takes up later is scanned once, under the core's name.
 */
export function sweepPaths(core: readonly PathSpecLike[]): PathSpecLike[] {
  const known = new Set(core.map(p => p.receive))
  return [...EXTRA_SWEEP_PATHS.filter(p => !known.has(p.receive)), ...core]
}

/** The parts of the core's SweepResult that the result screen reads. */
export interface SweepResultLike {
  importedSatoshis: number
  feeSatoshis: number
  batches: { txid?: string; error?: string }[]
  skipped: { reason: 'token' | 'dust' | 'nonstandard' }[]
  stoppedBy?: 'rate-limit'
}

export interface SweepTelling {
  /** all: every batch went through. partial: some did. none: nothing moved. */
  kind: 'all' | 'partial' | 'none'
  /** Plain sentences for under the headline, in order. */
  notes: string[]
}

/**
 * What a finished sweep is told as. Nothing here says more than the result
 * does: a batch with an error did not move, a rate limit left batches untried,
 * and skipped outputs stay on the old key.
 */
export function tellSweep(result: SweepResultLike, plannedBatches: number): SweepTelling {
  const done = result.batches.filter(b => b.txid && !b.error).length
  const failed = result.batches.filter(b => b.error).length
  const untried = Math.max(0, plannedBatches - result.batches.length)
  const kind: SweepTelling['kind'] =
    done === 0 ? 'none' : failed > 0 || untried > 0 || result.stoppedBy ? 'partial' : 'all'

  const notes: string[] = []
  // A failed step may have got as far as the network, so the wallet's own record is the authority.
  if (failed > 0) notes.push(appT('backup.sweep.failed'))
  else if (kind === 'none') notes.push(appT('backup.sweep.none'))
  else if (kind === 'partial') notes.push(appT('backup.sweep.partial'))
  if (result.stoppedBy === 'rate-limit') notes.push(appT('backup.sweep.busy'))

  const tokens = result.skipped.filter(s => s.reason === 'token').length
  const dust = result.skipped.filter(s => s.reason === 'dust').length
  const other = result.skipped.filter(s => s.reason === 'nonstandard').length
  if (tokens > 0) notes.push(appT('backup.sweep.tokens', { count: tokens }))
  if (dust > 0) notes.push(appT('backup.sweep.dust', { count: dust }))
  if (other > 0) notes.push(appT('backup.sweep.other', { count: other }))
  return { kind, notes }
}
