import { test } from 'node:test'
import assert from 'node:assert/strict'
import { strFromU8, unzipSync } from 'fflate'
import { apply, defaults, fresh, empty, menu, type Action } from '../src/pos/store'
import { mergePayments, reconcileWallet, tillReceipts, type Entry } from '../src/pos/receiving'
import { dates, dailyRates, settings, parseRates, convert } from '../src/pos/statements/rates'
import { report, select, totals, localSnapshot, type Snapshot } from '../src/pos/statements/report'
import { summaryHTML, transactionHTML, walletHTML, archiveText } from '../src/pos/statements/documents'
import { accountantZip } from '../src/pos/statements/archive'

const now = Date.parse('2026-04-12T08:30:00Z'),
  at = Date.parse('2026-03-30T09:30:00Z')
const prefs = settings.parse({ currency: 'EUR', fiscalMonth: 4, fiscalDay: 6 })
const options = {
  network: 'test',
  owner: 'merchant',
  demo: false,
  period: 'Last month' as const,
  prefs,
  rates: dailyRates([]),
  now
}
const txid = 'f'.repeat(64)
function fixture() {
  let s = fresh(
      { ...defaults, zone: 'Europe/Amsterdam', name: 'A & B <Cafe>', legalName: 'Shop', address: 'Street' },
      true
    ),
    i = 0
  function send(action: Action, time = at) {
    s = apply(s, 'owner', 'owner', { id: String(++i), action }, time)
  }
  send({ type: 'open', float: 0 })
  send({
    type: 'checkout',
    basket: {
      ...empty(),
      lines: [
        { ...menu[0], qty: 2 },
        { ...menu[1], qty: 1 }
      ]
    },
    tender: 'BSV',
    cash: 280,
    invoice: 'one',
    quote: { expires: at + 10, rate: 5000, source: 'feed/' + (at - 1000) + '/id' }
  })
  send({ type: 'accept', sale: '2', txid })
  send({ type: 'invoice', sale: '2', buyer: 'Sensitive customer', address: 'Private street' })
  const sats = s.sales[0].sats
  send({ type: 'disposal', sale: '2', reference: 'external', sats, proceeds: 900, fee: 10 }, now)
  const actions: Entry[] = [
    { txid, sats, at, status: 'completed', outgoing: false },
    { txid: 'a'.repeat(64), at: Date.UTC(2026, 1, 1), sats: 500, status: 'completed', outgoing: false },
    { txid: 'b'.repeat(64), at: now, sats: 200, status: 'completed', outgoing: true, fee: 3 }
  ]
  const snapshot: Snapshot = {
    rows: reconcileWallet(actions, tillReceipts(s)),
    balance: { at: now, sats: sats + 300 },
    refunds: [],
    scope: 'Gateway'
  }
  return { s, snapshot, sats, actions }
}
test('fiscal windows use local calendar days, including leap years, Monday weeks and partial financial years', () => {
  assert.deepEqual(dates('2024-03-01', 'Last month', prefs), ['2024-02-01', '2024-02-29'])
  assert.deepEqual(dates('2026-01-01', 'This week', prefs), ['2025-12-29', '2026-01-01'])
  assert.deepEqual(dates('2026-04-05', 'This financial year', prefs), ['2025-04-06', '2026-04-05'])
  assert.deepEqual(dates('2026-04-06', 'Previous financial year', prefs), ['2025-04-06', '2026-04-05'])
  assert.deepEqual(dates('2026-08-03', 'This quarter', prefs), ['2026-07-01', '2026-08-03'])
  assert.throws(() => dates('2026-11-02', 'Custom', prefs, '2026-02-29', '2026-11-02'))
  assert.throws(() => settings.parse({ ...prefs, fiscalMonth: 2, fiscalDay: 29 }))
})
test('statement preserves split checkout, quote, document and disposal basis without posting the conversion twice', () => {
  const { s, snapshot, sats } = fixture()
  const r = report(s, snapshot, options)
  assert.equal(r.rows.length, 1)
  assert.equal(r.rows[0].value, 800)
  assert.equal(r.rows[0].quoteAt, at - 1000)
  assert.equal(r.rows[0].taxInvoice, 'I-000002')
  assert.equal(r.books.gross, 1080)
  assert.equal(r.balances.opening, 500)
  assert.equal(r.balances.closing, 500 + sats)
  assert.equal(r.conversions.length, 0)
  const april = report(s, snapshot, { ...options, period: 'This month' })
  assert.deepEqual(
    april.conversions.map(c => [c.basis, c.net, c.gain]),
    [[800, 890, 90]]
  )
  assert.equal(april.books.gross, 0)
  assert.equal(totals(select(april, 'Outgoing')).outgoing, 200)
  assert.equal(totals(april.rows).fees, 3)
  assert.equal(april.balances.closing, sats + 300)
  assert.equal(JSON.stringify(r).includes('Sensitive customer'), false)
})
test('missing history never uses a fresh quote and signed balances must tie to the entire dated history', () => {
  const { s, snapshot, sats } = fixture()
  const gbp = { ...options, prefs: { ...prefs, currency: 'GBP' as const } }
  assert.equal(report(s, snapshot, gbp).rows[0].value, undefined)
  const a = { currency: 'GBP' as const, rateMinor: 4000, source: 'daily', at: '2026-03-29T22:30:00Z' }
  const rates = dailyRates([a, { ...a, at: '2026-03-31T12:00:00Z' }], s.config.zone, now)
  const r = report(s, snapshot, { ...gbp, rates })
  assert.equal(r.rows[0].value, 640)
  assert.equal(r.rows[0].receipt?.amount, 800)
  assert.equal(r.balances.closingEstimate, convert(sats + 500, 4000))
  assert.throws(() => dailyRates([a, a]))
  assert.throws(() => parseRates('[{"rateMinor":0}]'))
  assert.equal(convert(-50000000, 3), -2)
  snapshot.balance!.sats++
  assert.equal(report(s, snapshot, options).balances.opening, undefined)
  snapshot.balance!.sats--
  delete snapshot.rows.find(x => x.txid.startsWith('a'))!.wallet!.at
  assert.equal(report(s, snapshot, options).balances.closing, undefined)
  assert.equal(report(s, snapshot, options).undated.length, 1)
  assert.equal(report(s, snapshot, { ...options, period: 'All time' }).rows.length, 3)
})
test('terminal joins once, hosted conversions keep their own currency and requests are separate from credits', () => {
  const { s, snapshot } = fixture()
  const p = {
    id: 'terminal',
    mode: 'terminal' as const,
    amount: 500,
    sats: 10000,
    currency: 'USD',
    status: 'accepted' as const,
    externalOrderId: 'reg',
    locationId: 'shop',
    updatedAt: at,
    txid: 'c'.repeat(64)
  }
  const h = {
    ...p,
    id: 'web',
    mode: 'hosted' as const,
    txid: 'd'.repeat(64),
    externalOrderId: '=bad',
    settlement: {
      txid: 'd'.repeat(64),
      currency: 'USD',
      paymentId: 'web',
      reference: 's1',
      sats: 10000,
      at,
      gross: 520,
      net: 515,
      fee: 5
    }
  }
  const records = mergePayments(
    [{ txid: p.txid, sats: 10000, reference: 'reg', at, amount: 500, currency: 'USD', channel: 'terminal' }],
    [p, h]
  )
  assert.equal(records.length, 2)
  assert.throws(() => mergePayments([], [p, p]))
  snapshot.rows.push(...reconcileWallet([], records))
  snapshot.refunds.push({
    id: 'refund',
    paymentId: h.id,
    txid: h.txid,
    amount: 500,
    currency: h.currency,
    status: 'approved',
    externalRefundId: 'external',
    externalOrderId: '=bad',
    locationId: 'shop',
    reason: 'private',
    createdAt: at
  })
  const r = report(s, snapshot, options)
  assert.equal(r.sales.length, 3)
  assert.equal(r.books.gross, 1080)
  assert.equal(r.books.credits, 0)
  assert.equal(r.adjustments[0].status, 'approved')
  assert.equal(r.conversions[0].gain, 15)
  assert.match(archiveText(r)['Sales.csv'], /'=bad/)
  assert.equal(r.rows.find(x => x.txid === h.txid)?.value, undefined)
})
test('PDF pages, QR, CSV and zipped JSON share the same model with clear practice and unavailable states', async () => {
  const { s, snapshot } = fixture()
  const r = report(s, snapshot, options)
  const single = await transactionHTML(r, r.rows[0])
  assert.match(single, /<svg/)
  assert.match(single, /A &amp; B &lt;Cafe&gt;/)
  assert.match(single, /I-000002/)
  assert.match(single, /external/)
  assert.doesNotMatch(single, /Private street/)
  const practice = report(s, localSnapshot(s, true), { ...options, demo: true })
  assert.doesNotMatch(await transactionHTML(practice, practice.rows[0]), /<svg/)
  assert.match(summaryHTML(practice), /PRACTICE/)
  assert.equal(report(s, localSnapshot(s, false), options).rows[0].issue, 'Wallet not checked')
  const bytes = new Uint8Array([37, 80, 68, 70])
  const zip = unzipSync(accountantZip(r, bytes, bytes))
  assert.equal(Object.keys(zip).length, 15)
  assert.deepEqual(zip['Wallet-statement.pdf'], bytes)
  const archived = JSON.parse(strFromU8(zip['Accounting-data.json']))
  assert.equal(archived.rows[0].value, r.rows[0].value)
  assert.match(strFromU8(zip['Wallet-transactions.csv']), /"800","EUR","5000"/)
  assert.equal(
    (walletHTML({ ...r, rows: Array(15).fill(r.rows[0]) }, 'All activity').match(/<section>/g) || []).length,
    4
  )
})

import { otherReport, walletRows } from '../src/pos/statements/documents'
import { statementSummary } from '../src/pos/statements/report'
test('separate reports use the same period and distinguish gross gain from net proceeds', () => {
  const { s, snapshot } = fixture()
  const r = report(s, snapshot, { ...options, period: 'All time' })
  assert.equal(JSON.parse(otherReport(r, 'Payments', 'json')).rows[0].cash, 280)
  assert.match(otherReport(r, 'Payments', 'pdf'), /R-000001/)
  assert.match(otherReport(r, 'Payments', 'csv'), /"280","EUR"/)
  assert.equal(otherReport(r, 'Accountant', 'csv'), archiveText(r)['Accounting-journal.csv'])
  assert.equal(otherReport(r, 'Settlements', 'csv'), archiveText(r)['Settlements.csv'])
  assert.equal(statementSummary(r, 'Settlements').find(x => x.label === 'Gain before fees')?.amount, 100)
  assert.match(otherReport(r, 'Settlements', 'pdf'), /890|8\.90/)
  assert.equal(new Set(walletRows(r, r.rows).map(row => row.length)).size, 1)
})

import { historicalPrices } from '../server/rates'
test('optional history provider receives dates and currency only and rejects misdated or cross-currency observations', async t => {
  const old = process.env.HISTORICAL_RATE_URL
  t.after(() => {
    if (old) process.env.HISTORICAL_RATE_URL = old
    else delete process.env.HISTORICAL_RATE_URL
  })
  process.env.HISTORICAL_RATE_URL = 'https://ledger.example/daily'
  const q = { from: '2025-03-01', to: '2025-03-31', currency: 'GBP', zone: 'Europe/London' }
  t.mock.method(globalThis, 'fetch', async (url: URL) => {
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      ...q,
      currency: url.searchParams.get('currency'),
      to: url.searchParams.get('to')
    })
    return Response.json([{ currency: 'GBP', source: 'Ledger', rateMinor: 5000, at: '2025-03-31T12:00:00Z' }])
  })
  assert.equal((await historicalPrices(q))[0].rateMinor, 5000)
  await assert.rejects(historicalPrices({ ...q, currency: 'EUR' }), /currency/)
  await assert.rejects(historicalPrices({ ...q, to: '2025-03-30' }), /dates/)
  await assert.rejects(historicalPrices({ ...q, txid }))
})
