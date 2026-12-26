// A period of payments as a statement (src/settings/statement.ts): what a
// bank's statement has that a list of transactions doesn't — whose account,
// which period, what came in and what went out — and the one thing a bank's
// cannot have, which is every line pointing at a record anyone can check.
import { periodLabel, statementHtml, type StatementRow } from '../src/settings/statement'
import type { ExportChoice } from '../src/settings/exportSelect'

const KEY = `02${'ab3f91c7'.repeat(8)}`
const MINE = `02${'c4d9f1a7'.repeat(8)}`
const ADDRESS = '1BvBMSEYstWetqTFn5Au4m4GFg7xJaNVN2'
const TXID = 'f1c2' + '9'.repeat(60)
const CHOICE: ExportChoice = { period: '30d', from: '', to: '', type: 'all' }

const rows: StatementRow[] = [
  {
    at: '2026-11-03T10:00:00Z',
    description: 'Coffee',
    who: 'Marco Rossi',
    whoId: KEY,
    sats: -18400,
    incoming: false,
    statusText: 'Confirmed',
    pending: false,
    txid: TXID,
    fee: 180,
    worth: -7.03
  },
  {
    at: '2026-11-07T10:00:00Z',
    description: 'Deposit',
    whoId: ADDRESS,
    sats: 1250000,
    incoming: true,
    statusText: 'Sending',
    pending: true,
    txid: 'ab'.repeat(32),
    worth: 477.6
  }
]

const ctx = {
  choice: CHOICE,
  mine: { name: '@vincent', identityKey: MINE },
  currency: 'USD',
  balance: 4_213_000,
  locale: 'en-US',
  madeAt: new Date('2026-11-26T15:04:00Z')
}

describe('whose statement it is', () => {
  it('names the wallet, the period and the chain', () => {
    const html = statementHtml(rows, ctx)
    expect(html).toContain('@vincent')
    expect(html).toContain(MINE)
    expect(html).toContain('Last 30 days')
    expect(html).toContain('Bitcoin SV mainnet')
    expect(html).toContain('2 payments')
  })

  it('writes a custom period out as days, not as a code', () => {
    expect(periodLabel({ period: 'custom', from: '2026-11-01', to: '2026-11-20', type: 'all' }, 'en-US')).toBe(
      'November 1, 2026 – November 20, 2026'
    )
  })

  it('says which chain a testnet statement is from', () => {
    expect(statementHtml(rows, { ...ctx, network: 'test' })).toContain('Bitcoin SV testnet')
  })
})

describe('what it adds up', () => {
  it('totals what came in, what went out, and the two together', () => {
    const html = statementHtml(rows, ctx)
    expect(html).toContain('>Received<')
    expect(html).toContain('+0.0125')
    expect(html).toContain('−0.000184')
    expect(html).toContain('Net for the period')
    expect(html).toContain('+0.012316 BSV')
  })

  it('shows what the wallet holds now, said as today’s', () => {
    expect(statementHtml(rows, ctx)).toContain('Balance today')
    expect(statementHtml(rows, { ...ctx, balance: null })).not.toContain('Balance today')
  })
})

describe('each payment', () => {
  it('carries its whole transaction, never a shortened one', () => {
    const html = statementHtml(rows, ctx)
    expect(html).toContain(TXID)
    expect(html).not.toContain('…')
  })

  it('names the other side, or identifies them in full, and never both', () => {
    const html = statementHtml(rows, ctx)
    // a contact the wallet has a name for: the name reconciles the row
    expect(html).toContain('Marco Rossi')
    expect(html).not.toContain(KEY)
    // and an address it has no name for stands in its own right, whole
    expect(html).toContain(ADDRESS)
  })

  it('marks a payment still on its way', () => {
    expect(statementHtml(rows, ctx)).toContain('chip wait')
    expect(statementHtml(rows, ctx)).toContain('Payments still on their way are included and marked.')
  })

  it('writes the fee under the amount that paid it', () => {
    expect(statementHtml(rows, ctx)).toContain('fee 0.0000018')
  })

  it('signs money the way it signs bitcoin', () => {
    const html = statementHtml(rows, ctx)
    expect(html).toContain('−$7.03')
    expect(html).toContain('+$477.60')
  })
})

describe('which money it leads with', () => {
  const fiat = { ...ctx, amounts: 'fiat' as const, balanceWorth: 1609.3 }

  it('totals the period in money, from the payments’ own figures', () => {
    const html = statementHtml(rows, fiat)
    expect(html).toContain('+$477.60')
    expect(html).toContain('−$7.03')
    expect(html).toContain('+$470.57')
    expect(html).toContain('$1,609.30')
  })

  it('puts the money column first and keeps bitcoin beside it', () => {
    const html = statementHtml(rows, fiat)
    expect(html.indexOf('>USD<')).toBeLessThan(html.indexOf('>BSV<'))
    expect(html).toContain('−0.000184')
    expect(html).toContain('the exact one the blockchain records')
  })

  it('stays in bitcoin where a payment in the period has no figure in money', () => {
    const html = statementHtml([rows[0], { ...rows[1], worth: null }], fiat)
    expect(html.indexOf('>BSV<')).toBeLessThan(html.indexOf('>USD<'))
  })

  it('stays in bitcoin where there is no rate at all', () => {
    const html = statementHtml(rows, { ...fiat, currency: undefined })
    expect(html).not.toContain('$')
  })
})

describe('what it refuses to claim', () => {
  it('leaves the money column out entirely without a rate', () => {
    const html = statementHtml(rows, { ...ctx, currency: undefined })
    expect(html).not.toContain('$')
    expect(html).not.toContain('USD')
  })

  it('says when a figure is today’s rate rather than the payment’s own', () => {
    expect(statementHtml(rows, { ...ctx, worthIsToday: true })).toContain('today’s rate where it kept none')
    expect(statementHtml(rows, ctx)).toContain('the rate this phone recorded when each payment was made')
  })

  it('never lets a payment’s description write into the page', () => {
    const html = statementHtml([{ ...rows[0], description: '<script>alert(1)</script>' }], ctx)
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })
})
