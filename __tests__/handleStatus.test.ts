// The registry's word on the wallet's handle (src/handles/status.ts): the phase
// each answer puts it in, what a failed read leaves, and the stored handle
// being corrected from it.
import { HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { PENDING_JOURNAL_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import { fetchHandleStatus, phaseOf, pillFor, reconcile, resetRegisteredForTests, type HandleStatus } from '../src/handles/status'

const NOW = new Date('2026-12-01T12:00:00Z')
const sub = (over: Partial<NonNullable<HandleStatus['subscription']>> = {}) => ({
  state: 'active',
  expiresAt: '2026-12-20T00:00:00Z',
  releaseAt: '2026-12-20T00:00:00Z',
  reason: 'billing' as const,
  store: 'app-store',
  ...over
})
const paid = (s: Partial<NonNullable<HandleStatus['subscription']>>, over: Partial<HandleStatus> = {}): HandleStatus => ({
  handle: 'r',
  paid: true,
  fallback: 'ableotter07',
  subscription: sub(s),
  ...over
})

describe('phaseOf', () => {
  it('free: a free handle, or none and nothing owed', () => {
    expect(phaseOf({ handle: 'sneakyotter07', paid: false }, NOW)).toBe('free')
    expect(phaseOf({ handle: null, paid: false }, NOW)).toBe('free')
  })
  it('paid: an active subscription on a handle this key holds', () => {
    expect(phaseOf(paid({}), NOW)).toBe('paid')
  })
  it('ending: canceled, or a canceled one still inside its grace', () => {
    expect(phaseOf(paid({ state: 'canceled', reason: 'canceled' }), NOW)).toBe('ending')
    expect(phaseOf(paid({ state: 'grace', reason: 'canceled' }), NOW)).toBe('ending')
    expect(phaseOf(paid({ state: 'expired', reason: 'canceled' }), NOW)).toBe('ending')
  })
  it('payment-problem: grace, on hold or expired for billing', () => {
    expect(phaseOf(paid({ state: 'grace' }), NOW)).toBe('payment-problem')
    expect(phaseOf(paid({ state: 'on_hold' }), NOW)).toBe('payment-problem')
    expect(phaseOf(paid({ state: 'expired' }), NOW)).toBe('payment-problem')
  })
  it('payment-problem: revoked or wrong tier run the same clock', () => {
    expect(phaseOf(paid({ state: 'revoked' }), NOW)).toBe('payment-problem')
    expect(phaseOf(paid({ state: 'wrong_tier' }), NOW)).toBe('payment-problem')
    expect(phaseOf(paid({ state: 'revoked', reason: 'canceled' }), NOW)).toBe('ending')
  })
  it('free: a pending subscription is not paid yet', () => {
    expect(phaseOf(paid({ state: 'pending' }), NOW)).toBe('free')
  })
  it('released: the old handle is on hold for this key', () => {
    const lapsed = { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2026-12-09T00:00:00Z' }
    expect(phaseOf({ handle: 'ableotter07', paid: false, lapsed }, NOW)).toBe('released')
    // the hold is over: the registry stops saying so, and a stale answer is not one
    expect(phaseOf({ handle: 'ableotter07', paid: false, lapsed: { ...lapsed, heldUntil: '2026-11-30T00:00:00Z' } }, NOW)).toBe('free')
  })
  describe('revoked, wrong_tier and pending (after the review fix)', () => {
    const lapsed = { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2026-12-09T00:00:00Z' }

    it.each(['revoked', 'wrong_tier'])('%s: runs the 14-day clock, then the release takes over', state => {
      // inside the clock: the card, with the date from releaseAt
      expect(phaseOf(paid({ state }), NOW)).toBe('payment-problem')
      expect(phaseOf(paid({ state, reason: 'canceled' }), NOW)).toBe('ending')
      // the sweep released it: the key holds the fallback and the old handle is on hold
      expect(phaseOf({ handle: 'ableotter07', paid: false, subscription: sub({ state }), lapsed }, NOW)).toBe('released')
      // never "paid for no handle": only an active subscription is that
      expect(phaseOf({ handle: null, paid: false, subscription: sub({ state }) }, NOW)).toBe('free')
    })

    it('pending: no payment problem, and not a subscription that pays for nothing', () => {
      expect(phaseOf(paid({ state: 'pending' }), NOW)).toBe('free')
      expect(phaseOf(paid({ state: 'pending', reason: 'canceled' }), NOW)).toBe('free')
      expect(phaseOf({ handle: null, paid: false, subscription: sub({ state: 'pending' }) }, NOW)).toBe('free')
      expect(phaseOf({ handle: 'ableotter07', paid: false, subscription: sub({ state: 'pending' }) }, NOW)).toBe('free')
      expect(pillFor(paid({ state: 'pending' }), phaseOf(paid({ state: 'pending' }), NOW))).toBe('Free')
    })
  })

  it('paid-no-handle: an active subscription whose handle the key does not hold', () => {
    expect(phaseOf({ handle: null, paid: false, subscription: sub() }, NOW)).toBe('paid-no-handle')
    expect(
      phaseOf({ handle: 'ableotter07', paid: false, subscription: sub(), lapsed: { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2026-12-09T00:00:00Z' } }, NOW)
    ).toBe('paid-no-handle')
  })
})

describe('pillFor', () => {
  it('says each state in a word or two', () => {
    expect(pillFor(null, null)).toBe('Free')
    expect(pillFor({ handle: 'a', paid: false }, 'free')).toBe('Free')
    expect(pillFor(paid({}), 'paid')).toMatch(/^Paid, renews .+/)
    expect(pillFor(paid({ state: 'canceled', reason: 'canceled' }), 'ending')).toMatch(/^Ends .+/)
    expect(pillFor(paid({ state: 'grace' }), 'payment-problem')).toBe('Payment problem')
  })
})

describe('fetchHandleStatus', () => {
  const ok = (body: unknown) => jest.fn(async () => ({ ok: true, status: 200, json: async () => body }))

  it('asks GET /handleStatus on the host and reads the answer', async () => {
    const authFetch = ok({ handle: 'R', paid: true, subscription: sub(), fallback: 'ableotter07' })
    const s = await fetchHandleStatus(authFetch, 'https://box.example/')
    expect(authFetch).toHaveBeenCalledWith('https://box.example/handleStatus', { method: 'GET' })
    expect(s).toMatchObject({ handle: 'r', paid: true, fallback: 'ableotter07', subscription: { state: 'active', reason: 'billing' } })
  })
  it('reads a wallet with no handle', async () => {
    expect(await fetchHandleStatus(ok({ handle: null, paid: false }), 'https://box.example')).toEqual({ handle: null, paid: false })
  })
  it('is null on any failure: a throw, a refusal, a body that is not a status', async () => {
    expect(await fetchHandleStatus(jest.fn().mockRejectedValue(new Error('offline')), 'https://box.example')).toBeNull()
    expect(await fetchHandleStatus(jest.fn(async () => ({ ok: false, status: 401, json: async () => ({}) })), 'https://box.example')).toBeNull()
    expect(await fetchHandleStatus(ok({ nonsense: 1 }), 'https://box.example')).toBeNull()
    expect(await fetchHandleStatus(jest.fn(async () => ({ ok: true, status: 200, json: async () => Promise.reject(new Error('bad json')) })), 'https://box.example')).toBeNull()
  })
})

describe('reconcile', () => {
  const store = (initial: Record<string, string> = {}) => {
    const data = { ...initial }
    return {
      data,
      getKeyValue: async (k: string) => data[k],
      setKeyValue: async (k: string, v: string) => void (data[k] = v)
    }
  }
  const ctxFor = (kv: ReturnType<typeof store>, over: Record<string, unknown> = {}) => ({
    kv,
    domain: 'bsvwallet.io',
    key: '02aa',
    startedWith: kv.data[HANDLE_KV_KEY],
    claimPending: false,
    onHandle: jest.fn(),
    register: jest.fn(async () => {}),
    ...over
  })
  beforeEach(resetRegisteredForTests)

  it('leaves a stored handle the registry agrees with', async () => {
    const kv = store({ [HANDLE_KV_KEY]: 'r@bsvwallet.io' })
    const ctx = ctxFor(kv)
    expect(await reconcile({ handle: 'r', paid: true }, ctx)).toBe('same')
    expect(ctx.onHandle).not.toHaveBeenCalled()
  })

  it('corrects HANDLE_KV_KEY when the status handle differs from the stored one', async () => {
    const kv = store({ [HANDLE_KV_KEY]: 'r@bsvwallet.io' })
    const ctx = ctxFor(kv)
    expect(await reconcile({ handle: 'ableotter07', paid: false }, ctx)).toBe('corrected')
    expect(kv.data[HANDLE_KV_KEY]).toBe('ableotter07@bsvwallet.io')
    expect(ctx.onHandle).toHaveBeenCalledWith('ableotter07@bsvwallet.io')
    expect(ctx.register).not.toHaveBeenCalled()
  })

  it('drops an answer older than a write made while it was being fetched', async () => {
    const kv = store({ [HANDLE_KV_KEY]: 'new@bsvwallet.io' })
    const ctx = ctxFor(kv, { startedWith: 'old@bsvwallet.io' })
    expect(await reconcile({ handle: 'old', paid: false }, ctx)).toBe('skipped')
    expect(kv.data[HANDLE_KV_KEY]).toBe('new@bsvwallet.io')
  })

  it('registers a new generated handle once when the key holds none and no journal is open', async () => {
    const kv = store({ [HANDLE_KV_KEY]: 'r@bsvwallet.io' })
    const ctx = ctxFor(kv)
    const none: HandleStatus = { handle: null, paid: false, lapsed: { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2026-12-09T00:00:00Z' } }
    expect(await reconcile(none, ctx)).toBe('registered')
    expect(kv.data[HANDLE_KV_KEY]).toBe('')
    expect(ctx.onHandle).toHaveBeenCalledWith(null)
    expect(ctx.register).toHaveBeenCalledTimes(1)
    // the next look, same wallet: not again
    expect(await reconcile(none, { ...ctx, startedWith: '' })).not.toBe('registered')
    expect(ctx.register).toHaveBeenCalledTimes(1)
  })

  it('registers nothing while a journal is open or a claim is waiting, and keeps the stored handle', async () => {
    const kv = store({ [HANDLE_KV_KEY]: 'r@bsvwallet.io', [PENDING_JOURNAL_KEY]: '{"v":1}' })
    const open = ctxFor(kv)
    expect(await reconcile({ handle: null, paid: false }, open)).toBe('skipped')
    expect(open.register).not.toHaveBeenCalled()
    expect(kv.data[HANDLE_KV_KEY]).toBe('r@bsvwallet.io')

    const waiting = ctxFor(store(), { claimPending: true })
    expect(await reconcile({ handle: null, paid: false }, waiting)).toBe('skipped')
    expect(waiting.register).not.toHaveBeenCalled()
  })

  it('treats a cleared journal (an empty string) as none', async () => {
    const kv = store({ [PENDING_JOURNAL_KEY]: '' })
    const ctx = ctxFor(kv)
    expect(await reconcile({ handle: null, paid: false }, ctx)).toBe('registered')
  })
})
