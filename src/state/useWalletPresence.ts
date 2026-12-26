// Whether this installation has a wallet, read the way the shared core sets
// itself up at launch: it loads profiles and finalises its configuration
// asynchronously, then builds a stored wallet. Until that has settled, the
// answer is 'loading' — never 'none' — so a returning user is not sent to
// create a second wallet while theirs is still opening.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocalStorage, useProfiles, useWallet } from '@bsv/expo-wallet-toolbox'
import { armHistoryRestore, disarmHistoryRestore } from '../restore/historyRestore'

export type WalletPresence = 'loading' | 'ready' | 'none' | 'failed'

export function useWalletPresence(): {
  presence: WalletPresence
  retry: () => void
  keyLost: boolean
  historyPending: boolean
  openWithoutHistory: () => void
} {
  const { configStatus, walletBuilt, walletBuilding, switchingProfile, rebuildWallet } = useWallet()
  const { secretsReady, hasStoredIdentity, unlock, unlockState } = useLocalStorage()
  const profiles = useProfiles()
  const [stored, setStored] = useState<boolean | null>(null)

  // A switch tears the old wallet down, then writes and reads the profile store
  // before the next build starts. In that gap nothing is built or building, so
  // without `switchingProfile` a switch read as a failed open: "Couldn't open
  // your wallet", for as long as the store took (long on Android). Its "Try
  // again" also started a second build under the running switch.
  const settled = configStatus === 'configured' && secretsReady && !walletBuilding && !switchingProfile
  useEffect(() => {
    let alive = true
    if (!settled || walletBuilt) return
    setStored(null)
    hasStoredIdentity()
      .then(v => alive && setStored(v))
      .catch(() => alive && setStored(null))
    return () => {
      alive = false
    }
  }, [settled, walletBuilt, hasStoredIdentity])

  let presence: WalletPresence = 'loading'
  if (walletBuilt) presence = 'ready'
  else if (settled && stored === false) presence = 'none'
  // stored, settled, but not built: the build failed (e.g. biometrics refused)
  else if (settled && stored === true) presence = 'failed'

  // The build asks for the wallet's key on its own once per launch; after a
  // refusal it stops asking, so that nobody is held in a loop of prompts. A
  // retry is the user asking: prompt again here, and build only once the key
  // is out (a build without it would fail the same way, with no prompt).
  // One at a time: a second tap, on either button, while one is going does nothing.
  const retrying = useRef(false)
  const once = (fn: () => Promise<void>) => () => {
    if (retrying.current) return
    retrying.current = true
    void fn()
      .catch(() => {
        // still 'failed': the screen and its buttons stay
      })
      .finally(() => {
        retrying.current = false
      })
  }
  const retry = useCallback(
    once(async () => {
      const state = await unlock()
      if (state.status === 'unlocked') await rebuildWallet?.()
    }),
    [unlock, rebuildWallet]
  )
  // The user chose to go on without Sync's history (Sync is down and the restore keeps failing the
  // build): take the restore request back first, so the build that follows does not ask for it again.
  const openWithoutHistory = useCallback(
    once(async () => {
      await disarmHistoryRestore()
      // The prompt can be refused or fail after the disarm. The user then never got in, so put the
      // request back: the screen keeps its choice, and a later "Try again" does not open without history.
      let state: Awaited<ReturnType<typeof unlock>> | undefined
      try {
        state = await unlock()
      } catch {
        state = undefined
      }
      if (state?.status !== 'unlocked') {
        await armHistoryRestore().catch(() => {})
        return
      }
      await rebuildWallet?.({ restoreFromBackup: false })
    }),
    [unlock, rebuildWallet]
  )

  // the active profile still has a history restore armed for its network
  const record = profiles?.profiles?.[profiles.active]
  const historyPending = !!record && (record.restorePending ?? []).includes(record.network)

  // the phone dropped the key (Face ID or fingerprint changed): only 'lost' means
  // it is gone; a refused or unavailable prompt is 'cancelled' or 'unavailable'
  const lostNow = unlockState?.status === 'lost'
  // Clearing the keys resets the unlock state to 'absent'. If the clear then reports failure (an old
  // plaintext item survived), the wallet is still 'failed' and the restore screen must stay, with its
  // message, instead of turning into a "Try again" that cannot work. So 'lost' is remembered for as
  // long as the wallet stays 'failed'.
  const [lostSeen, setLostSeen] = useState(false)
  useEffect(() => {
    if (lostNow) setLostSeen(true)
    else if (presence !== 'failed') setLostSeen(false)
  }, [lostNow, presence])
  const keyLost = lostNow || (lostSeen && presence === 'failed')

  return { presence, retry, keyLost, historyPending, openWithoutHistory }
}
