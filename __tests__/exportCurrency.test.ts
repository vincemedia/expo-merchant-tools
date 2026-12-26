// Which money a document leads with, and when the app has to ask first
// (src/state/exportAmounts.ts, src/settings/CurrencySheet.tsx).
//
// The rule behind both: the wallet shows dollars until it is told otherwise,
// and that fallback is this app's, not a decision anyone made — so a document
// about to leave the phone with dollars in it asks once, and only once.
import { needsCurrencyFirst } from '../src/state/exportAmounts'
import { currencyOrder } from '../src/state/currencies'
import { DISPLAY_CURRENCIES } from '../src/state/currencies'

describe('asking which money', () => {
  it('asks when money would lead and nobody has chosen one', () => {
    expect(needsCurrencyFirst({ amounts: 'fiat', picked: false, code: 'USD' })).toBe(true)
  })

  it('never asks twice: a currency that was chosen settles it', () => {
    expect(needsCurrencyFirst({ amounts: 'fiat', picked: true, code: 'USD' })).toBe(false)
    expect(needsCurrencyFirst({ amounts: 'fiat', picked: true, code: 'EUR' })).toBe(false)
  })

  it('does not ask where the document leads with bitcoin anyway', () => {
    expect(needsCurrencyFirst({ amounts: 'coin', picked: false, code: 'USD' })).toBe(false)
  })

  it('does not ask on testnet, whose totals are in BSV and have no price', () => {
    expect(needsCurrencyFirst({ amounts: 'fiat', picked: false, code: 'BSV' })).toBe(false)
  })
})

describe('the list it offers', () => {
  it('puts this phone’s own currency first, where the wallet has it', () => {
    expect(currencyOrder(true, 'EUR')[0].code).toBe('EUR')
    expect(currencyOrder(true, 'EUR')).toHaveLength(DISPLAY_CURRENCIES.length)
  })

  it('leaves the order alone for a phone whose currency it cannot offer', () => {
    expect(currencyOrder(true, 'XYZ')).toEqual(DISPLAY_CURRENCIES)
    expect(currencyOrder(true, null)).toEqual(DISPLAY_CURRENCIES)
  })

  it('leaves it alone when it is a settings row rather than a question', () => {
    expect(currencyOrder(false, 'EUR')).toEqual(DISPLAY_CURRENCIES)
  })
})
