import { cleanAmount, plainTokenFigure } from '../src/pay/amount'
import { formatBsvAmount } from '../src/ui/moneyFormat'

describe('the amount field', () => {
  it('keeps one decimal point', () => {
    expect(cleanAmount('1.2.3', 8)).toBe('1.23')
    expect(cleanAmount('1..5', 8)).toBe('1.5')
  })
  it('keeps no more decimals than the coin has', () => {
    expect(cleanAmount('0.123456789', 8)).toBe('0.12345678')
    expect(cleanAmount('12.345', 2)).toBe('12.34')
    expect(cleanAmount('12.5', 0)).toBe('12')
  })
  it('keeps at most 7 whole digits', () => {
    expect(cleanAmount('123456789', 8)).toBe('1234567')
  })
  it('tidies what is typed or pasted', () => {
    expect(cleanAmount('.5', 8)).toBe('0.5')
    expect(cleanAmount('007', 8)).toBe('7')
    expect(cleanAmount('0', 8)).toBe('0')
    expect(cleanAmount('0.', 8)).toBe('0.')
    expect(cleanAmount('1,234.50 BSV', 8)).toBe('1234.50')
    expect(cleanAmount('', 8)).toBe('')
  })
  // a European keypad's decimal key is a comma; the field keeps a point
  it('takes a comma as the decimal point', () => {
    expect(cleanAmount('0,5', 8)).toBe('0.5')
    expect(cleanAmount('0,', 8)).toBe('0.')
    expect(cleanAmount(',5', 8)).toBe('0.5')
    expect(cleanAmount('12,345', 2)).toBe('12.34')
  })
  // one kind of separator only: the first is the point, as "1.2.3" is "1.23",
  // so a figure grouped with commas alone reads as a fraction
  it('reads repeated commas as repeated points are read', () => {
    expect(cleanAmount('1,2,3', 8)).toBe('1.23')
    expect(cleanAmount('1,,5', 8)).toBe('1.5')
    expect(cleanAmount('1,234', 8)).toBe('1.234')
  })
  // a pasted figure grouped either way: the last separator is the point
  it('reads mixed separators by the last one', () => {
    expect(cleanAmount('1.000,50', 8)).toBe('1000.50')
    expect(cleanAmount('1,000.50', 8)).toBe('1000.50')
    expect(cleanAmount('1.234.567,89', 8)).toBe('1234567.89')
    expect(cleanAmount('1,234,567.89', 8)).toBe('1234567.89')
  })
  // the field holds "0.5" and the keypad's decimal key is a comma, so a second
  // press arrives as "0.5,": a trailing separator after a point is a stray
  // key, dropped as a second point always was, not a new point that would
  // make 0.5 into 5
  it('ignores the decimal key pressed again on a comma keypad', () => {
    const typing = (keys: string[]) => keys.reduce((field, key) => cleanAmount(field + key, 8), '')
    expect(typing(['0', ',', '5', ','])).toBe('0.5')
    expect(typing(['1', ',', '5', ',', '2'])).toBe('1.52')
    expect(typing(['1', '2', ',', ','])).toBe('12.')
    expect(cleanAmount('1.5,', 8)).toBe('1.5')
    expect(cleanAmount('1,5.', 8)).toBe('1.5')
  })
})

describe('BSV money figures', () => {
  it('shows a balance to the satoshi, never fewer than two decimals', () => {
    expect(formatBsvAmount(0.00999977)).toBe('0.00999977')
    expect(formatBsvAmount(0.00000001)).toBe('0.00000001')
    expect(formatBsvAmount(2)).toBe('2.00')
    expect(formatBsvAmount(1.5)).toBe('1.50')
    expect(formatBsvAmount(12345.12345678)).toBe('12,345.12345678')
  })
})

describe('a token figure', () => {
  it('stays exact past 2^53, with no trailing zeros', () => {
    expect(plainTokenFigure(18446744073709551615n, 2)).toBe('184467440737095516.15')
    expect(plainTokenFigure(1250n, 2)).toBe('12.5')
    expect(plainTokenFigure(1200n, 2)).toBe('12')
    expect(plainTokenFigure(5n, 8)).toBe('0.00000005')
    expect(plainTokenFigure(5n, 0)).toBe('5')
  })
})
