import type { VaultChainLookup } from '@bsv/expo-wallet-toolbox'
import { guardCardCheckLookup } from '../src/vault/cardCheckLookup'

const fake = (over: Partial<VaultChainLookup> = {}): VaultChainLookup => ({
  transactionsForLockingScript: jest.fn(async () => []),
  transactionForTxid: jest.fn(async () => ({ beef: [1], confirmed: true })),
  outputStatus: jest.fn(async () => 'unspent' as const),
  markerHistory: jest.fn(async () => ({ status: 'none' as const })),
  ...over
})
const fast = { retryPauseMs: 0, timeoutMs: 50 }

test('a lookup that works passes through and leaves no failure', async () => {
  const inner = fake()
  const g = guardCardCheckLookup(inner, fast)
  await expect(g.lookup.markerHistory!('s')).resolves.toEqual({ status: 'none' })
  await expect(g.lookup.transactionForTxid('t')).resolves.toEqual({ beef: [1], confirmed: true })
  await expect(g.lookup.outputStatus({ txid: 't', vout: 0 })).resolves.toBe('unspent')
  expect(g.failure()).toBeNull()
})

test('a failed lookup is tried once more, and a second success is used', async () => {
  const markerHistory = jest
    .fn()
    .mockResolvedValueOnce({ status: 'unknown', reason: 'rate-limited', txids: [] })
    .mockResolvedValueOnce({ status: 'found', txids: ['a'] })
  const g = guardCardCheckLookup(fake({ markerHistory }), fast)
  await expect(g.lookup.markerHistory!('s')).resolves.toEqual({ status: 'found', txids: ['a'] })
  expect(markerHistory).toHaveBeenCalledTimes(2)
  expect(g.failure()).toBeNull()
})

test('after two failures every later lookup fails at once, with no request', async () => {
  const markerHistory = jest.fn(async () => ({
    status: 'unknown' as const,
    reason: 'rate-limited' as const,
    txids: []
  }))
  const inner = fake({ markerHistory })
  const g = guardCardCheckLookup(inner, fast)
  expect((await g.lookup.markerHistory!('s')).status).toBe('unknown')
  expect(g.failure()).toBe('address history: rate-limited')
  expect((await g.lookup.markerHistory!('s')).status).toBe('unknown')
  await expect(g.lookup.transactionForTxid('t')).resolves.toBeNull()
  await expect(g.lookup.outputStatus({ txid: 't', vout: 0 })).resolves.toBe('unknown')
  expect(markerHistory).toHaveBeenCalledTimes(2)
  expect(inner.transactionForTxid).not.toHaveBeenCalled()
  expect(inner.outputStatus).not.toHaveBeenCalled()
})

test('a full window is not asked again', async () => {
  const markerHistory = jest.fn(async () => ({ status: 'unknown' as const, reason: 'window-full' as const, txids: [] }))
  const g = guardCardCheckLookup(fake({ markerHistory }), fast)
  await g.lookup.markerHistory!('s')
  expect(markerHistory).toHaveBeenCalledTimes(1)
  expect(g.failure()).toBe('address history: window-full')
})

test('a lookup that hangs fails after the time limit', async () => {
  const transactionForTxid = jest.fn(() => new Promise<null>(() => {}))
  const g = guardCardCheckLookup(fake({ transactionForTxid }), fast)
  await expect(g.lookup.transactionForTxid('t')).resolves.toBeNull()
  expect(g.failure()).toBe('transaction: no answer in time')
})

test('a lookup that throws counts as a failure', async () => {
  const outputStatus = jest.fn(async () => {
    throw new Error('offline')
  })
  const g = guardCardCheckLookup(fake({ outputStatus }), fast)
  await expect(g.lookup.outputStatus({ txid: 't', vout: 0 })).resolves.toBe('unknown')
  expect(g.failure()).toBe('output status: request failed')
})

test('a skip (abort) stops every lookup at once and is not recorded as a failure', async () => {
  const controller = new AbortController()
  const inner = fake()
  const g = guardCardCheckLookup(inner, { ...fast, signal: controller.signal })
  controller.abort()
  expect((await g.lookup.markerHistory!('s')).status).toBe('unknown')
  await expect(g.lookup.transactionsForLockingScript('s')).rejects.toThrow()
  expect(inner.markerHistory).not.toHaveBeenCalled()
  expect(g.failure()).toBeNull()
})
