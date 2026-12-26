// Whether this wallet has ever reached the network.
//
// A wallet made a moment ago has nothing but its keys. It cannot tell a real
// payment from a made-up one until it has the block headers to check them
// against, and those only come from the network. So until this wallet has
// been online once, Home's actions are held: there is nothing it could
// honestly do with them.
//
// After that, never again. The header window is what makes offline payments
// possible in the first place — OfflineFirstChaintracks is "the single seam
// that makes offline payments possible", answering merkle roots from the
// local window first — so a wallet that has synced is a normal wallet
// forever, nearby payments and parked sends and all. Gating on every later
// offline moment would undo the thing the headers were downloaded for.
//
// The signal is a proxy, deliberately. Nothing in the app can see the header
// store: WalletContext exposes `peekLastMissHeight()` and nothing else, and
// reading the real tip would mean widening the toolbox patch. What this
// records instead is "useOnline said true at least once while a wallet
// existed". The toolbox syncs headers on going online, on coming to the
// foreground, and every ten minutes (HEADER_SYNC_INTERVAL_MS), so in practice
// the two happen together. Where they come apart — online, but that first
// sync failed — this lifts the gate early, which is the safe direction to be
// wrong in: the wallet then behaves exactly as it does today.
import { useEffect } from 'react'
import { useOnline } from '@bsv/expo-wallet-toolbox/ui'
import { getPrefs, setPref, usePrefs } from './prefs'

/**
 * True once this installation has been online with a wallet. Also does the
 * recording, so anywhere that asks keeps the flag up to date.
 *
 * `hasWallet` is passed in rather than read here: being online before there
 * is a wallet to sync proves nothing about headers, and the welcome screen
 * asks this question before one exists.
 */
export function useChainReady(hasWallet: boolean): boolean {
  const prefs = usePrefs()
  const online = useOnline()
  useEffect(() => {
    // Wait for the stored prefs: before they load, chainReady reads false for
    // every wallet, and a write then raced the load (src/state/prefs.ts).
    if (!hasWallet || !online || !prefs.loaded || getPrefs().chainReady) return
    setPref('chainReady', true)
  }, [hasWallet, online, prefs.loaded])
  // Not known until the prefs load. Say ready in that moment rather than
  // flash "connect to the internet" at a wallet that synced long ago: a
  // wallet that never synced is made after the welcome screens, by which
  // time the prefs are long loaded.
  return !prefs.loaded || prefs.chainReady
}
