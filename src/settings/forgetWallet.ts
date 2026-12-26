// Forget wallet, made to survive the app dying half-way.
//
// The shared core's logout() erases the recovery phrase as its LAST step, after
// it has torn the wallet down and deleted its databases. If the app is killed
// (or crashes) before that step, the phrase is still in the keychain and the
// next launch opens the wallet the person asked to forget. So the sheet writes
// a marker to disk before it starts, and removes it once logout() reports the
// wallet gone. A marker found at launch means a forget was cut short: the
// launch finishes it instead of showing the wallet. The marker names the
// wallet (its first profile's identity key), so it never erases another one.
import { useEffect, useRef, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { setPref } from '../state/prefs'
import type { WalletPresence } from '../state/useWalletPresence'

/** The core's logout(): true once the wallet and its phrase are gone. */
type Logout = { (): Promise<boolean> }

export const FORGET_PENDING_KEY = 'bitcoinsv.forgetPending.v1'

/** Before logout() starts. Awaited: the marker must be on disk before anything can die. */
export async function markForgetPending(identityKey: string | undefined): Promise<void> {
  await AsyncStorage.setItem(FORGET_PENDING_KEY, JSON.stringify({ identityKey: identityKey ?? null }))
}

export async function clearForgetPending(): Promise<void> {
  await AsyncStorage.removeItem(FORGET_PENDING_KEY).catch(() => {})
}

/** The forget that was cut short, if any: the identity it was for (null when it was not known). */
export async function readForgetPending(): Promise<{ identityKey: string | null } | null> {
  const raw = await AsyncStorage.getItem(FORGET_PENDING_KEY).catch(() => null)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { identityKey?: unknown }
    return { identityKey: typeof parsed?.identityKey === 'string' ? parsed.identityKey : null }
  } catch {
    return { identityKey: null }
  }
}

export async function isForgetPending(): Promise<boolean> {
  return (await readForgetPending()) !== null
}

// Read once, at load, as the prefs are: Home waits on it at every launch.
let launchRead = readForgetPending()

/** Tests only: read the disk again, as a new launch would. */
export function relaunchForTests(): void {
  launchRead = readForgetPending()
}

/** This app's own per-wallet state, back to a new phone's: Welcome from the start. */
export function clearWalletPrefs(): void {
  setPref('onboarded', false)
  for (const k of [
    'tourDone',
    'setupHidden',
    'syncCardDismissed',
    'notifyAsked',
    'phraseBackedUp',
    'backupNudge',
    'backupNudged'
  ] as const)
    setPref(k, false)
  setPref('looks', {})
  setPref('stagedLook', null)
  setPref('pendingHandleProfile', 0)
  for (const k of [
    'pendingHandle',
    'pendingHandleFallback',
    'pendingDisplayName',
    'avatarPortrait',
    'avatarUri',
    'avatarBg'
  ] as const)
    setPref(k, null)
}

/**
 * At launch: finish a forget that was cut short. True while it is being
 * finished (or while the marker is still being read), so the caller draws
 * nothing of the wallet meanwhile.
 *
 * It waits for the wallet to settle first. Logout against a build still in
 * flight would delete database files that build has open; against a built
 * wallet it closes them first.
 *
 * One attempt in all: the marker goes BEFORE logout() runs. If the forget dies
 * again, the next launch opens the wallet rather than dying the same way at
 * every launch; the person can then forget it from Settings once more.
 *
 * `identityKey` is this phone's wallet now (its first profile's). A marker for
 * another wallet (one imported after the forget was cut short) is dropped, and
 * that wallet is left alone.
 */
export function useFinishForget(
  presence: WalletPresence,
  identityKey: string | undefined,
  logout: Logout,
  onFailed: () => void
): boolean {
  const [pending, setPending] = useState<{ identityKey: string | null } | null | undefined>(undefined)
  const started = useRef(false)

  useEffect(() => {
    let alive = true
    void launchRead.then(p => alive && setPending(p))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (!pending || started.current || presence === 'loading') return
    started.current = true
    void (async () => {
      await clearForgetPending()
      const same = !pending.identityKey || !identityKey || pending.identityKey === identityKey
      if (presence !== 'none' && same) {
        clearWalletPrefs()
        const erased = await logout().catch(() => false)
        if (!erased) {
          setPref('onboarded', true)
          onFailed()
        }
      }
      setPending(null)
    })()
  }, [pending, presence, identityKey, logout, onFailed])

  return pending !== null
}
