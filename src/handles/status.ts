// What the registry says about this wallet's handle: whether it is paid, when
// the subscription ends, the free handle it falls back to, and, after a
// release, the handle that was let go and until when only this key can buy it
// back (GET /handleStatus on the MessageBox host, next to /registerDevice).
//
// The registry is the source of truth for the wallet's handle. The toolbox
// keeps only the handle's name in the wallet's key-value storage; `reconcile`
// corrects that from the status, and registers a new generated handle for a
// wallet the registry says holds none (a released handle with no reserve).
import { HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { PENDING_JOURNAL_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import { appT } from '../i18n'

export type HandleStatus = {
  handle: string | null
  paid: boolean
  fallback?: string
  subscription?: { state: string; expiresAt: string; releaseAt: string; reason: 'billing' | 'canceled'; store: string }
  lapsed?: { handle: string; releasedAt: string; heldUntil: string }
}

export type HandlePhase = 'free' | 'paid' | 'ending' | 'payment-problem' | 'released' | 'paid-no-handle'

/** The SDK's authenticated fetch (AuthFetch.fetch), or anything shaped like it. */
export type AuthFetchLike = (
  url: string,
  init?: { method?: string; headers?: Record<string, string> }
) => Promise<{ ok?: boolean; status: number; json(): Promise<unknown> }>

/** A status that has not come by now is given up on: the screens show nothing meanwhile. */
const STATUS_TIMEOUT_MS = 10_000

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown): v is string => typeof v === 'string' && v !== ''

function subscriptionOf(v: unknown): HandleStatus['subscription'] {
  if (!isObject(v) || !text(v.state) || !text(v.expiresAt)) return undefined
  return {
    state: v.state,
    expiresAt: v.expiresAt,
    releaseAt: text(v.releaseAt) ? v.releaseAt : v.expiresAt,
    reason: v.reason === 'canceled' ? 'canceled' : 'billing',
    store: text(v.store) ? v.store : ''
  }
}

function lapsedOf(v: unknown): HandleStatus['lapsed'] {
  if (!isObject(v) || !text(v.handle) || !text(v.releasedAt) || !text(v.heldUntil)) return undefined
  return { handle: v.handle, releasedAt: v.releasedAt, heldUntil: v.heldUntil }
}

/** The registry's answer, or null when it isn't one. */
export function parseStatus(body: unknown): HandleStatus | null {
  if (!isObject(body)) return null
  if (body.handle !== null && !text(body.handle)) return null
  const status: HandleStatus = {
    handle: body.handle === null ? null : (body.handle as string).toLowerCase(),
    paid: body.paid === true
  }
  if (text(body.fallback)) status.fallback = body.fallback
  const subscription = subscriptionOf(body.subscription)
  if (subscription) status.subscription = subscription
  const lapsed = lapsedOf(body.lapsed)
  if (lapsed) status.lapsed = lapsed
  return status
}

/** GET /handleStatus as this wallet's key. Null on any failure: no status means nothing is shown. */
export async function fetchHandleStatus(authFetch: AuthFetchLike, baseUrl: string): Promise<HandleStatus | null> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('timed out')), STATUS_TIMEOUT_MS)
    })
    const res = await Promise.race([
      authFetch(`${baseUrl.replace(/\/+$/, '')}/handleStatus`, { method: 'GET' }),
      timeout
    ])
    if (res.ok === false || res.status < 200 || res.status > 299) return null
    return parseStatus(await Promise.race([res.json(), timeout]))
  } catch {
    return null
  } finally {
    clearTimeout(timer)
  }
}

// the registry runs the same 14-day clock for these (and sends the `started` push)
const GRACE_STATES = ['grace', 'on_hold', 'expired', 'revoked', 'wrong_tier']

/** Where this wallet's handle stands, in the words the screens use. */
export function phaseOf(s: HandleStatus, now: Date): HandlePhase {
  const sub = s.subscription
  // a subscription that is paid up but pays for no handle this key holds
  if (sub?.state === 'active' && (s.handle === null || !s.paid)) return 'paid-no-handle'
  if (s.lapsed) {
    const until = Date.parse(s.lapsed.heldUntil)
    if (Number.isNaN(until) || until > now.getTime()) return 'released'
  }
  // a subscription the store has not yet confirmed pays for nothing yet
  if (!s.paid || !sub || sub.state === 'pending') return 'free'
  if (sub.state === 'canceled') return 'ending'
  if (GRACE_STATES.includes(sub.state)) return sub.reason === 'canceled' ? 'ending' : 'payment-problem'
  return 'paid'
}

/** A date as the lapse screens write it: "3 December". */
export const dayOf = (iso: string) => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'long' })
}

/** The pill on Settings → Handles. */
export function pillFor(s: HandleStatus | null, phase: HandlePhase | null): string {
  if (!s || !phase) return appT('home.handles.pill.free')
  const renews = s.subscription ? dayOf(s.subscription.expiresAt) : ''
  const ends = s.subscription ? dayOf(s.subscription.releaseAt) : ''
  if (phase === 'paid')
    return renews ? appT('home.handles.pill.paidRenews', { date: renews }) : appT('home.handles.pill.paid')
  if (phase === 'ending')
    return ends ? appT('home.handles.pill.endsOn', { date: ends }) : appT('home.handles.pill.ending')
  if (phase === 'payment-problem') return appT('home.handles.pill.problem')
  return appT('home.handles.pill.free')
}

const bare = (handle: string | undefined | null) => (handle ?? '').split('@')[0].trim().toLowerCase()

/** Keys this run has already registered a generated handle for: once per wallet, not once per look. */
const registeredFor = new Set<string>()
/** Test-only. */
export const resetRegisteredForTests = () => registeredFor.clear()

export type Reconciled = 'same' | 'corrected' | 'cleared' | 'registered' | 'skipped'

/** Registers a new generated handle for the open wallet. */
export type RegisterGenerated = () => Promise<void>

/**
 * Make the wallet's stored handle agree with the registry's status.
 *
 * - The status names a handle other than the stored one: store it.
 * - The status names none: clear the stored one, then register a new
 *   generated handle, once per wallet (`key`), unless a registration journal
 *   is open or a claim is still being sent (the registry's "none" is then only
 *   the claim not having landed yet).
 * - The stored handle changed while the status was being fetched (`startedWith`):
 *   a claim wrote it, and the older answer must not put the old handle back.
 */
export async function reconcile(
  status: HandleStatus,
  ctx: {
    kv: { getKeyValue(k: string): Promise<string | undefined>; setKeyValue(k: string, v: string): Promise<void> }
    domain: string | null
    key: string
    /** the stored handle when the status was asked for */
    startedWith: string | undefined
    /** a claim of this wallet's is still waiting to be sent */
    claimPending: boolean
    /** the stored handle changed: handle@domain, or null for none */
    onHandle: (handle: string | null) => void
    /** registers a new generated handle */
    register: RegisterGenerated
  }
): Promise<Reconciled> {
  const { kv } = ctx
  const stored = await kv.getKeyValue(HANDLE_KV_KEY).catch(() => undefined)
  if ((stored || '') !== (ctx.startedWith || '')) return 'skipped'
  if (status.handle) {
    if (bare(stored) === status.handle) return 'same'
    if (!ctx.domain) return 'skipped'
    const full = `${status.handle}@${ctx.domain}`
    await kv.setKeyValue(HANDLE_KV_KEY, full).catch(() => {})
    ctx.onHandle(full)
    return 'corrected'
  }
  const journal = await kv.getKeyValue(PENDING_JOURNAL_KEY).catch(() => undefined)
  if (journal || ctx.claimPending) return 'skipped'
  let result: Reconciled = 'same'
  if (bare(stored)) {
    await kv.setKeyValue(HANDLE_KV_KEY, '').catch(() => {})
    ctx.onHandle(null)
    result = 'cleared'
  }
  return (await registerOnce(ctx.key, ctx.register)) ? 'registered' : result
}

/**
 * Registers a new generated handle for the wallet with key `key`, once per run
 * of the app: ./status (the registry's status says none) and ./recover (the
 * reverse lookup says none) share this, so a wallet gets one, not two.
 * True when `register` was called.
 */
export async function registerOnce(key: string, register: RegisterGenerated): Promise<boolean> {
  if (registeredFor.has(key)) return false
  registeredFor.add(key)
  await register()
  return true
}
