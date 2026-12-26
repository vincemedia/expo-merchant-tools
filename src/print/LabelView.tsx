// One label for a label printer (src/print/labelPlan.ts says what's on it),
// drawn at any width: small as a preview in the picker, large to be captured
// as the PNG that's printed. Made for a black-and-white thermal head: pure
// black on white, no greys, bold type, square QR modules.
//
// Everything here is drawn on the app's own 50 × 30 stock except the Accepted
// Here sticker, which is offered the other rolls a counter printer is sold
// with: it is laid out in proportion to the label's height, upright when the
// stock is taller than it is wide, and the lines that cannot wrap are fitted
// to the room there is (src/print/acceptedFit.ts).
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { SvgXml } from 'react-native-svg'
import { font } from '../theme'
import { DRAGON } from './dragonPath'
import { DISC, GLYPH } from '../ui/bsvMarkPaths'
import { CoinName } from '../ui/CoinName'
import { LABEL, isTall, type LabelSize, type LabelSpec } from './labelPlan'
import { ACCEPTED, EM, FEES_LINE, SCAN, acceptedColumn, bandPieces, feesSize, scaleOf, scanSize } from './acceptedFit'
import { privateBadge } from './designs'
import { englishT, richParts } from '../i18n'

const INK = '#000'
const PAPER = '#fff'

/** The dragon, white on a black disc: a thermal head prints solid black or nothing. */
const DRAGON_XML = `<svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="d"><circle cx="250" cy="250" r="246"/></clipPath></defs><circle cx="250" cy="250" r="246" fill="${INK}"/><path clip-path="url(#d)" fill="${PAPER}" fill-rule="evenodd" d="${DRAGON}"/></svg>`

/** "PRIVATE" with a lock, for the middle of the phrase's code (src/print/designs.ts) */
/** Made when a label is drawn, so its word follows the chosen language. */
const badgeXml = () =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${privateBadge(50, 50, 100).replace(/style="font:900 ([\d.]+)px Nunito;letter-spacing:([\d.]+)px"/, 'font-family="Nunito" font-weight="900" font-size="$1" letter-spacing="$2"')}</svg>`

/** The fees line's box reaches 0.33 of its size below the letters (Nunito's descent, less what the line height takes back): pulled down by that, their foot meets the code's. */
const FEES_DROP = -0.33

/** Nunito's cap height (OS/2 sCapHeight 705 of 1000): a capital's top above its baseline, in em. */
const CAP = 0.705

/**
 * The sticker's black band, drawn in millimetres: the mark, BitcoinSV and
 * ACCEPTED HERE, each set on a baseline that centres its capitals in the band.
 * (Text views centre their line box, which sits Nunito's capitals high.)
 */
function acceptedBand(wMm: number, hMm: number): string {
  // in tenths of a millimetre: text sized in whole units draws on every platform
  const u = 10
  const w = wMm * u
  const h = hMm * u
  // a pill: the logo as far from the end as from the top and bottom, so its
  // disc sits concentric with the rounded end; the tag clear of the other
  // curve, and sized to the room the chain's name leaves it (acceptedFit.ts)
  const p = bandPieces(wMm, hMm)
  // italic: Nunito's slant (about 11°), drawn as a skew so every platform sets it the same
  const slant = -11
  const base = (size: number) => h / 2 + (CAP * size) / 2
  const k = (p.logo * u) / 2500
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
    <rect width="${w}" height="${h}" rx="${h / 2}" fill="${INK}"/>
    <g transform="translate(${p.logoPad * u} ${p.logoPad * u}) scale(${k})"><path fill="${PAPER}" d="${DISC}"/><path fill="${INK}" d="${GLYPH}"/></g>
    <text x="${p.nameX * u}" y="${base(p.name * u)}" font-family="Nunito" font-weight="900" font-size="${p.name * u}" letter-spacing="${(-0.6 * hMm) / 6.6}" fill="${PAPER}">Bitcoin<tspan font-size="${p.sv * u}" dy="${-p.svRise * u}" letter-spacing="0">SV</tspan></text>
    <g transform="translate(${w - p.tagPad * u + p.track * u} ${base(p.tag * u)}) skewX(${slant})"><text x="0" y="0" text-anchor="end" font-family="Nunito" font-weight="900" font-size="${p.tag * u}" letter-spacing="${p.track * u}" fill="${PAPER}">${ACCEPTED}</text></g>
  </svg>`
}

/** pure black modules: no near-black for the head to dither */
const blackQr = (xml: string) => xml.replace(/#141414/g, INK)

/**
 * One label, drawn at `width` points.
 *
 * `size` is the stock it is printed on, and only the Accepted Here sticker is
 * ever given another one: the phrase's labels and the wallets sticker are
 * drawn against the app's own 50 × 30 and nothing else offers to change it.
 */
export function LabelView({ spec, width, size = LABEL }: { spec: LabelSpec; width: number; size?: LabelSize }) {
  // millimetres to points at this size
  const mm = (n: number) => (n * width) / size.w
  const t = (size: number, weight: 700 | 800 | 900 = 800) => [
    font(weight),
    { fontSize: mm(size), lineHeight: mm(size * 1.15), color: INK }
  ]
  const brand = (
    <View style={[styles.row, { gap: mm(0.8) }]}>
      <SvgXml xml={DRAGON_XML} width={mm(3.4)} height={mm(3.4)} />
      <CoinName name="BitcoinSV" style={[t(2.3, 900), { letterSpacing: -mm(0.05) }]} />
    </View>
  )
  const setTag =
    'set' in spec ? <Text style={t(1.6, 900)}>{englishT('print.labels.set', { set: spec.set })}</Text> : null
  const box = { width, height: mm(size.h), backgroundColor: PAPER, paddingHorizontal: mm(2), paddingVertical: mm(1.6) }

  if (spec.type === 'words') {
    const cols = [0, 1, 2].map(c => spec.words.slice(c * 4, c * 4 + 4))
    return (
      <View style={box} collapsable={false}>
        <View style={[styles.between, { paddingBottom: mm(0.8), borderBottomWidth: mm(0.3), borderColor: INK }]}>
          {brand}
          <Text style={[t(1.9, 900), { letterSpacing: mm(0.08) }]}>
            {spec.split
              ? englishT('print.labels.wordsHead', {
                  from: spec.from + 1,
                  to: spec.from + spec.words.length,
                  total: spec.total
                })
              : englishT('print.labels.phraseHead')}
          </Text>
        </View>
        <View style={[styles.row, styles.fill, { alignItems: 'stretch', gap: mm(1.2), paddingVertical: mm(0.9) }]}>
          {cols.map((col, c) => (
            <View key={c} style={[styles.fill, styles.between, { flexDirection: 'column', alignItems: 'stretch' }]}>
              {col.map((w, r) => (
                <View key={r} style={[styles.row, { alignItems: 'baseline' }]}>
                  <Text style={[t(1.7, 900), { width: mm(3) }]}>{spec.from + c * 4 + r + 1}</Text>
                  <Text numberOfLines={1} style={[t(2.6, 800), styles.fill]}>
                    {w}
                  </Text>
                </View>
              ))}
            </View>
          ))}
        </View>
        <View style={[styles.between, { paddingTop: mm(0.5), borderTopWidth: mm(0.3), borderColor: INK }]}>
          <Text numberOfLines={1} style={[t(1.7, 800), styles.fill]}>
            {spec.footer}
          </Text>
          <Text style={t(1.7, 900)}>{englishT('print.labels.setPart', { set: spec.set, part: spec.part })}</Text>
        </View>
      </View>
    )
  }

  if (spec.type === 'qr') {
    return (
      <View style={[box, styles.row, { gap: mm(1.8) }]} collapsable={false}>
        <View>
          <SvgXml xml={blackQr(spec.qr)} width={mm(26.4)} height={mm(26.4)} />
          {/* the phrase's code: PRIVATE over its middle */}
          {spec.slice === null && (
            <SvgXml xml={badgeXml()} width={mm(26.4)} height={mm(26.4)} style={StyleSheet.absoluteFill} />
          )}
        </View>
        <View style={[styles.fill, styles.between, { flexDirection: 'column', alignItems: 'stretch', height: '100%' }]}>
          {brand}
          {spec.slice !== null ? (
            <View style={[styles.row, { gap: mm(1.4) }]}>
              <View style={[styles.disc, { width: mm(7), height: mm(7), borderRadius: mm(3.5), borderWidth: mm(0.5) }]}>
                <Text style={t(3.9, 900)}>{spec.slice}</Text>
              </View>
              <Text style={t(2.5, 900)}>{spec.title}</Text>
            </View>
          ) : (
            <Text style={t(2.5, 900)}>{spec.title}</Text>
          )}
          <Text style={t(1.75, 800)}>{spec.sub}</Text>
          {spec.tag ? (
            <View
              style={{
                borderWidth: mm(0.3),
                borderColor: INK,
                borderRadius: mm(0.8),
                paddingHorizontal: mm(0.8),
                paddingVertical: mm(0.3)
              }}
            >
              <Text numberOfLines={2} style={t(2.1, 900)}>
                {spec.tag}
              </Text>
            </View>
          ) : null}
          <View style={styles.between}>
            <Text style={t(1.7, 800)}>{spec.foot}</Text>
            {setTag}
          </View>
        </View>
      </View>
    )
  }

  if (spec.type === 'accepted') {
    // Made for a counter: read from a step back, scanned from arm's length.
    // A black band across the top says what it is, as a card decal does; under
    // it the QR code, and beside it the one thing to do, largest: scan to pay.
    // Type is heavy throughout (a thermal head loses thin strokes), and no
    // line is longer than its column, so nothing wraps by accident.
    //
    // Every measurement is the app's own 50 × 30 scaled by the label's height:
    // a taller roll gets the same sticker, further away. The extra width a
    // wider roll brings goes to the text column, which is the only part of
    // this with a use for it.
    const flat = { includeFontPadding: false, textAlignVertical: 'center' as const }
    if (isTall(size)) return <TallSticker spec={spec} size={size} width={width} />
    const k = scaleOf(size)
    const pad = 1.4 * k
    const band = 6.6 * k
    const gap = 1.3 * k
    const qr = size.h - 2 * pad - band - gap
    const colGap = 1.6 * k
    const col = acceptedColumn(size)
    // the instruction fitted to the column, and the claims 0 when the column
    // is too narrow to set them at a size a thermal head can print — which on
    // a 40 × 30 it is (acceptedFit.ts)
    const scan = scanSize(col, k, Boolean(spec.shop))
    const fees = feesSize(col, k)
    return (
      <View style={[box, { paddingHorizontal: mm(pad), paddingVertical: mm(pad), gap: mm(gap) }]} collapsable={false}>
        <SvgXml xml={acceptedBand(size.w - 2 * pad, band)} width={mm(size.w - 2 * pad)} height={mm(band)} />
        <View style={[styles.row, styles.fill, { gap: mm(colGap), alignItems: 'stretch' }]}>
          <SvgXml xml={blackQr(spec.qr)} width={mm(qr)} height={mm(qr)} />
          {/* the column's foot (the fees) sits flush with the code's foot */}
          <View style={styles.fill}>
            {/* the call to action, centred in the room above the fees */}
            <View style={{ flex: 1, justifyContent: 'center', gap: mm(0.7 * k) }}>
              {spec.shop ? (
                <Text
                  numberOfLines={2}
                  style={[
                    font(900),
                    flat,
                    { fontSize: mm(2.5 * k), lineHeight: mm(2.9 * k), color: INK, letterSpacing: -mm(0.04 * k) }
                  ]}
                >
                  {spec.shop}
                </Text>
              ) : null}
              {/* as big as the column allows: about 5.3 em wide, in 26 mm. The
                  size is worked out rather than discovered, so a narrow roll
                  shrinks it by arithmetic; adjustsFontSizeToFit is the net
                  under that, for a platform that measures type differently. */}
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.5}
                style={[
                  font(900),
                  flat,
                  {
                    fontSize: mm(scan),
                    lineHeight: mm(scan * (spec.shop ? 5 / 4.4 : 5.4 / 4.8)),
                    color: INK,
                    letterSpacing: -mm(0.1 * k)
                  }
                ]}
              >
                {SCAN}
              </Text>
              {/* the fallback when the code won't scan: the handle, to type (only when the wallet has one) */}
              {spec.handle ? (
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.6}
                  style={[font(800), flat, { fontSize: mm(2.5 * k), lineHeight: mm(3 * k), color: INK }]}
                >
                  {richParts(englishT('print.labels.orPay', { handle: spec.handle }), {
                    b: c => <Text style={font(900)}>{c}</Text>
                  })}
                </Text>
              ) : null}
            </View>
            {fees ? (
              <Text
                numberOfLines={1}
                style={[
                  font(800),
                  flat,
                  { fontSize: mm(fees), lineHeight: mm(fees * 1.25), color: INK, marginBottom: mm(FEES_DROP * fees) }
                ]}
              >
                {FEES_LINE}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    )
  }

  // wallets: every wallet the phrase restores, and where each one's keys are
  const rows = spec.wallets.length > 5 ? spec.wallets.slice(0, 4) : spec.wallets
  const more = spec.wallets.length - rows.length
  return (
    <View style={box} collapsable={false}>
      <View style={[styles.between, { paddingBottom: mm(0.7), borderBottomWidth: mm(0.3), borderColor: INK }]}>
        {brand}
        <Text style={t(1.7, 900)}>SET {spec.set}</Text>
      </View>
      <Text style={[t(2.2, 900), { paddingTop: mm(0.7) }]}>{englishT('print.labels.walletsTitle')}</Text>
      <Text style={t(1.5, 800)}>{englishT('print.labels.walletsNote', { goesWith: spec.goesWith })}</Text>
      <View style={[styles.fill, { justifyContent: 'center', gap: mm(0.25) }]}>
        <View style={styles.row}>
          <Text style={[t(1.45, 900), styles.fill]}>{englishT('print.labels.colWallet')}</Text>
          <Text style={[t(1.45, 900), { width: mm(9) }]}>{englishT('print.labels.colKeys')}</Text>
          <Text style={[t(1.45, 900), { width: mm(9) }]}>{englishT('print.labels.colPrivileged')}</Text>
        </View>
        {rows.map(w => (
          <View key={w.index} style={styles.row}>
            <Text numberOfLines={1} style={[t(1.75, 900), styles.fill]}>
              {w.name}
            </Text>
            <Text style={[t(1.75, 800), { width: mm(9) }]}>{`m/0'/${w.index}'`}</Text>
            <Text style={[t(1.75, 800), { width: mm(9) }]}>{`m/1'/${w.index}'`}</Text>
          </View>
        ))}
        {more > 0 && <Text style={t(1.5, 800)}>{englishT('print.labels.moreWallets', { rest: more })}</Text>}
      </View>
      <Text style={[t(1.5, 800), { paddingTop: mm(0.4), borderTopWidth: mm(0.3), borderColor: INK }]}>
        {spec.tag ? englishT('print.labels.seedNoteTag', { tag: spec.tag }) : englishT('print.labels.seedNote')}
      </Text>
    </View>
  )
}

/**
 * The upright sticker, for a 4 × 6 label: the same pieces, stacked.
 *
 * A wide label is read across a counter with the code under somebody's hand;
 * this one goes in a window and is read from across a room, so the code is
 * the page and the words sit under it, centred. Everything is a share of the
 * stock's width, and the code takes whatever height the words leave — which
 * on a 4 × 6 is most of it.
 */
function TallSticker({
  spec,
  size,
  width
}: {
  spec: Extract<LabelSpec, { type: 'accepted' }>
  size: LabelSize
  width: number
}) {
  const mm = (n: number) => (n * width) / size.w
  const flat = { includeFontPadding: false, textAlignVertical: 'center' as const }
  const pad = size.w * 0.047
  const band = size.w * 0.13
  const gap = size.w * 0.035
  // the column is the whole width here, so these only ever shrink for a very
  // long shop name — but they are fitted to it all the same
  const col = size.w - 2 * pad
  const shop = spec.shop ? size.w * 0.075 : 0
  const scan = Math.min(size.w * 0.13, col / EM.scan)
  const handle = spec.handle ? size.w * 0.055 : 0
  const fees = Math.min(size.w * 0.032, col / EM.fees)
  // each line, with the gap above it; the code takes the rest, up to the width
  const stack = [shop, scan, handle, fees].filter(Boolean).reduce((sum, line) => sum + line * 1.2 + gap, 0)
  const qr = Math.min(size.w - 2 * pad, size.h - 2 * pad - band - gap - stack)
  const line = (n: number, weight: 800 | 900) => [
    font(weight),
    flat,
    { fontSize: mm(n), lineHeight: mm(n * 1.2), color: INK, textAlign: 'center' as const }
  ]
  return (
    <View
      style={{
        width,
        height: mm(size.h),
        backgroundColor: PAPER,
        paddingHorizontal: mm(pad),
        paddingVertical: mm(pad),
        gap: mm(gap)
      }}
      collapsable={false}
    >
      <SvgXml xml={acceptedBand(size.w - 2 * pad, band)} width={mm(size.w - 2 * pad)} height={mm(band)} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: mm(gap) }}>
        {spec.shop ? (
          <Text numberOfLines={2} style={line(shop, 900)}>
            {spec.shop}
          </Text>
        ) : null}
        <SvgXml xml={blackQr(spec.qr)} width={mm(qr)} height={mm(qr)} />
        <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.5} style={line(scan, 900)}>
          {SCAN}
        </Text>
        {spec.handle ? (
          <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} style={line(handle, 800)}>
            {richParts(englishT('print.labels.orPay', { handle: spec.handle }), {
              b: c => <Text style={font(900)}>{c}</Text>
            })}
          </Text>
        ) : null}
        <Text numberOfLines={1} style={line(fees, 800)}>
          {FEES_LINE}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fill: { flex: 1, minWidth: 0 },
  disc: { alignItems: 'center', justifyContent: 'center', borderColor: INK }
})
