// The registry's word on this wallet's handle (./status), read on Home, on
// Settings → Handles and when a handle_lapse push arrives. Reading it also
// keeps the wallet's stored handle right (reconcile), so the correction that
// used to live on Profile now runs wherever the status is read.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { useTranslation } from 'react-i18next'
import { AuthFetch } from '@bsv/sdk'
import { bindOriginator, useActiveProfileIndex, useWallet } from '@bsv/expo-wallet-toolbox'
import { NO_MESSAGE_BOX } from '@bsv/expo-wallet-toolbox/core/pay/rails/handle'
import { useMessageBoxConfig } from '@bsv/expo-wallet-toolbox/ui'
import type { ProfileSigner } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import { HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { getPrefs } from '../state/prefs'
import { saveLook } from '../state/walletLooks'
import { useRegistry } from '../state/useFirstWallet'
import { claimHandle } from './claim'
import { generateHandle, generatedName } from './generator'
import { fetchHandleStatus, phaseOf, reconcile, type HandlePhase, type HandleStatus } from './status'
import { recoverHandle } from './recover'

/** A generated handle the registry refuses as taken is replaced, this many times at most. */
const REGISTER_TRIES = 3

/** The last status read, per wallet: a screen that opens has something to show while it asks again. */
const lastStatus = new Map<number, HandleStatus>()

/** Every mounted reader, so a push can have them all look again. */
const readers = new Set<() => Promise<void>>()
export const refreshHandleStatusNow = () => void Promise.all([...readers].map(r => r()))

export function useHandleStatus(): { status: HandleStatus | null; phase: HandlePhase | null; refresh(): Promise<void> } {
  const { t } = useTranslation()
  const { managers, adminOriginator, storage, selectedNetwork, switchingProfile } = useWallet()
  const { messageBoxUrl } = useMessageBoxConfig(t, selectedNetwork)
  const { domain, url: registryUrl, client } = useRegistry()
  const active = useActiveProfileIndex()
  const wallet = managers.permissionsManager
  const [status, setStatus] = useState<HandleStatus | null>(() => lastStatus.get(active) ?? null)
  const box = messageBoxUrl && messageBoxUrl !== NO_MESSAGE_BOX ? messageBoxUrl : undefined
  const ready = !!wallet && !!storage && !!box && !switchingProfile

  // the wallet that is open changed: its own last status, or none
  useEffect(() => setStatus(lastStatus.get(active) ?? null), [active])

  /** the read under way, and the wallet it is for: another wallet's read is not this one's */
  const inFlight = useRef<{ active: number; done: Promise<void> } | null>(null)
  const live = useRef(true)
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
    }
  }, [])
  // The wallet open now. A read takes seconds and Home stays mounted through
  // a wallet switch, so an answer can come back to a screen that shows
  // another wallet: it is kept for its own wallet, and not shown on this one.
  const activeNow = useRef(active)
  activeNow.current = active

  const run = useCallback(async () => {
    if (!wallet || !storage || !box || switchingProfile) return
    const signer = bindOriginator(wallet, adminOriginator)
    const startedWith = await storage.getKeyValue(HANDLE_KV_KEY).catch(() => undefined)
    const identity = await wallet.getPublicKey({ identityKey: true }, adminOriginator).catch(() => null)
    const authFetch = new AuthFetch(signer as never)
    const deps = client ? { client, signer: signer as unknown as ProfileSigner, storage } : null
    /** a new generated handle, as a new wallet gets */
    const register = async () => {
      if (!deps) return
      const taken: string[] = []
      for (let i = 0; i < REGISTER_TRIES; i++) {
        const g = generateHandle(taken)
        const claim = await claimHandle(deps, { current: null, handle: g.handle, displayName: generatedName(g) })
        if (claim.kind === 'claimed') {
          saveLook(active, { handle: claim.paymail, displayName: generatedName(g) })
          return
        }
        if (claim.kind !== 'refused') return
        taken.push(g.handle)
      }
    }
    // no answer leaves the last status as it was: nothing appears or goes away
    const fresh = await fetchHandleStatus((url, init) => authFetch.fetch(url, init as never), box)
    if (!live.current) return
    if (activeNow.current !== active) {
      // switched away while it was out: nothing more is done with a wallet
      // that is closing, but its answer is still its own
      if (fresh) lastStatus.set(active, fresh)
      return
    }
    if (!fresh) {
      // no status (a registry without /handleStatus): the reverse lookup still
      // names the handle this key holds, also one claimed under an earlier domain
      if (!identity?.publicKey || !client || !registryUrl || !domain) return
      await recoverHandle(
        { client, signer: signer as unknown as ProfileSigner, storage },
        {
          fetchImpl: fetch,
          registryUrl,
          domain,
          key: identity.publicKey,
          startedWith,
          claimPending: getPrefs().pendingHandleProfile === active && !!getPrefs().pendingHandle,
          onHandle: handle => saveLook(active, { handle }),
          register
        }
      ).catch(() => undefined)
      return
    }
    lastStatus.set(active, fresh)
    setStatus(fresh)
    if (!identity?.publicKey) return
    const result = await reconcile(fresh, {
      kv: storage,
      domain,
      key: identity.publicKey,
      startedWith,
      claimPending: getPrefs().pendingHandleProfile === active && !!getPrefs().pendingHandle,
      onHandle: handle => saveLook(active, { handle }),
      register
    }).catch(() => undefined)
    // a registration changes what the registry holds: read it again
    if (result === 'registered') {
      const again = await fetchHandleStatus((url, init) => authFetch.fetch(url, init as never), box)
      if (again && live.current) {
        lastStatus.set(active, again)
        if (activeNow.current === active) setStatus(again)
      }
    }
  }, [wallet, storage, box, switchingProfile, adminOriginator, active, client, domain, registryUrl])

  const refresh = useCallback(() => {
    if (inFlight.current?.active === active) return inFlight.current.done
    const mine = {
      active,
      done: run()
        .catch(() => undefined)
        .finally(() => {
          if (inFlight.current === mine) inFlight.current = null
        })
    }
    inFlight.current = mine
    return mine.done
  }, [run, active])

  useEffect(() => {
    if (!ready) return
    void refresh()
    readers.add(refresh)
    const sub = AppState.addEventListener('change', s => s === 'active' && void refresh())
    return () => {
      readers.delete(refresh)
      sub.remove()
    }
  }, [ready, refresh])

  const phase = useMemo(() => (status ? phaseOf(status, new Date()) : null), [status])
  return { status, phase, refresh }
}
