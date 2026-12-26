// Claiming a handle for the open wallet, at creation or later from Profile:
// the shared registration flow (toolbox registerHandle / changeHandle), and
// what it did in this app's words. A wallet with no handle registers one; a
// wallet with one changes it, which releases the old handle and claims the
// new one (rolling back if the claim is refused). Whatever the registry
// settles is written to the wallet's own storage, which Home, the wallet
// switcher, Backup and the sticker read.
//
// The registration module finishes any journal left unfinished before it
// starts a new one, so the answer may be about an earlier write (a change
// that crashed half way, a release), and every kind is read here.
import {
  changeHandle,
  registerHandle,
  type RegistrationDeps,
  type RegistrationResult
} from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import type { StorePurchase } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { chooseFallback, readFallbackHandle, writeFallbackHandle } from './fallback'
import { generateHandle } from './generator'
import { appT } from '../i18n'

/** How long the registry holds a released handle for the key that let it go. */
export const RELEASE_HOLD_DAYS = 30

export type HandleClaim =
  /** the wallet now goes by `paymail` */
  | { kind: 'claimed'; paymail: string; changed: boolean }
  /** a change whose new handle was refused: the wallet kept `paymail` */
  | { kind: 'kept'; paymail: string; message: string }
  /** an earlier release finished: the wallet has no handle now */
  | { kind: 'released' }
  /** no answer yet: it's journalled on this device and sent again later */
  | { kind: 'pending'; message: string }
  /** the registry said no */
  | { kind: 'refused'; code: string; message: string }
  /**
   * it couldn't be tried, or came to nothing that is final. `notRestored` is
   * the bare handle a refused change let go of and could not take back: the
   * wallet holds none now. A receipt kept for the claim stays kept.
   */
  | { kind: 'failed'; message: string; notRestored?: string }

/** How many claims in all a paid claim sends, each with a new fallback handle when the registry says the last one is gone. */
export const FALLBACK_TRIES = 3

/** The registry's refusals (go-message-box-server 1.6.0), for people. */
const REFUSED: Record<string, () => string> = {
  ERR_HANDLE_TAKEN: () => appT('home.handles.refused.taken'),
  ERR_HANDLE_TOO_SIMILAR: () => appT('home.handles.refused.tooSimilar'),
  ERR_HANDLE_COOLDOWN: () => appT('home.handles.refused.cooldown', { days: RELEASE_HOLD_DAYS }),
  ERR_HANDLE_RESERVED: () => appT('home.handles.refused.reserved'),
  ERR_KEY_HAS_HANDLE: () => appT('home.handles.refused.keyHasHandle'),
  ERR_PURCHASE_REQUIRED: () => appT('home.handles.refused.purchaseRequired'),
  ERR_PURCHASE_INACTIVE: () => appT('home.handles.refused.purchaseInactive'),
  ERR_PURCHASE_INVALID: () => appT('home.handles.refused.purchaseInvalid'),
  ERR_PURCHASE_TIER_MISMATCH: () => appT('home.handles.refused.tierMismatch'),
  ERR_PURCHASE_USED: () => appT('home.handles.refused.purchaseUsed'),
  ERR_FALLBACK_UNAVAILABLE: () => appT('home.handles.refused.fallbackUnavailable'),
  ERR_STORE_UNAVAILABLE: () => appT('home.handles.refused.storeUnavailable')
}

export const refusalMessage = (code: string, description?: string) =>
  REFUSED[code]?.() ??
  (description ? appT('home.handles.refused.said', { description }) : appT('home.handles.refused.other'))

const bare = (paymail: string) => paymail.split('@')[0]

interface Storage {
  getKeyValue?(k: string): Promise<string | undefined>
  setKeyValue(k: string, v: string): Promise<void>
}

const isFallbackGone = (r: RegistrationResult) =>
  r.kind === 'rejected' && r.code === 'ERR_FALLBACK_UNAVAILABLE' && !r.notRestored

/** Writes what the registry now holds to the wallet's storage. */
async function record(storage: Storage, handle: string | null, displayName?: string) {
  await storage.setKeyValue(HANDLE_KV_KEY, handle ?? '').catch(() => {})
  if (handle && displayName != null) await storage.setKeyValue(DISPLAY_NAME_KV_KEY, displayName).catch(() => {})
}

/**
 * A registration result in this app's words; the wallet's storage is updated
 * to match, the fallback handle too: a claim that settles with one keeps it,
 * whichever path settled it (this call's, an earlier journal finished, a
 * resume), and a claim that settles with none leaves nothing to fall back to.
 */
export async function settleResult(
  storage: Storage,
  result: RegistrationResult,
  displayName?: string,
  attempted?: string
): Promise<HandleClaim> {
  switch (result.kind) {
    case 'registered':
    case 'changed':
      await record(storage, result.paymail, displayName)
      if (result.fallback) await writeFallbackHandle(storage, result.fallback)
      else if (storage.getKeyValue && (await readFallbackHandle({ getKeyValue: storage.getKeyValue.bind(storage) })))
        await writeFallbackHandle(storage, null)
      return { kind: 'claimed', paymail: result.paymail, changed: result.kind === 'changed' }
    case 'updated':
      await record(storage, result.paymail)
      return { kind: 'claimed', paymail: result.paymail, changed: false }
    case 'rolled_back': {
      await record(storage, result.paymail)
      const lost = result.attempted ?? attempted
      return {
        kind: 'kept',
        paymail: result.paymail,
        message: lost
          ? appT('home.handles.claim.keptNamed', { lost: bare(lost), current: bare(result.paymail) })
          : appT('home.handles.claim.keptUnnamed', { current: bare(result.paymail) })
      }
    }
    case 'released':
      await record(storage, null)
      return { kind: 'released' }
    case 'pending':
      return { kind: 'pending', message: appT('home.handles.claim.pending') }
    case 'rejected':
      if (result.notRestored) {
        // the claim was refused and so was taking the old handle back: nothing is held now
        await record(storage, null)
        const lost = bare(result.notRestored)
        return {
          kind: 'failed',
          notRestored: lost,
          message: appT('home.handles.claim.notRestored', { lost })
        }
      }
      // a collision between generated fallback handles passes: it is tried again, not a verdict on the handle
      if (result.code === 'ERR_FALLBACK_UNAVAILABLE')
        return { kind: 'failed', message: refusalMessage(result.code, result.description) }
      return { kind: 'refused', code: result.code, message: refusalMessage(result.code, result.description) }
    case 'unavailable':
      return { kind: 'failed', message: appT('home.handles.claim.unavailable') }
    case 'failed':
      if (result.code === 'clock_ahead') return { kind: 'failed', message: appT('home.handles.claim.clockAhead') }
      if (result.code === 'same_handle') return { kind: 'failed', message: appT('home.handles.claim.sameHandle') }
      if (result.code === 'invalid_handle') return { kind: 'failed', message: appT('home.handles.claim.invalidHandle') }
      return { kind: 'failed', message: appT('home.handles.claim.failed') }
    case 'idle':
      return { kind: 'pending', message: appT('home.handles.claim.idle') }
  }
}

/**
 * Claim `handle` for the open wallet: a change when it holds `current`, a
 * first registration when it holds none. `purchase` is a custom handle's
 * store subscription, sent with the claim for the registry to verify.
 *
 * A paid claim also reserves the free handle the wallet becomes when the
 * subscription lapses (./fallback chooses it; `fallbackHandle` is the one to
 * use when the wallet has none already, such as the generated handle the
 * checkout showed). The registry may have given that handle to someone since:
 * the claim is then sent again with a new generated one, FALLBACK_TRIES claims
 * in all. A collision that outlasts them is not a refusal (it ends as `failed`,
 * so the receipt is kept and the claim can be tried again).
 *
 * The fallback that is kept is the one the claim settled with (the result
 * carries it), which is the journal's when an earlier claim was finished.
 */
export async function claimHandle(
  deps: RegistrationDeps,
  args: {
    current: string | null
    handle: string
    displayName: string
    purchase?: StorePurchase
    fallbackHandle?: string
  }
): Promise<HandleClaim> {
  const handle = args.handle.trim().toLowerCase()
  const { purchase } = args
  const stored = await readFallbackHandle(deps.storage)
  const tried: string[] = []
  let fallbackHandle = purchase
    ? chooseFallback(args.current, stored, () => args.fallbackHandle ?? generateHandle([handle]).handle)
    : undefined
  let result: RegistrationResult
  for (let tries = 1; ; tries++) {
    try {
      result = args.current
        ? await changeHandle(deps, {
            previousPaymail: args.current,
            handle,
            displayName: args.displayName,
            purchase,
            fallbackHandle
          })
        : await registerHandle(deps, { handle, displayName: args.displayName, purchase, fallbackHandle })
    } catch (err) {
      result = { kind: 'failed', message: err instanceof Error ? err.message : String(err) }
    }
    if (!fallbackHandle || !isFallbackGone(result) || tries >= FALLBACK_TRIES) break
    tried.push(fallbackHandle)
    fallbackHandle = generateHandle([handle, ...tried]).handle
  }
  return settleResult(deps.storage, result, args.displayName, handle)
}
