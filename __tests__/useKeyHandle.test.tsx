import { renderHook, waitFor } from '@testing-library/react-native'
import { forgetKeyHandles, keyHandle, useKeyHandle } from '../src/contacts/useKeyHandle'

const KEY = '02' + 'aa'.repeat(32)
const OTHER = '02' + 'bb'.repeat(32)
const found = (paymail: string) => ({ kind: 'found', profile: { paymail, identityKey: KEY } })

const mockLookup = jest.fn()
let mockClient: { lookupProfile: jest.Mock } | null = { lookupProfile: mockLookup }
jest.mock('../src/contacts/useKeyGate', () => ({ useRegistryClient: () => mockClient }))

beforeEach(() => {
  forgetKeyHandles()
  mockLookup.mockReset()
  mockClient = { lookupProfile: mockLookup }
})

describe('keyHandle', () => {
  it('returns the handle the registry finds for the key', async () => {
    mockLookup.mockResolvedValue(found('rosa@bitcoinsv.com'))
    await expect(keyHandle(mockClient as never, KEY.toUpperCase())).resolves.toBe('rosa@bitcoinsv.com')
    expect(mockLookup).toHaveBeenCalledWith(KEY)
  })

  it('keeps an answer, so the next screen does not ask again', async () => {
    mockLookup.mockResolvedValue({ kind: 'none' })
    await expect(keyHandle(mockClient as never, KEY)).resolves.toBeNull()
    await expect(keyHandle(mockClient as never, KEY)).resolves.toBeNull()
    expect(mockLookup).toHaveBeenCalledTimes(1)
  })

  it('does not keep a failed lookup, or a lookup that throws', async () => {
    mockLookup.mockResolvedValueOnce({ kind: 'failed' }).mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(found('rosa@bitcoinsv.com'))
    await expect(keyHandle(mockClient as never, KEY)).resolves.toBeUndefined()
    await expect(keyHandle(mockClient as never, KEY)).resolves.toBeUndefined()
    await expect(keyHandle(mockClient as never, KEY)).resolves.toBe('rosa@bitcoinsv.com')
    expect(mockLookup).toHaveBeenCalledTimes(3)
  })
})

describe('useKeyHandle', () => {
  it('shows nothing while it asks, then the handle', async () => {
    mockLookup.mockResolvedValue(found('rosa@bitcoinsv.com'))
    const { result } = renderHook(() => useKeyHandle(KEY))
    expect(result.current).toBeNull()
    await waitFor(() => expect(result.current).toBe('rosa@bitcoinsv.com'))
  })

  it('asks nothing for no key, or with no registry', async () => {
    renderHook(() => useKeyHandle(undefined))
    mockClient = null
    renderHook(() => useKeyHandle(KEY))
    await new Promise(r => setTimeout(r, 0))
    expect(mockLookup).not.toHaveBeenCalled()
  })

  it("does not show one key's handle for another key", async () => {
    mockLookup.mockImplementation(async (k: string) => (k === KEY ? found('rosa@bitcoinsv.com') : { kind: 'none' }))
    const { result, rerender } = renderHook(({ k }: { k: string }) => useKeyHandle(k), { initialProps: { k: KEY } })
    await waitFor(() => expect(result.current).toBe('rosa@bitcoinsv.com'))
    rerender({ k: OTHER })
    expect(result.current).toBeNull()
    await waitFor(() => expect(mockLookup).toHaveBeenCalledWith(OTHER))
    expect(result.current).toBeNull()
  })
})
