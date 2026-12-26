// One subscription per handle: the store sells each tier's products in numbered
// slots, and a purchase is made from the first slot the store account doesn't
// hold. Without that, a second handle in the same tier (the same Google Play
// product) was refused as "already subscribed".
import { Platform } from 'react-native'
import { act, renderHook, waitFor } from '@testing-library/react-native'
import { accountIdFor, allSkusFor, heldSlots, parseProductId, productFor, skusFor, SLOTS } from '../src/handles/store'
import { findHandlePurchase, pickOwnedPurchase, useHandleStore } from '../src/handles/useHandleStore'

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

describe('product names by slot', () => {
  it('keeps slot 1 as the original products and numbers the others after the tier', () => {
    os('android')
    expect(productFor('rosa', 'monthly')).toEqual({ sku: `${P}.len4`, basePlan: 'monthly' })
    expect(productFor('rosa', 'yearly', 2)).toEqual({ sku: `${P}.len4.s2`, basePlan: 'yearly' })
    os('ios')
    expect(skusFor('rosa', 1)).toEqual([`${P}.len4.monthly`, `${P}.len4.yearly`])
    expect(skusFor('rosa', 3)).toEqual([`${P}.len4.s3.monthly`, `${P}.len4.s3.yearly`])
    expect(allSkusFor('rosa')).toHaveLength(SLOTS * 2)
  })

  it('reads the tier and slot back from a product id', () => {
    expect(parseProductId(`${P}.len4.monthly`)).toEqual({ tier: 4, slot: 1 })
    expect(parseProductId(`${P}.len7.s3.yearly`)).toEqual({ tier: 7, slot: 3 })
    expect(parseProductId(`${P}.len2.s2`)).toEqual({ tier: 2, slot: 2 })
    expect(parseProductId('com.other.thing')).toBeNull()
  })

  it('counts a slot as held per product on Google Play, per group (any tier) on the App Store', () => {
    const owned = [`${P}.len4`, `${P}.len2.s2`]
    os('android')
    expect([...heldSlots('rosa', owned)]).toEqual([1])
    os('ios')
    expect([...heldSlots('rosa', [`${P}.len4.monthly`, `${P}.len2.s2.yearly`])].sort()).toEqual([1, 2])
  })

  it('tags a handle with a stable UUID that is not the handle', () => {
    const id = accountIdFor('rosa')
    expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    expect(accountIdFor(' Rosa ')).toBe(id)
    expect(accountIdFor('rosb')).not.toBe(id)
  })
})

describe('the checkout picks a free slot', () => {
  it('Android: a second handle in a tier already held is sold from slot 2, and the purchase is tagged', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([{ productId: `${P}.len4`, id: 'tx1', purchaseState: 'purchased' }])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`), androidProduct(`${P}.len4.s2`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    const state = result.current.state
    expect(state.kind === 'ready' && state.plans.yearly?.sku).toBe(`${P}.len4.s2`)
    await act(async () => {
      void result.current.buy('yearly')
    })
    expect(mockIap.requestPurchase).toHaveBeenCalledWith({
      type: 'subs',
      request: { google: { skus: [`${P}.len4.s2`], obfuscatedAccountId: accountIdFor('rosa'), subscriptionOffers: [{ sku: `${P}.len4.s2`, offerToken: `${P}.len4.s2-yearly` }] } }
    })
  })

  it('Android: a handle in another tier still uses slot 1', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([{ productId: `${P}.len4`, id: 'tx1' }])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len5`), androidProduct(`${P}.len5.s2`)])
    const { result } = renderHook(() => useHandleStore('rosas', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    const state = result.current.state
    expect(state.kind === 'ready' && state.plans.monthly?.sku).toBe(`${P}.len5`)
  })

  it('iOS: a group holds every tier, so a handle in another tier goes to slot 2 too', async () => {
    os('ios')
    mockIap.getAvailablePurchases.mockResolvedValue([{ productId: `${P}.len4.monthly`, id: 'tx1' }])
    mockIap.fetchProducts.mockResolvedValue(allSkusFor('rosas').map(iosProduct))
    const { result } = renderHook(() => useHandleStore('rosas', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    const state = result.current.state
    expect(state.kind === 'ready' && state.plans.monthly?.sku).toBe(`${P}.len5.s2.monthly`)
  })

  it('works with only slot 1 set up in the console when nothing is held', async () => {
    os('android')
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
  })

  it('says every slot is in use, not that nothing is set up, when all are held', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([`${P}.len4`, `${P}.len4.s2`, `${P}.len4.s3`].map(productId => ({ productId, id: productId })))
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`), androidProduct(`${P}.len4.s2`), androidProduct(`${P}.len4.s3`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('unavailable'))
    expect(result.current.state).toMatchObject({ kind: 'unavailable', allInUse: true })
  })

  it('is "not set up" when the free slot is not in the console', async () => {
    os('android')
    mockIap.getAvailablePurchases.mockResolvedValue([{ productId: `${P}.len4`, id: 'tx1' }])
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('unavailable'))
    expect(result.current.state).toMatchObject({ kind: 'unavailable', reason: 'not set up', allInUse: false })
  })

  it('ignores another handle’s purchase update while waiting for this one', async () => {
    os('android')
    mockIap.fetchProducts.mockResolvedValue([androidProduct(`${P}.len4`)])
    const { result } = renderHook(() => useHandleStore('rosa', true))
    await waitFor(() => expect(result.current.state.kind).toBe('ready'))
    const listener = mockIap.purchaseUpdatedListener.mock.calls[0][0]
    let bought: unknown = 'pending'
    await act(async () => {
      void result.current.buy('monthly').then(p => (bought = p))
    })
    await act(async () => {
      listener({ productId: `${P}.len2`, id: 'renewal-of-another-handle' })
    })
    expect(bought).toBe('pending')
    await act(async () => {
      listener({ productId: `${P}.len4`, id: 'mine', purchaseToken: 't' })
    })
    await waitFor(() => expect(bought).toMatchObject({ handle: 'rosa', transactionId: 'mine', productId: `${P}.len4` }))
  })
})

describe('restore finds the subscription bought for this handle', () => {
  const owned = (productId: string, tag?: string) => ({ productId, id: productId, purchaseToken: 'jws', ...(tag ? { appAccountToken: tag } : {}) })

  it('prefers the one tagged for the handle, in any slot', () => {
    const picked = pickOwnedPurchase('rosa', [owned(`${P}.len4.monthly`, accountIdFor('rosb')), owned(`${P}.len4.s2.yearly`, accountIdFor('rosa').toUpperCase())] as never)
    expect(picked?.productId).toBe(`${P}.len4.s2.yearly`)
  })

  it('takes an untagged (older) one, and never one tagged for another handle', () => {
    expect(pickOwnedPurchase('rosa', [owned(`${P}.len4.monthly`)] as never)?.productId).toBe(`${P}.len4.monthly`)
    expect(pickOwnedPurchase('rosa', [owned(`${P}.len4.monthly`, accountIdFor('rosb'))] as never)).toBeUndefined()
  })

  it('findHandlePurchase returns the slot 2 subscription tagged for the handle', async () => {
    mockIap.getAvailablePurchases.mockResolvedValue([owned(`${P}.len4.monthly`, accountIdFor('rosb')), owned(`${P}.len4.s2.monthly`, accountIdFor('rosa'))])
    await expect(findHandlePurchase('rosa')).resolves.toMatchObject({ handle: 'rosa', productId: `${P}.len4.s2.monthly` })
  })
})
