// The open wallet's handle, for Profile: what this device has cached, then
// what the registry says. On opening it finishes any registration journal an
// earlier visit left (a change cut short), then useHandleStatus asks the
// registry which handle this wallet's key holds and corrects the stored one:
// an imported wallet, or one restored on a new phone, may hold one this device
// has never seen, and a wallet whose claim failed holds none. `claim` gets it
// a handle, or changes the one it has.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { bindOriginator, useActiveProfileIndex, useWallet } from '@bsv/expo-wallet-toolbox'
import {
  resumePending,
  type RegistrationDeps
} from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import type { ProfileSigner } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { showToast } from '../ui/Toast'
import { getPrefs, setPref } from '../state/prefs'
import { saveLook } from '../state/walletLooks'
import { useRegistry } from '../state/useFirstWallet'
import { claimHandle, settleResult, type HandleClaim } from './claim'
import { readFallbackHandle } from './fallback'
import { useHandleStatus } from './useHandleStatus'
import type { HandlePurchase } from './useHandleStore'
import { appT } from '../i18n'

export function useProfileHandle() {
  const { managers, adminOriginator, storage, switchingProfile } = useWallet()
  const active = useActiveProfileIndex()
  const { domain, client } = useRegistry()
  const wallet = managers.permissionsManager
  const { status, refresh } = useHandleStatus()
  const [paymail, setPaymail] = useState<string | null>(null)
  const [displayName, setDisplayName] = useState<string | null>(null)
  // the cached handle has been read (a claim before that would not know what it changes from)
  const [loaded, setLoaded] = useState(false)
  // the free handle a paid handle of this wallet falls back to, once one is kept
  const [fallbackHandle, setFallbackHandle] = useState<string | null>(null)
  // asked again after the registry says this key already holds a handle
  const [recheck, setRecheck] = useState(0)

  const deps = useMemo<RegistrationDeps | null>(
    () =>
      wallet && storage && !switchingProfile
        ? { client, signer: bindOriginator(wallet, adminOriginator) as unknown as ProfileSigner, storage }
        : null,
    [wallet, storage, client, adminOriginator, switchingProfile]
  )

  /** What the wallet holds now: on screen, in the switcher's look. */
  const show = useCallback(
    (next: string | null, name?: string | null) => {
      setPaymail(next)
      if (name !== undefined) setDisplayName(name)
      saveLook(active, { handle: next, ...(name !== undefined ? { displayName: name } : {}) })
    },
    [active]
  )

  // the cache first, then the registry's word
  useEffect(() => {
    if (!deps) return
    let live = true
    const { storage: kv } = deps
    void (async () => {
      const [cached, name] = await Promise.all([
        kv.getKeyValue(HANDLE_KV_KEY).catch(() => undefined),
        kv.getKeyValue(DISPLAY_NAME_KV_KEY).catch(() => undefined)
      ])
      if (!live) return
      setPaymail(cached || null)
      setDisplayName(name || null)
      setLoaded(true)
      void readFallbackHandle(kv).then(f => live && setFallbackHandle(f))
      if (!deps.client) return
      // a journal left unfinished is finished before anything is asked
      const resumed = await resumePending(deps)
      if (!live) return
      if (resumed.kind !== 'idle') {
        const settled = await settleResult(kv, resumed)
        if (!live) return
        if (settled.kind === 'claimed' || settled.kind === 'kept') show(settled.paymail)
        if (settled.kind === 'released') show(null)
        if (settled.kind === 'kept') showToast(settled.message, { type: 'error' })
        // a claim finished here keeps its fallback: read it again, not the one read before
        if (settled.kind === 'claimed') void readFallbackHandle(kv).then(f => live && setFallbackHandle(f))
        // a change's rollback finished here and was refused: the old handle is not back
        if (settled.kind === 'failed' && settled.notRestored) {
          show(null)
          showToast(settled.message, { type: 'error' })
        }
      }
      // what the registry holds is read, and the stored handle corrected, by useHandleStatus;
      // a correction with no status (./recover) changes no status, so the store is read again here
      await refresh()
      if (!live) return
      const [now, nowName] = await Promise.all([
        kv.getKeyValue(HANDLE_KV_KEY).catch(() => undefined),
        kv.getKeyValue(DISPLAY_NAME_KV_KEY).catch(() => undefined)
      ])
      if (!live) return
      setPaymail(now || null)
      if (nowName) setDisplayName(nowName)
    })()
    return () => {
      live = false
    }
  }, [deps, adminOriginator, show, recheck, refresh])

  // the registry's word has been read: what the wallet stores now is what shows
  useEffect(() => {
    if (!status || !deps) return
    let live = true
    void deps.storage.getKeyValue(HANDLE_KV_KEY).then(
      stored => live && setPaymail(stored || null),
      () => {}
    )
    return () => {
      live = false
    }
  }, [status, deps])

  /**
   * Get `handle`, or change to it. A custom handle's store subscription goes
   * with it as `purchase`, kept in prefs until the registry has answered.
   * `fallback` is the free handle to fall back to if the wallet has none to use
   * already (src/handles/fallback.ts).
   */
  const claim = useCallback(
    async (
      handle: string,
      name: string,
      purchase?: Omit<HandlePurchase, 'raw'>,
      fallback?: string
    ): Promise<HandleClaim> => {
      if (!deps?.client) return { kind: 'failed', message: appT('home.handles.claim.unavailable') }
      const receipt = purchase
        ? {
            store: purchase.store,
            productId: purchase.productId,
            transactionId: purchase.transactionId,
            token: purchase.token
          }
        : undefined
      if (purchase)
        setPref('pendingHandlePurchase', { ...receipt!, handle: purchase.handle, billing: purchase.billing })
      const outcome = await claimHandle(deps, {
        current: paymail,
        handle,
        displayName: name,
        purchase: receipt,
        fallbackHandle: fallback
      })
      if (outcome.kind === 'claimed') {
        show(outcome.paymail, name)
        setFallbackHandle(await readFallbackHandle(deps.storage))
      }
      if (outcome.kind === 'kept') show(outcome.paymail)
      if (outcome.kind === 'released') show(null)
      // a change let the old handle go and could not take it back: the wallet holds none; the receipt stays (only claimed and refused end it)
      if (outcome.kind === 'failed' && outcome.notRestored) {
        show(null)
        void refresh()
      }
      if (outcome.kind === 'refused' && outcome.code === 'ERR_KEY_HAS_HANDLE') setRecheck(n => n + 1)
      if (outcome.kind === 'claimed' || outcome.kind === 'refused') {
        if (purchase) setPref('pendingHandlePurchase', null)
        if (getPrefs().pendingHandleProfile === active) {
          setPref('pendingHandle', null)
          setPref('pendingDisplayName', null)
        }
      }
      // journalled: Home sends it again on the next launch (usePendingHandleClaim), unless another wallet's handle is waiting
      if (outcome.kind === 'pending') {
        const p = getPrefs()
        if (!p.pendingHandle || p.pendingHandleProfile === active) {
          setPref('pendingHandleProfile', active)
          setPref('pendingHandle', handle)
          setPref('pendingDisplayName', name)
        }
      }
      return outcome
    },
    [deps, paymail, active, show, refresh]
  )

  /** Whether the registry would give out a handle (null when no registry is configured). */
  const checkAvailability = useCallback(
    async (handle: string) => (client ? client.checkAvailability(handle) : null),
    [client]
  )

  return { domain, paymail, displayName, fallbackHandle, available: !!deps?.client, loaded, claim, checkAvailability }
}
