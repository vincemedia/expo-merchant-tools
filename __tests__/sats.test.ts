import { formatSats, formatSatsExact, formatSatsShort, satsOf } from '../src/ui/moneyFormat'

describe('satoshis written short', () => {
  it('leaves anything under a thousand alone', () => {
    expect(formatSatsShort(0)).toBe('0')
    expect(formatSatsShort(1)).toBe('1')
    expect(formatSatsShort(842)).toBe('842')
    expect(formatSatsShort(999)).toBe('999')
  })

  it('keeps three significant figures', () => {
    expect(formatSatsShort(12_313)).toBe('12.3k')
    expect(formatSatsShort(1_234_567)).toBe('1.23M')
    expect(formatSatsShort(123_456_789)).toBe('123M')
    expect(formatSatsShort(2_500_000_000)).toBe('2.5B')
  })

  it('drops zeros a round number does not need', () => {
    expect(formatSatsShort(1_000)).toBe('1k')
    expect(formatSatsShort(100_000_000)).toBe('100M')
    expect(formatSatsShort(1_500_000)).toBe('1.5M')
  })

  // the trap: rounding up has to move the figure into the next band
  it('writes a figure that rounds up in the band it lands in', () => {
    expect(formatSatsShort(999_999)).toBe('1M')
    expect(formatSatsShort(999_999_999)).toBe('1B')
    expect(formatSatsShort(999_500)).toBe('1M')
    // and stops short of it when it does not round up
    expect(formatSatsShort(999_000)).toBe('999k')
  })

  it('writes a negative amount as its size (the sign is the caller’s)', () => {
    expect(formatSatsShort(-12_313)).toBe('12.3k')
    expect(formatSatsExact(-12_313)).toBe('12,313')
  })
})

describe('satoshis written in full', () => {
  it('groups them and keeps every digit', () => {
    expect(formatSatsExact(12_313)).toBe('12,313')
    expect(formatSatsExact(999_999)).toBe('999,999')
    expect(formatSatsExact(100_000_000)).toBe('100,000,000')
    expect(formatSatsExact(842)).toBe('842')
  })

  // what the choice is for: two different balances must not read alike
  it('tells apart two figures the short form rounds together', () => {
    expect(formatSatsShort(1_200_000)).toBe(formatSatsShort(1_200_400))
    expect(formatSatsExact(1_200_000)).not.toBe(formatSatsExact(1_200_400))
  })
})

describe('formatSats', () => {
  it('is short by default and exact when asked', () => {
    expect(formatSats(12_313)).toBe('12.3k')
    expect(formatSats(12_313, true)).toBe('12,313')
  })
})

describe('satsOf', () => {
  it('turns BSV into whole satoshis', () => {
    expect(satsOf(1)).toBe(100_000_000)
    expect(satsOf(0.0015)).toBe(150_000)
    // floating point must not leak a fraction of a satoshi
    expect(satsOf(0.1 + 0.2)).toBe(30_000_000)
  })
})
