import { act, renderHook } from '@testing-library/react-native'
import { KEY_CHECK_TIMEOUT_MS, checkHandleKey } from '../src/contacts/keyCheck'
import { useKeyGate } from '../src/contacts/useKeyGate'

const KEY_OLD = '02' + 'aa'.repeat(32)
const KEY_NEW = '02' + 'bb'.repeat(32)
const HANDLE = 'rosa@bitcoinsv.com'

const mockPins = { get: jest.fn(async () => null as string | null), set: jest.fn(async () => {}) }
const mockCheckKey = jest.fn()
let mockList: Array<{ identityKey: string; cachedHandle?: string | null }> | null = []

jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => ({ selectedNetwork: 'main' }),
  getHandleRegistryConfig: () => null
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore', () => ({
  createKeyPinStore: () => mockPins
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({
  createHandleRegistryClient: () => null
}))
jest.mock('../src/contacts/useContacts', () => ({
  useContacts: () => ({ list: mockList, byKey: new Map(), checkKey: (c: unknown, i: unknown) => mockCheckKey(c, i) })
}))

const client = { resolveHandle: jest.fn(), lookupProfile: jest.fn(), acceptKey: jest.fn() } as never
const CHANGED = { kind: 'changed', newKey: KEY_NEW, ownersHandle: null, hasContact: false }

beforeEach(() => {
  jest.clearAllMocks()
  mockList = []
  mockPins.get.mockReset()
  mockPins.get.mockResolvedValue(null)
  mockCheckKey.mockReset()
  mockCheckKey.mockResolvedValue({ kind: 'ok' })
})

describe('useKeyGate', () => {
  it('a stalled second lookup does not clear a key that differs from the pin', async () => {
    jest.useFakeTimers()
    try {
      mockPins.get.mockResolvedValue(KEY_OLD)
      mockCheckKey.mockReturnValue(new Promise(() => {}))
      const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
      await expect(result.current.review()).resolves.toEqual(CHANGED)
    } finally {
      jest.useRealTimers()
    }
  })

  it('a failed second lookup does not clear it', async () => {
    mockPins.get.mockResolvedValue(KEY_OLD)
    mockCheckKey.mockRejectedValue(new Error('offline'))
    const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
    await expect(result.current.review()).resolves.toEqual(CHANGED)
  })

  it('no registry client still checks the record', async () => {
    mockPins.get.mockResolvedValue(KEY_OLD)
    const { result } = renderHook(() => useKeyGate(null, HANDLE, KEY_NEW))
    await expect(result.current.review()).resolves.toEqual(CHANGED)
  })

  it('unverified when the contacts have not loaded', async () => {
    mockList = null
    const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
    await expect(result.current.review()).resolves.toEqual({ kind: 'unverified' })
  })

  it('a carried changedFrom blocks without reading the pin', async () => {
    const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW, KEY_OLD))
    await expect(result.current.review()).resolves.toEqual(CHANGED)
    expect(mockPins.get).not.toHaveBeenCalled()
  })

  it('a matching record still waits for the network answer and returns it', async () => {
    mockPins.get.mockResolvedValue(KEY_NEW)
    const relabel = { kind: 'relabel', handle: 'x@bitcoinsv.com' }
    mockCheckKey.mockResolvedValue(relabel)
    const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
    await expect(result.current.review()).resolves.toEqual(relabel)
  })

  it('a matching record and a hung lookup returns ok after 3 seconds', async () => {
    jest.useFakeTimers()
    try {
      mockPins.get.mockResolvedValue(KEY_NEW)
      ;(client as { resolveHandle: jest.Mock }).resolveHandle.mockReturnValue(new Promise(() => {}))
      mockCheckKey.mockImplementation((c, input) => checkHandleKey({ client: c, store: {} as never, userId: 1 }, input))
      const { result } = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
      const answer = result.current.review()
      await act(async () => void jest.advanceTimersByTime(KEY_CHECK_TIMEOUT_MS))
      await expect(answer).resolves.toEqual({ kind: 'ok' })
    } finally {
      jest.useRealTimers()
    }
  })

  it('hasContact is true when a contact holds the handle under another key, false when only the pin differs', async () => {
    mockList = [{ identityKey: KEY_OLD, cachedHandle: HANDLE }]
    const a = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
    await expect(a.result.current.review()).resolves.toEqual({ ...CHANGED, hasContact: true })
    mockList = []
    mockPins.get.mockResolvedValue(KEY_OLD)
    const b = renderHook(() => useKeyGate(client, HANDLE, KEY_NEW))
    await expect(b.result.current.review()).resolves.toEqual({ ...CHANGED, hasContact: false })
  })
})
