// Getting or changing a wallet's handle from Profile (src/handles/claim.ts):
// a wallet with none registers, one with a handle changes it, a paid handle's
// purchase goes with the claim, and what the registry settles is written to
// the wallet's storage and said in this app's words.
import { claimHandle, settleResult } from '../src/handles/claim'

const mockRegister = jest.fn()
const mockChange = jest.fn()
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration', () => ({
  registerHandle: (...a: unknown[]) => mockRegister(...a),
  changeHandle: (...a: unknown[]) => mockChange(...a)
}))

const HANDLE = 'profile_registered_handle'
const NAME = 'profile_display_name'

function wallet(kv: Record<string, string> = {}) {
  const storage = {
    getKeyValue: jest.fn(async (k: string) => kv[k]),
    setKeyValue: jest.fn(async (k: string, v: string) => void (kv[k] = v))
  }
  return { kv, deps: { client: {} as never, signer: {} as never, storage } }
}

const purchase = { store: 'app-store' as const, productId: 'org.bsvblockchain.wallet.handle.len4.yearly', transactionId: '2000', token: 'jws' }

beforeEach(() => {
  mockRegister.mockReset()
  mockChange.mockReset()
})

describe('a wallet with no handle', () => {
  it('registers a free one and records it', async () => {
    const { kv, deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'registered', paymail: 'sneakyotter07@deggen.com' })
    await expect(claimHandle(deps, { current: null, handle: 'SneakyOtter07', displayName: 'Sneaky Otter' })).resolves.toEqual({
      kind: 'claimed',
      paymail: 'sneakyotter07@deggen.com',
      changed: false
    })
    expect(mockRegister).toHaveBeenCalledWith(deps, { handle: 'sneakyotter07', displayName: 'Sneaky Otter', purchase: undefined })
    expect(mockChange).not.toHaveBeenCalled()
    expect(kv).toEqual({ [HANDLE]: 'sneakyotter07@deggen.com', [NAME]: 'Sneaky Otter' })
  })

  it('sends a paid handle’s purchase with its claim', async () => {
    const { deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'registered', paymail: 'dave@deggen.com' })
    await claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave', purchase })
    expect(mockRegister).toHaveBeenCalledWith(deps, { handle: 'dave', displayName: 'dave', purchase, fallbackHandle: expect.stringMatching(/^[a-z]+\d\d$/) })
  })

  it('says why the registry refused, and writes nothing', async () => {
    const { kv, deps } = wallet()
    for (const [code, words] of [
      ['ERR_HANDLE_TAKEN', /Someone else/],
      ['ERR_HANDLE_COOLDOWN', /30 days/],
      ['ERR_KEY_HAS_HANDLE', /already has a handle/],
      ['ERR_PURCHASE_REQUIRED', /needs a subscription/],
      ['ERR_PURCHASE_INACTIVE', /isn’t active/],
      ['ERR_PURCHASE_INVALID', /couldn’t confirm/],
      ['ERR_PURCHASE_TIER_MISMATCH', /different length/],
      ['ERR_PURCHASE_USED', /another handle/],
      ['ERR_SOMETHING_NEW', /The registry said no: nope/]
    ] as const) {
      mockRegister.mockResolvedValueOnce({ kind: 'rejected', code, description: 'nope' })
      const out = await claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave' })
      expect(out).toEqual({ kind: 'refused', code, message: expect.stringMatching(words) })
    }
    expect(kv).toEqual({})
  })

  it('leaves an unanswered claim pending', async () => {
    const { kv, deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'pending' })
    await expect(claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave' })).resolves.toMatchObject({ kind: 'pending' })
    expect(kv).toEqual({})
  })

  it('turns a thrown error into a failure', async () => {
    const { deps } = wallet()
    mockRegister.mockRejectedValue(new Error('boom'))
    await expect(claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave' })).resolves.toMatchObject({ kind: 'failed' })
  })
})

describe('a wallet with a handle', () => {
  it('changes it, with the purchase for the new one', async () => {
    const { kv, deps } = wallet({ [HANDLE]: 'ableotter07@deggen.com' })
    mockChange.mockResolvedValue({ kind: 'changed', paymail: 'dave@deggen.com' })
    await expect(claimHandle(deps, { current: 'ableotter07@deggen.com', handle: 'dave', displayName: 'dave', purchase })).resolves.toEqual({
      kind: 'claimed',
      paymail: 'dave@deggen.com',
      changed: true
    })
    expect(mockChange).toHaveBeenCalledWith(deps, { previousPaymail: 'ableotter07@deggen.com', handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'ableotter07' })
    expect(mockRegister).not.toHaveBeenCalled()
    expect(kv[HANDLE]).toBe('dave@deggen.com')
  })

  it('keeps the old handle when the new one went to someone else', async () => {
    const { kv, deps } = wallet({ [HANDLE]: 'sneakyotter07@deggen.com', [NAME]: 'Sneaky Otter' })
    mockChange.mockResolvedValue({ kind: 'rolled_back', paymail: 'sneakyotter07@deggen.com' })
    const out = await claimHandle(deps, { current: 'sneakyotter07@deggen.com', handle: 'boldfox12', displayName: 'Bold Fox' })
    expect(out).toEqual({ kind: 'kept', paymail: 'sneakyotter07@deggen.com', message: '@boldfox12 went to someone else first, so you’re still @sneakyotter07.' })
    expect(kv).toEqual({ [HANDLE]: 'sneakyotter07@deggen.com', [NAME]: 'Sneaky Otter' })
  })

  it('says a too-fast clock and the same handle in words', async () => {
    const { deps } = wallet()
    mockChange.mockResolvedValueOnce({ kind: 'failed', code: 'clock_ahead', message: 'x' })
    mockChange.mockResolvedValueOnce({ kind: 'failed', code: 'same_handle', message: 'x' })
    const args = { current: 'a@deggen.com', handle: 'b', displayName: 'b' }
    await expect(claimHandle(deps, args)).resolves.toEqual({ kind: 'failed', message: expect.stringMatching(/clock/) })
    await expect(claimHandle(deps, args)).resolves.toEqual({ kind: 'failed', message: 'That’s already your handle.' })
  })
})

describe('an earlier journal finished instead', () => {
  it('clears the handle when a release finished', async () => {
    const { kv, deps } = wallet({ [HANDLE]: 'old@deggen.com' })
    await expect(settleResult(deps.storage, { kind: 'released', paymail: 'old@deggen.com' })).resolves.toEqual({ kind: 'released' })
    expect(kv[HANDLE]).toBe('')
  })

  it('records a finished update without touching the name', async () => {
    const { kv, deps } = wallet({ [NAME]: 'Me' })
    await expect(settleResult(deps.storage, { kind: 'updated', paymail: 'me@deggen.com' }, 'Other')).resolves.toMatchObject({ kind: 'claimed' })
    expect(kv).toEqual({ [HANDLE]: 'me@deggen.com', [NAME]: 'Me' })
  })
})

describe('a paid claim reserves a fallback handle', () => {
  const STORED = 'profile_fallback_handle'

  it('uses the generated handle the wallet holds', async () => {
    const { kv, deps } = wallet({ [HANDLE]: 'ableotter07@deggen.com' })
    mockChange.mockResolvedValue({ kind: 'changed', paymail: 'dave@deggen.com', fallback: 'ableotter07' })
    await claimHandle(deps, { current: 'ableotter07@deggen.com', handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'quietfox31' })
    expect(mockChange).toHaveBeenCalledWith(deps, expect.objectContaining({ fallbackHandle: 'ableotter07' }))
    expect(kv[STORED]).toBe('ableotter07')
  })

  it('uses the generated handle the checkout showed when the wallet is new', async () => {
    const { kv, deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'registered', paymail: 'dave@deggen.com', fallback: 'quietfox31' })
    await claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'quietfox31' })
    expect(mockRegister).toHaveBeenCalledWith(deps, expect.objectContaining({ fallbackHandle: 'quietfox31' }))
    expect(kv[STORED]).toBe('quietfox31')
  })

  it('sends the stored fallback again from one paid handle to another', async () => {
    const { deps } = wallet({ [HANDLE]: 'rosa@deggen.com', [STORED]: 'ableotter07' })
    mockChange.mockResolvedValue({ kind: 'changed', paymail: 'dave@deggen.com' })
    await claimHandle(deps, { current: 'rosa@deggen.com', handle: 'dave', displayName: 'dave', purchase })
    expect(mockChange).toHaveBeenCalledWith(deps, expect.objectContaining({ fallbackHandle: 'ableotter07' }))
  })

  it('tries again with a new generated handle when the registry says it is gone', async () => {
    const { kv, deps } = wallet()
    const gone = { kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' }
    // the toolbox's answer names the fallback it sent: the last one
    mockRegister
      .mockResolvedValueOnce(gone)
      .mockResolvedValueOnce(gone)
      .mockImplementationOnce(async (_d: unknown, a: { fallbackHandle: string }) => ({ kind: 'registered', paymail: 'dave@deggen.com', fallback: a.fallbackHandle }))
    await expect(claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'quietfox31' })).resolves.toMatchObject({ kind: 'claimed' })
    const sent = mockRegister.mock.calls.map(c => c[1].fallbackHandle)
    expect(sent).toHaveLength(3)
    expect(new Set(sent).size).toBe(3)
    expect(sent[0]).toBe('quietfox31')
    expect(kv[STORED]).toBe(sent[2])
  })

  it('sends three claims in all, then ends as a failure to try again (not a refusal), and keeps nothing', async () => {
    const { kv, deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' })
    const out = await claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave', purchase })
    expect(out).toEqual({ kind: 'failed', message: expect.stringMatching(/fall back on/) })
    expect(mockRegister).toHaveBeenCalledTimes(3)
    expect(kv[STORED]).toBeUndefined()
  })

  it('sends no fallback with a free claim, and clears the kept one', async () => {
    const { kv, deps } = wallet({ [HANDLE]: 'rosa@deggen.com', [STORED]: 'ableotter07' })
    mockChange.mockResolvedValue({ kind: 'changed', paymail: 'sneakyotter07@deggen.com' })
    await claimHandle(deps, { current: 'rosa@deggen.com', handle: 'sneakyotter07', displayName: 'Sneaky Otter' })
    expect(mockChange.mock.calls[0][1].fallbackHandle).toBeUndefined()
    expect(kv[STORED]).toBe('')
  })

  it('does not retry a different refusal', async () => {
    const { deps } = wallet()
    mockRegister.mockResolvedValue({ kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'x' })
    await claimHandle(deps, { current: null, handle: 'dave', displayName: 'dave', purchase })
    expect(mockRegister).toHaveBeenCalledTimes(1)
  })
})
