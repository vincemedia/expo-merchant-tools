// The home hero's balance, in both denominations, must not have its digits
// clipped.
//
// Nunito's own line is 1.364em (ascent 1.011, descent 0.353) and its figures
// stand 0.705em tall (the font's capHeight). React Native hands `lineHeight`
// to the platform as the exact line box, so iOS puts the baseline
// `lineHeight - 0.353em` below the box's top and clips whatever rises above
// it. Set leading-none (lineHeight === fontSize, as the hero's own style
// does) and the top 2.7px of every digit at 48px is cut off.
//
// HeroMoney's answer is to give the text a 1.2em box and hand the extra back
// as negative margin on the row, so the figure still occupies the line height
// the caller asked for. This checks the sums rather than the mechanism: at
// the size each piece is actually drawn, do its letters fit above the
// baseline?
import React from 'react'
import { StyleSheet, Text, type TextStyle } from 'react-native'
import { render } from '@testing-library/react-native'

// the hero reads both of these at module scope and on every render; the
// figure under test is bitcoin, so the display currency is BitcoinSV
jest.mock('../src/state/displayCurrency', () => {
  const BSV = { code: 'BSV', name: 'BitcoinSV', symbol: 'BSV', decimals: 2 }
  const USD = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' }
  return {
    DISPLAY_CURRENCIES: [BSV, USD],
    currentDisplayCurrency: () => BSV,
    useDisplayCurrency: () => ({ currency: BSV, dollarsOf: () => null })
  }
})

// the hero's entrance animation is not what is under test, and reanimated's
// mock has no css/cubicBezier for src/ui/motion to build its keyframes from
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))

// jest hoists a mock factory above the imports, so what it closes over has to
// be named for it
let mockDenomination: 'bsv' | 'sats' = 'sats'
jest.mock('../src/state/denomination', () => ({
  currentDenomination: () => mockDenomination,
  inSats: () => mockDenomination === 'sats',
  useDenomination: () => ({ denomination: mockDenomination, sats: mockDenomination === 'sats', set: () => {} })
}))

import { HeroMoney } from '../src/ui/Money'

/** Nunito, from the shipped TTFs (android/app/src/main/res/font). */
const NUNITO = { ascent: 1.011, descent: 0.353, capHeight: 0.705 }

/** The hero's own style: 48px set at leading-none (src/home/BalanceHero.tsx). */
const HERO: TextStyle = { fontSize: 48, lineHeight: 48, letterSpacing: -1.2 }

/** A balance of 12,313 satoshis, which is 0.00012313 BSV. */
const AMOUNT = 0.00012313

/**
 * How much room a line box leaves above its baseline. iOS pins the baseline
 * `descent` up from the box's foot, so a box shorter than the font's natural
 * line steals the difference from the ascent — where the digits are.
 */
const roomAboveBaseline = (style: TextStyle) => {
  const size = style.fontSize as number
  const line = (style.lineHeight as number) ?? size
  return line - NUNITO.descent * size
}

const flat = (style: unknown) => (StyleSheet.flatten(style as TextStyle) ?? {}) as TextStyle

const hero = () => render(<HeroMoney amount={AMOUNT} unit="bsv" privacy={false} style={HERO} />)

/**
 * The styles the hero's pieces are really drawn with. A figure counts up from
 * zero on mount, so the text itself is no handle to take them by -- what each
 * piece is is given by the size it is set at.
 */
const piecesOf = (tree: ReturnType<typeof hero>) => tree.UNSAFE_getAllByType(Text).map(n => flat(n.props.style))

/** The row HeroMoney lays the figure out in — the one wearing the give-back. */
const rowOf = (tree: ReturnType<typeof hero>) =>
  flat(tree.UNSAFE_root.findAll(n => typeof flat(n.props?.style).marginVertical === 'number')[0]?.props.style)

describe.each([
  ['satoshis', 'sats' as const],
  ['BSV', 'bsv' as const]
])('the hero figure in %s', (_name, mode) => {
  beforeEach(() => {
    mockDenomination = mode
  })

  test('sets every piece in a line box tall enough to hold its letters', () => {
    const pieces = piecesOf(hero())
    expect(pieces.length).toBeGreaterThan(0)
    for (const piece of pieces) {
      expect(roomAboveBaseline(piece)).toBeGreaterThanOrEqual(NUNITO.capHeight * (piece.fontSize as number))
    }
  })

  test('still takes up the line height the hero asked for', () => {
    const tree = hero()
    // the figure is the piece set at the hero's own size; the rest (the
    // raised cents, the "sats" label) are smaller
    const figure = piecesOf(tree).find(p => p.fontSize === HERO.fontSize)!
    const grew = (figure.lineHeight as number) - (HERO.lineHeight as number)
    expect(grew).toBeGreaterThan(0)
    // the row gives the extra back, half at its head and half at its foot, so
    // the hero occupies exactly as much of Home as it did before
    expect(rowOf(tree).marginVertical).toBeCloseTo(-grew / 2, 5)
  })
})

test('the “sats” label rides along at its own size, not the figure’s', () => {
  mockDenomination = 'sats'
  const tree = hero()
  const label = piecesOf(tree).find(p => p.fontSize !== HERO.fontSize)!
  expect(label.fontSize).toBeLessThan(HERO.fontSize as number)
  // inheriting the figure's deep box would sit the word on a line so tall it
  // drove the row's height instead of the figure
  expect(label.lineHeight as number).toBeLessThan(HERO.lineHeight as number)
  expect(roomAboveBaseline(label)).toBeGreaterThanOrEqual(NUNITO.capHeight * (label.fontSize as number))
})
