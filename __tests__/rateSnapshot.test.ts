// What a payment was worth when it happened (src/state/rateSnapshot.ts): a
// rate is kept only for payments this phone sees while they are new, and never
// overwritten afterwards — the point of it is that it is the rate from then,
// not the rate from the last time someone opened the app.
import { allRates, rateFor, rateKey, rememberRates } from '../src/state/rateSnapshot'

const snap = (usdPerBsv: number, at = '2026-11-26T15:00:00Z') => ({ at, usdPerBsv, currency: 'USD', perBsv: usdPerBsv })

describe('remembering a rate', () => {
  it('keeps it under the payment’s transaction', () => {
    rememberRates([['tx-a', snap(38.21)]])
    expect(rateFor('tx-a')?.usdPerBsv).toBe(38.21)
    expect(rateFor('nothing')).toBeUndefined()
    expect(rateFor(undefined)).toBeUndefined()
  })

  it('never writes over one it already has', () => {
    rememberRates([['tx-b', snap(38.21)]])
    rememberRates([['tx-b', snap(99)]])
    expect(rateFor('tx-b')?.usdPerBsv).toBe(38.21)
  })

  it('drops the oldest once there are too many to keep', () => {
    const many: [string, ReturnType<typeof snap>][] = Array.from({ length: 700 }, (_, i) => [
      `bulk-${i}`,
      snap(1 + i, `2026-01-${String((i % 28) + 1).padStart(2, '0')}T00:00:00Z`)
    ])
    rememberRates(many)
    expect(Object.keys(allRates()).length).toBeLessThanOrEqual(600)
    // the newest survive
    expect(rateFor('bulk-699')).toBeDefined()
  })
})

describe('which key a payment is kept under', () => {
  it('is its transaction, and its own id until it has one', () => {
    expect(rateKey({ id: 'ref-1', txid: 'tx-1' })).toBe('tx-1')
    expect(rateKey({ id: 'ref-1' })).toBe('ref-1')
  })
})
