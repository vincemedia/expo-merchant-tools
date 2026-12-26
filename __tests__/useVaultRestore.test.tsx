import { act, renderHook } from '@testing-library/react-native'

const mockWithKey = jest.fn()
const mockTxidsKey = jest.fn()
const mockForget = jest.fn()
const mockProve = jest.fn()

const mockChain = { markerHistory: jest.fn(async () => ({ status: 'none' })), transactionsForLockingScript: jest.fn() }
jest.mock('../src/vault/vaultEnv', () => ({ vaultChainLookup: () => mockChain }))
const mockCopy = jest.fn((code?: string) => `err:${code}`)
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  vaultErrorCopy: (...a: [string?, object?]) => mockCopy(...(a as [string?]))
}))
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({
  __esModule: true,
  default: { t: (k: string) => k }
}))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    retriesLeft?: number
    constructor(code: string, message?: string, retriesLeft?: number) {
      super(message ?? code)
      this.code = code
      this.retriesLeft = retriesLeft
    }
  }
  return {
    VaultError,
    recoverVaultWithKey: (...a: unknown[]) => mockWithKey(...a),
    recoverVaultFromTxidsWithKey: (...a: unknown[]) => mockTxidsKey(...a),
    forgetVaultSetup: (...a: unknown[]) => mockForget(...a),
    proveHeldVaultKey: (...a: unknown[]) => mockProve(...a),
    useWallet: () => ({
      managers: { permissionsManager: { pm: true } },
      adminOriginator: 'admin',
      selectedNetwork: 'main'
    })
  }
})

// eslint-disable-next-line import/first
import { VaultError } from '@bsv/expo-wallet-toolbox'
// eslint-disable-next-line import/first
import { RESTORE_COPY } from '../src/vault/restoreCopy'
// eslint-disable-next-line import/first
import { useVaultRestore } from '../src/vault/useVaultRestore'

const base = {
  found: 0,
  unreachable: 0,
  pendingConfirmation: 0,
  ignoredBelowMinimum: 0,
  ignoredNonVault: 0,
  problems: [],
  problemCount: 0,
  unknownIndexes: [],
  maxUsedIndex: 0,
  scanned: 20,
  status: 'complete'
}
const group = (id: string) => ({ id, vaultId: id, createdAt: 0, revision: 1, keys: [], outputs: 1, satoshis: 100_000 })

beforeEach(() => {
  mockWithKey.mockReset()
  mockTxidsKey.mockReset()
  mockForget.mockReset()
  mockProve.mockReset()
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

describe('restore with a key', () => {
  test('does nothing until the PIN is 6 to 8 digits', async () => {
    const { result } = renderHook(() => useVaultRestore())
    await act(async () => {
      expect(await result.current.restoreWithKey()).toBeNull()
    })
    act(() => result.current.setPin('12345'))
    expect(result.current.pinOk).toBe(false)
    expect(mockWithKey).not.toHaveBeenCalled()
  })

  test('scans, proves the held key with the PIN, and reports a restore', async () => {
    const onRestored = jest.fn()
    mockWithKey.mockImplementation(async (_w, _a, _l, _c, prove) => {
      await prove([{ keys: [] }])
      return { ...base, found: 2, key: {} }
    })
    mockProve.mockResolvedValue({})
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(mockWithKey).toHaveBeenCalledWith(
      { pm: true },
      'admin',
      expect.objectContaining({ markerHistory: expect.any(Function) }),
      'main',
      expect.any(Function),
      20,
      undefined
    )
    const args = mockProve.mock.calls[0][0]
    expect(args.records).toEqual([{ keys: [] }])
    expect(await args.getPin()).toBe('123456')
    expect(result.current.view?.title).toBe('Found 2 deposits')
    expect(onRestored).toHaveBeenCalledTimes(1)
  })

  test('a conflict restores nothing, lists the groups, and calls no success', async () => {
    const onRestored = jest.fn()
    mockWithKey.mockResolvedValue({ ...base, conflict: true, setApart: [group('a:1'), group('b:2')], key: {} })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(result.current.view?.kind).toBe('conflict')
    expect(result.current.view?.groups.map(g => g.id)).toEqual(['a:1', 'b:2'])
    expect(onRestored).not.toHaveBeenCalled()
  })

  test('picking a group passes its id, and the second tap restores it', async () => {
    const onRestored = jest.fn()
    mockWithKey.mockResolvedValue({ ...base, found: 1, key: {} })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey('b:2')
    })
    expect(mockWithKey.mock.calls[0][6]).toEqual({ groupId: 'b:2' })
    expect(onRestored).toHaveBeenCalledTimes(1)
  })

  test('a wrong PIN clears the field and shows the toolbox message with the attempts left', async () => {
    mockWithKey.mockRejectedValue(new VaultError('pin-invalid', 'wrong PIN', 2))
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(result.current.pin).toBe('')
    expect(result.current.error).toBe('err:pin-invalid')
    expect(mockCopy).toHaveBeenCalledWith('pin-invalid', { count: 2 })
    expect(result.current.busy).toBe(false)
  })

  test('a wrong PIN is never retried by itself: the key is asked once, then the empty PIN blocks a second try', async () => {
    mockWithKey.mockImplementation(async (_w, _a, _l, _c, prove) => {
      await prove([{ keys: [] }])
      return base
    })
    mockProve.mockRejectedValue(new VaultError('pin-invalid', 'wrong PIN', 2))
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(mockProve).toHaveBeenCalledTimes(1)
    expect(result.current.pin).toBe('')
    await act(async () => {
      expect(await result.current.restoreWithKey()).toBeNull()
    })
    expect(mockWithKey).toHaveBeenCalledTimes(1)
    expect(mockProve).toHaveBeenCalledTimes(1)
  })

  test('a blocked PIN keeps the toolbox message and does not claim attempts left', async () => {
    mockWithKey.mockRejectedValue(new VaultError('pin-locked', 'PIN is blocked', 0))
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(result.current.error).toBe('err:pin-locked')
    expect(result.current.busy).toBe(false)
  })

  test('a missing touch is an error and the PIN stays for the next try', async () => {
    mockWithKey.mockRejectedValue(new VaultError('touch-timeout'))
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(result.current.error).toBe('err:touch-timeout')
    expect(result.current.pin).toBe('123456')
  })

  test('a failed lookup is an error, never an empty result', async () => {
    mockWithKey.mockRejectedValue(new VaultError('lookup-unknown'))
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(result.current.error).toBe('err:lookup-unknown')
    expect(result.current.view).toBeNull()
  })
})

describe('restore needs a tap', () => {
  const id = 'a'.repeat(64)

  test('restoreWithoutKey no longer exists', () => {
    const { result } = renderHook(() => useVaultRestore())
    expect('restoreWithoutKey' in result.current).toBe(false)
  })

  test('restoreFromTxids refuses text that is not transaction IDs before any scan or tap', async () => {
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    let out: unknown = 'unset'
    await act(async () => {
      out = await result.current.restoreFromTxids('nope')
    })
    expect(out).toBeNull()
    expect(mockTxidsKey).not.toHaveBeenCalled()
    expect(mockProve).not.toHaveBeenCalled()
    expect(result.current.error).toBe('1 of those is not a transaction ID. An ID has 64 letters and numbers.')
  })

  test('restoreFromTxids needs a PIN', async () => {
    const { result } = renderHook(() => useVaultRestore())
    let out: unknown = 'unset'
    await act(async () => {
      out = await result.current.restoreFromTxids(id)
    })
    expect(out).toBeNull()
    expect(mockTxidsKey).not.toHaveBeenCalled()
  })

  test('restoreFromTxids passes the cleaned IDs and a prove that uses the PIN', async () => {
    const onRestored = jest.fn()
    mockTxidsKey.mockImplementation(async (_w, _a, _l, _c, _ids, prove) => {
      await prove([{ keys: [] }])
      return { ...base, found: 1, key: {} }
    })
    mockProve.mockResolvedValue({})
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreFromTxids(`${id.toUpperCase()} ${id}`)
    })
    expect(mockTxidsKey).toHaveBeenCalledWith(
      { pm: true },
      'admin',
      mockChain,
      'main',
      [id],
      expect.any(Function),
      undefined,
      undefined
    )
    const args = mockProve.mock.calls[0][0]
    expect(args.records).toEqual([{ keys: [] }])
    expect(await args.getPin()).toBe('123456')
    expect(onRestored).toHaveBeenCalledTimes(1)
  })

  test('restoreFromTxids with a group id passes it', async () => {
    mockTxidsKey.mockResolvedValue({ ...base, found: 1, key: {} })
    const { result } = renderHook(() => useVaultRestore())
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreFromTxids(id, 'a:1')
    })
    const call = mockTxidsKey.mock.calls[0]
    expect(call[call.length - 1]).toEqual({ groupId: 'a:1' })
  })

  test('a txid restore that found no record is not a restore', async () => {
    const onRestored = jest.fn()
    mockTxidsKey.mockResolvedValue({
      ...base,
      status: 'incomplete',
      problemCount: 1,
      problems: [{ index: 0, reason: 'x' }]
    })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreFromTxids(id)
    })
    expect(onRestored).not.toHaveBeenCalled()
    expect(result.current.view?.kind).toBe('incomplete')
  })

  test('a tapped restore that only checked the key counts as restored', async () => {
    const onRestored = jest.fn()
    mockWithKey.mockResolvedValue({ ...base, found: 0, key: {} })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(onRestored).toHaveBeenCalledTimes(1)
    expect(result.current.view).toBeTruthy()
  })

  test('a tapped key that opens only a vault the phone did not take is not a restore', async () => {
    const onRestored = jest.fn()
    mockWithKey.mockResolvedValue({
      ...base,
      found: 0,
      key: {},
      conflict: false,
      setApart: [group('b:2')],
      groups: [group('b:2')]
    })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreWithKey()
    })
    expect(onRestored).not.toHaveBeenCalled()
    expect(result.current.view?.kind).toBe('apart')
  })

  test('a conflict from a txid restore restores nothing and lists the groups', async () => {
    const onRestored = jest.fn()
    mockTxidsKey.mockResolvedValue({
      ...base,
      conflict: true,
      key: {},
      setApart: [group('a:1'), group('b:2')],
      groups: [group('a:1'), group('b:2')]
    })
    const { result } = renderHook(() => useVaultRestore({ onRestored }))
    act(() => result.current.setPin('123456'))
    await act(async () => {
      await result.current.restoreFromTxids(id)
    })
    expect(onRestored).not.toHaveBeenCalled()
    expect(result.current.view?.kind).toBe('conflict')
  })
})

describe('forget this setup', () => {
  test('forgets the local setup and clears the view', async () => {
    mockForget.mockResolvedValue({ forgottenOutputs: 3 })
    const { result } = renderHook(() => useVaultRestore())
    let ok = false
    await act(async () => {
      ok = await result.current.forgetSetup()
    })
    expect(ok).toBe(true)
    expect(mockForget).toHaveBeenCalledWith({ pm: true }, 'admin')
  })

  test('says why when a vault action is pending', async () => {
    mockForget.mockRejectedValue(new VaultError('action-pending'))
    const { result } = renderHook(() => useVaultRestore())
    let ok = true
    await act(async () => {
      ok = await result.current.forgetSetup()
    })
    expect(ok).toBe(false)
    expect(result.current.error).toBe('err:action-pending')
  })

  test('the copy says the funds stay on the blockchain', () => {
    expect(RESTORE_COPY.forgetBody).toBe(
      'This removes the vault from this phone only. Your funds stay on the blockchain and a new scan finds them.'
    )
  })
})

test('a key restore says how far its scan is, and stops when the key is asked for', async () => {
  let finish: (v: unknown) => void = () => {}
  mockWithKey.mockImplementation(async (_w: unknown, _a: unknown, lookup: { markerHistory: (s: string) => Promise<unknown> }) => {
    await lookup.markerHistory('aa')
    await lookup.markerHistory('bb')
    return new Promise(r => (finish = r))
  })
  const { result } = renderHook(() => useVaultRestore())
  act(() => result.current.setPin('123456'))
  let run: Promise<unknown> = Promise.resolve()
  await act(async () => {
    run = result.current.restoreWithKey()
    await new Promise(r => setTimeout(r, 0))
  })
  expect(result.current.phase).toBe('scanning')
  expect(result.current.progress).toEqual({ checked: 2, fraction: 0.1 })
  await act(async () => {
    finish({ found: 0, problems: [], unknownIndexes: [], status: 'complete' })
    await run
  })
  expect(result.current.progress).toBeNull()
})

