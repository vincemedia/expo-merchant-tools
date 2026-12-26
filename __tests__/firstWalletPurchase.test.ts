// A claim the registry refused (src/state/useFirstWallet.ts) drops the kept
// store receipt along with the pending handle, as Profile's claim does.
import { claimPendingHandle } from '../src/state/useFirstWallet'
import { getPrefs, setPref } from '../src/state/prefs'

const mockClaim = jest.fn()
jest.mock('../src/handles/claim', () => ({ claimHandle: (...a: unknown[]) => mockClaim(...a) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  bindOriginator: jest.fn(),
  getHandleRegistryConfig: jest.fn(),
  useActiveProfileIndex: jest.fn(),
  useRecoveryDeps: jest.fn(),
  useWallet: jest.fn()
}))
jest.mock('@bsv/expo-wallet-toolbox/core/recovery/createWallet', () => ({ createNewWallet: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({ createHandleRegistryClient: jest.fn() }))

const receipt = { handle: 'rosa', billing: 'yearly' as const, productId: 'p', transactionId: 't', token: 'jws', store: 'app-store' as const }
const args = { client: {} as never, signer: {} as never, storage: { getKeyValue: jest.fn(), setKeyValue: jest.fn(async () => {}) } }

beforeEach(() => {
  mockClaim.mockReset()
  setPref('pendingHandle', 'rosa')
  setPref('pendingDisplayName', 'Rosa')
  setPref('pendingHandlePurchase', receipt)
})

test('a refused claim clears the pending handle, its name and its purchase', async () => {
  mockClaim.mockResolvedValue({ kind: 'refused', code: 'ERR_PURCHASE_INACTIVE', message: 'no' })
  await expect(claimPendingHandle(args, 'rosa', 'Rosa')).resolves.toEqual({ kind: 'refused', handle: 'rosa', reason: 'no' })
  expect(getPrefs().pendingHandle).toBeNull()
  expect(getPrefs().pendingDisplayName).toBeNull()
  expect(getPrefs().pendingHandlePurchase).toBeNull()
})

test('a claim that could not be settled keeps the purchase to try again', async () => {
  mockClaim.mockResolvedValue({ kind: 'failed', message: 'offline' })
  await claimPendingHandle(args, 'rosa', 'Rosa')
  expect(getPrefs().pendingHandle).toBe('rosa')
  expect(getPrefs().pendingHandlePurchase).toEqual(receipt)
})

test('a bought handle is claimed with the fallback the checkout showed, kept until the claim settles', async () => {
  setPref('pendingHandleFallback', 'ableotter07')
  mockClaim.mockResolvedValue({ kind: 'failed', message: 'offline' })
  await claimPendingHandle(args, 'rosa', 'Rosa')
  expect(mockClaim).toHaveBeenCalledWith(args, expect.objectContaining({ purchase: expect.anything(), fallbackHandle: 'ableotter07' }))
  expect(getPrefs().pendingHandleFallback).toBe('ableotter07')
  mockClaim.mockResolvedValue({ kind: 'claimed', paymail: 'rosa@deggen.com', changed: false })
  await claimPendingHandle(args, 'rosa', 'Rosa')
  expect(getPrefs().pendingHandleFallback).toBeNull()
})

/**
 * A first wallet goes Home while the welcome screen's claim is still out, and
 * Home's retry starts for the same handle. Two registrations for one key: the
 * second was refused for a handle that had just been claimed.
 */
test('two claims for one handle at once are one registration, with one answer', async () => {
  let answer: (v: unknown) => void = () => {}
  mockClaim.mockReturnValue(new Promise(r => (answer = r)))
  const first = claimPendingHandle(args, 'rosa', 'Rosa')
  const second = claimPendingHandle(args, 'rosa', 'Rosa')
  answer({ kind: 'claimed', paymail: 'rosa@deggen.com', changed: false })
  await expect(first).resolves.toEqual({ kind: 'claimed', paymail: 'rosa@deggen.com' })
  await expect(second).resolves.toEqual({ kind: 'claimed', paymail: 'rosa@deggen.com' })
  expect(mockClaim).toHaveBeenCalledTimes(1)
  // and the next one is its own
  mockClaim.mockResolvedValue({ kind: 'failed', message: 'offline' })
  await claimPendingHandle(args, 'rosa', 'Rosa')
  expect(mockClaim).toHaveBeenCalledTimes(2)
})

/** One slot for every wallet: an answer for an earlier handle leaves a later wallet's alone. */
test('an answer for one handle does not clear another wallet’s pending handle or its receipt', async () => {
  let answer: (v: unknown) => void = () => {}
  mockClaim.mockReturnValue(new Promise(r => (answer = r)))
  const claim = claimPendingHandle(args, 'rosa', 'Rosa')
  // a wallet made while that claim is out, with a bought handle
  const bought = { ...receipt, handle: 'dave' }
  setPref('pendingHandle', 'dave')
  setPref('pendingDisplayName', 'Dave')
  setPref('pendingHandlePurchase', bought)
  setPref('pendingHandleFallback', 'ableotter07')
  answer({ kind: 'claimed', paymail: 'rosa@deggen.com', changed: false })
  await claim
  expect(getPrefs().pendingHandle).toBe('dave')
  expect(getPrefs().pendingDisplayName).toBe('Dave')
  expect(getPrefs().pendingHandlePurchase).toEqual(bought)
  expect(getPrefs().pendingHandleFallback).toBe('ableotter07')
})
