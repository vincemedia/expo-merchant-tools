// The handle subscription products: a handle's tier is its length (7 and up
// share one), and each platform names its products its own way.
import { Platform } from 'react-native'
import { productFor, skusFor, tierFor, yearlyDeal } from '../src/handles/store'

const os = (v: 'ios' | 'android') => Object.defineProperty(Platform, 'OS', { value: v, configurable: true })
afterEach(() => os('ios'))

it('puts a handle in the tier of its length, 7 and up together', () => {
  expect(tierFor('a')).toBe(1)
  expect(tierFor('rosa')).toBe(4)
  expect(tierFor('zebrafin')).toBe(7)
  expect(tierFor('averyveryverylonghandle')).toBe(7)
})

it('names one App Store product per tier and plan', () => {
  os('ios')
  expect(productFor('rosa', 'yearly')).toEqual({ sku: 'org.bsvblockchain.wallet.handle.len4.yearly' })
  expect(skusFor('rosa')).toEqual(['org.bsvblockchain.wallet.handle.len4.monthly', 'org.bsvblockchain.wallet.handle.len4.yearly'])
})

it('names one Google Play product per tier, with the plan as its base plan', () => {
  os('android')
  expect(productFor('rosa', 'monthly')).toEqual({ sku: 'org.bsvblockchain.wallet.handle.len4', basePlan: 'monthly' })
  expect(skusFor('rosa')).toEqual(['org.bsvblockchain.wallet.handle.len4'])
})

describe("the yearly plan's deal, from the store's prices", () => {
  const usd = (amount: number) => ({ amount, currency: 'USD' })

  it('is two months free when a year costs ten months, and says what that is a month', () => {
    const deal = yearlyDeal(usd(3.69), usd(36.9))
    expect(deal.badge).toBe('2 months free')
    expect(deal.perMonth).toMatch(/3\.08/)
  })

  it('says the saving instead when the store converted a year to less than two months free', () => {
    // 4.99 a month, 49.99 a year: about 1.98 months free rounds to two
    expect(yearlyDeal({ amount: 4.99, currency: 'EUR' }, { amount: 49.99, currency: 'EUR' }).badge).toBe('2 months free')
    expect(yearlyDeal({ amount: 3.99, currency: 'EUR' }, { amount: 44.99, currency: 'EUR' }).badge).toBe('Save 6%')
  })

  it('claims nothing when a year saves nothing, or the prices are unknown or in two currencies', () => {
    expect(yearlyDeal(usd(1), usd(12)).badge).toBeNull()
    expect(yearlyDeal(undefined, usd(36.9))).toEqual({ badge: null, perMonth: null })
    expect(yearlyDeal(usd(3.69), { amount: 36.9, currency: 'EUR' })).toEqual({ badge: null, perMonth: null })
    expect(yearlyDeal(usd(NaN), usd(36.9))).toEqual({ badge: null, perMonth: null })
  })
})
