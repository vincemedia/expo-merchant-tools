import { act, renderHook } from '@testing-library/react-native'

const mockScan = jest.fn()
const mockChain = { markerHistory: jest.fn(), transactionsForLockingScript: jest.fn() }
const mockLookup = jest.fn(() => mockChain)
const mockKept = { load: jest.fn(async (_o: string): Promise<unknown> => null), keep: jest.fn(async () => {}), forget: jest.fn(async () => {}) }
const mockPm = { pm: true, getPublicKey: jest.fn(async () => ({ publicKey: '02aa' })) }
jest.mock('../src/vault/scanKeep', () => ({
  loadKeptScan: (o: string) => mockKept.load(o),
  keepScan: (...a: unknown[]) => mockKept.keep(...(a as [])),
  forgetKeptScan: () => mockKept.forget()
}))

jest.mock('../src/vault/vaultEnv', () => ({ vaultChainLookup: (...a: unknown[]) => mockLookup(...(a as [])) }))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ vaultErrorCopy: (code?: string) => `err:${code}` }))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string) {
      super(code)
      this.code = code
    }
  }
  return {
    VaultError,
    scanVaultDeposits: (...a: unknown[]) => mockScan(...a),
    useWallet: () => ({
      managers: { permissionsManager: mockPm },
      adminOriginator: 'admin',
      selectedNetwork: 'main'
    })
  }
})

// eslint-disable-next-line import/first
import { VaultError } from '@bsv/expo-wallet-toolbox'
// eslint-disable-next-line import/first
import { dropKeptScan, resetSharedScan, useVaultScan } from '../src/vault/useVaultScan'

const done = (over: Record<string, unknown> = {}) => ({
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
  status: 'complete',
  ...over
})

beforeEach(() => {
  mockScan.mockReset()
  mockLookup.mockClear()
  mockKept.load.mockReset().mockResolvedValue(null)
  mockKept.keep.mockClear()
  mockKept.forget.mockClear()
  resetSharedScan()
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

describe('useVaultScan.scan', () => {
  test('reads the chain through the app lookup and the wallet, and shows the result', async () => {
    mockScan.mockResolvedValue(done({ found: 2 }))
    const { result } = renderHook(() => useVaultScan())
    await act(async () => {
      await result.current.scan()
    })
    expect(mockLookup).toHaveBeenCalledWith('main')
    expect(mockScan).toHaveBeenCalledWith(mockPm, 'admin', expect.any(Object), 'main', 20)
    // not kept: this screen did not ask for it
    expect(mockKept.keep).not.toHaveBeenCalled()
    expect(result.current.state).toMatchObject({ phase: 'done', view: { kind: 'found', title: 'Found 2 deposits' } })
  })

  test('an incomplete scan shows the count and never "No vault found"', async () => {
    mockScan.mockResolvedValue(done({ status: 'incomplete', problemCount: 2, problems: [{ index: 1, reason: 'x' }] }))
    const { result } = renderHook(() => useVaultScan())
    await act(async () => {
      await result.current.scan()
    })
    const s = result.current.state
    if (s.phase !== 'done') throw new Error('expected done')
    expect(s.view.title).toBe('Couldn’t check 2 places on the blockchain')
    expect(s.view.canScanAgain).toBe(true)
  })

  test('calls onFound only when something was found', async () => {
    const onFound = jest.fn()
    const { result } = renderHook(() => useVaultScan({ onFound }))
    mockScan.mockResolvedValueOnce(done())
    await act(async () => {
      await result.current.scan()
    })
    expect(onFound).not.toHaveBeenCalled()
    mockScan.mockResolvedValueOnce(done({ found: 1 }))
    await act(async () => {
      await result.current.scan()
    })
    expect(onFound).toHaveBeenCalledTimes(1)
  })

  test('a thrown lookup-unknown is a failure with the truthful copy, not an empty result', async () => {
    mockScan.mockRejectedValue(new VaultError('lookup-unknown'))
    const { result } = renderHook(() => useVaultScan())
    await act(async () => {
      await result.current.scan()
    })
    expect(result.current.state).toEqual({ phase: 'failed', code: 'lookup-unknown', message: 'err:lookup-unknown' })
  })

  test('a second scan while one runs does nothing', async () => {
    let finish: (v: unknown) => void = () => {}
    mockScan.mockReturnValue(new Promise(r => (finish = r)))
    const { result } = renderHook(() => useVaultScan())
    let first: Promise<unknown> = Promise.resolve()
    act(() => {
      first = result.current.scan()
    })
    await act(async () => {
      expect(await result.current.scan()).toBeNull()
    })
    expect(mockScan).toHaveBeenCalledTimes(1)
    await act(async () => {
      finish(done())
      await first
    })
  })
})

describe('useVaultScan is report-only', () => {
  test('has no transaction-ID restore: a restore needs a tap', () => {
    const { result } = renderHook(() => useVaultScan())
    expect('restoreFromTxids' in result.current).toBe(false)
    expect('txidError' in result.current).toBe(false)
  })

  test('a scan that found a vault but restored none shows Vault found and does not call onFound', async () => {
    const group = {
      id: 'a:1',
      vaultId: 'a',
      createdAt: Date.UTC(2026, 10, 14, 23, 30),
      revision: 2,
      keys: [],
      outputs: 3,
      satoshis: 150_000
    }
    const onFound = jest.fn()
    mockScan.mockResolvedValue(done({ needsKey: true, groups: [group], setApart: [group] }))
    const { result } = renderHook(() => useVaultScan({ onFound }))
    await act(async () => {
      await result.current.scan()
    })
    const s = result.current.state
    if (s.phase !== 'done') throw new Error('expected done')
    expect(s.view.kind).toBe('needs-key')
    expect(onFound).not.toHaveBeenCalled()
  })

  test('a scan that merged outputs into a checked vault calls onFound', async () => {
    const onFound = jest.fn()
    mockScan.mockResolvedValue(done({ found: 1 }))
    const { result } = renderHook(() => useVaultScan({ onFound }))
    await act(async () => {
      await result.current.scan()
    })
    expect(onFound).toHaveBeenCalledTimes(1)
  })
})

describe('useVaultScan.ready', () => {
  test('is true once the wallet is there', () => {
    const { result } = renderHook(() => useVaultScan())
    expect(result.current.ready).toBe(true)
  })
})

describe('useVaultScan keep', () => {
  const settle = () => act(async () => { await new Promise(r => setTimeout(r, 0)) })

  test('shows the kept report of this wallet without a scan', async () => {
    mockKept.load.mockResolvedValue({ at: '2026-12-01T10:00:00.000Z', result: done() })
    const { result } = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    expect(mockKept.load).toHaveBeenCalledWith('main:02aa')
    expect(mockScan).not.toHaveBeenCalled()
    expect(result.current.state).toMatchObject({ phase: 'done', kept: true, at: '2026-12-01T10:00:00.000Z' })
  })

  test('keeps a report for this wallet, and a second screen shows it with no scan', async () => {
    mockScan.mockResolvedValue(done({ needsKey: true }))
    const first = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    expect(first.result.current.state.phase).toBe('idle')
    await act(async () => {
      await first.result.current.scan()
    })
    expect(mockKept.keep).toHaveBeenCalledWith('main:02aa', expect.objectContaining({ needsKey: true }), expect.any(String))
    const second = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    expect(second.result.current.state.phase).toBe('done')
    expect(mockScan).toHaveBeenCalledTimes(1)
  })

  test('a scan that added deposits is not kept', async () => {
    mockScan.mockResolvedValue(done({ found: 1 }))
    const { result } = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    await act(async () => {
      await result.current.scan()
    })
    expect(mockKept.keep).not.toHaveBeenCalled()
    expect(mockKept.forget).toHaveBeenCalled()
  })

  test('a failed scan is not kept', async () => {
    mockScan.mockRejectedValue(new VaultError('chain-scan-failed'))
    const { result } = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    await act(async () => {
      await result.current.scan()
    })
    expect(mockKept.keep).not.toHaveBeenCalled()
    expect(result.current.state.phase).toBe('failed')
  })

  test('reports progress as the scan checks places', async () => {
    mockChain.markerHistory.mockResolvedValue({ status: 'none' })
    let finish: (v: unknown) => void = () => {}
    mockScan.mockImplementation(async (_w: unknown, _a: unknown, lookup: { markerHistory: (s: string) => Promise<unknown> }) => {
      await lookup.markerHistory('aa')
      await lookup.markerHistory('bb')
      return new Promise(r => (finish = r))
    })
    const { result } = renderHook(() => useVaultScan())
    let run: Promise<unknown> = Promise.resolve()
    await act(async () => {
      run = result.current.scan()
      await new Promise(r => setTimeout(r, 0))
    })
    expect(result.current.state).toMatchObject({ phase: 'scanning', progress: { checked: 2, fraction: 0.1 } })
    await act(async () => {
      finish(done())
      await run
    })
  })

  test('a vault on this phone drops the kept report and the shared one', async () => {
    mockScan.mockResolvedValue(done())
    const { result } = renderHook(() => useVaultScan({ keep: true }))
    await settle()
    await act(async () => {
      await result.current.scan()
    })
    expect(result.current.state.phase).toBe('done')
    await act(async () => {
      await dropKeptScan()
    })
    expect(mockKept.forget).toHaveBeenCalled()
    expect(result.current.state.phase).toBe('idle')
  })
})
