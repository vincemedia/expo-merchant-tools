// A link that asks for a coin this wallet doesn't hold (src/pay/tokenAsk.ts).
import { tokenNotHeld } from '../src/pay/tokenAsk'

const ID = 'ab'.repeat(32) + '_0'
const OTHER = 'cd'.repeat(32) + '_0'
const row = (assetId: string) => ({ asset: { assetId } })
const built = { available: true, walletBuilt: true }

describe('a link that asks for a stablecoin', () => {
  it('says nothing when the link asks for none', () => {
    expect(tokenNotHeld(undefined, { ...built, balances: [] })).toBe(false)
  })
  it('says nothing when the wallet holds it, in either case', () => {
    expect(tokenNotHeld(ID, { ...built, balances: [row(OTHER), row(ID)] })).toBe(false)
    expect(tokenNotHeld(ID.toUpperCase(), { ...built, balances: [row(ID)] })).toBe(false)
  })
  it('says so when the wallet holds others, or none', () => {
    expect(tokenNotHeld(ID, { ...built, balances: [row(OTHER)] })).toBe(true)
    expect(tokenNotHeld(ID, { ...built, balances: [] })).toBe(true)
  })
  it('waits while what the wallet holds isn’t known yet', () => {
    expect(tokenNotHeld(ID, { ...built, balances: null })).toBe(false)
    expect(tokenNotHeld(ID, { available: false, walletBuilt: false, balances: null })).toBe(false)
  })
  it('says so when a built wallet has no stablecoins at all', () => {
    expect(tokenNotHeld(ID, { available: false, walletBuilt: true, balances: null })).toBe(true)
  })
})
