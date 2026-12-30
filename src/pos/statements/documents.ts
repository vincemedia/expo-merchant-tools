import { copy } from '../../i18n/merchant'
import QRCode from 'qrcode'
import { escapeText } from '../print'
import { encodeCSV } from '../exports'
import { money } from '../store'
import {
  statementSummary,
  type Mode,
  bsv,
  iso,
  select,
  totals,
  type Filter,
  type Movement,
  type Report
} from './report'

function text(value: unknown) {
  return escapeText(String(value ?? 'Unavailable'))
}
function fiat(value: number | undefined, currency: string) {
  return value === undefined ? 'Unavailable' : money(value, currency) + ' ' + currency
}
function sat(amount?: number) {
  return amount === undefined ? 'Unavailable' : amount.toLocaleString('en-US') + ' sat'
}
export function walletRows(r: Report, rows: Movement[]) {
  return [
    [
      'Transaction ID',
      'Wallet UTC',
      'Paid UTC',
      'Shop date',
      'Direction',
      'Wallet status',
      'Comparison',
      'Wallet movement sat',
      'BSV',
      'Network fee sat',
      'Fee estimate reporting minor',
      'Receipt sat',
      'Reference',
      'Invoice',
      'Channel',
      'Location',
      'Order',
      'Payment ID',
      'Original minor',
      'Original currency',
      'Quote minor per BSV',
      'Quote source',
      'Quote UTC',
      'Reporting minor',
      'Reporting currency',
      'Method',
      'Rate minor per BSV',
      'Rate source',
      'Rate UTC',
      'Scope',
      'Network',
      'Owner',
      'Shop time zone',
      'Tax invoice',
      'Settlement',
      'Booked'
    ],
    ...rows.map(x => [
      x.txid,
      iso(x.walletAt),
      iso(x.paidAt),
      x.day,
      x.direction,
      x.status,
      x.issue,
      x.movement,
      x.movement === undefined ? '' : bsv(x.movement),
      x.fee,
      x.feeEstimate,
      x.receipt?.sats,
      x.receipt?.reference,
      x.receipt?.invoice,
      x.receipt?.channel,
      x.receipt?.location,
      x.receipt?.order,
      x.receipt?.paymentId,
      x.receipt?.amount,
      x.receipt?.currency,
      x.receipt?.rate,
      x.receipt?.source,
      iso(x.quoteAt),
      x.value,
      r.base.prefs.currency,
      x.method,
      x.rate,
      x.source,
      x.rateAt,
      r.base.scope,
      r.base.demo ? 'practice' : r.base.network,
      r.base.owner,
      r.base.zone,
      x.taxInvoice,
      x.settlement,
      x.booked
    ])
  ]
}
export function archiveText(r: Report) {
  const { base, books, rows, balances, conversions } = r
  const review = select(r, 'Needs review')
  const currency = base.prefs.currency
  return {
    'Wallet-transactions.csv': encodeCSV(walletRows(r, rows)),
    'Sales.csv': encodeCSV(paymentRows(r)),
    'Sale-lines.csv': encodeCSV(books.lines),
    'Refunds-and-credits.csv': encodeCSV([
      ['ID', 'UTC', 'Kind', 'Reference', 'Amount minor', 'Currency', 'Status or method', 'Transaction ID', 'Sale'],
      ...r.adjustments.map(x => [x.id, iso(x.at), x.kind, x.reference, x.amount, x.currency, x.status, x.txid, x.sale])
    ]),
    'Tax-summary.csv': encodeCSV(books.taxSummary),
    'Accounting-journal.csv': encodeCSV(books.journal),
    'Exchange-rates.csv': encodeCSV([
      ['Transaction ID', 'Shop day', 'Method', 'Currency', 'Minor per BSV', 'Source', 'Observed UTC', 'Value minor'],
      ...rows.flatMap(x => [
        ...(x.receipt
          ? [
              [
                x.txid,
                x.day,
                'Checkout',
                x.receipt.currency,
                x.receipt.rate,
                x.receipt.source,
                iso(x.quoteAt),
                x.receipt.amount
              ]
            ]
          : []),
        [x.txid, x.day, x.method, currency, x.rate, x.source, x.rateAt, x.value]
      ]),
      [
        '',
        balances.openingDay,
        'Opening',
        currency,
        balances.openingRate?.rateMinor,
        balances.openingRate?.source,
        balances.openingRate?.at,
        balances.openingEstimate
      ],
      [
        '',
        base.end,
        'Period end',
        currency,
        balances.closingRate?.rateMinor,
        balances.closingRate?.source,
        balances.closingRate?.at,
        balances.closingEstimate
      ]
    ]),
    'Settlements.csv': encodeCSV(conversionRows(r)),
    'Fees.csv': encodeCSV([
      ['Transaction ID', 'UTC', 'Kind', 'Reference', 'Network fee sat', 'Conversion fee minor', 'Currency'],
      ...rows
        .filter(x => x.direction === 'Out' || x.fee !== undefined)
        .map(x => [x.txid, iso(x.walletAt), 'Network', '', x.fee, '', '']),
      ...conversions.map(x => [x.txid, iso(x.at), 'Conversion', x.reference, '', x.fee, x.currency])
    ]),
    'Realised-gains.csv': encodeCSV([
      [
        'Transaction ID',
        'UTC',
        'Channel',
        'Reference',
        'Converted sat',
        'Currency',
        'Original basis minor',
        'Gross proceeds minor',
        'Fee minor',
        'Net proceeds minor',
        'Gain before fees minor',
        'Result after fees minor'
      ],
      ...conversions.map(x => [
        x.txid,
        iso(x.at),
        x.channel,
        x.reference,
        x.sats,
        x.currency,
        x.basis,
        x.gross,
        x.fee,
        x.net,
        x.gross - x.basis,
        x.gain
      ])
    ]),
    'Reconciliation-issues.csv': encodeCSV([
      ['Transaction ID', 'Comparison', 'Valuation', 'Wallet UTC', 'Reference'],
      ...review.map(x => [x.txid, x.issue, x.method, iso(x.walletAt), x.receipt?.reference]),
      ...r.undated.filter(() => base.period !== 'All time').map(id => [id, 'Undated, outside totals', '', '', '']),
      ...(balances.reason ? [['', balances.reason, '', '', '']] : [])
    ]),
    'Accounting-data.json': JSON.stringify({ version: 1, ...r }, null, 2),
    'README.txt': [
      base.name,
      base.demo ? 'PRACTICE ONLY' : base.network,
      base.scope,
      base.start + ' through ' + base.end + ' in ' + base.zone,
      base.generated,
      'Private financial records. Share securely. Blank values are unknown or inapplicable. Money uses hundredths of the named currency. One BSV equals 100000000 sat.',
      'Import the journal once. It covers standalone books only. Sale lines and tax include credits. External POS and web orders appear in Sales for comparison only. Refund requests are not payments or posted credits.',
      'Wallet dates use action creation time, falling back to receipt posting time for period selection only. Undated rows are shown under All time. Wallet totals count completed and unproven movements. Observed balances are current. Opening and closing are reconstructed for the whole wallet only when movements tie.',
      'Reporting values use the original BSV portion when matched in that currency, otherwise a supplied shop-day estimate. Missing rates are never filled with current prices. Exchange rate rows are evidence, not additional sales.',
      'Settlement, fee and gain files describe the same conversions on their conversion date. Result equals net proceeds less allocated original basis. Do not deduct fees twice. Wallet fees are informational. Review outgoing activity and unmatched transfers separately.',
      'Transaction detail can include related events outside the period. Period tables use each event’s own date.'
    ].join('\n')
  }
}

const css =
  '@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;color:#151c2d;font:13px/1.35 -apple-system,Arial,sans-serif;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;-webkit-print-color-adjust:exact}section{padding:34px 42px;page-break-after:always}section:last-child{page-break-after:auto}header,footer,.pair{display:flex;align-items:center;justify-content:space-between;gap:14px}header{border-top:5px solid #f6bd31;padding-top:15px}img{width:44px;height:44px;border-radius:12px;object-fit:contain}header strong{flex:1;font-size:17px}small,footer{color:#546174;font-size:11px}h1{font-size:29px;letter-spacing:-.7px;margin:20px 0 0}h2{font-size:17px;margin:20px 0 5px}p{margin:6px 0 12px}.card{background:#f1f4f8;border-radius:15px;padding:14px 18px;margin:12px 0}b{font-size:15px}.pair{padding:6px 0;border-bottom:1px solid #e1e6eb;break-inside:avoid}.pair span{max-width:70%;text-align:right}footer{margin-top:20px}code{font:11px monospace}table{width:100%;border-collapse:collapse;table-layout:fixed}td,th{padding:7px 5px;border-bottom:1px solid #e1e6eb;vertical-align:top;text-align:left}th{font-size:10px;text-transform:uppercase}tr{break-inside:avoid}td:last-child,th:last-child{text-align:right}svg{width:116px;height:116px;flex-shrink:0}@media print and (max-width:640px){body{font-size:11px}section{padding:22px}td,th{padding:5px 3px}code,small{font-size:9px}.pair{padding:4px 0}}'
function pair(k: string, v: unknown) {
  return '<div class="pair">' + text(k) + '<span>' + text(v) + '</span></div>'
}
function page(r: Report, title: string, parts: string[], logo?: string) {
  const a = r.base
  const brand = logo && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(logo) ? '<img alt="" src="' + logo + '">' : ''
  return (
    '<!doctype html><html><head><meta charset="utf-8"><style>' +
    css +
    '</style></head><body>' +
    parts
      .map(
        (body, i) =>
          '<section><header>' +
          brand +
          '<strong>' +
          text(a.name) +
          '</strong>' +
          text(a.demo ? 'PRACTICE' : a.network === 'main' ? 'MAINNET' : 'TESTNET') +
          ' · ' +
          text(a.scope) +
          '</header><h1>' +
          text(title) +
          '</h1><p>' +
          text(a.period === 'All time' ? 'All time through ' + a.end : a.start + ' to ' + a.end) +
          ' · ' +
          text(a.zone) +
          '</p><small>Owner · ' +
          text(a.owner) +
          '</small>' +
          (i === 0
            ? '<br><small>' + text([a.legalName, a.address, a.registration].filter(Boolean).join(' · ')) + '</small>'
            : '') +
          body +
          '<footer>Merchant Tools · ' +
          text(a.generated) +
          '<span>' +
          (i + 1) +
          ' / ' +
          parts.length +
          '</span></footer></section>'
      )
      .join('') +
    '</body></html>'
  )
}
function balance(r: Report) {
  const b = r.balances
  return (
    '<div class="card"><b>' +
    text(copy('pdfWholeWallet')) +
    '</b>' +
    pair('Opening', sat(b.opening) + (b.opening !== undefined ? ' · ' + bsv(b.opening) + ' BSV' : '')) +
    (b.openingRate ? pair('Opening estimate', fiat(b.openingEstimate, r.base.prefs.currency)) : '') +
    pair('Closing', sat(b.closing) + (b.closing !== undefined ? ' · ' + bsv(b.closing) + ' BSV' : '')) +
    (b.reason
      ? '<p>' + text(b.reason) + '</p>'
      : pair('Closing estimate', fiat(b.closingEstimate, r.base.prefs.currency)) +
        (b.closingRate ? pair('Observation', b.closingRate.source + ' · ' + b.closingRate.at) : '')) +
    '</div>'
  )
}
export function summaryHTML(r: Report, logo?: string) {
  const b = r.books,
    m = (v: number) => fiat(v, b.currency)
  const external = r.sales.filter(x => x.channel !== 'standalone')
  const conversions = new Map<string, number>()
  for (const x of r.conversions) conversions.set(x.currency, (conversions.get(x.currency) ?? 0) + x.gain)
  return page(
    r,
    'Financial summary',
    [
      '<h2>' +
        text(copy('pdfStandaloneBooks')) +
        '</h2>' +
        pair('Gross sales', m(b.gross)) +
        pair('Posted credits', m(b.credits)) +
        pair('Sales after credits', m(b.total)) +
        pair('Net revenue', m(b.net)) +
        pair('Tax', m(b.tax)) +
        pair('Tips outside tax', m(b.tips)) +
        pair('External payments excluded from books', external.length) +
        balance(r) +
        '<h2>' +
        text(copy('pdfConversionChannels')) +
        '</h2>' +
        pair('Recorded conversions', r.conversions.length) +
        [...conversions].map(([c, v]) => pair('Result after fees', fiat(v, c))).join('') +
        '<p>' +
        text(copy('pdfConversionHint')) +
        '</p>' +
        pair('Wallet rows to review', select(r, 'Needs review').length) +
        pair('Undated wallet rows', r.undated.length)
    ],
    logo
  )
}
export function walletHTML(r: Report, filter: Filter, logo?: string) {
  const rows = select(r, filter),
    t = totals(rows),
    c = r.base.prefs.currency
  const pages = [
    '<h2>' +
      text(filter) +
      ' · ' +
      rows.length +
      ' entries</h2>' +
      balance(r) +
      pair('Incoming', sat(t.incoming)) +
      pair('Outgoing', sat(t.outgoing)) +
      pair('Known network fees · ' + t.knownFees + ' rows', sat(t.fees)) +
      pair('Original payments', fiat(t.original, c)) +
      pair('Daily estimates, signed', fiat(t.estimates, c)) +
      pair('Missing values', t.missing) +
      pair('Undated across wallet', r.undated.length) +
      '<p>' +
      text(copy('pdfWalletTiming')) +
      '</p>'
  ]
  for (let i = 0; i < rows.length; i += 7) {
    pages.push(
      '<h2>' +
        text(filter) +
        ' · ' +
        (i + 1) +
        ' to ' +
        Math.min(rows.length, i + 7) +
        '</h2><table><tr><th style="width:24%">' +
        text(copy('pdfTimeUTC')) +
        '</th><th style="width:42%">' +
        text(copy('pdfReferenceStatus')) +
        '</th><th>Movement / ' +
        text(c) +
        '</th></tr>' +
        rows
          .slice(i, i + 7)
          .map(
            x =>
              '<tr><td>' +
              text(iso(x.at).replace('T', ' ').slice(0, 19) || 'Undated') +
              '<br><small>' +
              text(x.walletAt ? 'Wallet' : x.paidAt ? 'Receipt' : 'Unknown') +
              '</small></td><td>' +
              text(x.receipt?.reference?.slice(0, 26) ?? x.direction) +
              ' · ' +
              text(x.issue) +
              '<br><code>' +
              text(x.txid) +
              '</code><br><small>' +
              text(x.status ?? 'Unverified') +
              '</small></td><td>' +
              text(x.movement === undefined ? 'Unavailable' : bsv(x.movement) + ' BSV') +
              '<br>' +
              text(fiat(x.value, c)) +
              '<br><small>' +
              text(x.method + (x.fee !== undefined ? ' · fee ' + sat(x.fee) : '')) +
              '</small></td></tr>'
          )
          .join('') +
        '</table>'
    )
  }
  return page(r, 'Wallet statement', pages, logo)
}
export async function transactionHTML(r: Report, x: Movement, logo?: string) {
  const a = x.receipt,
    c = r.base.prefs.currency
  const url =
    !r.base.demo && /^[a-f0-9]{64}$/.test(x.txid)
      ? 'https://' + (r.base.network === 'test' ? 'test.' : '') + 'whatsonchain.com/tx/' + x.txid
      : ''
  const qr = url ? await QRCode.toString(url, { type: 'svg', margin: 4 }) : ''
  const pages = [
    '<div class="card"><b>' +
      text(x.direction) +
      ' · ' +
      text(sat(x.movement)) +
      '</b>' +
      pair('BSV', x.movement === undefined ? undefined : bsv(x.movement)) +
      pair('Network fee', sat(x.fee) + (x.feeEstimate !== undefined ? ' · ≈ ' + fiat(x.feeEstimate, c) : '')) +
      pair('Status', (x.status || 'Unknown') + ' · ' + x.issue) +
      '</div>' +
      pair('Wallet UTC', iso(x.walletAt) || undefined) +
      pair('Paid UTC', iso(x.paidAt) || undefined) +
      pair('Receipt / channel', a ? a.reference + ' · ' + a.channel : undefined) +
      pair('Invoice', a?.invoice) +
      pair('Tax invoice', x.taxInvoice) +
      pair('Receipt amount', sat(a?.sats)) +
      pair('BSV portion', a?.currency ? fiat(a.amount, a.currency) : undefined) +
      pair('Checkout per BSV', a?.currency ? fiat(a.rate, a.currency) : undefined) +
      pair('Quote source', a?.source) +
      pair('Quote UTC', iso(x.quoteAt) || undefined) +
      pair(x.method, fiat(x.value, c)) +
      (x.method === 'Daily estimate' ? pair('Daily rate', fiat(x.rate, c) + ' · ' + x.source + ' · ' + x.rateAt) : '') +
      '<div class="pair"><code>' +
      text(x.txid) +
      (url ? '<br>Scan to view on WhatsOnChain' : '') +
      '</code>' +
      qr +
      '</div>' +
      pair('Settlement', x.settlement) +
      pair('Refunds or credits / conversions', x.adjustments.length + ' / ' + x.conversions.length)
  ]
  const links = [
    ...x.adjustments.map(e =>
      pair(e.kind + ' · ' + iso(e.at), e.reference + ' · ' + e.status + ' · ' + fiat(e.amount, e.currency))
    ),
    ...x.conversions.map(e =>
      pair(
        'Conversion · ' + iso(e.at),
        e.reference +
          ' · ' +
          sat(e.sats) +
          ' · net ' +
          fiat(e.net, e.currency) +
          ' · fee ' +
          fiat(e.fee, e.currency) +
          ' · result ' +
          fiat(e.gain, e.currency)
      )
    )
  ]
  for (let i = 0; i < links.length; i += 7)
    pages.push(
      '<h2>' +
        text(copy('pdfAllRelated')) +
        '</h2><code>' +
        text(x.txid) +
        '</code>' +
        links.slice(i, i + 7).join('') +
        '<p>' +
        text(copy('pdfRefundHint')) +
        '</p>'
    )
  return page(r, 'Transaction statement', pages, logo)
}

function paymentRows(r: Report) {
  return [
    [
      'Sale or order',
      'Receipt',
      'UTC',
      'Channel',
      'Tender',
      'Total minor',
      'Cash applied minor',
      'Currency',
      'Transaction ID',
      'Invoice',
      'BSV portion minor',
      'Satoshis',
      'Quote minor per BSV',
      'Source'
    ],
    ...r.sales.map(x => [
      x.id,
      x.receipt,
      iso(x.at),
      x.channel,
      x.tender,
      x.total,
      x.cash,
      x.currency,
      x.txid,
      x.invoice,
      x.tender === 'BSV' && x.total !== undefined ? x.total - x.cash : '',
      x.sats,
      x.rate,
      x.source
    ])
  ]
}
function conversionRows(r: Report) {
  return [
    [
      'Transaction ID',
      'UTC',
      'Channel',
      'Reference',
      'Converted sat',
      'Currency',
      'Original basis minor',
      'Gross minor',
      'Gain before fees minor',
      'Fee minor',
      'Net minor',
      'Result after fees minor'
    ],
    ...r.conversions.map(x => [
      x.txid,
      iso(x.at),
      x.channel,
      x.reference,
      x.sats,
      x.currency,
      x.basis,
      x.gross,
      x.gross - x.basis,
      x.fee,
      x.net,
      x.gain
    ])
  ]
}
export function otherReport(r: Report, mode: Exclude<Mode, 'Wallet'>, format: 'pdf' | 'csv' | 'json', logo?: string) {
  if (format === 'csv')
    return encodeCSV(
      mode === 'Payments' ? paymentRows(r) : mode === 'Settlements' ? conversionRows(r) : r.books.journal
    )
  if (format === 'json')
    return JSON.stringify(
      {
        version: 1,
        ...(mode === 'Accountant'
          ? r
          : {
              base: r.base,
              mode,
              totals: statementSummary(r, mode),
              rows: mode === 'Payments' ? r.sales : r.conversions
            })
      },
      null,
      2
    )
  if (mode === 'Accountant') return summaryHTML(r, logo)
  const pages = [
    '<h2>' +
      text(mode) +
      ' · ' +
      (mode === 'Payments' ? r.sales : r.conversions).length +
      '</h2>' +
      statementSummary(r, mode)
        .map(x => pair(x.label, fiat(x.amount, x.currency)))
        .join('') +
      '<p>' +
      text(copy(mode === 'Payments' ? 'paymentScope' : 'conversionScope')) +
      '</p>'
  ]
  const lines =
    mode === 'Payments'
      ? r.sales.map(x =>
          pair(
            iso(x.at) + ' · ' + x.channel,
            (x.receipt || x.id) +
              ' · ' +
              x.tender +
              ' · ' +
              fiat(x.total, x.currency || r.books.currency) +
              (x.sats ? ' · ' + sat(x.sats) : '')
          )
        )
      : r.conversions.map(x =>
          pair(
            iso(x.at) + ' · ' + x.channel,
            x.reference +
              ' · ' +
              sat(x.sats) +
              ' · ' +
              x.currency +
              ' · basis ' +
              fiat(x.basis, x.currency) +
              ' · gross ' +
              fiat(x.gross, x.currency) +
              ' · fee ' +
              fiat(x.fee, x.currency) +
              ' · net ' +
              fiat(x.net, x.currency) +
              ' · result ' +
              fiat(x.gain, x.currency)
          )
        )
  for (let i = 0; i < lines.length; i += 7) pages.push(lines.slice(i, i + 7).join(''))
  return page(r, mode === 'Payments' ? 'Payment statement' : 'Settlement statement', pages, logo)
}
