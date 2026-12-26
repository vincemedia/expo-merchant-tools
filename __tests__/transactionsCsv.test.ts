// The payments as a spreadsheet (src/settings/transactionsCsv.ts): the columns
// a ledger needs, and the two things a spreadsheet forces on whoever writes
// one — a formula guard on anything that came from outside the wallet, and a
// byte order mark so Excel reads the names right.
import { csvBsv, csvHeader, transactionsCsv } from '../src/settings/transactionsCsv'
import type { StatementRow } from '../src/settings/statement'

const KEY = `02${'ab3f91c7'.repeat(8)}`
const TXID = 'f1c2' + '9'.repeat(60)

const row = (over: Partial<StatementRow> = {}): StatementRow => ({
  at: '2026-11-07T12:00:00.000Z',
  description: 'Invoice 114',
  who: 'Ana Silva',
  whoId: KEY,
  sats: -18400,
  incoming: false,
  statusText: 'Confirmed',
  pending: false,
  txid: TXID,
  fee: 180,
  worth: -7.03,
  ...over
})

const cells = (csv: string, line: number) => csv.trim().split('\r\n')[line].split('","').map(s => s.replace(/^"|"$/g, ''))

describe('the columns', () => {
  it('lead with the date, which the core’s own CSV never had at all', () => {
    expect(csvHeader('USD')[0]).toBe('Date')
    expect(cells(transactionsCsv([row()], { currency: 'USD' }), 1)[0]).toBe('2026-11-07T12:00:00.000Z')
  })

  it('say which way it went, who it was with, and what identifies them', () => {
    const line = cells(transactionsCsv([row()], { currency: 'USD' }), 1)
    expect(line[1]).toBe('Sent')
    expect(line[3]).toBe('Ana Silva')
    expect(line[4]).toBe(KEY)
    expect(line.at(-1)).toBe(TXID)
  })

  it('give bitcoin twice: as a figure to read and as satoshis to add up', () => {
    const line = cells(transactionsCsv([row()]), 1)
    expect(line[5]).toBe('-0.00018400')
    expect(line[6]).toBe('-18400')
    expect(csvBsv(1_250_000)).toBe('0.01250000')
  })

  it('carry the money column only where there is a rate for it', () => {
    expect(transactionsCsv([row()], { currency: 'USD' })).toContain('"USD"')
    expect(cells(transactionsCsv([row()], { currency: 'USD' }), 1)[7]).toBe('-7.03')
    const none = transactionsCsv([row()])
    expect(none).not.toContain('"USD"')
    expect(csvHeader()).toHaveLength(10)
  })

  it('leave a fee blank rather than write a nought the wallet cannot vouch for', () => {
    expect(cells(transactionsCsv([row({ fee: undefined })]), 1)[7]).toBe('')
  })
})

describe('what a spreadsheet forces', () => {
  it('defuses a description that would otherwise be a formula', () => {
    const csv = transactionsCsv([row({ description: '=1+1', who: '+note', whoId: '@someone' })])
    expect(csv).toContain(`"'=1+1"`)
    expect(csv).toContain(`"'+note"`)
    expect(csv).toContain(`"'@someone"`)
  })

  it('leaves the figures it wrote itself as numbers, negatives included', () => {
    expect(transactionsCsv([row()])).not.toContain(`"'-0.00018400"`)
    expect(transactionsCsv([row()])).toContain('"-18400"')
  })

  it('keeps a quote, a comma and a newline inside their cell', () => {
    const csv = transactionsCsv([row({ description: 'He said "hi", twice\nand left' })])
    expect(csv).toContain('"He said ""hi"", twice and left"')
    expect(csv.trim().split('\r\n')).toHaveLength(2)
  })

  it('starts with a byte order mark, or Excel mangles every accent', () => {
    expect(transactionsCsv([row({ who: 'Hélène Dubois' })]).charCodeAt(0)).toBe(0xfeff)
  })
})
