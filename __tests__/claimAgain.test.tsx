// "Subscription active, no handle" (phase paid-no-handle): Claim again uses the
// store's existing purchase and claims the held handle with it. It never opens
// a new checkout; only when the store has no such purchase does it open the
// store's subscription page.
import { Linking } from 'react-native'
import { act, renderHook } from '@testing-library/react-native'
import { claimAgain, claimAgainRoute, buyBackRoute, useClaimAgain } from '../src/handles/claimAgain'
import { findHandlePurchase } from '../src/handles/useHandleStore'
import { MANAGE_URL } from '../src/handles/store'
import { showToast } from '../src/ui/Toast'
import { HandleCards } from '../src/handles/HandleCards'
import { phaseOf, type HandleStatus } from '../src/handles/status'
import { fireEvent, render, screen } from '@testing-library/react-native'

const mockIap = {
  initConnection: jest.fn(async () => true),
  endConnection: jest.fn(async () => true),
  restorePurchases: jest.fn(async () => {}),
  getAvailablePurchases: jest.fn(async (): Promise<unknown[]> => []),
  requestPurchase: jest.fn(async () => null),
  fetchProducts: jest.fn(async () => []),
  finishTransaction: jest.fn(async () => {})
}
jest.mock('expo-iap', () => mockIap)
jest.mock('expo-modules-core', () => ({ ...jest.requireActual('expo-modules-core'), requireOptionalNativeModule: () => ({}) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
const mockPush = jest.fn()
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }))

const owned = (productId: string, id = 'tx1') => ({ id, productId, purchaseToken: 'jws', platform: 'ios' })
const receipt = { handle: 'r', billing: 'yearly' as const, productId: 'org.bsvblockchain.wallet.handle.len1.yearly', transactionId: 'tx1', token: 'jws', store: 'app-store' as const }

beforeEach(() => {
  jest.clearAllMocks()
  jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined as never)
  mockIap.getAvailablePurchases.mockResolvedValue([])
})
afterEach(() => jest.restoreAllMocks())

describe('finding the purchase the store already holds', () => {
  it('restores, reads the purchases and returns the one for the handle’s tier, without buying anything', async () => {
    mockIap.getAvailablePurchases.mockResolvedValue([owned('org.bsvblockchain.wallet.handle.len4.monthly', 'other'), owned('org.bsvblockchain.wallet.handle.len1.yearly')])
    await expect(findHandlePurchase('r')).resolves.toMatchObject({ handle: 'r', billing: 'yearly', productId: receipt.productId, transactionId: 'tx1', token: 'jws', store: 'app-store' })
    expect(mockIap.restorePurchases.mock.invocationCallOrder[0]).toBeLessThan(mockIap.getAvailablePurchases.mock.invocationCallOrder[0])
    expect(mockIap.requestPurchase).not.toHaveBeenCalled()
    expect(mockIap.endConnection).toHaveBeenCalled()
  })

  it('is null when the store holds none for that tier', async () => {
    mockIap.getAvailablePurchases.mockResolvedValue([owned('org.bsvblockchain.wallet.handle.len4.monthly')])
    await expect(findHandlePurchase('r')).resolves.toBeNull()
    expect(mockIap.endConnection).toHaveBeenCalled()
  })
})

describe('claimAgain', () => {
  it('claims the held handle with the existing purchase and a fallback, and opens neither a checkout nor the store page', async () => {
    const claim = jest.fn(async () => ({ kind: 'claimed' as const, paymail: 'r@deggen.com', changed: true }))
    const findPurchase = jest.fn(async () => ({ ...receipt, raw: {} as never }))
    const out = await claimAgain({ handle: 'r', displayName: 'Rosa Smith', fallback: 'ableotter07', findPurchase, claim })
    expect(out).toEqual({ kind: 'claimed' })
    expect(findPurchase).toHaveBeenCalledWith('r')
    expect(claim).toHaveBeenCalledWith('r', 'Rosa Smith', receipt, 'ableotter07')
    expect(Linking.openURL).not.toHaveBeenCalled()
    expect(mockIap.requestPurchase).not.toHaveBeenCalled()
  })

  it('falls back to the handle as display name only when none is stored', async () => {
    const claim = jest.fn(async () => ({ kind: 'claimed' as const, paymail: 'r@deggen.com', changed: true }))
    await claimAgain({ handle: 'r', findPurchase: async () => ({ ...receipt, raw: {} as never }), claim })
    expect(claim).toHaveBeenCalledWith('r', 'r', receipt, undefined)
  })

  it('opens the store’s subscription page only when there is no purchase', async () => {
    const claim = jest.fn()
    const out = await claimAgain({ handle: 'r', findPurchase: async () => null, claim })
    expect(out).toEqual({ kind: 'no-purchase' })
    expect(Linking.openURL).toHaveBeenCalledWith(MANAGE_URL)
    expect(claim).not.toHaveBeenCalled()
  })

  it('does not open the store page when the store could not be reached', async () => {
    const claim = jest.fn()
    const out = await claimAgain({
      handle: 'r',
      findPurchase: async () => {
        throw new Error('offline')
      },
      claim
    })
    expect(out).toEqual({ kind: 'store-unreachable' })
    expect(Linking.openURL).not.toHaveBeenCalled()
    expect(claim).not.toHaveBeenCalled()
  })

  it('passes the claim’s own outcome on when the registry did not grant it', async () => {
    const claim = jest.fn(async () => ({ kind: 'refused' as const, code: 'ERR_HANDLE_TAKEN', message: 'Someone else has that handle.' }))
    const out = await claimAgain({ handle: 'r', findPurchase: async () => ({ ...receipt, raw: {} as never }), claim })
    expect(out).toMatchObject({ kind: 'not-granted', outcome: { kind: 'refused' } })
  })
})

describe('Home’s two buttons', () => {
  const lapsed = { handle: 'r', releasedAt: '2026-11-25T00:00:00Z', heldUntil: '2999-12-09T00:00:00Z' }
  const sub = { state: 'active', expiresAt: '2999-12-20T00:00:00Z', releaseAt: '2999-12-20T00:00:00Z', reason: 'billing' as const, store: 'app-store' }

  it('Claim again goes to Profile’s claim-again (no checkout); Buy back goes to the handle sheet', () => {
    const noHandle: HandleStatus = { handle: 'ableotter07', paid: false, subscription: sub, lapsed }
    const view = render(<HandleCards status={noHandle} phase={phaseOf(noHandle, new Date())} />)
    fireEvent.press(screen.getByLabelText('Claim @r again'))
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/profile', params: { claimAgain: 'r' } })
    view.unmount()

    const released: HandleStatus = { handle: 'ableotter07', paid: false, lapsed }
    render(<HandleCards status={released} phase={phaseOf(released, new Date())} />)
    fireEvent.press(screen.getByLabelText('Buy @r back'))
    expect(mockPush).toHaveBeenLastCalledWith({ pathname: '/profile', params: { buyBack: 'r' } })
    expect(mockPush).toHaveBeenCalledTimes(2)
  })
})

describe('the two routes from Home', () => {
  it('Claim again does not go where Buy back goes (the checkout)', () => {
    expect(buyBackRoute('r')).toEqual({ pathname: '/profile', params: { buyBack: 'r' } })
    expect(claimAgainRoute('r')).toEqual({ pathname: '/profile', params: { claimAgain: 'r' } })
  })
})

describe('useClaimAgain', () => {
  const run = (props: { handle?: string; ready: boolean }, claim = jest.fn(async () => ({ kind: 'claimed' as const, paymail: 'r@deggen.com', changed: true }))) => {
    mockIap.getAvailablePurchases.mockResolvedValue([owned(receipt.productId)])
    const done = jest.fn()
    const hook = renderHook((p: { handle?: string; ready: boolean }) => useClaimAgain({ ...p, displayName: 'Rosa Smith', claim, done }), { initialProps: props })
    return { claim, done, hook }
  }

  it('waits until the wallet is ready, then claims once', async () => {
    const { claim, done, hook } = run({ handle: 'r', ready: false })
    await act(async () => void (await Promise.resolve()))
    expect(claim).not.toHaveBeenCalled()
    hook.rerender({ handle: 'r', ready: true })
    await act(async () => void (await new Promise(r => setTimeout(r, 0))))
    hook.rerender({ handle: 'r', ready: true })
    await act(async () => void (await new Promise(r => setTimeout(r, 0))))
    expect(claim).toHaveBeenCalledTimes(1)
    expect(claim).toHaveBeenCalledWith('r', 'Rosa Smith', expect.objectContaining({ productId: receipt.productId }), undefined)
    expect(done).toHaveBeenCalled()
    expect(showToast).toHaveBeenCalledWith(expect.stringMatching(/@r/), expect.objectContaining({ type: 'success' }))
    expect(mockIap.requestPurchase).not.toHaveBeenCalled()
  })

  it('does nothing without a handle', async () => {
    const { claim } = run({ ready: true })
    await act(async () => void (await new Promise(r => setTimeout(r, 0))))
    expect(claim).not.toHaveBeenCalled()
  })
})
