// A payment's receipt as a PDF made on the phone (the prototype's "Download
// receipt", without its hosted receipts: decision 11): what moved, between
// whom, when, what it was worth, what the network charged, and the
// transaction behind it. Shared through the phone's share sheet
// (src/ui/sharePdf.ts), set in the chrome every printed document here shares
// (src/print/pdfDoc.ts).
//
// Two rules hold this page together.
//
// Everything that identifies someone is written out whole, unlike anywhere on
// screen: a row has to elide an address or a key to fit, but a receipt is
// filed, reconciled and pasted into an explorer, and half an address does
// none of that.
//
// And nothing is claimed that the wallet cannot know. The amount is the change
// in this wallet's balance, which is what every screen shows and what the
// ledger actually records; the fee is printed beside it rather than
// subtracted from it (src/activity/fee.ts). A figure in money is printed only
// with the date of the rate it used (src/state/rateSnapshot.ts) — an undated
// conversion on a receipt is worse than none, because it looks like a record.
import type { Counterparty } from '@bsv/expo-wallet-toolbox/core/pay/counterparty'
import { escapeHtml as esc } from '../ui/sharePdf'
import { formatSatsExact } from '../ui/moneyFormat'
import {
  chip,
  closingRule,
  dayDate,
  GOLD,
  INK,
  longDate,
  moneyFigure,
  MUTED,
  pdfFooter,
  pdfHeader,
  pdfPage,
  rosetteSvg,
  RULE
} from '../print/pdfDoc'
import type { RateSnapshot } from '../state/rateSnapshot'
import { bsvFigure } from './format'
import { appT } from '../i18n'
import type { ActivityItem } from './useActivity'

const SATS_PER_BSV = 100_000_000

export interface ReceiptContext {
  /**
   * The other side's name or handle, as this wallet knows them (left out when
   * it doesn't). A name only: never a shortened key or address, which screens
   * write to fit a row. The receipt puts the whole thing on a row of its own.
   */
  who?: string
  /** this wallet: what it is called, and its identity key */
  mine?: { name?: string; identityKey?: string }
  /** the explorer link for the transaction, when it has one */
  explorer?: string
  /** that link as an SVG QR code, which the caller makes (qrcode is async) */
  explorerQr?: string
  /**
   * How to write bitcoin (Settings → Denomination). Passed in rather than read
   * here, so this stays a pure function of the payment. A receipt is a record,
   * so satoshis are spelled out in full.
   */
  denomination?: 'bsv' | 'sats'
  /** what the network charged, in satoshis, where this wallet paid it */
  fee?: number
  /** the rate to say what it was worth in money */
  rate?: RateSnapshot
  /**
   * Which of the two the page leads with (src/state/exportAmounts.ts). Money
   * needs a rate: without one this falls back to bitcoin, which is the only
   * figure the wallet can stand behind anyway.
   */
  amounts?: 'fiat' | 'coin'
  /** that rate is today's, not the payment's own: it has to be said so */
  rateIsToday?: boolean
  /** the chain it was made on, where that isn't the main one */
  network?: 'main' | 'test'
  /** the reader's language; the device's own outside a test */
  locale?: string
  /** when the document was made */
  madeAt?: Date
  /** Nunito as @font-face rules (src/ui/printFonts.ts); the page falls back without it */
  fonts?: string
}

/**
 * What to call the row that carries the address or key. It stands on its own
 * where the wallet has no name for them, so it says the direction too; under a
 * name it is just the record behind it.
 */
function whereLabel(cp: Counterparty, incoming: boolean, named: boolean): string {
  if (named) return appT(cp.kind === 'address' ? 'activity.receipt.address' : 'activity.receipt.identityKey')
  if (cp.kind === 'address') return appT(incoming ? 'activity.payment.fromAddress' : 'activity.payment.toAddress')
  return appT(incoming ? 'activity.receipt.fromKey' : 'activity.receipt.toKey')
}

/**
 * Something to quote: the day it was made and the head of its transaction.
 * Stripe's receipts are looked up by a number like this, and support, an
 * accountant and an email thread all need one that isn't 64 characters long.
 */
export function receiptNumber(tx: ActivityItem): string {
  const day = (tx.createdAt ?? '').slice(2, 10).replace(/-/g, '') || '000000'
  const tail = (tx.txid ?? tx.id)
    .replace(/[^0-9a-f]/gi, '')
    .slice(0, 6)
    .toUpperCase()
    .padEnd(6, '0')
  return `R-${day}-${tail}`
}

/** What a payment was worth, in the money this wallet is shown in. */
const worthOf = (sats: number, rate: RateSnapshot): number => (Math.abs(sats) / SATS_PER_BSV) * rate.perBsv

/** The rate itself, which is printed wherever a figure in money is. */
function rateLine(c: ReceiptContext): string {
  if (!c.rate) return ''
  const per = moneyFigure(c.rate.perBsv, c.rate.currency, c.locale)
  return c.rateIsToday
    ? appT('activity.receipt.rateToday', { rate: per })
    : appT('activity.receipt.rateOn', { rate: per, date: dayDate(c.rate.at, c.locale) })
}

/** A party to the payment: what they are called, and what identifies them. */
function party(label: string, name: string | undefined, id: string | undefined): string {
  if (!name && !id) return ''
  return `<div class="party"><b>${esc(label)}</b>${name ? `<div class="pname">${esc(name)}</div>` : ''}${id ? `<div class="pid">${esc(id)}</div>` : ''}</div>`
}

const CSS = `
/* the payment, as one ruled block: what moved, then between whom. Everything
   in it hangs off the same left margin — the eyebrow, the figure, the line
   under it and the two parties below. */
.payment{margin:18px 0 20px;overflow:hidden}
.hero{position:relative;display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding:16px 16px 15px}
.hero .flower{right:92px;top:-24px}
.amount{font-size:31px;font-weight:900;letter-spacing:-.9px;margin:4px 0 0;font-variant-numeric:tabular-nums;position:relative}
.worth{color:${MUTED};margin-top:6px;font-size:10px;font-weight:600;font-variant-numeric:tabular-nums;position:relative}
.eyebrow{position:relative}
.parties{display:flex;border-top:1px solid ${RULE}}
.party{flex:1;padding:12px 16px 13px}
.party+.party{border-left:1px solid ${RULE}}
.party b{display:block;font-size:8.5px;font-weight:800;letter-spacing:.16em;text-transform:uppercase;color:${MUTED};margin-bottom:5px}
.pname{font-size:12.5px;font-weight:800}
.pid{font-family:'SF Mono',Menlo,monospace;font-size:9px;color:${MUTED};word-break:break-all;line-height:1.55;margin-top:3px}
table{width:100%;border-collapse:collapse}
td{padding:8px 2px;border-bottom:0.9px dotted ${INK}4d;vertical-align:top}
td:first-child{color:${MUTED};width:32%;font-weight:600}
td:last-child{text-align:right;word-break:break-word;font-variant-numeric:tabular-nums;font-weight:700}
tr:last-child td{border-bottom:none}
.verify{display:flex;gap:15px;align-items:center;margin-top:18px;padding:14px}
.verify svg{width:64px;height:64px;flex:none}
.verify b{display:block;margin-bottom:2px;font-weight:800}
.verify span{color:${MUTED};display:block;font-weight:600;font-size:9.5px}
.verify .link{font-family:'SF Mono',Menlo,monospace;font-size:8.5px;margin-top:4px;word-break:break-all;font-weight:400;color:${MUTED}}
`

export function receiptHtml(tx: ActivityItem, c: ReceiptContext = {}): string {
  // a txid names no one: the payment's own Transaction ID row already has it
  const where = tx.counterparty && tx.counterparty.kind !== 'txid' ? tx.counterparty : undefined
  const sats = c.denomination === 'sats' && !tx.token
  const figure = (n: number) => (sats ? `${formatSatsExact(n)} sats` : `${bsvFigure(Math.abs(n))} BSV`)
  const coin = tx.token ? `${tx.token.figure.replace(/^[+−-]/, '')} ${tx.token.unit}` : figure(tx.sats ?? 0)
  // money leads only where there is a rate to lead with; a token keeps its own
  // unit, which is already the money it stands for
  const money =
    c.amounts === 'fiat' && c.rate && !tx.token
      ? moneyFigure(worthOf(tx.sats ?? 0, c.rate), c.rate.currency, c.locale)
      : null
  const amount = money ?? coin
  const tone = tx.status.tone === 'settled' ? 'ok' : tx.pending ? 'wait' : 'off'
  const rate = rateLine(c)
  // under the figure: the same amount the other way round, and the rate it took
  const worth = tx.token
    ? null
    : money
      ? `${coin} · ${rate}`
      : c.rate && tx.sats
        ? `≈ ${moneyFigure(worthOf(tx.sats, c.rate), c.rate.currency, c.locale)} · ${rate}`
        : null
  const mine = c.mine?.name || c.mine?.identityKey ? c.mine : undefined
  const them = { name: c.who, id: where?.value }
  const rows: [string, string, boolean?][] = [
    [appT('activity.receipt.date'), tx.createdAt ? longDate(tx.createdAt, c.locale) : '—'],
    ...(tx.note ? ([[appT('activity.receipt.reference'), tx.note]] as [string, string][]) : []),
    [appT('activity.payment.paidWith'), tx.token ? tx.token.unit : 'BitcoinSV (BSV)'],
    ...(c.network === 'test' ? ([[appT('activity.receipt.network'), 'Bitcoin SV testnet']] as [string, string][]) : []),
    ...(c.fee
      ? ([
          [
            appT('activity.receipt.networkFee'),
            money && c.rate
              ? `${moneyFigure(worthOf(c.fee, c.rate), c.rate.currency, c.locale)} · ${figure(c.fee)}`
              : figure(c.fee)
          ]
        ] as [string, string][])
      : []),
    [appT('activity.receipt.status'), tx.statusText],
    ...(tx.txid ? ([[appT('activity.payment.txid'), tx.txid, true]] as [string, string, boolean][]) : [])
  ]
  // where the wallet has no name for the other side, their key or address is
  // the only thing that names them, so it stands in the parties block instead
  // of a row of its own
  const extraWhere =
    where && !c.who && !mine ? [[whereLabel(where, tx.incoming, false), where.value] as [string, string]] : []
  const body = `
${pdfHeader(appT('activity.receipt.title'), receiptNumber(tx))}
<div class="payment panel">
  <div class="hero">
    ${rosetteSvg(150, GOLD, 0.42)}
    <div>
      <div class="eyebrow">${appT(tx.incoming ? 'activity.payment.received' : 'activity.payment.sent')}</div>
      <p class="amount">${tx.incoming ? '+' : '−'}${esc(amount)}</p>
      ${worth ? `<div class="worth">${esc(worth)}</div>` : ''}
    </div>
    ${chip(tx.statusText, tone)}
  </div>
  ${
    mine || c.who || where
      ? `<div class="parties">${party(appT(tx.incoming ? 'activity.receipt.receivedFrom' : 'activity.receipt.paidFrom'), tx.incoming ? them.name : mine?.name, tx.incoming ? them.id : mine?.identityKey)}${party(appT(tx.incoming ? 'activity.receipt.receivedInto' : 'activity.receipt.paidTo'), tx.incoming ? mine?.name : them.name, tx.incoming ? mine?.identityKey : them.id)}</div>`
      : ''
  }
</div>
<table>${[...extraWhere, ...rows]
    .map(([l, v, mono]) => `<tr><td>${esc(l)}</td><td${mono ? ' class="mono"' : ''}>${esc(v)}</td></tr>`)
    .join('')}</table>
${
  c.explorer
    ? `<div class="verify panel">${c.explorerQr ?? ''}<div><b>${appT('activity.receipt.verifyTitle')}</b><span>${appT('activity.receipt.verifyBody')}</span><span class="link">${esc(c.explorer)}</span></div></div>`
    : ''
}
${closingRule()}
${pdfFooter([
  appT('activity.receipt.madeOn', { date: dayDate((c.madeAt ?? new Date()).toISOString(), c.locale) }),
  appT(c.fee ? 'activity.receipt.balanceFee' : 'activity.receipt.balance'),
  c.rate ? appT(money ? 'activity.receipt.rateMoneyLeads' : 'activity.receipt.rateCoinLeads') : '',
  tx.txid ? appT('activity.receipt.proof') : ''
])}`
  return pdfPage(appT('activity.receipt.pageTitle', { number: receiptNumber(tx) }), CSS, body, c.fonts)
}

export const receiptFileName = (tx: ActivityItem) =>
  `bitcoinsv-receipt-${(tx.createdAt ?? new Date().toISOString()).slice(0, 10)}-${(tx.txid ?? tx.id).slice(0, 8)}.pdf`
