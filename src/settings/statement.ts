// This wallet's payments over a period, as a statement to file or hand to an
// accountant (src/settings/useExport.ts, src/settings/ExportSheet.tsx). The
// same chrome as a single payment's receipt (src/print/pdfDoc.ts,
// src/activity/receipt.ts), and the same rules.
//
// What a bank's statement has and a list of transactions doesn't: whose
// account it is, what period it covers, what came in and what went out over
// that period, and a balance. What a bank's statement cannot have: every line
// pointing at a public record anyone can check, which is why each payment
// carries its whole transaction id rather than a shortened one. A statement
// that makes you open the app to find out what a row refers to has failed at
// the one thing it is for.
//
// The other side is named or identified, never both: a contact's name is what
// reconciles a row, and for anyone the wallet has no name for, their whole key
// or address stands in its place. Printing both would put two 66-character
// keys on most rows of the page and halve what fits on a sheet, to say twice
// what the transaction id already points at.
//
// Pure, so the whole document can be rendered in a test
// (__tests__/statement.test.ts) and looked at in a browser.
import { escapeHtml as esc } from '../ui/sharePdf'
import { formatSatsExact } from '../ui/moneyFormat'
import { bsvFigure } from '../activity/format'
import { chip, dayDate, INK, moneyFigure, MUTED, pdfFooter, pdfHeader, pdfPage, RULE, shortDate } from '../print/pdfDoc'
import { parseDay } from '../ui/days'
import { PERIODS, TYPES, type ExportChoice } from './exportSelect'
import { appT } from '../i18n'

export interface StatementRow {
  at?: string
  description: string
  /** the other side, as this wallet knows them */
  who?: string
  /** and whole: their identity key or address */
  whoId?: string
  /** signed satoshis: what the payment did to this wallet's balance */
  sats: number
  incoming: boolean
  statusText: string
  pending: boolean
  txid?: string
  /** what the network charged, where this wallet paid it */
  fee?: number
  /** what it was worth in money, at the rate the foot of the page names */
  worth?: number | null
}

export interface StatementContext {
  choice: ExportChoice
  /** the wallet this is a statement of */
  mine?: { name?: string; identityKey?: string }
  /** the currency the money column is written in; no column without one */
  currency?: string
  /**
   * Which of the two the page leads with (src/state/exportAmounts.ts). Money
   * needs a currency and a rate for every payment; without them this falls
   * back to bitcoin.
   */
  amounts?: 'fiat' | 'coin'
  /** the balance in that money, which the caller converts at today's rate */
  balanceWorth?: number | null
  /** the worths are today's rate, not each payment's own: it has to be said */
  worthIsToday?: boolean
  /** this wallet's balance as it stands, in satoshis */
  balance?: number | null
  network?: 'main' | 'test'
  locale?: string
  madeAt?: Date
  denomination?: 'bsv' | 'sats'
  /** Nunito as @font-face rules (src/ui/printFonts.ts); the page falls back without it */
  fonts?: string
}

const CSS = `
body{font-size:9.5px}
.meta{display:flex;gap:22px;padding:16px 0 17px;border-bottom:1px solid ${RULE}}
.meta>div{flex:1}
.meta b{display:block;font-size:8.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${MUTED};margin-bottom:4px}
.meta .big{font-size:12px;font-weight:800}
.meta .id{font-family:'SF Mono',Menlo,monospace;font-size:8.5px;color:${MUTED};word-break:break-all;line-height:1.5}
.meta .sub{color:${MUTED}}
.sum{display:flex;margin:16px 0 19px}
.sum>div{flex:1;padding:11px 13px}
.sum>div+div{border-left:1px solid ${RULE}}
.sum b{display:block;font-size:9px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${MUTED};margin-bottom:3px}
.sum span{font-size:14px;font-weight:900;letter-spacing:-.4px;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse}
/* hints, not a fixed layout: the columns still give way to a long name */
.c-day{width:8%}.c-what{width:31%}.c-who{width:23%}.c-amt{width:14%}.c-money{width:12%}.c-status{width:12%}
.chip{font-size:8px;padding:2px 7px}
th{text-align:left;font-size:8.5px;font-weight:800;text-transform:uppercase;letter-spacing:.1em;color:${MUTED};border-bottom:1.4px solid ${INK};padding:0 5px 6px}
thead{display:table-header-group}
tr{break-inside:avoid;page-break-inside:avoid}
td{padding:7px 5px;border-bottom:0.9px dotted ${INK}4d;vertical-align:top}
.r{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.day{white-space:nowrap;color:${MUTED}}
.second{color:${MUTED}}
.what{word-break:break-word}
.who{word-break:break-all}
.sub{display:block;color:${MUTED};font-size:8px;margin-top:2px}
.id{display:block;font-family:'SF Mono',Menlo,monospace;font-size:8px;color:${MUTED};word-break:break-all;margin-top:2px;line-height:1.35}
.net{display:flex;justify-content:flex-end;align-items:baseline;gap:26px;padding:11px 7px 10px;font-weight:900;font-variant-numeric:tabular-nums;border-top:1.4px solid ${INK};border-bottom:1px solid ${RULE}}
.net span:first-child{font-weight:800;font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
.net span:last-child{font-size:12.5px}
.says td{padding:0 5px 7px;font-size:8.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:${MUTED};border:none}
tfoot .foot td{border:none;border-top:1px solid ${RULE};padding:6px 5px 0;font-size:8px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${MUTED}}
`

/** The period as the sheet named it, written out. */
export function periodLabel(c: ExportChoice, locale?: string): string {
  if (c.period !== 'custom') return PERIODS.find(p => p.id === c.period)?.label ?? ''
  // days picked on a calendar are this phone's own days, not UTC ones
  const from = c.from ? dayDate(parseDay(c.from), locale) : appT('prefs.statement.theStart')
  const to = c.to || c.from
  return appT('prefs.statement.range', { from, to: to ? dayDate(parseDay(to), locale) : appT('prefs.statement.today') })
}

export function statementHtml(rows: StatementRow[], c: StatementContext): string {
  const sats = c.denomination === 'sats'
  const figure = (n: number) => (sats ? formatSatsExact(n) : bsvFigure(Math.abs(n)))
  const signed = (n: number) => `${n < 0 ? '−' : '+'}${figure(n)}`
  // the sign written as the amounts are, rather than the locale's own minus
  const money = (n: number) =>
    c.currency ? `${n < 0 ? '−' : '+'}${moneyFigure(Math.abs(n), c.currency, c.locale)}` : ''
  const inSats = rows.filter(r => r.sats > 0).reduce((s, r) => s + r.sats, 0)
  const outSats = rows.filter(r => r.sats < 0).reduce((s, r) => s + r.sats, 0)
  const unit = sats ? 'sats' : 'BSV'
  const worths = !!c.currency && rows.some(r => typeof r.worth === 'number')
  // money leads only where every payment here has a figure in it: a leading
  // column with holes in it would be read as nothing having moved
  const lead = c.amounts === 'fiat' && worths && rows.every(r => typeof r.worth === 'number')
  const worthOf = (keep: (n: number) => boolean) =>
    rows.filter(r => keep(r.sats)).reduce((n, r) => n + (r.worth ?? 0), 0)
  const inWorth = worthOf(n => n > 0)
  const outWorth = worthOf(n => n < 0)
  /** a total, in whichever currency the page leads with */
  const total = (satsTotal: number, moneyTotal: number) => (lead ? money(moneyTotal) : signed(satsTotal))
  const made = (c.madeAt ?? new Date()).toISOString()

  const body = `
${pdfHeader(appT('prefs.statement.kind'), periodLabel(c.choice, c.locale))}
<div class="meta">
  <div><b>${appT('prefs.statement.wallet')}</b>${c.mine?.name ? `<div class="big">${esc(c.mine.name)}</div>` : ''}${c.mine?.identityKey ? `<div class="id">${esc(c.mine.identityKey)}</div>` : ''}</div>
  <div><b>${appT('prefs.statement.period')}</b>${esc(periodLabel(c.choice, c.locale))}<div class="sub">${esc(TYPES.find(t => t.id === c.choice.type)?.label ?? '')} · ${appT('prefs.statement.paymentCount', { count: rows.length })}</div></div>
  <div><b>${appT('prefs.statement.network')}</b>${appT(c.network === 'test' ? 'prefs.statement.networkTest' : 'prefs.statement.networkMain')}<div class="sub">${esc(appT('prefs.statement.made', { date: dayDate(made, c.locale) }))}</div></div>
</div>
<div class="sum panel">
  <div><b>${appT('prefs.statement.received')}</b><span class="in">${esc(total(inSats, inWorth))}</span></div>
  <div><b>${appT('prefs.statement.sent')}</b><span>${esc(total(outSats, outWorth))}</span></div>
  <div><b>${appT('prefs.statement.net')}</b><span>${esc(total(inSats + outSats, inWorth + outWorth))}</span></div>
  ${
    typeof c.balance === 'number'
      ? `<div><b>${appT('prefs.statement.balanceToday')}</b><span>${esc(lead && typeof c.balanceWorth === 'number' ? moneyFigure(c.balanceWorth, c.currency ?? '', c.locale) : figure(c.balance))}</span></div>`
      : ''
  }
</div>
<table>
  <thead>
  <tr class="says"><td colspan="${worths ? 6 : 5}">${esc(appT('prefs.statement.running', { wallet: c.mine?.name ?? appT('prefs.statement.thisWallet'), period: periodLabel(c.choice, c.locale) }))}</td></tr>
  <tr><th class="c-day">${appT('prefs.statement.columnDate')}</th><th class="c-what">${appT('prefs.statement.columnPayment')}</th><th class="c-who">${appT('prefs.statement.columnCounterparty')}</th>${
    lead
      ? `<th class="c-amt r">${esc(c.currency ?? '')}</th><th class="c-money r">${esc(unit)}</th>`
      : `<th class="c-amt r">${esc(unit)}</th>${worths ? `<th class="c-money r">${esc(c.currency ?? '')}</th>` : ''}`
  }<th class="c-status">${appT('prefs.statement.columnStatus')}</th></tr></thead>
  <tfoot><tr class="foot"><td colspan="${worths ? 6 : 5}">BSV Wallet · bsvwallet.app</td></tr></tfoot>
  <tbody>${rows
    .map(
      r => `<tr>
    <td class="day">${r.at ? esc(shortDate(r.at, c.locale)) : '—'}</td>
    <td class="what">${esc(r.description)}${r.txid ? `<span class="id">${esc(r.txid)}</span>` : ''}</td>
    <td class="who">${r.who ? esc(r.who) : r.whoId ? `<span class="id">${esc(r.whoId)}</span>` : ''}</td>
    ${
      lead
        ? `<td class="r${r.sats > 0 ? ' in' : ''}">${esc(money(r.worth ?? 0))}</td>
    <td class="r second">${esc(signed(r.sats))}${r.fee ? `<span class="sub">${esc(appT('prefs.statement.fee', { amount: figure(r.fee) }))}</span>` : ''}</td>`
        : `<td class="r${r.sats > 0 ? ' in' : ''}">${esc(signed(r.sats))}${r.fee ? `<span class="sub">${esc(appT('prefs.statement.fee', { amount: figure(r.fee) }))}</span>` : ''}</td>
    ${worths ? `<td class="r">${typeof r.worth === 'number' ? esc(money(r.worth)) : ''}</td>` : ''}`
    }
    <td>${chip(r.statusText, r.pending ? 'wait' : 'ok')}</td>
  </tr>`
    )
    .join('')}</tbody>
</table>
<div class="net"><span>${appT('prefs.statement.netForPeriod')}</span><span>${esc(lead ? money(inWorth + outWorth) : `${signed(inSats + outSats)} ${unit}`)}</span></div>
${pdfFooter([
  appT('prefs.statement.footMade', { date: esc(dayDate(made, c.locale)) }),
  appT('prefs.statement.footPublic'),
  worths
    ? c.worthIsToday
      ? appT('prefs.statement.footRateToday', { currency: esc(c.currency ?? '') })
      : appT('prefs.statement.footRateEach', { currency: esc(c.currency ?? '') })
    : '',
  lead ? appT('prefs.statement.footBitcoin') : '',
  appT('prefs.statement.footPending')
])}`
  // no frame: a statement can run to several pages, and a frame can only be
  // drawn on the first of them (src/print/pdfDoc.ts)
  return pdfPage(appT('prefs.statement.documentTitle'), CSS, body, c.fonts, false)
}
