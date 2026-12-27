import { renderHook } from '@testing-library/react-native'

const mockCheck = jest.fn()
const mockRestoreCall = jest.fn()
let mockPm: unknown = { pm: true }

const mockLookup = {
  transactionsForLockingScript: jest.fn(),
  transactionForTxid: jest.fn(),
  outputStatus: jest.fn(),
  markerHistory: jest.fn()
}
jest.mock('../src/vault/vaultEnv', () => ({ vaultChainLookup: () => mockLookup }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  checkVaultCardFunds: (...a: unknown[]) => mockCheck(...a),
  recoverVaultWithKey: (...a: unknown[]) => mockRestoreCall(...a),
  recoverVaultFromChain: (...a: unknown[]) => mockRestoreCall(...a),
  recoverVaultFromTxids: (...a: unknown[]) => mockRestoreCall(...a),
  recoverVaultFromTxidsWithKey: (...a: unknown[]) => mockRestoreCall(...a),
  scanVaultDeposits: (...a: unknown[]) => mockRestoreCall(...a),
  useWallet: () => ({ managers: { permissionsManager: mockPm }, adminOriginator: 'admin', selectedNetwork: 'main' })
}))

// eslint-disable-next-line import/first
import { resetArgs } from '../src/vault/resetGate'
// eslint-disable-next-line import/first
import { useCardGate } from '../src/vault/useCardGate'

beforeEach(() => {
  mockCheck.mockReset()
  mockRestoreCall.mockReset()
  mockPm = { pm: true }
})

type Gate = NonNullable<ReturnType<typeof useCardGate>>
type Options = Parameters<Gate['check']>[1]
/** What the wizard does: the page opens and asks; the person's button drops that check and asks again in the same step. */
const pressCheck = (gate: Gate | undefined, serial: string, options: Options = {}) => {
  const opened = new AbortController()
  void gate?.check(serial, { signal: opened.signal })
  opened.abort()
  return gate?.check(serial, options)
}

test('no scan starts when the page opens: it answers "skipped", which never opens the plain reset', async () => {
  const { result } = renderHook(() => useCardGate())
  const answer = await result.current?.check('10001', { signal: new AbortController().signal })
  expect(answer).toEqual({ kind: 'unknown', serial: '10001', reason: 'skipped', problems: 0 })
  expect(resetArgs(answer ?? null, false)).toBeNull()
  expect(mockCheck).not.toHaveBeenCalled()
})

test('a page that closes and opens again waits for the button again', async () => {
  const { result } = renderHook(() => useCardGate())
  const opened = new AbortController()
  await result.current?.check('10001', { signal: opened.signal })
  opened.abort()
  await Promise.resolve()
  expect(await result.current?.check('10001')).toMatchObject({ reason: 'skipped' })
  expect(mockCheck).not.toHaveBeenCalled()
})

test('the button for one key does not start a scan for another', async () => {
  const { result } = renderHook(() => useCardGate())
  const opened = new AbortController()
  await result.current?.check('10001', { signal: opened.signal })
  opened.abort()
  expect(await result.current?.check('10002')).toMatchObject({ serial: '10002', reason: 'skipped' })
  expect(mockCheck).not.toHaveBeenCalled()
})

test('check asks the toolbox, with this app’s lookup behind the guard, for the serial', async () => {
  mockCheck.mockResolvedValue({ kind: 'unknown', serial: '10001', reason: 'x', problems: 0 })
  const { result } = renderHook(() => useCardGate())
  await pressCheck(result.current, '10001')
  expect(mockCheck).toHaveBeenCalledWith({ pm: true }, 'admin', expect.any(Object), 'main', '10001', 20)
  // the guard passes each lookup through to the app's lookup
  const lookup = mockCheck.mock.calls[0][2]
  mockLookup.markerHistory.mockResolvedValueOnce({ status: 'none' })
  await expect(lookup.markerHistory('76a9')).resolves.toEqual({ status: 'none' })
  expect(mockLookup.markerHistory).toHaveBeenCalledWith('76a9')
})

test('check reports how far the scan is after each place', async () => {
  const seen: number[] = []
  mockCheck.mockImplementation(async (_w, _a, lookup) => {
    mockLookup.markerHistory.mockResolvedValue({ status: 'none' })
    await lookup.markerHistory('76a9')
    await lookup.markerHistory('76a9')
    return { kind: 'clear', serial: '10001', clearance: {} }
  })
  const { result } = renderHook(() => useCardGate())
  await pressCheck(result.current, '10001', { onProgress: p => seen.push(p.checked) })
  expect(seen).toEqual([1, 2])
})

test('an unknown answer names the first lookup that failed', async () => {
  mockCheck.mockImplementation(async (_w, _a, lookup) => {
    mockLookup.transactionForTxid.mockResolvedValue(null)
    await lookup.transactionForTxid('ab')
    return { kind: 'unknown', serial: '10001', reason: 'chain-scan-failed', problems: 3 }
  })
  const { result } = renderHook(() => useCardGate())
  const answer = await pressCheck(result.current, '10001')
  expect(answer).toEqual({ kind: 'unknown', serial: '10001', reason: 'transaction: no bytes', problems: 3 })
}, 10_000)

test('the gate object stays the same across renders, so the wizard does not restart its check', () => {
  const { result, rerender } = renderHook(() => useCardGate())
  const first = result.current
  rerender({})
  expect(result.current).toBe(first)
})

test('the card check tells funds, clear and unknown without any restore', async () => {
  const answers = [
    { kind: 'funds', serial: '10001', deposits: 2, satoshis: 5, vaults: [] },
    { kind: 'clear', serial: '10001', clearance: { serial: '10001' } },
    { kind: 'unknown', serial: '10001', reason: 'x', problems: 0 }
  ]
  const { result } = renderHook(() => useCardGate())
  for (const answer of answers) {
    mockCheck.mockResolvedValueOnce(answer)
    expect(await pressCheck(result.current, '10001')).toEqual(answer)
  }
  expect(mockRestoreCall).not.toHaveBeenCalled()
})

test('useCardGate.ts does not import any restore or scan call', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  const src = fs.readFileSync(path.join(__dirname, '..', 'src/vault/useCardGate.ts'), 'utf8')
  expect(src).toContain('checkVaultCardFunds')
  expect(src).not.toContain('recoverVault')
  expect(src).not.toContain('scanVaultDeposits')
})

test('args is the app’s rule', () => {
  const { result } = renderHook(() => useCardGate())
  expect(result.current?.args).toBe(resetArgs)
})

test('there is no gate until the wallet is ready, so the wizard treats the card as unknown', () => {
  mockPm = undefined
  const { result } = renderHook(() => useCardGate())
  expect(result.current).toBeUndefined()
})

test('the set-up and keys screens hand the gate and the restore exit to the wizard', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs')
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const path = require('path') as typeof import('path')
  for (const file of ['wallet-routes/vault/setup.tsx', 'wallet-routes/vault/keys.tsx']) {
    const src = fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
    expect(src).toContain('cardGate={cardGate}')
    expect(src).toContain("onRestoreVault={() => router.replace('/vault/restore')}")
  }
})
