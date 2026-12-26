// The printed backups' tri-fold notes: six designs, each for a recovery phrase
// or a key slice. A note is 210 × 99 mm (a third of A4) and folds in three:
// the left third is the cover (the slice's number or what's inside, a line to
// label it, how to restore), the middle is public (the wallet ID, to pay in and
// check), the right is private (the words or the slice). The right third folds
// in over the middle and the left folds back: the private part ends up inside.
//
// Only shades of yellow, black and white, and every design must still read
// printed in black ink alone. Drawn as SVG in millimetres; pure, so the pages
// can be built and checked anywhere (__tests__/printDesigns.test.ts, and the
// picker's previews: scripts/print-previews.md).
import { DISC, GLYPH } from '../ui/bsvMarkPaths'
import { DRAGON } from './dragonPath'
import { band, fan, loops, loopsV, rays, ring, rosette, waves } from './geometry'
import { escapeHtml } from '../ui/sharePdf'
import { appT, englishT } from '../i18n'
import { formatPrintId } from './printId'

export type BackupKind = 'seed' | 'slice'

export type NoteDesignId = 'classic' | 'banknote' | 'dragon' | 'minimal' | 'certificate' | 'satoshi'

/** A wallet on the phone, for the seed note's paths. */
export interface PathWallet {
  index: number
  name: string
}

export interface NoteData {
  kind: BackupKind
  /** the phrase (seed notes) */
  words?: string[]
  /** the phrase as a QR code, SVG */
  phraseQr?: string
  /** the slice codes (slice notes) */
  slices?: string[]
  /** each slice as a QR code, SVG */
  sliceQrs?: string[]
  /** the wallet being backed up: its identity key, and that as a QR code */
  walletId: string
  walletIdQr: string
  /** the print's short ID, on every slice page (slice notes only) */
  printId?: string
  /** every wallet the phrase holds, for the paths (seed notes) */
  wallets?: PathWallet[]
  /** labels typed in the picker, printed where one would be written by hand: one for a phrase, one per slice */
  labels?: string[]
}

/** Longest label the picker takes: it fits the cover's two label lines. */
export const LABEL_MAX = 48

/** A label over the cover's two lines: as much as fits the first (after "LABEL"), the rest on the second. */
export function labelLines(label: string): [string, string] {
  const words = label.trim().replace(/\s+/g, ' ').split(' ')
  let first = ''
  let k = 0
  while (k < words.length && (first ? first.length + 1 : 0) + words[k].length <= 22)
    first = first ? `${first} ${words[k++]}` : words[k++]
  // one word too long for the first line: it starts on the second
  const rest = words.slice(k).join(' ')
  return [first, rest.length > 30 ? rest.slice(0, 29) + '…' : rest]
}

export interface NoteAssets {
  /** the original gold coin (assets/print/satoshi.png), as a data URI; only the Satoshi design uses it */
  satoshi?: string
}

const W = 210
const H = 99
const INK = '#141414'
const MUTED = '#5c5c5c'
const GOLD = '#EAB300'
/** each slice's colour: three yellows, light to deep, each a distinct grey in black ink */
export const SLICE_YELLOWS = ['#FFF1A8', '#FFD43B', '#E0A800']

const repeatText = (s: string, n: number) => Array(n).fill(s).join(' ')

/** The note's own words, read when a note is drawn, and made safe for SVG text. */
const svgText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const say = (key: string, params?: Record<string, unknown>) => svgText(englishT(`print.note.${key}`, params))

/** Words set line by line (a drawing cannot wrap them): one `<text>` for each line of `key`, `step` mm apart. */
const sayLines = (
  key: string,
  params: Record<string, unknown> | undefined,
  x: number,
  y: number,
  cls: string,
  fill: string,
  step = 3.5
) =>
  say(key, params)
    .split('\n')
    .map((line, k) => `<text x="${x}" y="${y + k * step}" class="${cls}" fill="${fill}">${line}</text>`)
    .join('')

/** The leading of a printed code, in mm: one line of `.code` to the next. */
export const CODE_LEADING = 2.8

/** A long code (a key, a slice) as lines of SVG text, `per` characters each. */
function codeLines(
  code: string,
  x: number,
  y: number,
  per: number,
  fill: string,
  anchor: 'start' | 'middle' = 'start'
) {
  const lines = code.match(new RegExp(`.{1,${per}}`, 'g')) ?? []
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="code" fill="${fill}">${lines
    .map((l, k) => `<tspan x="${x}" dy="${k ? CODE_LEADING : 0}">${escapeHtml(l)}</tspan>`)
    .join('')}</text>`
}

/** A slice's characters per printed line: at most 50, and the lines the same length (no stub line of a few characters). */
export const SLICE_LINE_MAX = 50
export const sliceLineLength = (code: string) =>
  Math.max(1, Math.ceil(code.length / Math.max(1, Math.ceil(code.length / SLICE_LINE_MAX))))
/** How many printed lines a slice's code takes. */
export const sliceCodeLines = (code: string) => (code ? Math.ceil(code.length / sliceLineLength(code)) : 1)

const qrAt = (svg: string, x: number, y: number, size: number) =>
  svg.replace('<svg ', `<svg x="${x}" y="${y}" width="${size}" height="${size}" `)

const mark = (x: number, y: number, size: number, disc = GOLD, glyph = '#fff', op = 1) =>
  `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 2500 2500" opacity="${op}"><path fill="${disc}" d="${DISC}"/><path fill="${glyph}" d="${GLYPH}"/></svg>`

let clipIds = 0
/** the dragon on its own, in any colour */
const dragon = (x: number, y: number, size: number, fill = INK, op = 1, flip = false) => {
  const id = `dragon${clipIds++}`
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 500 500" opacity="${op}" overflow="visible"><defs><clipPath id="${id}"><circle cx="250" cy="250" r="246"/></clipPath></defs><g ${flip ? 'transform="translate(500 0) scale(-1 1)"' : ''}><path clip-path="url(#${id})" fill="${fill}" fill-rule="evenodd" d="${DRAGON}"/></g></svg>`
}

/**
 * BitcoinSV in the app's type ("SV" in gold). On a gold ground the gold
 * becomes white with an ink edge, so it still reads in black ink.
 */
const wordmark = (x: number, y: number, size: number, anchor: 'start' | 'middle' = 'start', onGold = false) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" style="font:900 ${size}px Nunito;letter-spacing:-0.03em" fill="${INK}">Bitcoin<tspan ${
    onGold ? `fill="#fff" stroke="${INK}" stroke-width="${size * 0.035}" paint-order="stroke"` : `fill="${GOLD}"`
  }>SV</tspan></text>`

interface Look {
  ink: string
  muted: string
  accent: string
  rule: string
  /** the seed middle panel's rows and code */
  seed: { eyebrow: number; box: number; row0: number; gap: number; qrY: number; qr: number }
  /** moves the wallet ID panel down, clear of a top band */
  leftTop?: number
}

const LOOK: Look = {
  ink: INK,
  muted: MUTED,
  accent: INK,
  rule: '#ecd27a',
  seed: { eyebrow: 15, box: 18.5, row0: 25.5, gap: 7.1, qrY: 68, qr: 24 }
}

// ── the panels every design shares ──

/** The left panel: the wallet ID, safe to show. On a seed note, every wallet's paths too. */
function left(d: NoteData, look: Look, logoSlot = false) {
  const o = look.leftTop ?? 0
  if (d.kind === 'slice') {
    return `<g transform="translate(0 ${o})">
      <text x="35" y="12" text-anchor="middle" class="eyebrow" fill="${look.accent}">${say('walletId')}</text>
      <rect x="16.5" y="15" width="37" height="37" rx="2.5" fill="#fff" fill-opacity="0.9" stroke="${look.rule}" stroke-width="0.25"/>
      ${qrAt(d.walletIdQr, 19, 17.5, 32)}
      <text x="35" y="58.5" text-anchor="middle" class="h2" fill="${look.ink}">${say('payInCheck')}</text>
      ${say('sliceSafe')
        .split('\n')
        .map(
          (line, k) =>
            `<text x="35" y="${63 + k * 3.3}" text-anchor="middle" class="tiny" fill="${look.muted}">${line}</text>`
        )
        .join('\n      ')}
      ${logoSlot ? codeLines(d.walletId, 25, 78.5, 33, look.muted) : codeLines(d.walletId, 35, 71.5, 33, look.muted, 'middle')}</g>`
  }
  // seed: a smaller code, then where each wallet's keys are (BIP39, BIP32 hardened)
  const wallets = d.wallets?.length ? d.wallets : [{ index: 0, name: englishT('print.defaultWalletName', { n: 1 }) }]
  const shown = wallets.length > 5 ? wallets.slice(0, 4) : wallets
  const rest = wallets.length - shown.length
  const x0 = logoSlot ? 24 : 9
  // the columns, closer when the corner mark takes the left
  const [c1, c2] = logoSlot ? [17, 28] : [22, 34]
  const rows = shown
    .map(
      (
        w,
        k
      ) => `<text x="${x0}" y="${70.4 + k * 3.3}" class="tiny b" fill="${look.ink}">${escapeHtml(w.name.length > (logoSlot ? 10 : 14) ? w.name.slice(0, logoSlot ? 9 : 13) + '…' : w.name)}</text>
      <text x="${x0 + c1}" y="${70.4 + k * 3.3}" class="tiny mono" fill="${look.ink}">m/0'/${w.index}'</text>
      <text x="${x0 + c2}" y="${70.4 + k * 3.3}" class="tiny mono" fill="${look.muted}">m/1'/${w.index}'</text>`
    )
    .join('')
  return `<g transform="translate(0 ${o})">
      <text x="35" y="12" text-anchor="middle" class="eyebrow" fill="${look.accent}">${say('walletId')}</text>
      <rect x="21" y="14.5" width="28" height="28" rx="2" fill="#fff" fill-opacity="0.9" stroke="${look.rule}" stroke-width="0.25"/>
      ${qrAt(d.walletIdQr, 23, 16.5, 24)}
      <text x="35" y="48" text-anchor="middle" class="h2" fill="${look.ink}">${say('payInCheck')}</text>
      <text x="35" y="52" text-anchor="middle" class="tiny" fill="${look.muted}">${say('seedSafe')}</text>
      <text x="${x0}" y="60" class="eyebrow-sm" fill="${look.accent}">${say('derivation')}</text>
      <text x="${x0}" y="66" class="tiny" fill="${look.muted}">${say('wallet')}</text><text x="${x0 + c1}" y="66" class="tiny" fill="${look.muted}">${say('keys')}</text><text x="${x0 + c2}" y="66" class="tiny" fill="${look.muted}">${say('privileged')}</text>
      ${rows}
      ${rest > 0 ? `<text x="${x0}" y="${70.4 + shown.length * 3.3}" class="tiny" fill="${look.muted}">${say('moreWallets', { rest, last: wallets[wallets.length - 1].index })}</text>` : ''}</g>`
}

/**
 * The private panel's lower block, in mm: the line that says what to scan, and
 * the top of the slice's own code under it.
 *
 * The code runs to three lines (sliceCodeLines), and the Print ID takes a line
 * of its own below them (printIdBox), so the block is set high enough for all
 * of it to clear the designs' footer bands and frames at y 89.5. It used to
 * start at 79.5 with the Print ID pinned at a fixed y, which the fifth part of
 * a slice — the Print ID itself — then printed straight over.
 */
export const SLICE_SCAN_Y = 73
export const SLICE_CODE_TOP = 77

/** The middle panel: the private part, folded inside. */
function middle(d: NoteData, look: Look, i: number, sliceYellows = SLICE_YELLOWS) {
  const ink = look.ink
  if (d.kind === 'seed') {
    const L = look.seed
    const words = d.words ?? []
    const cols = words.length > 12 ? 3 : 2
    const perCol = Math.ceil(words.length / cols)
    const boxBottom = L.row0 + 5 * L.gap + 3.6
    const gap = cols === 2 ? L.gap : (boxBottom - 3.6 - L.row0) / (perCol - 1)
    const colW = cols === 2 ? 33 : 22
    const wordClass = cols === 2 ? 'word' : 'word-sm'
    const list = words
      .map((w, k) => {
        const c = Math.floor(k / perCol),
          r = k % perCol
        const x = 74 + c * colW,
          y = L.row0 + r * gap
        return `<text x="${x}" y="${y}" class="num" fill="${look.muted}">${k + 1}</text><text x="${x + (cols === 2 ? 5 : 4)}" y="${y}" class="${wordClass}" fill="${ink}">${escapeHtml(w)}</text><line x1="${x + (cols === 2 ? 5 : 4)}" y1="${y + 1.2}" x2="${x + colW - 3}" y2="${y + 1.2}" stroke="${look.rule}" stroke-width="0.15"/>`
      })
      .join('')
    const t = L.qrY + L.qr / 2 - 5.5,
      xr = 105 + L.qr / 2 + 2.5
    return `
      <text x="105" y="${L.eyebrow}" text-anchor="middle" class="eyebrow" fill="${look.accent}">${say('phraseEyebrow', { n: words.length })}</text>
      <rect x="72" y="${L.box}" width="66" height="${boxBottom - L.box}" rx="3" fill="#fff" fill-opacity="0.85" stroke="${look.rule}" stroke-width="0.25"/>
      ${list}
      ${d.phraseQr ? qrAt(d.phraseQr, 105 - L.qr / 2, L.qrY, L.qr) + privateBadge(105, L.qrY + L.qr / 2, L.qr) : ''}
      ${sayLines('scanOrType', { n: words.length }, xr, t, 'tiny', look.muted)}
      ${sayLines('keepFolded', undefined, 74, t, 'tiny b', ink)}${sayLines('neverPhotograph', undefined, 74, t + 7, 'tiny', look.muted)}`
  }
  const n = i + 1
  const total = d.slices?.length ?? 3
  return `
      <text x="105" y="13" text-anchor="middle" class="eyebrow" fill="${look.accent}">${say('sliceEyebrow', { n, total })}</text>
      <rect x="78.5" y="16.5" width="53" height="53" rx="3" fill="#fff" fill-opacity="0.92" stroke="${look.rule}" stroke-width="0.25"/>
      ${qrAt(d.sliceQrs?.[i] ?? '', 81, 19, 48)}
      <circle cx="78.5" cy="16.5" r="5.4" fill="#fff"/>
      <circle cx="78.5" cy="16.5" r="4.6" fill="${sliceYellows[i % 3]}" stroke="${ink}" stroke-width="0.35"/>
      <text x="78.5" y="18.6" text-anchor="middle" class="disc-sm" fill="${ink}">${n}</text>
      <text x="105" y="${SLICE_SCAN_Y}" text-anchor="middle" class="tiny b" fill="${ink}">${say('scanThisAndOne')}</text>
      ${codeLines(d.slices?.[i] ?? '', 105, SLICE_CODE_TOP, sliceLineLength(d.slices?.[i] ?? ''), look.muted, 'middle')}`
}

/** The cover from `top`: what's inside, two lines to label it, how to restore. */
function cover(
  d: NoteData,
  look: Look,
  i: number,
  top: number,
  x = 175,
  anchor: 'middle' | 'start' = 'middle',
  shortSlice = false
) {
  const slice = d.kind === 'slice'
  const total = d.slices?.length ?? 3
  const lx = 147
  const label = d.labels?.[slice ? i : 0]?.trim()
  const [l1, l2] = label ? labelLines(label) : ['', '']
  return `
      <text x="${x}" y="${top}" text-anchor="${anchor}" class="h1" fill="${look.ink}">${svgText(slice ? englishT(shortSlice ? 'print.note.sliceWord' : 'print.sliceTitle', { n: i + 1, total }) : englishT('print.recoveryPhrase'))}</text>
      <text x="${x}" y="${top + 5}" text-anchor="${anchor}" class="sub" fill="${look.muted}">${say(slice ? 'sliceSub' : 'seedSub')}</text>
      <text x="${lx}" y="${top + 14}" class="label" fill="${look.ink}">${say('label')}</text>
      <line x1="157" y1="${top + 14.3}" x2="203" y2="${top + 14.3}" stroke="${look.ink}" stroke-width="0.3" stroke-dasharray="0.3 0.9" stroke-linecap="round"/>
      <line x1="${lx}" y1="${top + 20.3}" x2="203" y2="${top + 20.3}" stroke="${look.ink}" stroke-width="0.3" stroke-dasharray="0.3 0.9" stroke-linecap="round"/>
      ${l1 ? `<text x="158" y="${top + 13.4}" class="written" fill="${look.ink}">${escapeHtml(l1)}</text>` : ''}
      ${l2 ? `<text x="${lx + 0.5}" y="${top + 19.4}" class="written" fill="${look.ink}">${escapeHtml(l2)}</text>` : ''}
      <text x="${lx}" y="${top + 27}" class="tiny b" fill="${look.ink}">${say('toRestore')}</text>
      ${sayLines(slice ? 'restoreSlice' : 'restoreSeed', { n: d.words?.length ?? 12 }, lx, top + 30.3, 'tiny', look.muted, 3.3)}`
}

/**
 * "PRIVATE", with a lock, over the middle of the phrase's QR code (`s` its
 * size): it's the phrase itself, never to be shared. The code is made with the
 * highest error correction (it can lose 30%), and the badge covers about 8%.
 */
export function privateBadge(cx: number, cy: number, s: number): string {
  const w = s * 0.5
  const h = s * 0.15
  const fs = s * 0.064
  const lx = cx - w / 2 + h * 0.32
  const ly = cy - h * 0.18
  const lw = h * 0.42
  return `<g>
    <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="${h * 0.22}" fill="#ffffff" stroke="${INK}" stroke-width="${s * 0.012}"/>
    <path d="M${lx + lw * 0.2} ${ly} v${-h * 0.12} a${lw * 0.3} ${lw * 0.3} 0 0 1 ${lw * 0.6} 0 v${h * 0.12}" fill="none" stroke="${INK}" stroke-width="${s * 0.014}"/>
    <rect x="${lx}" y="${ly}" width="${lw}" height="${h * 0.36}" rx="${h * 0.05}" fill="${INK}"/>
    <text x="${lx + lw + h * 0.18}" y="${cy + fs * 0.36}" style="font:900 ${fs}px Nunito;letter-spacing:${fs * 0.06}px" fill="${INK}">${say('private')}</text>
  </g>`
}

/** A numbered disc for a slice. */
const disc = (cx: number, cy: number, r: number, fill: string, n: number, size: number, ring = true) =>
  `${ring ? `<circle cx="${cx}" cy="${cy}" r="${r + 1.1}" fill="#fff"/>` : ''}<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="0.5"/><text x="${cx}" y="${cy + size * 0.36}" text-anchor="middle" style="font:900 ${size}px Nunito" fill="${INK}">${n}</text>`

/**
 * The dragon's outline, never solid: its edges stroked (in millimetres, at
 * any size), optionally filled with a pattern (a fill's id, in `defs`).
 */
const dragonLine = (
  x: number,
  y: number,
  size: number,
  stroke = INK,
  width = 0.15,
  op = 1,
  fill = 'none',
  flip = false
) => {
  const id = `dl${clipIds++}`
  return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 500 500" opacity="${op}" overflow="visible"><defs><clipPath id="${id}"><circle cx="250" cy="250" r="246"/></clipPath></defs><g ${flip ? 'transform="translate(500 0) scale(-1 1)"' : ''}><path clip-path="url(#${id})" fill="${fill}" stroke="${stroke}" stroke-width="${(width * 500) / size}" stroke-linejoin="round" fill-rule="evenodd" d="${DRAGON}"/></g></svg>`
}

/** A fine-line fill, as engraving: wavy lines in a 500-unit square (a dragon's viewBox). */
const engraving = (id: string, colour: string, gap = 9, width = 1.6) =>
  `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${gap * 4}" height="${gap}"><path d="M0 ${gap / 2} Q${gap} 0 ${gap * 2} ${gap / 2} T${gap * 4} ${gap / 2}" fill="none" stroke="${colour}" stroke-width="${width}"/></pattern>`

// ── the designs ──

type Render = (d: NoteData, i: number, a: NoteAssets) => string

/*
 * Where each part sits. The panels were drawn cover-right; they're placed
 * cover-left, public in the middle, private on the right: the right third folds
 * in over the middle (the private part inside, face to face with the public
 * one) and the left third folds back behind, so the cover faces out.
 */
const toPublic = (svg: string) => `<g transform="translate(70 0)">${svg}</g>`
const toPrivate = (svg: string) => `<g transform="translate(70 0)">${svg}</g>`
const toCover = (svg: string) => `<g transform="translate(-140 0)">${svg}</g>`

/** Classic: after the original tri-fold paper wallet. */
const classic: Render = (d, i) => {
  const slice = d.kind === 'slice'
  const id = `cl${clipIds++}`
  return `
    <defs>
      <linearGradient id="p${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffbea"/><stop offset="0.5" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffe99a"/></linearGradient>
      <radialGradient id="g${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
      <clipPath id="c${id}"><rect width="${W}" height="${H}" rx="2"/></clipPath>
    </defs>
    <g clip-path="url(#c${id})">
      <rect width="${W}" height="${H}" fill="url(#p${id})"/>
      <path d="${waves(0, -2, W, H + 4, 1.15, 0.9, 22)}" fill="none" stroke="#f2cf55" stroke-width="0.07" opacity="0.8"/>
      <path d="${waves(0, -1.5, W, H + 4, 2.3, 1.6, 41, 1.3)}" fill="none" stroke="#e6b800" stroke-width="0.06" opacity="0.45"/>
      ${toPrivate(`<circle cx="105" cy="50" r="40" fill="url(#g${id})"/>${mark(72, 17, 66, '#ffe58a', '#fff6cf', 0.6)}`)}
      ${toPublic(`<path d="${fan(14, 84, 10, -0.6, 1.9, 40, 12)}" fill="none" stroke="${INK}" stroke-width="0.1" opacity="0.4"/><path d="${ring(14.2, 84.3, 9.4, 10.6, 22)}" fill="none" stroke="${GOLD}" stroke-width="0.14"/>`)}
      ${toCover(`<path d="${fan(194, 16, 11, 1.9, 5.0, 46, 14)}" fill="none" stroke="${INK}" stroke-width="0.1" opacity="0.55"/><path d="${ring(194, 16, 10.3, 11.6, 24, 1)}" fill="none" stroke="${GOLD}" stroke-width="0.14"/>`)}
      <rect x="68.2" y="0" width="3.6" height="${H}" fill="#ffe27a"/>
      <rect x="138.2" y="0" width="3.6" height="${H}" fill="#ffe27a"/>
      <text transform="translate(70.9 ${H}) rotate(-90)" class="strip" fill="${INK}" fill-opacity="0.55">${repeatText('bsvwallet.app', 16)}</text>
      <text transform="translate(140.9 ${H}) rotate(-90)" class="strip" fill="${INK}" fill-opacity="0.55">${repeatText('bitcoinsv', 22)}</text>
      ${toPublic(`<text x="3" y="7" class="formula" fill="#d4a800">1 − Σ λᵏe⁻ᵏ/k! · (1 − (q/p)^(z−k))</text>`)}
      <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="1.6" fill="none" stroke="${GOLD}" stroke-width="0.35"/>
    </g>
    ${toPublic(`${mark(6.5, 76.5, 15.5)}${left(d, LOOK, true)}`)}
    ${toPrivate(middle(d, LOOK, i))}
    ${toCover(`${mark(185.5, 7.5, 17)}
    ${slice ? disc(165, 22, 9, SLICE_YELLOWS[i % 3], i + 1, 12, false) : ''}
    ${wordmark(slice ? 175 : 146, slice ? 43 : 40, 8.5, slice ? 'middle' : 'start')}
    ${cover(d, LOOK, i, slice ? 53 : 51)}
    <text x="147" y="94.5" class="tiny b" fill="${INK}">bsvwallet.app</text><text x="203" y="94.5" text-anchor="end" class="tiny" fill="${MUTED}">${say(slice ? 'footSlice' : 'footSeed', { n: i + 1, total: d.slices?.length ?? 3 })}</text>`)}`
}

/** Banknote: woven bands, a rosette, microtext. */
const banknote: Render = (d, i) => {
  const slice = d.kind === 'slice'
  const look: Look = {
    ...LOOK,
    seed: { eyebrow: 15.5, box: 18.5, row0: 24.5, gap: 6.4, qrY: 63.5, qr: 21 },
    leftTop: 3
  }
  const id = `bn${clipIds++}`
  return `
    <defs>
      <linearGradient id="p${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fffdf3"/><stop offset="0.5" stop-color="#ffffff"/><stop offset="1" stop-color="#fffbe8"/></linearGradient>
      <radialGradient id="r${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff6c8"/><stop offset="0.7" stop-color="#ffe98f" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      <clipPath id="c${id}"><rect width="${W}" height="${H}" rx="2"/></clipPath>
    </defs>
    <g clip-path="url(#c${id})">
      <rect width="${W}" height="${H}" fill="url(#p${id})"/>
      <path d="${waves(0, 10, W, H - 20, 1.3, 1.1, 14)}" fill="none" stroke="#f0cf5a" stroke-width="0.06" opacity="0.7"/>
      <rect x="0" y="0" width="${W}" height="7" fill="#fff1b8"/>
      <rect x="0" y="${H - 7}" width="${W}" height="7" fill="#fff1b8"/>
      <path d="${band(0, 3.8, W, 4.6, 6, 6)}" fill="none" stroke="${INK}" stroke-width="0.09" opacity="0.55"/>
      <path d="${band(0, H - 3.8, W, 4.6, 6, 6)}" fill="none" stroke="${INK}" stroke-width="0.09" opacity="0.55"/>
      <path d="${loops(0, 8.1, W, 2.6)}" fill="none" stroke="${GOLD}" stroke-width="0.14"/>
      <path d="${loops(0, H - 8.1, W, 2.6)}" fill="none" stroke="${GOLD}" stroke-width="0.14"/>
      ${toCover(`<circle cx="175" cy="30" r="23" fill="url(#r${id})"/>
      <path d="${rosette(175, 30, 96, 36, 40, 0.24)}" fill="none" stroke="${INK}" stroke-width="0.07" opacity="0.75"/>
      <path d="${rosette(175, 30, 84, 30, 52, 0.2, 0.2)}" fill="none" stroke="${GOLD}" stroke-width="0.07" opacity="0.8"/>
      <path d="${ring(175, 30, 12.2, 13.6, 30)}" fill="none" stroke="${INK}" stroke-width="0.12"/>`)}
      ${toPrivate(`<path d="${rosette(105, 50, 120, 45, 58, 0.36)}" fill="none" stroke="#f2d468" stroke-width="0.06" opacity="0.6"/>`)}
      <line x1="70" y1="10" x2="70" y2="${H - 10}" stroke="${INK}" stroke-width="0.12" stroke-dasharray="0.6 0.8" opacity="0.6"/>
      <line x1="140" y1="10" x2="140" y2="${H - 10}" stroke="${INK}" stroke-width="0.12" stroke-dasharray="0.6 0.8" opacity="0.6"/>
      <text x="2" y="1.9" class="micro" fill="${INK}">${repeatText('BSVWALLET.APP · PEER-TO-PEER ELECTRONIC CASH ·', 12)}</text>
      <text x="2" y="${H - 0.6}" class="micro" fill="${INK}">${repeatText('BSVWALLET.APP · PEER-TO-PEER ELECTRONIC CASH ·', 12)}</text>
      <rect x="0.6" y="0.6" width="${W - 1.2}" height="${H - 1.2}" rx="1.6" fill="none" stroke="${INK}" stroke-width="0.35"/>
    </g>
    ${toPublic(left(d, look))}
    ${toPrivate(middle(d, look, i))}
    ${toCover(`${slice ? disc(175, 30, 10.5, SLICE_YELLOWS[i % 3], i + 1, 14) : mark(164, 19, 22)}
    ${cover(d, look, i, slice ? 50 : 47.5)}
    ${mark(152.5, 84.6, 4.6)}${wordmark(158, 88.3, 4.4)}
    <text x="203" y="88.3" text-anchor="end" class="tiny b" fill="${INK}">bsvwallet.app</text>`)}`
}

/** Minimal: white, gold hairlines, a small gold dragon. */
const minimal: Render = (d, i) => {
  const slice = d.kind === 'slice'
  const total = d.slices?.length ?? 3
  return `
    <rect width="${W}" height="${H}" fill="#fff"/>
    <rect x="140" y="0" width="70" height="${H}" fill="#FFFAE6"/>
    <rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="2.5" fill="none" stroke="${GOLD}" stroke-width="0.3"/>
    ${[70, 140].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="2.2" stroke="${INK}" stroke-width="0.2"/><line x1="${x}" y1="${H - 2.2}" x2="${x}" y2="${H}" stroke="${INK}" stroke-width="0.2"/>`).join('')}
    ${toPublic(left(d, LOOK))}
    ${toPrivate(middle(d, LOOK, i))}
    ${toCover(`${dragon(147, 9, 13, GOLD)}
    ${wordmark(162, 18.3, 6)}
    <text x="162" y="22.4" class="tiny" fill="${MUTED}">bsvwallet.app</text>
    ${slice ? `<text x="147" y="48" style="font:900 26px Nunito;letter-spacing:-1px" fill="${GOLD}" stroke="${INK}" stroke-width="0.25" paint-order="stroke">${i + 1}</text><text x="163.5" y="48" class="h2" fill="${INK}">${say('ofTotal', { total })}</text>` : ''}
    ${cover(d, LOOK, i, slice ? 56 : 46, 147, 'start', true)}
    <text x="201" y="94" text-anchor="end" class="tiny" fill="${MUTED}">${say(slice ? 'footSlice' : 'footSeed', { n: i + 1, total })}</text>`)}`
}

/** Certificate: a black double frame, corner rosettes, a dragon medallion. */
const certificate: Render = (d, i) => {
  const slice = d.kind === 'slice'
  const look: Look = {
    ...LOOK,
    rule: '#e8cf7a',
    seed: { eyebrow: 16, box: 19, row0: 26, gap: 6.9, qrY: 67, qr: 22 },
    leftTop: 1.5
  }
  const corners = [
    [8, 8],
    [W - 8, 8],
    [8, H - 8],
    [W - 8, H - 8]
  ]
  return `
    <rect width="${W}" height="${H}" fill="#fff"/>
    <path d="${waves(4, 4, W - 8, H - 8, 1.6, 0.7, 12)}" fill="none" stroke="${GOLD}" stroke-width="0.05" opacity="0.5"/>
    <rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="none" stroke="${INK}" stroke-width="0.6"/>
    <rect x="3.3" y="3.3" width="${W - 6.6}" height="${H - 6.6}" fill="none" stroke="${INK}" stroke-width="0.15"/>
    <text x="${W / 2}" y="5.6" text-anchor="middle" class="micro" fill="${INK}">${repeatText('BSVWALLET.APP', 14)}</text>
    <text x="${W / 2}" y="${H - 4.4}" text-anchor="middle" class="micro" fill="${INK}">${repeatText('BSVWALLET.APP', 14)}</text>
    ${corners.map(([x, y], k) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#fff"/><path d="${rosette(x, y, 60, 22, 26, 0.085, k)}" fill="none" stroke="${INK}" stroke-width="0.06"/><path d="${ring(x, y, 4.6, 5.4, 18)}" fill="none" stroke="${GOLD}" stroke-width="0.12"/>`).join('')}
    ${[70, 140].map(x => `<line x1="${x}" y1="7" x2="${x}" y2="${H - 7}" stroke="${INK}" stroke-width="0.1" stroke-dasharray="0.4 1" opacity="0.5"/>`).join('')}
    ${toPublic(left(d, look))}
    ${toPrivate(middle(d, look, i))}
    ${toCover(`<circle cx="175" cy="26" r="15.5" fill="#fff"/>
    <path d="${rosette(175, 26, 96, 36, 40, 0.17)}" fill="none" stroke="${GOLD}" stroke-width="0.07"/>
    <path d="${ring(175, 26, 13.2, 14.6, 32)}" fill="none" stroke="${INK}" stroke-width="0.12"/>
    <circle cx="175" cy="26" r="12.4" fill="${slice ? SLICE_YELLOWS[i % 3] : '#FFF3C4'}" stroke="${INK}" stroke-width="0.35"/>
    ${slice ? `${dragon(166.5, 17.5, 17, INK, 0.14)}<text x="175" y="30.5" text-anchor="middle" style="font:900 12px Nunito" fill="${INK}">${i + 1}</text>` : dragon(165.5, 16.5, 19, INK)}
    ${cover(d, look, i, 46.5)}
    ${wordmark(175, 88.4, 4.6, 'middle')}
    <text x="175" y="91.6" text-anchor="middle" class="tiny" fill="${MUTED}">bsvwallet.app</text>`)}`
}

/** Satoshi: the original gold coin on a sunburst. */
const satoshi: Render = (d, i, a) => {
  const slice = d.kind === 'slice'
  const id = `st${clipIds++}`
  const coin = (x: number, y: number, size: number, op = 1) =>
    a.satoshi
      ? `<image href="${a.satoshi}" x="${x}" y="${y}" width="${size}" height="${size}" opacity="${op}"/>`
      : mark(x, y, size, GOLD, '#fff', op)
  return `
    <defs>
      <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#fff4cc"/></linearGradient>
      <radialGradient id="r${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFE27A" stop-opacity="0.9"/><stop offset="1" stop-color="#FFE27A" stop-opacity="0"/></radialGradient>
      <clipPath id="c${id}"><rect width="${W}" height="${H}" rx="2"/></clipPath>
      <clipPath id="k${id}"><rect x="0" y="0" width="70" height="${H}"/></clipPath>
    </defs>
    <g clip-path="url(#c${id})">
      <rect width="${W}" height="${H}" fill="url(#p${id})"/>
      <path d="${waves(0, 0, W, H, 0.9, 0.35, 9)}" fill="none" stroke="${INK}" stroke-width="0.03" opacity="0.12"/>
      <g clip-path="url(#k${id})">${toCover(`<path d="${rays(175, 24, 0, 80, 48)}" fill="#FFE27A" opacity="0.45"/><circle cx="175" cy="24" r="26" fill="url(#r${id})"/>`)}</g>
      ${toPrivate(coin(75, 20, 60, 0.1))}
      <rect x="3" y="3" width="${W - 6}" height="${H - 6}" rx="1.5" fill="none" stroke="${INK}" stroke-width="0.25"/>
      <rect x="4.2" y="4.2" width="${W - 8.4}" height="${H - 8.4}" rx="1" fill="none" stroke="${GOLD}" stroke-width="0.5"/>
      ${[70, 140].map(x => `<line x1="${x}" y1="6" x2="${x}" y2="${H - 6}" stroke="${INK}" stroke-width="0.1" stroke-dasharray="0.4 1" opacity="0.5"/>`).join('')}
    </g>
    ${toPublic(left(d, LOOK))}
    ${toPrivate(middle(d, LOOK, i))}
    ${toCover(`${coin(159, 7, 32)}
    ${slice ? disc(187, 33, 6.4, SLICE_YELLOWS[i % 3], i + 1, 8.6) : ''}
    ${cover(d, LOOK, i, 48)}
    ${wordmark(175, 89.6, 4.6, 'middle')}
    <text x="175" y="93" text-anchor="middle" class="tiny b" fill="${INK}">bsvwallet.app</text>`)}`
}

/** The scroll dragon: three engraved lines, gold under ink. */
const scrollDragon = (x: number, y: number, size: number) =>
  `${dragonLine(x, y, size, GOLD, size * 0.02)}${dragonLine(x, y, size, INK, size * 0.006)}${dragonLine(x + size * 0.048, y + size * 0.048, size * 0.904, INK, size * 0.003, 0.6)}`

/** Dragon: one great engraved dragon behind all three panels, a fret-cornered frame. */
const dragonDesign: Render = (d, i) => {
  const slice = d.kind === 'slice'
  const id = `dw${clipIds++}`
  const corner = (x: number, y: number, sx: number, sy: number) =>
    `<path d="M${x} ${y + sy * 9} V${y} H${x + sx * 9} M${x + sx * 1.4} ${y + sy * 7} V${y + sy * 1.4} H${x + sx * 7} M${x + sx * 2.8} ${y + sy * 5} V${y + sy * 2.8} H${x + sx * 5} V${y + sy * 5} H${x + sx * 4.2}" fill="none" stroke="${GOLD}" stroke-width="0.35"/>`
  return `
    <defs>
      ${engraving(`e${id}`, '#f0cf5a', 9, 2.2)}${engraving(`f${id}`, '#e8c34a', 18, 1.2)}
      <clipPath id="c${id}"><rect width="${W}" height="${H}" rx="1.5"/></clipPath>
    </defs>
    <g clip-path="url(#c${id})">
      <rect width="${W}" height="${H}" fill="#ffffff"/>
      ${dragonLine(40, -16, 132, 'none', 0, 0.4, `url(#e${id})`)}${dragonLine(40, -16, 132, 'none', 0, 0.4, `url(#f${id})`)}${dragonLine(40, -16, 132, '#e6b800', 0.22, 0.5)}
      <rect x="2.2" y="2.2" width="${W - 4.4}" height="${H - 4.4}" fill="none" stroke="${GOLD}" stroke-width="0.35"/>
      <rect x="3.4" y="3.4" width="${W - 6.8}" height="${H - 6.8}" fill="none" stroke="${INK}" stroke-width="0.1"/>
      ${corner(4.6, 4.6, 1, 1)}${corner(W - 4.6, 4.6, -1, 1)}${corner(4.6, H - 4.6, 1, -1)}${corner(W - 4.6, H - 4.6, -1, -1)}
      ${[70, 140].map(x => `<line x1="${x}" y1="6" x2="${x}" y2="${H - 6}" stroke="${INK}" stroke-width="0.1" stroke-dasharray="0.4 1" opacity="0.5"/>`).join('')}
      ${toCover(`<rect x="142" y="5" width="66" height="${H - 10}" fill="#ffffff" opacity="0.55"/>`)}
    </g>
    ${toPublic(left(d, { ...LOOK, leftTop: 1 }))}
    ${toPrivate(middle(d, LOOK, i))}
    ${toCover(`<circle cx="160" cy="20" r="10.5" fill="#ffffff" stroke="${GOLD}" stroke-width="0.5"/><circle cx="160" cy="20" r="9.6" fill="none" stroke="${INK}" stroke-width="0.12"/>
    ${scrollDragon(151.2, 11.2, 17.6)}
    ${slice ? disc(190, 20, 7.2, SLICE_YELLOWS[i % 3], i + 1, 10, false) : `<text x="175" y="21" class="h2" fill="${INK}" style="font-size:4.6px">Bitcoin<tspan fill="${GOLD}">SV</tspan></text>`}
    ${cover(d, LOOK, i, 46, 147, 'start')}
    ${slice ? wordmark(147, 90.5, 4.6) : ''}<text x="203" y="90.5" text-anchor="end" class="tiny b" fill="${INK}">bsvwallet.app</text>`)}`
}

/** Name and blurb are read when shown, not when the module loads, so they follow the chosen language. */
export const NOTE_DESIGNS: { id: NoteDesignId; readonly name: string; readonly blurb: string; render: Render }[] = [
  {
    id: 'minimal',
    get name() {
      return appT('print.designs.minimal.name')
    },
    get blurb() {
      return appT('print.designs.minimal.blurb')
    },
    render: minimal
  },
  {
    id: 'satoshi',
    get name() {
      return appT('print.designs.satoshi.name')
    },
    get blurb() {
      return appT('print.designs.satoshi.blurb')
    },
    render: satoshi
  },
  {
    id: 'classic',
    get name() {
      return appT('print.designs.classic.name')
    },
    get blurb() {
      return appT('print.designs.classic.blurb')
    },
    render: classic
  },
  {
    id: 'banknote',
    get name() {
      return appT('print.designs.banknote.name')
    },
    get blurb() {
      return appT('print.designs.banknote.blurb')
    },
    render: banknote
  },
  {
    id: 'dragon',
    get name() {
      return appT('print.designs.dragon.name')
    },
    get blurb() {
      return appT('print.designs.dragon.blurb')
    },
    render: dragonDesign
  },
  {
    id: 'certificate',
    get name() {
      return appT('print.designs.certificate.name')
    },
    get blurb() {
      return appT('print.designs.certificate.blurb')
    },
    render: certificate
  }
]

/** The centre of the private panel, in page millimetres: the panel is drawn at 105 and placed at +70. */
const PRIVATE_CX = 175

/**
 * Where the Print ID line sits, in mm of the 210 x 99 drawing: a line of its
 * own under the slice's code, in the private panel, however many lines that
 * code takes (two for a slice without a Print ID, three with one).
 *
 * It is measured from the code rather than pinned to the page, which is what
 * went wrong before: the tag sat at a fixed y 84 to 89.2 chosen when a slice
 * set in two lines, and the Print ID — the fifth part a slice gained, which
 * made it three — was printed over its own third line.
 *
 * Clear of every design's frame, footer band and corner ornaments, which start
 * below y 89.5 or right of x 196.
 */
export function printIdBox(code: string): { x: number; y: number; width: number; height: number; baseline: number } {
  const last = SLICE_CODE_TOP + CODE_LEADING * (sliceCodeLines(code) - 1)
  // 4.3 below the last line's baseline: 1.3mm of air under its descenders, then the tag
  const baseline = last + 4.3
  return { x: PRIVATE_CX - 20, y: baseline - 2.9, width: 40, height: 3.9, baseline }
}

/** The Print ID, small, on a line of its own under a slice's code. */
const printIdTag = (d: NoteData, i: number) => {
  if (d.kind !== 'slice' || !d.printId) return ''
  const b = printIdBox(d.slices?.[i] ?? '')
  return `<rect class="printid-bg" x="${b.x}" y="${b.y}" width="${b.width}" height="${b.height}" rx="0.8" fill="#ffffff" fill-opacity="0.88"/><text class="printid" x="${PRIVATE_CX}" y="${b.baseline}" text-anchor="middle">${svgText(englishT('print.printId', { id: formatPrintId(d.printId) }))}</text>`
}

/** One note as SVG, drawn at `width` (the page scales it; the drawing is 210 × 99 mm). */
export function noteSvg(design: NoteDesignId, d: NoteData, i: number, a: NoteAssets, width = '210mm'): string {
  const render = NOTE_DESIGNS.find(x => x.id === design)?.render ?? minimal
  const height = `calc(${width} * ${H / W})`
  return `<svg class="note" viewBox="0 0 ${W} ${H}" style="width:${width};height:${height}" xmlns="http://www.w3.org/2000/svg">${render(d, i, a)}${printIdTag(d, i)}</svg>`
}

/** The type the notes are set in (the page supplies Nunito's @font-face). */
export const NOTE_CSS = `
.note text{font-family:'Nunito',sans-serif}
.note .eyebrow{font-size:2.6px;font-weight:800;letter-spacing:0.35px}
.note .eyebrow-sm{font-size:2.05px;font-weight:800;letter-spacing:0.25px}
.note .h1{font-size:6px;font-weight:900;letter-spacing:-0.15px}
.note .h2{font-size:3.6px;font-weight:800}
.note .sub{font-size:2.8px;font-weight:600}
.note .label{font-size:2.3px;font-weight:800;letter-spacing:0.3px}
.note .written{font-size:3.3px;font-weight:800;letter-spacing:-0.02px}
.note .tiny{font-size:2.35px;font-weight:600}
.note .printid{font-size:2.6px;font-weight:800;letter-spacing:0.3px;fill:#141414}
.note .mono{font-variant-numeric:tabular-nums}
.note .b{font-weight:800}
.note .num{font-size:2.3px;font-weight:700}
.note .word{font-size:3.6px;font-weight:800}
.note .word-sm{font-size:2.9px;font-weight:800}
.note .disc-sm{font-size:6px;font-weight:900}
.note .strip{font-size:2.6px;font-weight:800;letter-spacing:0.2px}
.note .formula{font-size:3px;font-style:italic;font-weight:600}
.note .micro{font-size:1.25px;font-weight:700;letter-spacing:0.1px}
.note .code{font-size:2.05px;font-weight:600;font-variant-numeric:tabular-nums}
.note .center{text-align:center}`
