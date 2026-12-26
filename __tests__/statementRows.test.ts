// The wallet's actions as lines of a statement (src/settings/statementRows.ts):
// the sign of a payment, who was on the other side, what the network charged,
// and the rule that decides whether a figure in money may be printed at all.
import { actionAt, toStatementRows } from '../src/settings/statementRows'

const KEY = `02${'ab3f91c7'.repeat(8)}`
const TXID = 'f1c2' + '9'.repeat(60)
const USD = { currency: 'USD', perBsv: 40 }

const action = (over: object = {}) =>
  ({
    txid: TXID,
    satoshis: 1_000_000,
    isOutgoing: false,
    description: 'Invoice 114',
    status: 'completed',
    labels: [KEY],
    version: 1,
    lockTime: 0,
    created_at: '2026-11-07T12:00:00Z',
    ...over
  }) as never

const sources = (over: object = {}) => ({
  name: () => undefined,
  status: () => ({ text: 'Confirmed', pending: false }),
  rateOf: () => undefined,
  today: USD,
  ...over
})

describe('a payment as a line', () => {
  it('signs it by the way it went, whatever the action says', () => {
    const { rows } = toStatementRows([action(), action({ isOutgoing: true, satoshis: 18_400 })], sources())
    expect(rows[0].sats).toBe(1_000_000)
    expect(rows[0].incoming).toBe(true)
    expect(rows[1].sats).toBe(-18_400)
  })

  it('names the other side where the wallet knows them, and always identifies them', () => {
    const { rows } = toStatementRows([action()], sources({ name: () => 'Ana Silva' }))
    expect(rows[0].who).toBe('Ana Silva')
    expect(rows[0].whoId).toBe(KEY)
  })

  it('has a description of its own where the action brought none', () => {
    const { rows } = toStatementRows([action({ description: '  ' }), action({ description: '', isOutgoing: true })], sources())
    expect(rows[0].description).toBe('Payment received')
    expect(rows[1].description).toBe('Payment sent')
  })

  it('carries the fee only where the wallet paid one it can see', () => {
    const paid = action({ isOutgoing: true, inputs: [{ sourceSatoshis: 120_000 }], outputs: [{ satoshis: 119_800 }] })
    expect(toStatementRows([paid], sources()).rows[0].fee).toBe(200)
    expect(toStatementRows([action()], sources()).rows[0].fee).toBeUndefined()
  })

  it('reads the time back however the storage wrote it', () => {
    expect(actionAt(action())).toBe('2026-11-07T12:00:00.000Z')
    expect(actionAt(action({ created_at: undefined }))).toBeUndefined()
    expect(actionAt(action({ created_at: 'not a date' }))).toBeUndefined()
  })
})

describe('what a figure in money is allowed to use', () => {
  it('the rate from when the payment was made, where this phone kept one', () => {
    const kept = { at: '2026-11-07T12:00:00Z', usdPerBsv: 30, currency: 'USD', perBsv: 30 }
    const { rows, anyToday } = toStatementRows([action()], sources({ rateOf: () => kept }))
    expect(rows[0].worth).toBeCloseTo(0.3)
    expect(anyToday).toBe(false)
  })

  it('today’s where it kept none, and says that it had to', () => {
    const { rows, anyToday } = toStatementRows([action()], sources())
    expect(rows[0].worth).toBeCloseTo(0.4)
    expect(anyToday).toBe(true)
  })

  it('refuses a rate kept in another currency rather than mixing them', () => {
    const inEuros = { at: '2026-11-07T12:00:00Z', usdPerBsv: 30, currency: 'EUR', perBsv: 28 }
    const { rows, anyToday } = toStatementRows([action()], sources({ rateOf: () => inEuros }))
    expect(rows[0].worth).toBeCloseTo(0.4)
    expect(anyToday).toBe(true)
  })

  it('leaves it blank entirely where there is no rate at all', () => {
    const { rows, anyToday } = toStatementRows([action()], sources({ today: undefined }))
    expect(rows[0].worth).toBeNull()
    expect(anyToday).toBe(false)
  })
})
