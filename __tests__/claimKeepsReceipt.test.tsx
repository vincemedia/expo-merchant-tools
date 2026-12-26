// Where a paid claim's store receipt is kept or dropped, with the real
// claimHandle (only the toolbox's registration is faked): a refusal drops it,
// a fallback collision that outlasts the tries and a change whose old handle
// could not be restored keep it, so nothing paid for is lost.
import { act, renderHook } from '@testing-library/react-native'
import { claimPendingHandle } from '../src/state/useFirstWallet'
import { useProfileHandle } from '../src/handles/useProfileHandle'
import { getPrefs, setPref } from '../src/state/prefs'
import { showToast } from '../src/ui/Toast'

const mockRegister = jest.fn()
const mockChange = jest.fn()
const mockResume = jest.fn()
const mockRefresh = jest.fn()
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration', () => ({
  registerHandle: (...a: unknown[]) => mockRegister(...a),
  changeHandle: (...a: unknown[]) => mockChange(...a),
  resumePending: (...a: unknown[]) => mockResume(...a)
}))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/state/walletLooks', () => ({ saveLook: jest.fn() }))
jest.mock('../src/handles/useHandleStatus', () => ({ useHandleStatus: () => ({ status: null, phase: null, refresh: mockRefresh }) }))
const mockRegistry = { domain: 'deggen.com', client: {} }
jest.mock('../src/state/useFirstWallet', () => ({
  ...jest.requireActual('../src/state/useFirstWallet'),
  useRegistry: () => mockRegistry
}))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  bindOriginator: (w: unknown) => w,
  getHandleRegistryConfig: jest.fn(),
  useActiveProfileIndex: () => 0,
  useRecoveryDeps: jest.fn(),
  useWallet: () => mockWallet
}))
jest.mock('@bsv/expo-wallet-toolbox/core/recovery/createWallet', () => ({ createNewWallet: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({ createHandleRegistryClient: jest.fn() }))

const kv: Record<string, string> = {}
const stableStorage = { getKeyValue: async (k: string) => kv[k], setKeyValue: async (k: string, v: string) => void (kv[k] = v) }
const mockWallet = { managers: { permissionsManager: {} }, adminOriginator: 'admin', storage: stableStorage, switchingProfile: false }

const receipt = { handle: 'dave', billing: 'yearly' as const, productId: 'p', transactionId: 't', token: 'jws', store: 'app-store' as const }
const purchase = { ...receipt, raw: undefined as never }
const gone = { kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' }

beforeEach(() => {
  mockRegister.mockReset()
  mockChange.mockReset()
  mockResume.mockReset().mockResolvedValue({ kind: 'idle' })
  mockRefresh.mockReset().mockResolvedValue(undefined)
  for (const k of Object.keys(kv)) delete kv[k]
  setPref('pendingHandle', 'dave')
  setPref('pendingDisplayName', 'Dave')
  setPref('pendingHandlePurchase', receipt)
})

describe('a fallback collision that outlasts the tries', () => {
  it('first wallet: keeps the receipt and the pending handle, to claim again', async () => {
    mockRegister.mockResolvedValue(gone)
    const args = { client: {} as never, signer: {} as never, storage: stableStorage }
    const out = await claimPendingHandle(args, 'dave', 'Dave')
    expect(out).toMatchObject({ kind: 'pending', handle: 'dave' })
    expect(mockRegister).toHaveBeenCalledTimes(3)
    expect(getPrefs().pendingHandlePurchase).toEqual(receipt)
    expect(getPrefs().pendingHandle).toBe('dave')
  })

  it('Profile: keeps the receipt', async () => {
    mockRegister.mockResolvedValue(gone)
    const { result } = renderHook(() => useProfileHandle())
    let out: unknown
    await act(async () => {
      out = await result.current.claim('dave', 'Dave', receipt)
    })
    expect(out).toMatchObject({ kind: 'failed' })
    expect(getPrefs().pendingHandlePurchase).toEqual(receipt)
  })
})

describe('Profile: a change whose old handle could not be restored', () => {
  it('keeps the receipt, shows no handle and reads the registry again', async () => {
    kv.profile_registered_handle = 'rosa@deggen.com'
    mockChange.mockResolvedValue({ kind: 'rejected', code: 'ERR_PURCHASE_REQUIRED', description: 'x', notRestored: 'rosa@deggen.com' })
    const { result } = renderHook(() => useProfileHandle())
    await act(async () => void (await Promise.resolve()))
    mockRefresh.mockClear()
    let out: unknown
    await act(async () => {
      out = await result.current.claim('dave', 'Dave', purchase)
    })
    expect(out).toMatchObject({ kind: 'failed', notRestored: 'rosa', message: expect.stringMatching(/@rosa wasn.t restored/) })
    expect(getPrefs().pendingHandlePurchase).toEqual(receipt)
    expect(result.current.paymail).toBeNull()
    expect(mockRefresh).toHaveBeenCalled()
  })

  it('a refusal still drops the receipt', async () => {
    mockRegister.mockResolvedValue({ kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'x' })
    const { result } = renderHook(() => useProfileHandle())
    await act(async () => {
      await result.current.claim('dave', 'Dave', receipt)
    })
    expect(getPrefs().pendingHandlePurchase).toBeNull()
  })
})

describe('Profile: a rollback or claim finished on opening', () => {
  it('a resumed rollback that is refused shows no handle and says so', async () => {
    kv.profile_registered_handle = 'rosa@deggen.com'
    mockResume.mockResolvedValue({ kind: 'rejected', code: 'ERR_PURCHASE_REQUIRED', description: 'x', notRestored: 'rosa@deggen.com' })
    const { result } = renderHook(() => useProfileHandle())
    await act(async () => void (await new Promise(r => setTimeout(r, 0))))
    expect(result.current.paymail).toBeNull()
    expect(showToast).toHaveBeenCalledWith(expect.stringMatching(/@rosa wasn.t restored/), expect.objectContaining({ type: 'error' }))
    expect(kv.profile_registered_handle).toBe('')
  })

  it('a resumed paid claim updates the fallback the screen shows', async () => {
    mockResume.mockResolvedValue({ kind: 'registered', paymail: 'dave@deggen.com', fallback: 'ableotter07' })
    const { result } = renderHook(() => useProfileHandle())
    await act(async () => void (await new Promise(r => setTimeout(r, 0))))
    expect(result.current.paymail).toBe('dave@deggen.com')
    expect(result.current.fallbackHandle).toBe('ableotter07')
  })
})
