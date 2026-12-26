import { act, renderHook } from '@testing-library/react-native'

const mockClearCache = jest.fn()
const mockClassify = jest.fn()
const mockTools = { resolver: { clearCache: mockClearCache }, client: {}, own: ['bitcoinsv.com', 'deggen.com'] }

jest.mock('../src/pay/usePaymailTools', () => ({ usePaymailTools: () => mockTools }))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/classify', () => ({
  classifyPaymailDomainDetailed: (...args: unknown[]) => mockClassify(...args),
}))

import { usePaymailCheck } from '../src/pay/usePaymailCheck'

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

beforeEach(() => {
  jest.useFakeTimers()
  mockClassify.mockReset()
  mockClearCache.mockReset()
})
afterEach(() => {
  jest.useRealTimers()
})

describe('usePaymailCheck', () => {
  it.each(['', 'deggen', 'deggen@hand', 'deggen@handcash.i'])('idle for %p', async (text) => {
    const { result } = renderHook(() => usePaymailCheck(text))
    await act(async () => {
      jest.advanceTimersByTime(1000)
    })
    expect(result.current.check).toEqual({ state: 'idle' })
    expect(mockClassify).not.toHaveBeenCalled()
  })

  it.each(['rosa@bitcoinsv.com', 'rosa@deggen.com'])('idle for an own domain %p', async (text) => {
    const { result } = renderHook(() => usePaymailCheck(text))
    await act(async () => {
      jest.advanceTimersByTime(1000)
    })
    expect(result.current.check).toEqual({ state: 'idle' })
    expect(mockClassify).not.toHaveBeenCalled()
  })

  it('waits 400 ms, shows checking, then the answer', async () => {
    mockClassify.mockResolvedValue({ kind: 'legacy' })
    const { result } = renderHook(() => usePaymailCheck('deggen@handcash.io'))
    expect(result.current.check).toEqual({ state: 'checking', paymail: 'deggen@handcash.io' })
    await act(async () => {
      jest.advanceTimersByTime(399)
    })
    expect(mockClassify).not.toHaveBeenCalled()
    expect(result.current.check.state).toBe('checking')
    await act(async () => {
      jest.advanceTimersByTime(1)
    })
    await flush()
    expect(mockClassify).toHaveBeenCalledTimes(1)
    expect(mockClassify).toHaveBeenCalledWith(
      { resolver: mockTools.resolver, ownDomains: ['bitcoinsv.com', 'deggen.com'] },
      'handcash.io'
    )
    expect(result.current.check).toEqual({ state: 'legacy', paymail: 'deggen@handcash.io' })
  })

  it('maps peerpay, unsupported with its reason, and failed', async () => {
    const run = async (answer: unknown) => {
      mockClassify.mockResolvedValueOnce(answer)
      const { result, unmount } = renderHook(() => usePaymailCheck('deggen@handcash.io'))
      await act(async () => {
        jest.advanceTimersByTime(400)
      })
      await flush()
      const out = result.current.check
      unmount()
      return out
    }
    expect(await run({ kind: 'peerpay' })).toEqual({ state: 'peerpay', paymail: 'deggen@handcash.io' })
    expect(await run({ kind: 'unsupported', reason: 'unsecured' })).toEqual({
      state: 'unsupported',
      paymail: 'deggen@handcash.io',
      reason: 'unsecured',
    })
    expect(await run({ kind: 'unsupported', reason: 'no_capabilities' })).toEqual({
      state: 'unsupported',
      paymail: 'deggen@handcash.io',
      reason: 'no_capabilities',
    })
    expect(await run({ kind: 'failed' })).toEqual({ state: 'failed', paymail: 'deggen@handcash.io' })
  })

  it('one lookup for a settled address typed in steps', async () => {
    mockClassify.mockResolvedValue({ kind: 'legacy' })
    const { result, rerender } = renderHook(({ q }: { q: string }) => usePaymailCheck(q), {
      initialProps: { q: 'deggen@handcash.co' },
    })
    await act(async () => {
      jest.advanceTimersByTime(100)
    })
    rerender({ q: 'deggen@handcash.com' })
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    await flush()
    expect(mockClassify).toHaveBeenCalledTimes(1)
    expect(mockClassify.mock.calls[0][1]).toBe('handcash.com')
    expect(result.current.check).toEqual({ state: 'legacy', paymail: 'deggen@handcash.com' })
  })

  it('a late answer for an old query is ignored', async () => {
    let resolveFirst: (v: unknown) => void = () => {}
    mockClassify.mockImplementationOnce(() => new Promise((r) => (resolveFirst = r)))
    mockClassify.mockResolvedValueOnce({ kind: 'peerpay' })
    const { result, rerender } = renderHook(({ q }: { q: string }) => usePaymailCheck(q), {
      initialProps: { q: 'deggen@handcash.co' },
    })
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    rerender({ q: 'deggen@handcash.com' })
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    await flush()
    expect(result.current.check).toEqual({ state: 'peerpay', paymail: 'deggen@handcash.com' })
    await act(async () => {
      resolveFirst({ kind: 'legacy' })
    })
    await flush()
    expect(result.current.check).toEqual({ state: 'peerpay', paymail: 'deggen@handcash.com' })
  })

  it('a throw gives failed', async () => {
    mockClassify.mockRejectedValue(new Error('boom'))
    const { result } = renderHook(() => usePaymailCheck('deggen@handcash.io'))
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    await flush()
    expect(result.current.check).toEqual({ state: 'failed', paymail: 'deggen@handcash.io' })
  })

  it('retry clears the cache for that domain and asks again', async () => {
    mockClassify.mockResolvedValueOnce({ kind: 'failed' })
    mockClassify.mockResolvedValueOnce({ kind: 'legacy' })
    const { result } = renderHook(() => usePaymailCheck('deggen@handcash.io'))
    await act(async () => {
      jest.advanceTimersByTime(400)
    })
    await flush()
    expect(result.current.check.state).toBe('failed')
    act(() => {
      result.current.retry()
    })
    expect(mockClearCache).toHaveBeenCalledWith('handcash.io')
    expect(result.current.check.state).toBe('checking')
    await flush()
    expect(mockClassify).toHaveBeenCalledTimes(2)
    expect(result.current.check).toEqual({ state: 'legacy', paymail: 'deggen@handcash.io' })
  })
})
