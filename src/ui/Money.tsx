// Money figures as the prototype's components/money.tsx and
// animated-money.tsx: en-GB grouping, two decimals (BSV: two to eight, so a
// balance is exact to the satoshi), the display currency's
// symbol ("$" before dollars, "zł" after złoty), the BitcoinSV mark after BSV,
// "••••" in privacy mode, and on hero figures the cents set small and
// top-aligned. A 'usd' figure is in the display currency (Settings), already
// converted (src/state/displayCurrency.ts).
//
// Every bitcoin amount handed to these components is in BSV, whichever
// denomination is set: 'sats' writes that same amount in satoshis
// (src/state/denomination.ts), it never changes what the caller passes.
import React, { useEffect, useRef, useState } from 'react'
import { Text, View, type TextStyle } from 'react-native'
import Animated from 'react-native-reanimated'
import { CHROME_SCALE } from '../theme'
import { BsvMark } from './BsvMark'
import { enter } from './motion'
import { DISPLAY_CURRENCIES, currentDisplayCurrency, useDisplayCurrency } from '../state/displayCurrency'
import { moneyIn } from '../state/currencies'
import { currentDenomination, useDenomination } from '../state/denomination'
import { formatAmount, formatBsvAmount, formatSats, satsOf } from './moneyFormat'

/**
 * 'usd': the display currency (bitcoin when that's BitcoinSV); 'bsv' and
 * 'sats': BitcoinSV, written the two ways; 'dollars': US dollars whatever the
 * display currency, for the other face of a bitcoin total when BitcoinSV is
 * the display currency.
 */
export type Unit = 'usd' | 'bsv' | 'dollars' | 'sats'

export { formatAmount, formatBsvAmount }

/** Which way bitcoin is written just now: Settings → Denomination. */
const btcUnit = (): Unit => (currentDenomination() === 'sats' ? 'sats' : 'bsv')

/** True of the two units that are bitcoin, however it is spelled. */
export const isBtc = (unit: Unit) => unit === 'bsv' || unit === 'sats'

/**
 * What a unit is actually drawn as: a fiat figure falls back to bitcoin when
 * BitcoinSV is the display currency, and either bitcoin unit is written in
 * whichever denomination is set.
 */
const shownAs = (unit: Unit): Unit =>
  unit === 'usd' && currentDisplayCurrency().code === 'BSV' ? btcUnit() : isBtc(unit) ? btcUnit() : unit

const USD = DISPLAY_CURRENCIES.find(c => c.code === 'USD')!

/**
 * "$1,846.20" in the display currency, "12.50" or "0.00999977" for BSV, and
 * "12.3k" for satoshis (the mark or the "sats" label follows, drawn by the
 * components). `exact` spells satoshis out in full — for a figure being
 * committed to or kept, where a rounded one would be a lie.
 */
export function formatMoney(amount: number, unit: Unit, exact = false): string {
  const sign = amount < 0 ? '−' : ''
  const shown = shownAs(unit)
  if (shown === 'sats') return `${sign}${formatSats(satsOf(Math.abs(amount)), exact)}`
  if (shown === 'bsv') return `${sign}${formatBsvAmount(Math.abs(amount))}`
  const c = unit === 'dollars' ? USD : currentDisplayCurrency()
  return `${sign}${moneyIn(amount, c)}`
}

/** A figure at text size: "0.00 Ⓑ", "12.3k sats" or "$0.00". */
export function Money({
  amount,
  unit,
  privacy = false,
  exact = false,
  style
}: {
  amount: number
  unit: Unit
  privacy?: boolean
  /** satoshis in full rather than shortened: where the figure is the record */
  exact?: boolean
  style?: TextStyle | TextStyle[]
}) {
  useDisplayCurrency()
  useDenomination()
  const flat = Array.isArray(style) ? Object.assign({}, ...style) : (style ?? {})
  const size = (flat.fontSize as number) ?? 14
  if (privacy) return <Text style={style}>••••</Text>
  const shown = shownAs(unit)
  if (!isBtc(shown)) return <Text style={style}>{formatMoney(amount, unit)}</Text>
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: flat.textAlign === 'right' ? 'flex-end' : undefined }}>
      <Text style={style}>{formatMoney(amount, unit, exact)}</Text>
      {shown === 'sats' ? (
        // the word carries the unit, as the mark does for BSV: a shade quieter
        // than the figure, so the number still reads first
        <Text style={[style, { fontSize: size * 0.82, opacity: 0.7 }]}> sats</Text>
      ) : (
        /* ml-[0.25em], size-[0.95em], set in ink */
        <View style={{ marginLeft: size * 0.25 }}>
          <BsvMark size={size * 0.95} ink />
        </View>
      )}
    </View>
  )
}

const DURATION_MS = 700
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

/** Counts towards its target when it changes (from 0 on first mount); a change of unit jumps. */
function useCountUp(target: number, unit: Unit): number {
  const [value, setValue] = useState(0)
  const from = useRef(0)
  const lastUnit = useRef(unit)
  useEffect(() => {
    if (lastUnit.current !== unit) {
      lastUnit.current = unit
      from.current = target
      setValue(target)
      return
    }
    const start = from.current
    if (start === target) return
    const t0 = Date.now()
    let raf = 0
    const tick = () => {
      const t = Math.min(1, (Date.now() - t0) / DURATION_MS)
      setValue(start + (target - start) * easeOutCubic(t))
      if (t < 1) raf = requestAnimationFrame(tick)
      else from.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, unit])
  return lastUnit.current === unit ? value : target
}

/** The hero balance: "$2,246" with ".20" raised at half size; BSV wears its gold mark. */
export function HeroMoney({
  amount,
  unit,
  privacy,
  style,
  maxFontSizeMultiplier = CHROME_SCALE
}: {
  amount: number
  unit: Unit
  privacy: boolean
  style: TextStyle
  /** the cents, the mark and the raises are all placed off `size`, in points,
      so the figure is only itself while the type stays near that size. It
      defaults to the chrome cap rather than to no cap: a caller who forgets
      should get the figure that still holds together, not the one that comes
      apart (src/theme/index.ts). */
  maxFontSizeMultiplier?: number
}) {
  useDisplayCurrency()
  useDenomination()
  const animated = useCountUp(amount, unit)
  const size = style.fontSize ?? 48
  if (privacy) return <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={style}>••••</Text>
  const shown = shownAs(unit)
  // iOS clips the tops of big Nunito figures set at leading-none, so the text
  // gets a taller line box (1.2em) and the row gives the extra back as
  // negative margin: the figure sits exactly where the given line height
  // puts it, unclipped. Nunito's own line is 1.364em (ascent 1.011, descent
  // 0.353) and its digits stand 0.705em tall, so a line box under 1.058em
  // cuts their tops off -- which is what leading-none does at this size.
  const base = style.lineHeight ?? size
  const line = Math.max(base, size * 1.2)
  const shift = (line - base) / 2
  // satoshis are whole, and a shortened one ends in its band's letter: there
  // are no cents to raise, so the figure is set in one piece with its label
  if (shown === 'sats') {
    return (
      <Animated.View
        key={unit}
        style={[{ flexDirection: 'row', alignItems: 'baseline', marginVertical: -shift }, enter({ translateY: 8, duration: 300 })]}
      >
        <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[style, { lineHeight: line }]}>{formatMoney(animated, unit)}</Text>
        {/* its own line box 1.2x too: inheriting the figure's would sit the
            word on a box so deep it drives the row's height instead */}
        <Text
          maxFontSizeMultiplier={maxFontSizeMultiplier}
          style={[
            style,
            { fontSize: size * 0.42, lineHeight: size * 0.42 * 1.2, letterSpacing: 0, opacity: 0.7, marginLeft: size * 0.14 }
          ]}
        >
          sats
        </Text>
      </Animated.View>
    )
  }
  const text = formatMoney(animated, unit)
  // a symbol after the figure ("12.50zł") stays after the raised cents
  const m = text.match(/^(.*?)(\.\d+)(.*)$/)
  const whole = m ? m[1] : text
  const cents = m ? m[2] : ''
  const after = m ? m[3] : ''
  return (
    // keyed on the unit: each flip between BSV and fiat fades in and rises
    // 8px (animate-in fade-in slide-in-from-bottom-2 duration-300)
    <Animated.View
      key={unit}
      style={[{ flexDirection: 'row', alignItems: 'flex-start', marginVertical: -shift }, enter({ translateY: 8, duration: 300 })]}
    >
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[style, { lineHeight: line }]}>{whole}</Text>
      {/* mt-[0.14em] text-[0.5em] (its own line box 1.2× too) */}
      <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[style, { fontSize: size * 0.5, lineHeight: size * 0.6, marginTop: size * 0.14 + shift - size * 0.05, letterSpacing: 0 }]}>
        {cents}
      </Text>
      {!!after && <Text maxFontSizeMultiplier={maxFontSizeMultiplier} style={[style, { lineHeight: line }]}>{after}</Text>}
      {shownAs(unit) === 'bsv' && (
        <View style={{ marginLeft: size * 0.18, marginTop: size * 0.2 + shift }}>
          <BsvMark size={size * 0.72} />
        </View>
      )}
    </Animated.View>
  )
}
