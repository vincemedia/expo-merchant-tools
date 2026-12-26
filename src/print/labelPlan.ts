// What goes on each 50 × 30 mm label for a label printer (src/print/LabelView
// .tsx draws them; DesignSheet makes each a PNG to share, as Niimbot printers
// and labelprint.bsvb.net take images). Pure, so it can be tested anywhere.
//
// A phrase: its words (12 to a label), then its QR code; and, if wanted, two
// stickers that are safe to share: "BitcoinSV Accepted Here" (a QR code that
// pays this wallet, for a shop's counter) and "Wallets on this phrase" (every
// wallet it restores, with their paths). A slice: a label each, its QR code and
// number. The secret labels and the wallets sticker carry the set's code (from
// the wallet ID), so they're plainly one set.
import type { NoteData, PathWallet } from './designs'
import { formatPrintId } from './printId'
import { appT, englishT } from '../i18n'

export const LABEL_W = 50
export const LABEL_H = 30

/** Millimetres to the inch, for the stock that is sold in inches. */
const IN = 25.4

/**
 * What the Accepted Here sticker can be printed on.
 *
 * 50 × 30 is the app's own label and what everything else here is drawn at;
 * the rest are the other rolls a counter printer is sold with. They are the
 * same sticker rather than other designs — `LabelView` lays it out in
 * proportion to the label's height, and fits the lines that could run out of
 * room to the room there is.
 *
 * The same list the website's sticker maker offers (`lib/sticker.ts` in
 * bitcoinsv-wallet-landing), less the sheets of paper, which a phone has no
 * printer for.
 */
export type LabelSizeId = '50x30' | '57x32' | '62x40' | '40x30' | '80x50' | '100x50' | '89x36' | '4x6in'

export interface LabelSize {
  id: LabelSizeId
  /** on its chip, the way the roll is sold */
  name: string
  /** in the file's name, so eight of these in a downloads folder are told apart */
  stock: string
  /** millimetres */
  w: number
  h: number
  /** behind "More sizes" rather than out on the row */
  more?: true
}

export const LABEL_SIZES: LabelSize[] = [
  { id: '50x30', name: '50 × 30 mm', stock: '50x30mm', w: LABEL_W, h: LABEL_H },
  { id: '57x32', name: '57 × 32 mm', stock: '57x32mm', w: 57, h: 32 },
  {
    id: '62x40',
    // read when shown, so it follows the chosen language
    get name() {
      return appT('print.labels.size62')
    },
    stock: '62mm',
    w: 62,
    h: 40
  },
  { id: '40x30', name: '40 × 30 mm', stock: '40x30mm', w: 40, h: 30, more: true },
  { id: '80x50', name: '80 × 50 mm', stock: '80x50mm', w: 80, h: 50, more: true },
  { id: '100x50', name: '100 × 50 mm', stock: '100x50mm', w: 100, h: 50, more: true },
  // Dymo's address label, which is the roll already in a lot of back offices
  { id: '89x36', name: '89 × 36 mm', stock: '89x36mm', w: 89, h: 36, more: true },
  // tall enough to be its own layout rather than a rescale
  { id: '4x6in', name: '4 × 6 in', stock: '4x6in', w: 4 * IN, h: 6 * IN, more: true }
]

/** The app's own label: what every other design here is drawn at. */
export const LABEL = LABEL_SIZES[0]

export const labelSize = (id: LabelSizeId): LabelSize => LABEL_SIZES.find(s => s.id === id) ?? LABEL

/** Upright when it is taller than it is wide: a 4 × 6 is a different sticker, not a bigger one. */
export const isTall = (size: { w: number; h: number }): boolean => size.h > size.w

export type LabelSpec =
  | {
      type: 'words'
      words: string[]
      from: number
      total: number
      split: boolean
      footer: string
      part: string
      set: string
    }
  | {
      type: 'qr'
      qr: string
      slice: number | null
      title: string
      sub: string
      tag?: string
      foot: string
      set: string
    }
  | { type: 'accepted'; qr: string; handle?: string; shop?: string }
  | { type: 'wallets'; wallets: PathWallet[]; goesWith: string; tag?: string; set: string }

export interface PlannedLabel {
  spec: LabelSpec
  /** what it is, in the list of labels to share */
  title: string
  /** the PNG's name */
  fileName: string
}

/** A short code for the set: the same on every label of one backup. */
export const setCode = (walletId: string) => walletId.slice(2, 8).toUpperCase()

/** A label as much as fits a tag's two short lines. */
export const fitTag = (label: string) => (label.length > 26 ? label.slice(0, 25).trimEnd() + '…' : label)

/** What the Accepted Here sticker needs: its pay QR code (the website pay link), and who it pays. */
export interface AcceptedSticker {
  qr: string
  handle?: string | null
  /** the shop's name, typed in */
  shop?: string
}

/** The "BitcoinSV Accepted Here" sticker: safe to share, it only pays this wallet. */
export function acceptedLabel({ qr, handle, shop }: AcceptedSticker, size: LabelSize = LABEL): PlannedLabel {
  const name = shop?.trim()
  return {
    spec: { type: 'accepted', qr, handle: handle ?? undefined, shop: name ? fitTag(name) : undefined },
    title: englishT('print.labels.acceptedTitle'),
    // the stock in the name: a label app asks what size the image is, and
    // eight of these otherwise land in the same folder under the same name
    fileName: `BitcoinSV Accepted Here${name ? ` ${name.replace(/[\\/:*?"<>|]/g, '')}` : ''} ${size.stock}.png`
  }
}

export function planLabels(
  data: NoteData,
  { accepted, wallets: withWallets = false }: { accepted?: AcceptedSticker; wallets?: boolean } = {}
): PlannedLabel[] {
  const set = data.kind === 'slice' && data.printId ? formatPrintId(data.printId) : setCode(data.walletId)
  if (data.kind === 'seed') {
    const words = data.words ?? []
    const tag = data.labels?.[0]?.trim() || undefined
    const chunks = Array.from({ length: Math.ceil(words.length / 12) }, (_, k) => words.slice(k * 12, k * 12 + 12))
    const parts = chunks.length + 1
    const labels: PlannedLabel[] = chunks.map((chunk, k) => ({
      spec: {
        type: 'words',
        words: chunk,
        from: k * 12,
        total: words.length,
        split: chunks.length > 1,
        footer: tag ? fitTag(tag) : englishT('print.labels.neverPhotograph'),
        part: `${k + 1}/${parts}`,
        set
      },
      title:
        chunks.length > 1
          ? englishT('print.labels.wordsRange', { from: k * 12 + 1, to: k * 12 + chunk.length })
          : englishT('print.labels.theWords', { n: words.length }),
      fileName: `Recovery phrase ${set} ${k + 1} of ${parts}.png`
    }))
    labels.push({
      spec: {
        type: 'qr',
        qr: data.phraseQr ?? '',
        slice: null,
        title: englishT('print.recoveryPhrase'),
        sub: englishT('print.labels.phraseQrSub', { n: words.length }),
        tag: tag && fitTag(tag),
        foot: `${parts}/${parts}`,
        set
      },
      title: englishT('print.labels.phraseQrTitle'),
      fileName: `Recovery phrase ${set} ${parts} of ${parts}.png`
    })
    if (accepted) labels.push(acceptedLabel(accepted))
    if (withWallets) {
      labels.push({
        spec: {
          type: 'wallets',
          wallets: data.wallets?.length
            ? data.wallets
            : [{ index: 0, name: englishT('print.defaultWalletName', { n: 1 }) }],
          goesWith: englishT('print.labels.goesWith', { part: `1/${parts}` }),
          tag: tag && fitTag(tag),
          set
        },
        title: englishT('print.labels.walletsTitle'),
        fileName: `Recovery phrase ${set} wallets.png`
      })
    }
    return labels
  }
  const total = data.slices?.length ?? 3
  return (data.sliceQrs ?? []).map((qr, i) => {
    const tag = data.labels?.[i]?.trim() || undefined
    return {
      spec: {
        type: 'qr',
        qr,
        slice: i + 1,
        title: englishT('print.labels.sliceBig', { n: i + 1, total }),
        sub: englishT('print.labels.sliceSub'),
        tag: tag && fitTag(tag),
        foot: 'bsvwallet.app',
        set
      },
      title: englishT('print.sliceTitle', { n: i + 1, total }),
      fileName: `Key slice ${set} ${i + 1} of ${total}.png`
    }
  })
}
