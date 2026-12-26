// The chrome every PDF this phone makes shares: a receipt for one payment
// (src/activity/receipt.ts) and a statement for a period of them
// (src/settings/statement.ts).
//
// Both are printed, filed and read next to the printed backup notes
// (src/print/designs.ts), so they are set in the same ink, the same gold and
// the same mark rather than each inventing its own. What is here is only what
// both need: the page, the palette, the type, a header, a status chip and the
// note at the foot that says where the document came from.
//
// The look is the printed backup notes' (src/print/designs.ts), carried onto
// office paper: Nunito, the gold-SV wordmark, guilloche drawn by the same
// geometry (src/print/geometry.ts), and ruled panels. Lighter than a note,
// because a receipt is read rather than admired and most will be printed on a
// laser printer — the ornament sits at the edges and behind the figure, never
// under the words, and the rules that hold the page together are ink rather
// than gold, which a printer without colour renders as a ghost.
//
// Pure HTML and CSS — no React, no measuring — so a page can be rendered in a
// test (__tests__/receipt.test.ts, __tests__/statement.test.ts) and looked at
// in a browser without a phone.
import { DISC, GLYPH } from '../ui/bsvMarkPaths'
import { escapeHtml as esc, type PdfPage } from '../ui/sharePdf'
import { rosette } from './geometry'

/** The printed notes' own ink, so everything this wallet prints matches. */
export const INK = '#141414'
export const MUTED = '#5c5c5c'
export const HAIR = '#e4e4e4'
export const GOLD = '#EAB300'
/**
 * Darker than the app's own green and amber. Most of these pages will be
 * printed on an office laser, which has only black: colour there is luminance
 * and nothing else, and the app's `#1a7f37` lands at 61% grey — lighter than
 * the text beside it, so money coming in would print fainter than money going
 * out. These two sit dark enough to read as ink.
 */
export const POSITIVE = '#146a2c'
export const PENDING = '#7d5300'

/**
 * The rules, panels and dividers. Ink rather than gold, because gold is 30%
 * grey before any alpha is taken off it and a gold hairline on a black-and-
 * white printer is a ghost. Gold is kept for what carries no meaning: the
 * mark, the wordmark, the guilloche.
 */
export const RULE = `${INK}33`
export const RULE_STRONG = `${INK}59`

/**
 * A4 at 72 points to the inch, with 36pt (12.7mm) margins: inside every
 * consumer printer's unprintable edge, and the same page whatever the phone's
 * locale would have chosen. Passed to sharePdf, which otherwise leaves the
 * size to the platform — Letter on a US device, A4 elsewhere, which is not a
 * document you can file twice and have match.
 */
export const A4: PdfPage = { width: 595, height: 842, margins: { left: 36, top: 36, right: 36, bottom: 36 } }

/** The BitcoinSV mark, as it is drawn on the printed notes. */
export const BRAND_MARK = `<svg class="mark" viewBox="0 0 2500 2500" aria-hidden="true"><path d="${DISC}" fill="${GOLD}"/><path d="${GLYPH}" fill="${INK}"/></svg>`

/** BitcoinSV in the app's type, the "SV" in gold: the notes' own wordmark. */
export const WORDMARK = `<span class="wordmark">Bitcoin<span>SV</span></span>`

/**
 * A rosette, the banknote flower, as a standalone SVG. `steps` is kept low
 * here: the notes can afford 2,400-point paths because they print one note a
 * page, and a statement can run to many.
 */
export function rosetteSvg(size: number, color: string, opacity: number, rot = 0, steps = 720): string {
  const r = 64
  return `<svg class="flower" viewBox="${-r} ${-r} ${r * 2} ${r * 2}" width="${size}" height="${size}" aria-hidden="true"><path d="${rosette(0, 0, 60, 22, 26, 1, rot, steps)}" fill="none" stroke="${color}" stroke-width="0.5" opacity="${opacity}"/></svg>`
}

/**
 * The frame a one-page document carries: a hairline inset from the paper's
 * edge, after the certificate note.
 *
 * One page only, and that is a limit rather than a choice. A web view has no
 * @page margin boxes, so page furniture can only be drawn by a fixed element
 * — and a fixed element's top edge is dropped on every page after the first,
 * which leaves a frame that doesn't close. A receipt is always one page; a
 * statement may be many, so it wears the rules and the panels instead, and no
 * frame at all.
 */
export function pageFrame(): string {
  return `<div class="frame" aria-hidden="true"></div>`
}

/**
 * What both documents are set in. One accent (the mark), one green (money
 * coming in, and a confirmed payment), hairlines between rows and nothing
 * else: the ink has to survive a black-and-white printer, so weight and
 * spacing carry the hierarchy, not colour.
 */
export const PDF_CSS = `
*{box-sizing:border-box}
body{font-family:'Nunito',-apple-system,'Helvetica Neue',Helvetica,Arial,sans-serif;color:${INK};margin:0;padding:20px 16px 22px;font-size:10.5px;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.mark{width:20px;height:20px;vertical-align:-4px}
.wordmark{font-weight:900;letter-spacing:-.03em}
.wordmark span{color:${GOLD}}
/* fixed, so every page of a long statement is framed; inside the page box,
   which is all a printer will put ink on */
.frame{position:fixed;left:7px;top:7px;width:calc(100% - 14px);height:calc(100% - 14px);border:1px solid ${RULE};border-radius:4px;pointer-events:none}
.flower{position:absolute;pointer-events:none}
.panel{border:1px solid ${RULE};border-radius:7px;background:#fff}
.doc-head{display:flex;justify-content:space-between;align-items:flex-start;padding-bottom:11px;border-bottom:1.6px solid ${INK}}
.brand{font-size:14px;font-weight:900;letter-spacing:-.3px}
.kind{text-align:right}
.kind b{display:block;font-size:9.5px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
.kind span{font-family:'SF Mono',Menlo,monospace;font-size:10px}
.eyebrow{font-size:9.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:${MUTED}}
.mono{font-family:'SF Mono',Menlo,monospace;font-size:9.5px;line-height:1.6;word-break:break-all}
.num{font-variant-numeric:tabular-nums}
.in{color:${POSITIVE}}
/* the fill is 5% grey on a mono printer and says nothing there, so the word
   and the ring round it do the work */
.chip{display:inline-block;border-radius:999px;padding:2.5px 9px;font-size:9px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;background:#eaf6ec;color:${POSITIVE};border:0.8px solid ${POSITIVE}80}
.chip.wait{background:#fdf3e2;color:${PENDING};border-color:${PENDING}80}
.chip.off{background:#f2f2f2;color:${MUTED};border-color:${MUTED}80}
.doc-foot{margin-top:22px;padding-top:9px;border-top:1px solid ${RULE};color:${MUTED};font-size:8.5px;line-height:1.6}
.foot-mark{display:flex;align-items:baseline;gap:6px;padding:9px 0 7px;font-size:12.5px}
.foot-mark span{font-size:8px;font-weight:700;color:${MUTED};letter-spacing:.02em}
.close{display:flex;align-items:center;gap:10px;padding:14px 0 2px}
.close i{flex:1;height:0.9px;background:${INK};opacity:.28}
.close .mark{width:15px;height:15px;vertical-align:0}
`

/** The head of the page: the wallet it came from, and what the document is. */
export function pdfHeader(kind: string, ref?: string): string {
  return `<div class="doc-head"><div class="brand">${BRAND_MARK} BSV Wallet</div><div class="kind"><b>${esc(kind)}</b>${ref ? `<span>${esc(ref)}</span>` : ''}</div></div>`
}

/**
 * The rule that closes a document: a gold hairline with a flower on it,
 * centred. A page of A4 is longer than a receipt needs, and without something
 * to end on, the text simply stops halfway down and the white below it reads
 * as a page that failed to finish printing.
 */
export function closingRule(): string {
  return `<div class="close" aria-hidden="true"><i></i>${BRAND_MARK}<i></i></div>`
}

/** Settled, on its way, or neither. */
export function chip(label: string, tone: 'ok' | 'wait' | 'off' = 'ok'): string {
  return `<span class="chip${tone === 'ok' ? '' : ` ${tone}`}">${esc(label)}</span>`
}

/**
 * The note at the foot: who made the document, when, and what it claims.
 *
 * Not "page 1 of 4", which a bank's statement has and this cannot: the pages
 * are rendered by the platform's own web view (expo-print), and neither
 * WebKit nor Chrome supports the @page margin boxes a page counter needs. A
 * footer that only appeared on the first page would be worse than none.
 */
export function pdfFooter(lines: string[]): string {
  return `<div class="doc-foot">${lines.filter(Boolean).join(' ')}</div><div class="foot-mark">${WORDMARK} <span>bsvwallet.app</span></div>`
}

/**
 * The whole page, around a body. `fonts` is the @font-face block for Nunito
 * (src/ui/printFonts.ts), which the caller reads from the bundle: a page
 * printed by the phone is laid out by a web view that cannot see the app's
 * own fonts. Without it the page falls back to the system sans, which is
 * plainer but perfectly readable — a receipt must never fail to print
 * because a font file would not load.
 */
export function pdfPage(title: string, css: string, body: string, fonts = '', framed = true): string {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${fonts}${PDF_CSS}${css}</style></head><body>${framed ? pageFrame() : ''}${body}</body></html>`
}

/**
 * Dates on a printed document, in the reader's own language. Both formats name
 * the time zone: a receipt crosses borders, and "14:57" means nothing without
 * one. `locale` undefined is the device's own, which is what the caller wants
 * everywhere but a test.
 */
export const longDate = (iso: string | Date, locale?: string): string =>
  // spelled out rather than dateStyle/timeStyle, which may not be asked for a
  // zone alongside them (ECMA-402), and a receipt has to name the zone
  new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  }).format(new Date(iso))

export const shortDate = (iso: string | Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(new Date(iso))

export const dayDate = (iso: string | Date, locale?: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(new Date(iso))

/** A figure of money: the symbol the locale writes, two places, never rounded away. */
export function moneyFigure(amount: number, currency: string, locale?: string): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      maximumFractionDigits: Math.abs(amount) < 1 ? 4 : 2
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currency}`
  }
}
