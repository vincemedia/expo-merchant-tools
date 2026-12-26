// Typing an amount in money instead of bitcoin (src/pay/fiatEntry.ts): what
// the figure turns into, and what it is rewritten as when the unit switches.
import { canTypeMoney, convertFigure, moneyFigure, moneyFromSats, satsFromMoney } from '../src/pay/fiatEntry'

// a round rate, so the arithmetic is readable: $50 to the BSV
const RATE = 50

describe('canTypeMoney', () => {
  it('needs a live rate in a currency that is not bitcoin', () => {
    expect(canTypeMoney(RATE, 'USD')).toBe(true)
    expect(canTypeMoney(null, 'USD')).toBe(false)
    expect(canTypeMoney(0, 'USD')).toBe(false)
    // the display currency is BitcoinSV itself (and always is, on testnet)
    expect(canTypeMoney(RATE, 'BSV')).toBe(false)
  })
})

describe('satsFromMoney', () => {
  it('turns money into satoshis at the rate', () => {
    expect(satsFromMoney(50, RATE)).toBe(100_000_000)
    expect(satsFromMoney(5, RATE)).toBe(10_000_000)
    expect(satsFromMoney(0.01, RATE)).toBe(20_000)
  })

  it('rounds to a whole satoshi', () => {
    expect(satsFromMoney(0.0000001, RATE)).toBe(0)
    expect(Number.isInteger(satsFromMoney(3.33, 47.77))).toBe(true)
  })

  it('is nothing without a figure or a rate', () => {
    expect(satsFromMoney(NaN, RATE)).toBe(0)
    expect(satsFromMoney(0, RATE)).toBe(0)
    expect(satsFromMoney(-5, RATE)).toBe(0)
    expect(satsFromMoney(5, 0)).toBe(0)
  })
})

describe('moneyFromSats', () => {
  it('turns satoshis into money, and says nothing without a rate', () => {
    expect(moneyFromSats(100_000_000, RATE)).toBe(50)
    expect(moneyFromSats(10_000_000, RATE)).toBe(5)
    expect(moneyFromSats(1, 0)).toBeNull()
  })
})

describe('moneyFigure', () => {
  it('writes a sum for an amount field: plain, no symbol, no grouping', () => {
    expect(moneyFigure(1234.5, 2)).toBe('1234.5')
    expect(moneyFigure(12, 2)).toBe('12')
  })

  it('rounds down, so a filled balance never asks for more than there is', () => {
    expect(moneyFigure(12.349, 2)).toBe('12.34')
    expect(moneyFigure(12.999, 2)).toBe('12.99')
    // a currency without minor units (a yen, a rupiah)
    expect(moneyFigure(1234.99, 0)).toBe('1234')
  })

  it('is empty for nothing worth writing', () => {
    expect(moneyFigure(0, 2)).toBe('')
    expect(moneyFigure(-1, 2)).toBe('')
    expect(moneyFigure(NaN, 2)).toBe('')
    // under a cent: there is no figure for it
    expect(moneyFigure(0.004, 2)).toBe('')
  })
})

describe('convertFigure', () => {
  it('rewrites bitcoin as money', () => {
    expect(convertFigure('0.1', { toMoney: true, perBsv: RATE, decimals: 2 })).toBe('5')
    expect(convertFigure('0.001', { toMoney: true, perBsv: RATE, decimals: 2 })).toBe('0.05')
  })

  it('rewrites money as bitcoin', () => {
    expect(convertFigure('5', { toMoney: false, perBsv: RATE, decimals: 2 })).toBe('0.1')
    expect(convertFigure('0.05', { toMoney: false, perBsv: RATE, decimals: 2 })).toBe('0.001')
  })

  it('keeps an empty field empty rather than writing a zero', () => {
    expect(convertFigure('', { toMoney: true, perBsv: RATE, decimals: 2 })).toBe('')
    expect(convertFigure('0', { toMoney: true, perBsv: RATE, decimals: 2 })).toBe('')
    expect(convertFigure('abc', { toMoney: false, perBsv: RATE, decimals: 2 })).toBe('')
  })

  it('comes back to the same figure, where the money is writable', () => {
    const there = convertFigure('0.02', { toMoney: true, perBsv: RATE, decimals: 2 })
    expect(convertFigure(there, { toMoney: false, perBsv: RATE, decimals: 2 })).toBe('0.02')
  })
})
