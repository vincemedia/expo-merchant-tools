// What an activity row counts in (src/activity/TxRow.tsx txAmountParts).
//
// A wallet whose balance is shown in dollars should have its payments shown
// in dollars too, rather than leaving the person to convert each line. The
// condition is the display currency, which is the same thing that puts money
// big on Home's hero: BitcoinSV as the display currency means bitcoin IS the
// unit, not a conversion of it.
import { moneyIn } from '../src/state/currencies'

// the row's own neighbours, which reach the wallet; the figure does not
jest.mock('../src/state/displayCurrency', () => ({ useDisplayCurrency: () => ({}) }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/activity/openPayment', () => ({ useOpenPayment: () => () => {} }))

// eslint-disable-next-line import/first
import { txAmountParts } from '../src/activity/TxRow'
// eslint-disable-next-line import/first
import type { ActivityItem } from '../src/activity/items'

const USD = { code: 'USD', name: 'US dollar', symbol: '$', decimals: 2 }
const SATS_PER_BSV = 100_000_000
/** 50 dollars for one BSV, so a round number of satoshis is a round number of cents. */
const at50 = (sats: number) => (sats / SATS_PER_BSV) * 50
const inUsd = (sats: number) => moneyIn(at50(sats), USD)

const tx = (over: Partial<ActivityItem> = {}): ActivityItem =>
  ({ id: 'a', title: 'Rosa', sats: 0, incoming: false, labels: [], ...over }) as unknown as ActivityItem

describe('counting in money', () => {
  it('writes a payment in the display currency, symbol and all', () => {
    // 0.002 BSV at $50 is 10 cents
    expect(txAmountParts(tx({ sats: -200_000 }), inUsd)).toEqual({ figure: '−$0.10', unit: '' })
    expect(txAmountParts(tx({ sats: 200_000 }), inUsd)).toEqual({ figure: '+$0.10', unit: '' })
  })

  it('keeps the direction, which is what the colour and the sign are for', () => {
    expect(txAmountParts(tx({ sats: 200_000 }), inUsd).figure.startsWith('+')).toBe(true)
    expect(txAmountParts(tx({ sats: -200_000 }), inUsd).figure.startsWith('−')).toBe(true)
  })

  it('carries no ticker: the symbol already says which money it is', () => {
    expect(txAmountParts(tx({ sats: -200_000 }), inUsd).unit).toBe('')
  })

  it('writes a currency that puts its symbol last the way that currency does', () => {
    const zloty = { code: 'PLN', name: 'Polish złoty', symbol: ' zł', after: true, decimals: 2 }
    const inPln = (sats: number) => moneyIn(at50(sats), zloty)
    expect(txAmountParts(tx({ sats: -200_000 }), inPln).figure).toBe('−0.10 zł')
  })
})

describe('when it must not', () => {
  it('counts in bitcoin when the display currency IS bitcoin', () => {
    // the row is handed no converter at all in that case
    expect(txAmountParts(tx({ sats: -200_000 }))).toEqual({ figure: '−0.002', unit: 'BSV' })
  })

  it('falls back to bitcoin while there is no rate, rather than inventing one', () => {
    // null is a rate still loading, and testnet, whose coins have no price
    expect(txAmountParts(tx({ sats: -200_000 }), () => null)).toEqual({ figure: '−0.002', unit: 'BSV' })
  })

  it('leaves a stablecoin in its own units: it is already money', () => {
    const token = tx({ token: { figure: '+25.00', unit: 'USDX', assetId: 'x' } } as Partial<ActivityItem>)
    expect(txAmountParts(token, inUsd)).toEqual({ figure: '+25.00', unit: 'USDX' })
  })
})

describe('one place knows how a currency is written', () => {
  it('Money and a row agree, because they call the same helper', () => {
    expect(moneyIn(0.1, USD)).toBe('$0.10')
    expect(moneyIn(-0.1, USD)).toBe('$0.10')
  })
})
