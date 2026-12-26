import fs from 'fs'
import path from 'path'
import QRCode from 'qrcode'
import { Mnemonic } from '@bsv/sdk'
import { generateEntropyShares } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { hdFromMnemonic, deriveProfileKeys } from '@bsv/expo-wallet-toolbox/core/mnemonicWallet'
import { backupDocument, PRINT_DESIGNS, type PrintDesignId } from '../src/print/document'
import { LABEL, LABEL_SIZES, acceptedLabel, isTall, labelSize, planLabels, setCode } from '../src/print/labelPlan'
import { EM, FEES_MIN, SCAN, acceptedColumn, bandPieces, feesSize, scaleOf, scanSize } from '../src/print/acceptedFit'
import {
  CODE_LEADING,
  NOTE_DESIGNS,
  NOTE_CSS,
  SLICE_CODE_TOP,
  SLICE_LINE_MAX,
  labelLines,
  noteSvg,
  printIdBox,
  sliceCodeLines,
  sliceLineLength,
  type NoteData
} from '../src/print/designs'
import { attachPrintId } from '../src/print/printId'
import { recoverSecretFromShares } from '@bsv/expo-wallet-toolbox/core/recovery/shares'
import { noteData } from '../src/print/printBackup'
import { qrSvg } from '../src/print/qr'
import { sliceFromLink, sliceLink } from '../src/restore/sliceLink'

// a throwaway wallet, made fresh each run: never a real one
const mnemonic = Mnemonic.fromRandom(128).toString()
const words = mnemonic.split(' ')
const slices = generateEntropyShares(Mnemonic.fromString(mnemonic).toEntropy())
const walletId = deriveProfileKeys(hdFromMnemonic(mnemonic), 0).identityKey
const wallets = [
  { index: 0, name: '@satoshi' },
  { index: 1, name: 'Savings' },
  { index: 2, name: 'Wallet 3' }
]
/** the page's words, without markup: long codes are set over several lines */
const text = (html: string) => {
  // everything outside <…>, read once (no regex pass to leave half a tag)
  let out = ''
  let inTag = false
  for (const c of html) {
    if (c === '<') inTag = true
    else if (c === '>') inTag = false
    else if (!inTag) out += c
  }
  return out
}
const svg = (n: number) => `<svg viewBox="0 0 1 1" data-qr="${n}"></svg>`

const seed: NoteData = { kind: 'seed', words, phraseQr: svg(-1), walletId, walletIdQr: svg(-2), wallets }
const slice: NoteData = { kind: 'slice', slices, sliceQrs: slices.map((_, i) => svg(i)), walletId, walletIdQr: svg(-2) }

describe.each(PRINT_DESIGNS.map(d => d.id))('%s', design => {
  test('a recovery phrase: every word, its code, the wallet ID and each wallet’s paths', () => {
    const html = backupDocument({ design, data: seed, printed: new Date('2026-10-11') })
    words.forEach(w => expect(html).toContain(`>${w}<`))
    expect(html).toContain('data-qr="-1"')
    expect(html).toContain('data-qr="-2"')
    wallets.forEach(w => {
      expect(html).toContain(`m/0'/${w.index}'`)
      expect(html).toContain(`m/1'/${w.index}'`)
    })
    expect(html).toContain('bsvwallet.app')
  })

  test('key slices: one page each, each with its own code', () => {
    const html = backupDocument({ design, data: slice, printed: new Date('2026-10-11') })
    slices.forEach((s, i) => {
      expect(text(html)).toContain(s)
      expect(html).toContain(`data-qr="${i}"`)
    })
    expect(html.match(/class="(page|sheet)"/g)).toHaveLength(3)
    expect(html).toContain('bsvwallet.app')
  })
})

describe.each(PRINT_DESIGNS.map(d => d.id))('labels: %s', design => {
  test('a typed label is printed on the label line, for the phrase and for each slice', () => {
    const seedHtml = text(
      backupDocument({ design, data: { ...seed, labels: ['Home safe'] }, printed: new Date('2026-10-11') })
    )
    expect(seedHtml).toContain('Home safe')
    const sliceHtml = text(
      backupDocument({
        design,
        data: { ...slice, labels: ['Desk drawer', 'Sam', 'Bank box'] },
        printed: new Date('2026-10-11')
      })
    )
    for (const l of ['Desk drawer', 'Sam', 'Bank box']) expect(sliceHtml).toContain(l)
  })

  test('a label is escaped', () => {
    const html = backupDocument({
      design,
      data: { ...seed, labels: ['<b>Mum & Dad</b>'] },
      printed: new Date('2026-10-11')
    })
    expect(html).not.toContain('<b>Mum')
    expect(html).toContain('&lt;b&gt;Mum &amp; Dad&lt;/b&gt;')
  })
})

describe('label printer', () => {
  test('a 12-word phrase is two labels: the words, then the code; every label marked with the set', () => {
    const labels = planLabels({ ...seed, labels: ['Home safe'] })
    expect(labels.map(l => l.spec.type)).toEqual(['words', 'qr'])
    const first = labels[0].spec
    expect(first.type === 'words' && first.words).toEqual(words)
    expect(labels.every(l => 'set' in l.spec && l.spec.set === setCode(walletId))).toBe(true)
    expect(labels[1].spec.type === 'qr' && labels[1].spec.tag).toBe('Home safe')
    expect(labels.map(l => l.fileName)).toEqual([
      `Recovery phrase ${setCode(walletId)} 1 of 2.png`,
      `Recovery phrase ${setCode(walletId)} 2 of 2.png`
    ])
  })

  test('the extra stickers: Accepted Here pays the wallet; Wallets lists every wallet the phrase restores', () => {
    const labels = planLabels(seed, {
      accepted: { qr: '<svg data-pay></svg>', handle: '@satoshi', shop: 'Joe’s Coffee' },
      wallets: true
    })
    expect(labels.map(l => l.spec.type)).toEqual(['words', 'qr', 'accepted', 'wallets'])
    const accepted = labels[2].spec
    expect(accepted).toEqual({ type: 'accepted', qr: '<svg data-pay></svg>', handle: '@satoshi', shop: 'Joe’s Coffee' })
    expect(labels[2].fileName).toBe('BitcoinSV Accepted Here Joe’s Coffee 50x30mm.png')
    const w = labels[3].spec
    expect(w.type === 'wallets' && w.wallets).toEqual(wallets)
    expect(w.type === 'wallets' && w.set).toBe(setCode(walletId))
    expect(w.type === 'wallets' && w.goesWith).toBe('Recovery phrase · 1/2')
  })

  test('the Accepted Here sticker on its own, from Get paid', () => {
    const l = acceptedLabel({ qr: '<svg></svg>', handle: null, shop: '  ' })
    expect(l.spec).toEqual({ type: 'accepted', qr: '<svg></svg>', handle: undefined, shop: undefined })
    expect(l.fileName).toBe('BitcoinSV Accepted Here 50x30mm.png')
  })

  test('the roll it is printed on is named in the file, so eight of these are told apart', () => {
    const name = (id: Parameters<typeof labelSize>[0]) => acceptedLabel({ qr: '<svg></svg>' }, labelSize(id)).fileName
    expect(name('4x6in')).toBe('BitcoinSV Accepted Here 4x6in.png')
    expect(name('89x36')).toBe('BitcoinSV Accepted Here 89x36mm.png')
    expect(new Set(LABEL_SIZES.map(s => acceptedLabel({ qr: '' }, s).fileName)).size).toBe(LABEL_SIZES.length)
  })

  test('24 words take two word labels and the code', () => {
    const labels = planLabels({ ...seed, words: [...words, ...words] })
    expect(labels.map(l => l.spec.type)).toEqual(['words', 'words', 'qr'])
    expect(labels[1].title).toBe('Words 13–24')
  })

  test('a label per slice: its code, its number, its label', () => {
    const labels = planLabels({ ...slice, labels: ['Desk drawer', '', 'Sam'] })
    expect(labels).toHaveLength(3)
    labels.forEach((l, i) => {
      expect(l.spec.type).toBe('qr')
      if (l.spec.type !== 'qr') return
      expect(l.spec.slice).toBe(i + 1)
      expect(l.spec.qr).toContain(`data-qr="${i}"`)
    })
    expect(labels[0].spec.type === 'qr' && labels[0].spec.tag).toBe('Desk drawer')
    expect(labels[1].spec.type === 'qr' && labels[1].spec.tag).toBeUndefined()
  })
})

test('a long label wraps onto the second line, and is cut short only past both', () => {
  expect(labelLines('Desk drawer')).toEqual(['Desk drawer', ''])
  expect(labelLines('Top shelf of the wardrobe in the spare room')).toEqual([
    'Top shelf of the',
    'wardrobe in the spare room'
  ])
  expect(labelLines('x'.repeat(48))[1].endsWith('…')).toBe(true)
})

test('any two of the printed slices rebuild the phrase', () => {
  const entropy = Mnemonic.fromString(mnemonic).toEntropy()
  for (const pair of [
    [0, 1],
    [0, 2],
    [1, 2]
  ]) {
    expect(recoverSecretFromShares(pair.map(i => slices[i]))).toEqual({ kind: 'entropy', entropy })
  }
})

test('every tri-fold design draws a note for each kind', () => {
  for (const { id } of NOTE_DESIGNS) {
    expect(noteSvg(id, seed, 0, {})).toContain('<svg class="note"')
    expect(noteSvg(id, slice, 2, {})).toContain('KEY SLICE 3 OF 3')
  }
})

// PRINT_PREVIEW=<dir>: the real documents (Nunito, the coin, real QR codes, mock data), to look at
if (process.env.PRINT_PREVIEW) {
  test('preview', async () => {
    const out = process.env.PRINT_PREVIEW!
    const qr = (s: string) =>
      QRCode.toString(s, {
        type: 'svg',
        margin: 0,
        errorCorrectionLevel: 'M',
        color: { dark: '#141414', light: '#0000' }
      })
    const fontFaces = (['400Regular', '600SemiBold', '700Bold', '800ExtraBold', '900Black'] as const)
      .map(
        w =>
          `@font-face{font-family:'Nunito';font-weight:${parseInt(w)};src:url(data:font/ttf;base64,${fs.readFileSync(require.resolve(`@expo-google-fonts/nunito/${w}/Nunito_${w}.ttf`)).toString('base64')}) format('truetype')}`
      )
      .join('\n')
    const satoshi =
      'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../assets/print/satoshi.png')).toString('base64')
    const walletIdQr = await qr(walletId)
    const realSeed: NoteData = {
      ...seed,
      phraseQr: await QRCode.toString(mnemonic, {
        type: 'svg',
        margin: 0,
        errorCorrectionLevel: 'H',
        color: { dark: '#141414', light: '#0000' }
      }),
      walletIdQr
    }
    const labelled = process.env.PRINT_LABELS === '1'
    const realSlice: NoteData = {
      ...slice,
      sliceQrs: await Promise.all(slices.map(s => qr(sliceLink(s)))),
      walletIdQr,
      labels: labelled ? ['Desk drawer', 'Sam', 'Top shelf of the wardrobe in the spare room'] : undefined
    }
    if (labelled) realSeed.labels = ['Home safe, top shelf']
    PRINT_DESIGNS.forEach((d, k) => {
      for (const [kind, data] of [
        ['seed', realSeed],
        ['slice', realSlice]
      ] as const) {
        const html = backupDocument({
          design: d.id as PrintDesignId,
          data,
          printed: new Date(),
          fontFaces,
          assets: { satoshi }
        })
        fs.writeFileSync(path.join(out, `${k + 1}-${d.id}-${kind}.html`), html)
      }
    })
  })
}

// PRINT_PICKER=<dir>: the design picker's previews (assets/print/previews), drawn
// from sample data only: sample words, QR codes that say "sample", no real key
if (process.env.PRINT_PICKER) {
  test('picker previews', async () => {
    const out = process.env.PRINT_PICKER!
    const qr = (s: string) =>
      QRCode.toString(s, {
        type: 'svg',
        margin: 0,
        errorCorrectionLevel: 'M',
        color: { dark: '#141414', light: '#0000' }
      })
    const fontFaces = (['400Regular', '600SemiBold', '700Bold', '800ExtraBold', '900Black'] as const)
      .map(
        w =>
          `@font-face{font-family:'Nunito';font-weight:${parseInt(w)};src:url(data:font/ttf;base64,${fs.readFileSync(require.resolve(`@expo-google-fonts/nunito/${w}/Nunito_${w}.ttf`)).toString('base64')}) format('truetype')}`
      )
      .join('\n')
    const satoshi =
      'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, '../assets/print/satoshi.png')).toString('base64')
    const sample = await qr('BSV Wallet: sample')
    const sampleWords = [
      'sample',
      'your',
      'own',
      'words',
      'print',
      'here',
      'when',
      'you',
      'back',
      'up',
      'this',
      'wallet'
    ]
    const sampleId = '02' + 'b5c0'.repeat(16)
    // five parts and 107 characters, as a printed slice really is: the preview
    // is what a design is judged by, so it has to set the same three lines of
    // code with the same Print ID under them
    const sampleSlice = (n: number) =>
      `Sample${n}SliceCodeAppearsHereWhenYouPrintYourOwnKeySlices.Sample${n}ItIsNotARealKeyAtAllNotEven.2.sample${n}.SAMPLE`
    const data: Record<'seed' | 'slice', NoteData> = {
      seed: {
        kind: 'seed',
        words: sampleWords,
        phraseQr: sample,
        walletId: sampleId,
        walletIdQr: sample,
        wallets: [
          { index: 0, name: '@satoshi' },
          { index: 1, name: 'Savings' }
        ]
      },
      slice: {
        kind: 'slice',
        slices: [1, 2, 3].map(sampleSlice),
        sliceQrs: [sample, sample, sample],
        walletId: sampleId,
        walletIdQr: sample,
        printId: 'SAMPLE'
      }
    }
    const page = (body: string) =>
      `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces}*{margin:0}body{background:#fff}${NOTE_CSS}</style></head><body>${body}</body></html>`
    for (const kind of ['seed', 'slice'] as const) {
      for (const { id } of NOTE_DESIGNS) {
        fs.writeFileSync(path.join(out, `${id}-${kind}.html`), page(noteSvg(id, data[kind], 0, { satoshi }, '1260px')))
      }
      fs.writeFileSync(
        path.join(out, `plain-${kind}.html`),
        backupDocument({ design: 'plain', data: data[kind], printed: new Date('2026-10-11'), fontFaces })
      )
    }
  })
}

describe('the Accepted Here sticker fits every roll it is offered on', () => {
  const wide = LABEL_SIZES.filter(s => !isTall(s))

  test('the app’s own 50 × 30 is drawn exactly as it was', () => {
    // the band at the size it has always been, and the fees line at 1.45 mm
    const p = bandPieces(LABEL.w - 2 * 1.4, 6.6)
    expect(p.name).toBeCloseTo(3, 6)
    expect(p.tag).toBeCloseTo(2.45, 6)
    expect(p.logo).toBeCloseTo(4.4, 6)
    expect(p.track).toBeCloseTo(0.14, 6)
    expect(feesSize(acceptedColumn(LABEL), 1)).toBeCloseTo(1.45, 6)
    // and the instruction at the size it has always been, with and without a shop name
    expect(scanSize(acceptedColumn(LABEL), 1, false)).toBeCloseTo(4.8, 6)
    expect(scanSize(acceptedColumn(LABEL), 1, true)).toBeCloseTo(4.4, 6)
  })

  test.each(LABEL_SIZES.map(s => [s.name, s] as const))('%s: the band holds its two lines apart', (_name, size) => {
    const scale = isTall(size) ? size.w * 0.13 : 6.6 * scaleOf(size)
    const pad = isTall(size) ? size.w * 0.047 : 1.4 * scaleOf(size)
    const p = bandPieces(size.w - 2 * pad, scale)
    // a clear gap between BitcoinSV and ACCEPTED HERE, and neither of them vanishing to fit
    expect(p.gap).toBeGreaterThan(scale * 0.3)
    expect(p.tag).toBeGreaterThan(scale * 0.15)
    expect(p.name).toBeGreaterThan(scale * 0.3)
  })

  test.each(wide.map(s => [s.name, s] as const))('%s: the claims fit the column, or come off it', (_name, size) => {
    const column = acceptedColumn(size)
    const k = scaleOf(size)
    const fees = feesSize(column, k)
    expect(column).toBeGreaterThan(0)
    // "Scan to pay" is one line whatever the roll, so it has to be a line that fits
    for (const shop of [false, true]) {
      const scan = scanSize(column, k, shop)
      expect(scan).toBeGreaterThan(1.5)
      expect(EM.scan * scan - 0.1 * k * (SCAN.length - 1)).toBeLessThan(column + 0.001)
    }
    if (fees) {
      expect(fees).toBeGreaterThanOrEqual(FEES_MIN)
      // a micron of slack: the fitted size is a division, and it comes back 30.400000000000002
      expect(EM.fees * fees).toBeLessThan(column + 0.001)
    }
  })

  test('only the smallest roll gives up the claims', () => {
    const off = LABEL_SIZES.filter(s => !isTall(s) && !feesSize(acceptedColumn(s), scaleOf(s)))
    expect(off.map(s => s.id)).toEqual(['40x30'])
  })
})

describe('the Print ID', () => {
  // the slices a print really makes: the ID is the fifth part of each slice
  // string, which is what takes the code from two printed lines to three
  const fiveParts = slices.map(s => attachPrintId(s, 'K7Q3MF'))
  const withId: NoteData = { ...slice, slices: fiveParts, printId: 'K7Q3MF' }
  const printed = new Date('2026-10-11')

  test.each(NOTE_DESIGNS.map(d => d.id))('%s: a slice note shows it, inside the drawing, on every slice', id => {
    for (const i of [0, 1, 2]) {
      const out = noteSvg(id, withId, i, {})
      expect(out).toContain('Print ID K7Q-3MF')
      const tag = out.match(/<text class="printid" x="([\d.]+)" y="([\d.]+)"/)
      expect(tag).not.toBeNull()
      const [x, y] = [Number(tag![1]), Number(tag![2])]
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThanOrEqual(210)
      expect(y).toBeGreaterThanOrEqual(0)
      expect(y).toBeLessThanOrEqual(99)
    }
  })

  test.each(NOTE_DESIGNS.map(d => d.id))('%s: a seed note does not', id => {
    expect(noteSvg(id, seed, 0, {})).not.toContain('Print ID')
  })

  test('the tag keeps a line of its own under the code, whatever the code sets in', () => {
    // a slice with the ID in it sets in three lines; one from before the ID, two
    expect(sliceCodeLines(fiveParts[0])).toBe(3)
    expect(sliceCodeLines(slices[0])).toBe(2)
    for (const code of [slices[0], fiveParts[0]]) {
      const b = printIdBox(code)
      // below the code's last line, descenders and all: never over it
      const codeBottom = SLICE_CODE_TOP + CODE_LEADING * (sliceCodeLines(code) - 1) + 0.5
      expect(b.y).toBeGreaterThan(codeBottom)
      expect(b.y + b.height).toBeLessThanOrEqual(89.5) // above the footer bands and frames (from y 89.5)
      expect(b.x).toBeGreaterThanOrEqual(140) // the private panel, clear of the fold at 140
      expect(b.x + b.width).toBeLessThanOrEqual(196) // left of the corner ornaments
    }
    const b = printIdBox(fiveParts[0])
    const out = noteSvg('classic', withId, 0, {})
    expect(out).toContain(`<rect class="printid-bg" x="${b.x}" y="${b.y}"`)
    expect(out).toContain(`<text class="printid" x="175" y="${b.baseline}"`)
  })

  test.each(NOTE_DESIGNS.map(d => d.id))('%s: the tag never lands on a line of the code', id => {
    const out = noteSvg(id, withId, 0, {})
    const tag = Number(out.match(/<rect class="printid-bg" x="[\d.]+" y="([\d.]+)"/)![1])
    // every line of the code, from the block's top down
    for (let k = 0; k < sliceCodeLines(fiveParts[0]); k++) {
      expect(SLICE_CODE_TOP + CODE_LEADING * k).toBeLessThan(tag)
    }
  })

  test('the note style has the Print ID rule', () => {
    expect(NOTE_CSS).toContain('.note .printid')
  })

  test.each(PRINT_DESIGNS.map(d => d.id))('%s: the document shows it on all 3 pages', design => {
    const html = backupDocument({ design, data: withId, printed })
    const body = text(html)
    expect(body.match(/Print ID K7Q-3MF/g)?.length).toBeGreaterThanOrEqual(3)
    expect(html.match(/class="(page|sheet)"/g)).toHaveLength(3)
    if (design === 'plain') {
      const pages = html.split('<section class="page">').slice(1)
      expect(pages).toHaveLength(3)
      pages.forEach(p => expect(text(p)).toContain('Print ID K7Q-3MF'))
      expect(body).not.toContain('so you can tell they’re one set')
      expect(body).toContain('use the Print ID')
    } else {
      const sheets = html.split('class="sheet"').slice(1)
      expect(sheets).toHaveLength(3)
      sheets.forEach(s => expect(s).toContain('Print ID K7Q-3MF'))
    }
  })

  test('labels: every slice label carries it, in the set and the file name', () => {
    const labels = planLabels(withId)
    expect(labels.length).toBeGreaterThan(0)
    for (const l of labels) {
      expect(JSON.stringify(l.spec)).toContain('K7Q-3MF')
      expect((l.spec as { set: string }).set).toBe('K7Q-3MF')
      expect(l.fileName).toContain('K7Q-3MF')
    }
  })

  test('labels: a seed still uses the wallet code', () => {
    for (const l of planLabels(seed)) expect((l.spec as { set: string }).set).toBe(setCode(walletId))
  })

  describe('noteData', () => {
    const material = { text: '', mnemonic, wif: null, identityKey: walletId } as unknown as Parameters<
      typeof noteData
    >[1]

    test('a slice print gets an ID, a new one each time, with a new split', async () => {
      const a = await noteData('slice', material, [])
      const b = await noteData('slice', material, [])
      if (!a || a === 'unsupported' || !b || b === 'unsupported') throw new Error('expected slices')
      expect(a.data.printId).toMatch(/^[0-9A-HJKMNP-TV-Z]{6}$/)
      expect(b.data.printId).toMatch(/^[0-9A-HJKMNP-TV-Z]{6}$/)
      expect(a.data.printId).not.toBe(b.data.printId)
      expect(a.data.slices).not.toEqual(b.data.slices)
    })

    test('every slice carries the print ID as its fifth part, in the text and in the QR', async () => {
      const a = await noteData('slice', material, [])
      if (!a || a === 'unsupported') throw new Error('expected slices')
      const id = a.data.printId as string
      expect(a.data.slices).toHaveLength(3)
      for (const s of a.data.slices ?? []) {
        expect(s.split('.')).toHaveLength(5)
        expect(s.endsWith(`.${id}`)).toBe(true)
      }
      expect(a.data.sliceQrs).toHaveLength(3)
    })

    test('each slice’s QR code holds its link, so a phone camera opens the app, not a web search', async () => {
      const a = await noteData('slice', material, [])
      if (!a || a === 'unsupported') throw new Error('expected slices')
      const slices = a.data.slices ?? []
      for (const [k, s] of slices.entries()) {
        // the very code the link draws (the drawing is deterministic), not the bare slice's
        expect(a.data.sliceQrs?.[k]).toBe(await qrSvg(sliceLink(s)))
        expect(a.data.sliceQrs?.[k]).not.toBe(await qrSvg(s))
        expect(sliceFromLink(sliceLink(s))).toBe(s)
      }
      // the words on the page stay the bare slice, in every design
      for (const { id } of NOTE_DESIGNS) {
        const out = noteSvg(id, a.data as NoteData, 0, {})
        expect(out).not.toContain('bsv-wallet:')
      }
    })

    test('the fifth part costs the QR no density, and the longer text sets in even lines that clear the footer', async () => {
      const a = await noteData('slice', material, [])
      if (!a || a === 'unsupported') throw new Error('expected slices')
      const five = a.data.slices ?? []
      const four = five.map(s => s.slice(0, s.lastIndexOf('.')))
      const version = (s: string) => (QRCode as any).create(s, { errorCorrectionLevel: 'M' }).version
      for (const [k, s] of five.entries()) {
        // same QR version (same module count, so the same module size on paper and on a label) as the old four-part slice
        expect(version(s)).toBe(version(four[k]))
        expect(version(s)).toBeLessThanOrEqual(6)
        // the QR code holds the slice's link (src/restore/sliceLink.ts), one version up: still under the phrase's
        expect(version(sliceLink(s))).toBeLessThanOrEqual(7)
        // the text sets in at most 3 lines of even length: no stub line, and the last line ends above the footer bands (y 89.5)
        const per = sliceLineLength(s)
        const lines = s.match(new RegExp(`.{1,${per}}`, 'g')) ?? []
        expect(per).toBeLessThanOrEqual(SLICE_LINE_MAX)
        expect(lines.length).toBeLessThanOrEqual(3)
        expect(lines[lines.length - 1].length).toBeGreaterThanOrEqual(per - 3)
        expect(SLICE_CODE_TOP + CODE_LEADING * (lines.length - 1) + 1).toBeLessThan(89.5)
        // and the Print ID's own line under them still clears the footer
        const box = printIdBox(s)
        expect(box.y + box.height).toBeLessThanOrEqual(89.5)
      }
      // and every design prints the whole five-part slice, in those lines
      for (const { id } of NOTE_DESIGNS) {
        const out = noteSvg(id, a.data as NoteData, 0, {})
        const per = sliceLineLength(five[0])
        for (const line of five[0].match(new RegExp(`.{1,${per}}`, 'g')) ?? [])
          expect(out).toContain(`>${line}</tspan>`)
      }
    })

    test('a phrase print has none', async () => {
      const a = await noteData('seed', material, wallets)
      if (!a || a === 'unsupported') throw new Error('expected a phrase')
      expect(a.data.printId).toBeUndefined()
    })
  })
})
