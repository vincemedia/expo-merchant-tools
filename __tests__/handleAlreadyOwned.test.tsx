// A handle the store account already pays for is granted, never sold again:
// otherwise changing away from @rosa and back, a grant that failed, or a
// reinstall would open a second subscription for the same handle.
import { Platform } from 'react-native'
import { act, renderHook, waitFor } from '@testing-library/react-native'
import { accountIdFor, allSkusFor } from '../src/handles/store'
import { useHandleStore } from '../src/handles/useHandleStore'

const mockIap = {
  initConnection: jest.fn(async () => true),
  endConnection: jest.fn(async () => true),
  restorePurchases: jest.fn(async () => {}),
  getAvailablePurchases: jest.fn(async (): Promise<unknown[]> => []),
  requestPurchase: jest.fn(async (_r: unknown) => null),
  fetchProducts: jest.fn(async (_a: unknown): Promise<unknown[]> => []),
  finishTransaction: jest.fn(async () => {}),
  isUserCancelledError: () => false,
  purchaseErrorListener: jest.fn(() => ({ remove() {} })),
  purchaseUpdatedListener: jest.fn((_cb: (p: unknown) => void) => ({ remove() {} }))
}
jest.mock('expo-iap', () => mockIap)
jest.mock('expo-modules-core', () => ({ ...jest.requireActual('expo-modules-core'), requireOptionalNativeModule: () => ({}) }))

const os = (v: 'ios' | 'android') => Object.defineProperty(Platform, 'OS', { value: v, configurable: true })
const P = 'org.bsvblockchain.wallet.handle'
afterEach(() => os('ios'))
beforeEach(() => {
  jest.clearAllMocks()
  mockIap.getAvailablePurchases.mockResolvedValue([])
  mockIap.fetchProducts.mockResolvedValue([])
})

const androidProduct = (sku: string) => ({
  id: sku,
  currency: 'USD',
  subscriptionOffers: ['monthly', 'yearly'].map(b => ({ basePlanIdAndroid: b, offerTokenAndroid: `${sku}-${b}`, displayPrice: '$1', price: 1, currency: 'USD', offerTagsAndroid: [] }))
})
const iosProduct = (sku: string) => ({ id: sku, displayPrice: '$1', price: 1, currency: 'USD' })

const tagged = (productId: string, handle: string, extra: object = {}) => ({
  productId,
  id: `tx-${productId}`,
  purchaseToken: 't',
  purchaseState: 'purchased',
  ...extra,
  ...(Platform.OS === 'ios' ? { appAccountToken: accountIdFor(handle) } : { obfuscatedAccountIdAndroid: accountIdFor(handle) })
})

describe('a handle the store account already pays for is never sold again', () => {
  it('Android: changed away and back, slot 1 is still rosa’s, so it is granted and slot 3 is not sold', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([tagged(`${P}.len4`, 'rosa', { currentPlanId: 'yearly' }), tagged(`${P}.len4.s2`, 'rosb')])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`), androidProduct(`${P}.len4.s2`), androidProduct(`${P}.len4.s3`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('owned'))
    const state = result.current.state
    expect(state.kind === 'owned' && state.purchase).toMatchObject({ handle: 'rosa', productId: `${P}.len4`, billing: 'yearly' })
    await act(async () => {
      await result.current.buy('yearly')
    })
    expect(mockIap.requestPurchase).not.toHaveBeenCalled()
  })

  it('iOS: a purchase tagged for the handle in any slot is granted, not bought again', async () => {
    os('ios')
    mockIap.getAvailablePurchases.mockResolvedValue([tagged(`${P}.len4.s2.monthly`, 'rosa'), tagged(`${P}.len4.monthly`, 'rosb')])
    mockIap.fetchProducts.mockResolvedValue(allSkusFor('rosa').map(iosProduct))
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('owned'))
    const state = result.current.state
    expect(state.kind === 'owned' && state.purchase).toMatchObject({ handle: 'rosa', productId: `${P}.len4.s2.monthly`, billing: 'monthly' })
    await act(async () => {
      await result.current.buy('monthly')
    })
    expect(mockIap.requestPurchase).not.toHaveBeenCalled()
  })

  it('a purchase tagged for another handle does not block this one', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([tagged(`${P}.len4`, 'rosb')])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`), androidProduct(`${P}.len4.s2`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    expect(result.current.state).toMatchObject({ kind: 'ready', maybeOwned: false })
  })

  it('an untagged older purchase in the tier is flagged, so the checkout points to Restore before buying', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([{ productId: `${P}.len4`, id: 'old', purchaseState: 'purchased' }])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`), androidProduct(`${P}.len4.s2`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    expect(result.current.state).toMatchObject({ kind: 'ready', maybeOwned: true })
  })

  it('restore returns the purchase for the handle, for the checkout to grant', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([tagged(`${P}.len4.s2`, 'rosa')])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('owned'))
    await expect(result.current.restore()).resolves.toMatchObject({ handle: 'rosa', productId: `${P}.len4.s2` })
  })
})
