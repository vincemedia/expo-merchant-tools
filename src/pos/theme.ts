import { createContext, useContext } from 'react'
import type { TextStyle } from 'react-native'

// Bitcoin SV Wallet's paper, ink and gold. Keep the accent fill separate
// from links and focus rings so their labels remain legible on paper.
const gold = { gold: '#ffaf00', goldHover: '#f0a300', onGold: '#2d2d31' }
export const light = {
  ...gold,
  bg: '#f4f3f0',
  surface: '#ecebe8',
  card: '#ffffff',
  raised: '#ffffff',
  popover: '#ffffff',
  well: '#e8e7e4',
  edge: '#e0dedb',
  input: '#e0dedb',
  ink: '#262628',
  muted: '#636368',
  primary: '#2d2d31',
  inverse: '#fbfaf9',
  shade: '#c78100',
  goldDeep: '#a26500',
  accentText: '#865300',
  wash: '#fff2d1',
  green: '#008c4d',
  onGreen: '#fafafa',
  red: '#dc2627',
  warning: '#df9200',
  purple: '#9b61ea',
  chartGreen: '#0fa05c',
  ring: '#2d2d31'
}
export const dark: typeof light = {
  ...gold,
  bg: '#0b0b0d',
  surface: '#151517',
  card: '#161619',
  raised: '#1b1b1d',
  popover: '#19191c',
  well: '#252528',
  edge: '#ffffff17',
  input: '#ffffff21',
  ink: '#f3f3f1',
  muted: '#98989c',
  primary: '#f3f3f1',
  inverse: '#2d2d31',
  shade: '#a26500',
  goldDeep: gold.gold,
  accentText: gold.gold,
  wash: '#372a11',
  green: '#42cb80',
  onGreen: '#061009',
  red: '#f75d59',
  warning: '#fcab00',
  purple: '#b082f7',
  chartGreen: '#42cb80',
  ring: '#bfbdbb'
}

export const Palette = createContext(light)
export const useColors = () => useContext(Palette)

// The wallet’s type scale, plus intermediate sizes for short till controls.
const leading: Record<number, number> = {
  12: 16,
  13: 18,
  14: 20,
  15: 22,
  16: 24,
  17: 24,
  18: 28,
  19: 28,
  20: 28,
  21: 29,
  22: 30,
  23: 31,
  24: 32,
  25: 32,
  26: 34,
  28: 34,
  30: 36,
  32: 38,
  34: 40
}

export function typeStyle(size: number, bold = false, script = false): TextStyle {
  if (script)
    return {
      fontFamily: 'Caveat',
      fontWeight: bold ? '700' : '600',
      fontSize: size,
      lineHeight: Math.ceil(size * 1.25)
    }
  const emphasis = size >= 30 ? '800' : size >= 16 ? '700' : '600'
  return {
    fontFamily: 'Nunito',
    fontWeight: bold ? emphasis : size < 16 ? '500' : '400',
    fontSize: size,
    lineHeight: leading[size] ?? size + 4,
    fontVariant: ['tabular-nums']
  }
}
