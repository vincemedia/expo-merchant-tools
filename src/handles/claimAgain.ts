// "Subscription active, no handle" (phase paid-no-handle): the store collected a
// payment for a handle this wallet no longer holds. "Claim again" does not send
// the person to a new checkout: the store already holds the subscription, so it
// is restored, and the held handle is claimed with that purchase (and a
// fallback). Only when the store has no such purchase is its subscription page
// opened (MANAGE_URL). Buying a released handle back, with no subscription
// running, stays a normal purchase (ReleasedNotice → buyBack).
import { useEffect, useRef } from 'react'
import { Linking } from 'react-native'
import { showToast } from '../ui/Toast'
import type { HandleClaim } from './claim'
import { MANAGE_URL, STORE_NAME } from './store'
import { findHandlePurchase, type HandlePurchase } from './useHandleStore'
import { appT } from '../i18n'

type Claim = (
  handle: string,
  displayName: string,
  purchase?: Omit<HandlePurchase, 'raw'>,
  fallbackHandle?: string
) => Promise<HandleClaim>

/** Home → Profile, which opens the handle sheet on a handle that was let go (a purchase). */
export const buyBackRoute = (handle: string) => ({ pathname: '/profile' as const, params: { buyBack: handle } })
/** Home → Profile, which claims the held handle with the purchase the store already has (no checkout). */
export const claimAgainRoute = (handle: string) => ({ pathname: '/profile' as const, params: { claimAgain: handle } })

export type ClaimAgainResult =
  | { kind: 'claimed' }
  /** the store holds no subscription for it: its subscription page was opened */
  | { kind: 'no-purchase' }
  | { kind: 'store-unreachable' }
  /** the registry did not grant it (taken, pending, refused…) */
  | { kind: 'not-granted'; outcome: HandleClaim }

export async function claimAgain(args: {
  handle: string
  /** the stored display name, kept as it is; the handle stands in only when none is stored */
  displayName?: string
  /** the free handle to fall back to, when the registry's status named one */
  fallback?: string
  findPurchase?: (handle: string) => Promise<HandlePurchase | null>
  claim: Claim
}): Promise<ClaimAgainResult> {
  const { handle, displayName, fallback, claim } = args
  let purchase: HandlePurchase | null
  try {
    purchase = await (args.findPurchase ?? findHandlePurchase)(handle)
  } catch {
    return { kind: 'store-unreachable' }
  }
  if (!purchase) {
    void Linking.openURL(MANAGE_URL)
    return { kind: 'no-purchase' }
  }
  const { raw: _raw, ...receipt } = purchase
  const outcome = await claim(handle, displayName ?? handle, receipt, fallback)
  return outcome.kind === 'claimed' ? { kind: 'claimed' } : { kind: 'not-granted', outcome }
}

/**
 * Runs `claimAgain` once for the handle a screen was opened for (`handle`),
 * when the wallet is `ready` to claim, and says how it went. `done` is called
 * as it starts, so the screen can drop the request.
 */
export function useClaimAgain({
  handle,
  ready,
  displayName,
  fallback,
  claim,
  done
}: {
  handle?: string
  ready: boolean
  displayName?: string
  fallback?: string
  claim: Claim
  done?: () => void
}) {
  const started = useRef<string | null>(null)
  const latest = useRef({ claim, done, fallback, displayName })
  latest.current = { claim, done, fallback, displayName }
  useEffect(() => {
    if (!handle || !ready || started.current === handle) return
    started.current = handle
    latest.current.done?.()
    void (async () => {
      showToast(appT('home.handles.claimAgain.checking', { store: STORE_NAME }), { type: 'info' })
      const out = await claimAgain({
        handle,
        displayName: latest.current.displayName,
        fallback: latest.current.fallback,
        claim: latest.current.claim
      })
      if (out.kind === 'claimed') showToast(appT('home.handles.claimAgain.yoursAgain', { handle }), { type: 'success' })
      else if (out.kind === 'store-unreachable')
        showToast(appT('home.handles.claimAgain.storeUnreachable', { store: STORE_NAME }), { type: 'error' })
      else if (out.kind === 'not-granted') {
        const o = out.outcome
        showToast(
          o.kind === 'pending'
            ? appT('home.handles.sheet.beingClaimed', { name: handle })
            : appT('home.handles.claimAgain.notClaimed', { handle }),
          {
            type: o.kind === 'pending' ? 'info' : 'error',
            description: 'message' in o ? o.message : undefined
          }
        )
      }
    })()
  }, [handle, ready])
}
