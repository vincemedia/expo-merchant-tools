// This app's own presentation preferences (the prototype keeps them in its
// persisted store's `prefs`): privacy mode, first-run steps, the avatar's
// colour. App-local AsyncStorage, never wallet data: this installation's
// storage is private to it (see __tests__/isolation.test.js).
import { useSyncExternalStore } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { NO_FEEDBACK, type FeedbackState } from '../feedback/rules'

export interface Prefs {
  /** finished (or skipped) the Welcome screens */
  onboarded: boolean
  /**
   * This wallet has been online at least once, so it has had the chance to
   * fetch the block headers it checks payments against. Set once and never
   * cleared: see src/state/useChainReady.ts for why it is a proxy and why
   * the gate it drives must never come back.
   */
  chainReady: boolean
  privacy: boolean
  tourDone: boolean
  setupHidden: boolean
  /**
   * Settings → Advanced is folded away behind its own switch. The rows under
   * it change which network the wallet is on and where it broadcasts, so they
   * are not something to meet by scrolling: they are asked for.
   */
  advancedOpen: boolean
  syncCardDismissed: boolean
  /**
   * The "Use this wallet in Safari/Chrome" card has been put away. It is the
   * one Home card nothing can tick off for you: iOS cannot see whether the
   * extension is on (the app has no window into Safari's settings), and on
   * Android there is nothing to turn on at all. So it goes when it is
   * dismissed, and not before.
   */
  browserCardDismissed: boolean
  /** the background behind the avatar's animal */
  avatarBg: string | null
  /** the avatar's animal (the dragon until one is picked) */
  avatarPortrait: string | null
  /** an uploaded image instead of an animal */
  avatarUri: string | null
  /** a handle chosen at wallet creation that the registry hasn't confirmed yet */
  pendingHandle: string | null
  /**
   * The store subscription paid for pendingHandle (a custom handle), kept until
   * the registry has answered: it verifies the receipt before granting the handle.
   */
  pendingHandlePurchase: { handle: string; billing: 'monthly' | 'yearly'; productId: string; transactionId: string; token: string | null; store: 'app-store' | 'google-play' } | null
  /**
   * The free handle a bought pendingHandle falls back to when it lapses: the
   * generated handle the checkout showed, reserved with the claim.
   */
  pendingHandleFallback: string | null
  /** the display name that goes with it */
  pendingDisplayName: string | null
  /** Settings → Payment alerts: a toast when money arrives */
  paymentAlerts: boolean
  /** Settings → Sounds: the core's payment tones */
  sounds: boolean
  /** asked once, before the system's own notification prompt */
  notifyAsked: boolean
  /** Settings → Dark mode: the phone's setting until it's switched */
  theme: 'system' | 'light' | 'dark'
  /** Settings → Denomination: bitcoin figures written in BSV, or in satoshis */
  denomination: 'bsv' | 'sats'
  /**
   * Which currency a receipt or a statement leads with (src/state/exportAmounts.ts):
   * the money the wallet is shown in, or bitcoin itself. Money by default —
   * a document that leaves this phone is read by people who do not think in
   * satoshis, and often by their accountant.
   */
  exportAmounts: 'fiat' | 'coin'
  /**
   * Which unit the amount fields on Pay and Receive take: the coin itself
   * (BSV, or the stablecoin being sent) or the display currency
   * (src/state/amountUnit.ts). Tapping the coin's mark switches it.
   */
  amountUnit: 'coin' | 'fiat'
  /** Settings → Vault button (dev and preview builds, where Vault exists) */
  showVault: boolean
  /**
   * Settings → Search at bottom: Home's bar — wallets, scan, the search pill,
   * help and settings — pinned to the bottom edge instead of the top, where a
   * thumb can reach it. The page scrolls under it either way.
   */
  searchAtBottom: boolean
  /**
   * Which wallet (the core's profile index) the pending handle above is for:
   * it's claimed only while that wallet is open. -1: the wallet being made.
   */
  pendingHandleProfile: number
  /** each wallet's avatar and handle, by profile index, for the switcher (src/state/walletLooks.ts) */
  looks: Record<string, WalletLook>
  /** the look a wallet being made takes once it opens */
  stagedLook: WalletLook | null
  /**
   * This phone's recovery phrase has been backed up (by any of its wallets).
   * One phrase covers every wallet (decision 3), while the core records the
   * backup per wallet: a wallet made later is backed up all the same.
   */
  phraseBackedUp: boolean
  /** "Back up your keys" is due: money arrived in a wallet that isn't backed up */
  backupNudge: boolean
  /** it's been asked for once already (it only ever comes once) */
  backupNudged: boolean
  /** the last few exports for accounting (src/settings/ExportSheet.tsx), newest first */
  recentExports: { at: string; wallet: string; period: string; from: string; to: string; type: string; format: string; count: number }[]
  /** the print design last picked, for the recovery phrase and for key slices (src/print/DesignSheet.tsx) */
  printDesigns: { seed?: string; slice?: string }
  /** the backup briefing has been read through once: its buttons no longer make you wait */
  briefingRead: boolean
  /**
   * How Home looked when the wallet was last open, so the next launch can draw
   * it at once while the wallet opens (behind Face ID): how many coin rows and
   * payment rows it had. Counts only, never amounts or who was paid.
   */
  homeShape: HomeShape | null
  /** "Enjoying BSV Wallet?": when it last asked, and what counts toward asking (src/feedback) */
  feedback: FeedbackState
  /** the releases (lapsed.releasedAt) whose "your handle was released" notice has been read: it shows once each */
  lapseSeen: string[]
  /** a contact's name before you first renamed them, by identity key: what Reset goes back to */
  contactOriginalNames: Record<string, string>
}

export interface HomeShape {
  coins: number
  rows: number
}

export interface WalletLook {
  avatarBg: string | null
  avatarPortrait: string | null
  avatarUri: string | null
  /** "name@domain", once known */
  handle?: string | null
  displayName?: string | null
  /**
   * Its first steps (the prototype keeps them per wallet): the tour taken and
   * the checklist hidden. Unset on a wallet remembered from before they were
   * kept per wallet: it goes on as it was.
   */
  tourDone?: boolean
  setupHidden?: boolean
}

const KEY = 'bitcoinsv.prefs.v1'
const DEFAULTS: Prefs = { onboarded: false, chainReady: false, privacy: false, tourDone: false, setupHidden: false, advancedOpen: false, syncCardDismissed: false, browserCardDismissed: false, avatarBg: null, avatarPortrait: null, avatarUri: null, pendingHandle: null, pendingHandlePurchase: null, pendingHandleFallback: null, pendingDisplayName: null, paymentAlerts: true, sounds: true, notifyAsked: false, theme: 'system', denomination: 'bsv', exportAmounts: 'fiat', amountUnit: 'coin', showVault: false, searchAtBottom: false, pendingHandleProfile: 0, looks: {}, stagedLook: null, phraseBackedUp: false, backupNudge: false, backupNudged: false, recentExports: [], printDesigns: {}, briefingRead: false, homeShape: null, feedback: NO_FEEDBACK, contactOriginalNames: {}, lapseSeen: [] }

let state: Prefs = DEFAULTS
let loaded = false
/**
 * Changes made before the stored prefs arrive, in order. They are newer than
 * what is on disk, so they are made again on top of it when it loads. Without
 * this, the load put the stored values over them and the next write saved
 * that: a pref set in the first moments of a launch (chainReady, from Home's
 * first render) was lost, both in memory and on disk.
 *
 * Changes, not values: a count kept inside an object (feedback.appOpens) is
 * worked out from the defaults before the load, and that value put over the
 * stored object would wipe the rest of it.
 */
let early: ((p: Prefs) => Prefs)[] = []
const listeners = new Set<() => void>()
const emit = () => listeners.forEach(l => l())

const load = AsyncStorage.getItem(KEY)
  .then(raw => {
    if (raw) state = early.reduce((p, change) => change(p), { ...DEFAULTS, ...JSON.parse(raw) } as Prefs)
  })
  .catch(() => {})
  .finally(() => {
    early = []
    loaded = true
    // a new object even when nothing was stored: usePrefs' snapshot is
    // `state`, and React only reads `loaded` again when the snapshot changes
    state = { ...state }
    emit()
  })

/** Outside React: the preferences as they stand now. */
export const getPrefs = (): Prefs => state

export function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  updatePref(key, () => value)
}

/**
 * A pref worked out from its present value: a count, or one field of an
 * object. Use this and not `setPref(key, change(getPrefs()[key]))` wherever
 * the call can come before the stored prefs load (anything at launch): the
 * change is then made again on the stored value, not on the default.
 */
export function updatePref<K extends keyof Prefs>(key: K, change: (current: Prefs[K]) => Prefs[K]): void {
  const apply = (p: Prefs): Prefs => ({ ...p, [key]: change(p[key]) })
  state = apply(state)
  if (!loaded) early.push(apply)
  emit()
  void load.then(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}))
}

export function usePrefs(): Prefs & { loaded: boolean } {
  const snapshot = useSyncExternalStore(
    l => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state
  )
  return { ...snapshot, loaded }
}
