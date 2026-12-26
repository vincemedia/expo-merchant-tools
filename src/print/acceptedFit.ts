// The sums the "Accepted Here" sticker needs before it can be drawn: how wide
// its fixed lines set, how much room the band has for ACCEPTED HERE, and how
// much the text column has for the fees line.
//
// Here rather than in LabelView.tsx because none of it is drawing, and because
// every roll in LABEL_SIZES has to be held to it: a size whose band overlaps
// or whose claims run off the edge should fail a test, not reach a counter.
import { LABEL_H, type LabelSize } from './labelPlan'

/** What the band says after the mark, and the only words on it. */
export const ACCEPTED = 'ACCEPTED HERE'

/** The three claims at the foot of the column. */
export const FEES_LINE = 'instant · fees < 1¢ · person to person'

/** The fees line's size on the app's own 50 × 30, where the three fill about 95% of the column. */
export const FEES_SIZE = 1.45

/** Under this a thermal head draws mush rather than letters, so the line comes off instead. */
export const FEES_MIN = 1.2

/**
 * How wide the sticker's fixed lines set, in ems of their own size.
 *
 * Every one of them is a constant, so its width can be one too: measured with
 * HarfBuzz against the files the app ships — nunito_900black for the band,
 * which asks for `font-weight="900"`, and nunito_800extra_bold for the fees
 * line. Neither can be measured where it is used: the band is an SVG string,
 * and the column's width is arithmetic rather than something laid out and
 * read back.
 */
export const EM = { bitcoin: 3.367, sv: 1.379, accepted: 8.421, fees: 17.294, scan: 5.627 }

/** The one instruction, and the largest thing on the sticker. */
export const SCAN = 'Scan to pay'

/** How far the instruction is tracked in, in millimetres at the app's own size: room it gives back. */
const SCAN_TRACK = 0.1

/** The SV at 0.58 of the name, its baseline 0.3 of that above the rest (src/ui/CoinName.tsx). */
export const SV = { size: 0.58, rise: 0.3 }

export interface BandPieces {
  logo: number
  logoPad: number
  tagPad: number
  /** where "Bitcoin" starts */
  nameX: number
  name: number
  sv: number
  svRise: number
  track: number
  tag: number
  /** the clear space left between the chain's name and ACCEPTED HERE */
  gap: number
}

/**
 * The band's pieces, in millimetres, for a band `w` wide and `h` tall.
 *
 * Everything is a share of the band's own height, which on the app's label is
 * 6.6 mm: the band on a taller roll is this band, further away. The exception
 * is ACCEPTED HERE, which is sized to the room the name leaves rather than to
 * the height — a 62 mm roll is 10 mm taller than the app's label and only
 * 12 mm wider, so type sized off the height outgrew the width it had to cross
 * and the tag ran into the name.
 */
export function bandPieces(w: number, h: number): BandPieces {
  const z = h / 6.6
  const logo = 4.4 * z
  const logoPad = (h - logo) / 2
  const tagPad = 2.4 * z
  const nameX = logoPad + logo + 0.9 * z
  // never larger than on the app's own label, and never wider than its share of the band
  const name = Math.min(3 * z, (w * 0.42) / (EM.bitcoin + EM.sv * SV.size))
  const sv = name * SV.size
  const track = 0.14 * z
  const nameEnd = nameX + EM.bitcoin * name + EM.sv * sv
  // what is left for the tag, less a clear gap after the name
  const room = Math.max(w - tagPad - nameEnd - h * 0.35, h * 0.25)
  const tag = Math.min(2.45 * z, Math.max(room - track * (ACCEPTED.length - 1), 0) / EM.accepted)
  const tagW = EM.accepted * tag + track * (ACCEPTED.length - 1)
  return {
    logo,
    logoPad,
    tagPad,
    nameX,
    name,
    sv,
    svRise: name * SV.rise,
    track,
    tag,
    gap: w - tagPad - tagW - nameEnd
  }
}

/** How much bigger this label is than the app's own: everything on the wide sticker is scaled by it. */
export const scaleOf = (size: LabelSize): number => size.h / LABEL_H

/**
 * The text column's width in millimetres: what is left of a wide label once
 * the padding, the square code and the gap beside it have taken theirs.
 */
export function acceptedColumn(size: LabelSize): number {
  const k = scaleOf(size)
  const pad = 1.4 * k
  const qr = size.h - 2 * pad - 6.6 * k - 1.3 * k
  return size.w - 2 * pad - qr - 1.6 * k
}

/**
 * The size to set "Scan to pay" at: as big as the app's own label sets it,
 * and no wider than the column.
 *
 * It is one phrase and is set as one — a sticker that says "Scan" above "to
 * pay" reads as two instructions for a moment before it reads as one — so on
 * a narrow roll the size gives way rather than the line. The tracking is part
 * of the sum: it is 1 mm of the 26 the app's own column has, which is the
 * difference between this fitting at 4.8 mm and being shrunk for no reason.
 */
export function scanSize(column: number, scale: number, withShop: boolean): number {
  const nominal = (withShop ? 4.4 : 4.8) * scale
  return Math.min(nominal, (column + SCAN_TRACK * scale * (SCAN.length - 1)) / EM.scan)
}

/**
 * The size to set the fees line at, or 0 when it comes off.
 *
 * It is the one line here with no second line to fall back on and nothing to
 * shrink for: a 40 × 30 leaves a 16 mm column, which would set the three
 * claims at under a millimetre. A line nobody can read is not worth the room.
 */
export function feesSize(column: number, scale: number): number {
  const size = Math.min(FEES_SIZE * scale, column / EM.fees)
  return size >= FEES_MIN ? size : 0
}
