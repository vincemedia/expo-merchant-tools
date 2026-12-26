// Creating this installation's first wallet, and claiming its handle.
//
// The wallet comes from the shared core's createNewWallet (the same guarded
// path the existing app uses: refuses if a wallet or identity already
// exists, stores the secret, marks the backup pending, builds). The handle is
// then registered with the shared registration flow once the new wallet and
// its storage are live. A handle that can't be claimed right now never blocks
// the wallet: it stays pending on this device, and Home tries it again.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  bindOriginator,
  getHandleRegistryConfig,
  useActiveProfileIndex,
  useRecoveryDeps,
  useWallet
} from '@bsv/expo-wallet-toolbox'
import { showToast } from '../ui/Toast'
import { createNewWallet, type CreateOutcome } from '@bsv/expo-wallet-toolbox/core/recovery/createWallet'
import {
  createHandleRegistryClient,
  type AvailabilityResult,
  type HandleRegistryClient
} from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { DISPLAY_NAME_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import type { ProfileSigner } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import { claimHandle } from '../handles/claim'
import { getPrefs, setPref, usePrefs } from './prefs'
import { isE2E } from '../e2e/flags'
import { appT } from '../i18n'

export type ClaimOutcome =
  | { kind: 'claimed'; paymail: string }
  /** kept on this device; to be claimed again later */
  | { kind: 'pending'; handle: string; reason: string }
  /** the registry said no to this name */
  | { kind: 'refused'; handle: string; reason: string }

interface KeyValueStorage {
  getKeyValue(k: string): Promise<string | undefined>
  setKeyValue(k: string, v: string): Promise<void>
}

/** The registry client for this build's network, or null when none is configured. */
export function useRegistry() {
  const { selectedNetwork } = useWallet()
  const registry = getHandleRegistryConfig(selectedNetwork)
  const domain = registry?.domain ?? null
  const url = registry?.url ?? null
  const client = useMemo(
    () => (domain && url ? createHandleRegistryClient({ pinned: { domain, url } }) : null),
    [domain, url]
  )
  return { domain, url, client }
}

/** Claims under way, by handle: a second caller gets the first one's answer. */
const claimsInFlight = new Map<string, Promise<ClaimOutcome>>()

/**
 * The pending slot is put away only while it still holds `handle`. There is
 * one slot for every wallet, and a claim takes seconds: a wallet made in the
 * meantime puts its own handle (and perhaps a paid receipt) there, and an
 * answer for the earlier handle must not clear those.
 */
function clearPending(handle: string) {
  if (getPrefs().pendingHandle !== handle) return
  setPref('pendingHandle', null)
  setPref('pendingDisplayName', null)
  // a refusal is for good, so the kept receipt must not ride along on a later claim
  setPref('pendingHandlePurchase', null)
  setPref('pendingHandleFallback', null)
}

/**
 * One attempt to claim `handle` for the live wallet; records the outcome on this device.
 *
 * One at a time for a handle. A first wallet goes Home while the welcome
 * screen's claim is still out, and Home's own retry then starts for the same
 * handle: two registrations for one key, and the second is refused with "this
 * wallet already has a handle" for a handle that was just claimed.
 */
export function claimPendingHandle(
  args: { client: HandleRegistryClient; signer: ProfileSigner; storage: KeyValueStorage },
  handle: string,
  displayName: string
): Promise<ClaimOutcome> {
  const under = claimsInFlight.get(handle)
  if (under) return under
  const mine = claimOnce(args, handle, displayName).finally(() => claimsInFlight.delete(handle))
  claimsInFlight.set(handle, mine)
  return mine
}

async function claimOnce(
  args: { client: HandleRegistryClient; signer: ProfileSigner; storage: KeyValueStorage },
  handle: string,
  displayName: string
): Promise<ClaimOutcome> {
  // a custom handle's store subscription, which the registry verifies before granting it
  const purchase = purchaseFor(handle)
  // and the free handle it falls back to, which the checkout showed
  const fallbackHandle = purchase ? (getPrefs().pendingHandleFallback ?? undefined) : undefined
  const claim = await claimHandle(args, { current: null, handle, displayName, purchase, fallbackHandle })
  await args.storage.setKeyValue(DISPLAY_NAME_KV_KEY, displayName).catch(() => {})
  if (claim.kind === 'claimed' || claim.kind === 'kept') {
    clearPending(handle)
    return { kind: 'claimed', paymail: claim.paymail }
  }
  if (claim.kind === 'refused') {
    clearPending(handle)
    return { kind: 'refused', handle, reason: claim.message }
  }
  return {
    kind: 'pending',
    handle,
    reason: claim.kind === 'released' ? appT('pay.firstWallet.stillConfirming') : claim.message
  }
}

/** The kept store subscription for `handle`, as the registry takes it. */
export function purchaseFor(handle: string) {
  const bought = getPrefs().pendingHandlePurchase
  return bought && bought.handle === handle
    ? { store: bought.store, productId: bought.productId, transactionId: bought.transactionId, token: bought.token }
    : undefined
}

export function useFirstWallet() {
  const deps = useRecoveryDeps()
  const { managers, adminOriginator, storage } = useWallet()
  const { domain, client } = useRegistry()

  /** Ask the registry whether a handle is free (null when no registry is configured). */
  const checkAvailability = useCallback(
    async (handle: string): Promise<AvailabilityResult | null> => {
      if (!client) return null
      const request = client.checkAvailability(handle).catch(() => null)
      // A hung registry must not leave Create wallet untappable in CI.
      if (!isE2E) return request
      const timeout = new Promise<null>(resolve => setTimeout(() => resolve(null), 8000))
      return Promise.race([request, timeout])
    },
    [client]
  )

  // the handle to claim once the new wallet is live
  const [claim, setClaim] = useState<{ handle: string; displayName: string } | null>(null)
  const [claimed, setClaimed] = useState<ClaimOutcome | null>(null)
  const claiming = useRef(false)

  const create = useCallback(
    async (handle: string, displayName: string): Promise<CreateOutcome> => {
      const outcome = await createNewWallet(deps)
      if (outcome.kind === 'created') {
        setPref('pendingHandleProfile', 0)
        setPref('pendingHandle', handle)
        setPref('pendingDisplayName', displayName)
        setClaim({ handle, displayName })
      }
      return outcome
    },
    [deps]
  )

  // the permissions layer: it accepts the admin originator (Profile signs through it too)
  const wallet = managers.permissionsManager
  useEffect(() => {
    if (!claim || !wallet || !storage || claiming.current) return
    if (!client) {
      setClaimed({ kind: 'pending', handle: claim.handle, reason: appT('pay.firstWallet.noHandlesYet') })
      setClaim(null)
      return
    }
    claiming.current = true
    const signer = bindOriginator(wallet, adminOriginator) as unknown as ProfileSigner
    void claimPendingHandle({ client, signer, storage }, claim.handle, claim.displayName).then(outcome => {
      setClaimed(outcome)
      claiming.current = false
      setClaim(null)
    })
  }, [claim, wallet, storage, client, adminOriginator])

  return { domain, checkAvailability, create, claimed, claiming: !!claim }
}

/** Home: a handle left pending at creation is tried again, once per launch, by the wallet it's for. */
const triedThisLaunch = new Set<number>()

export function usePendingHandleClaim() {
  const prefs = usePrefs()
  const { managers, adminOriginator, storage, walletBuilding } = useWallet()
  const active = useActiveProfileIndex()
  const { client } = useRegistry()
  const wallet = managers.permissionsManager
  useEffect(() => {
    if (!prefs.loaded || !prefs.pendingHandle || !wallet || !storage || !client || walletBuilding) return
    // only while that wallet is the open one (and is built: not mid-switch)
    if (prefs.pendingHandleProfile !== active || triedThisLaunch.has(active)) return
    triedThisLaunch.add(active)
    const signer = bindOriginator(wallet, adminOriginator) as unknown as ProfileSigner
    const handle = prefs.pendingHandle
    void claimPendingHandle({ client, signer, storage }, handle, prefs.pendingDisplayName ?? handle).then(outcome => {
      if (outcome.kind === 'claimed') showToast(appT('pay.firstWallet.isYours', { handle }), { type: 'success' })
      if (outcome.kind === 'refused')
        showToast(appT('pay.firstWallet.notClaimed', { handle, reason: outcome.reason }), { type: 'error' })
    })
  }, [
    prefs.loaded,
    prefs.pendingHandle,
    prefs.pendingDisplayName,
    prefs.pendingHandleProfile,
    active,
    walletBuilding,
    wallet,
    storage,
    client,
    adminOriginator
  ])
}
