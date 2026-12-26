// What the amount field keeps of what's typed or pasted (the prototype's
// send page: one decimal point, 7 whole digits, and no more decimals than the
// coin has, 8 for BSV). "1.2.3" becomes "1.23", ".5" becomes "0.5", "007" "7".
// A comma is a decimal point too (a European keypad has no other), and the
// field always holds a point: "0,5" becomes "0.5". Where both appear, the last
// is the point and the other kind grouping: "1.000,50" and "1,000.50" are
// both "1000.50".
export const MAX_WHOLE_DIGITS = 7

export function cleanAmount(typed: string, decimals: number): string {
  let kept = typed.replace(/[^0-9.,]/g, '')
  // the decimal key pressed again once there's a separator: a stray key
  if (/[.,].*[.,]$/.test(kept)) kept = kept.slice(0, -1)
  // with both kinds, the last one is the point and the other kind grouping
  if (kept.includes('.') && kept.includes(',')) {
    const grouping = kept.lastIndexOf('.') > kept.lastIndexOf(',') ? ',' : '.'
    kept = kept.split(grouping).join('')
  }
  kept = kept.replace(/,/g, '.')
  const dot = kept.indexOf('.')
  let whole = dot === -1 ? kept : kept.slice(0, dot)
  // the first point only: any after it are dropped, the digits kept
  const fraction = dot === -1 ? null : kept.slice(dot + 1).replace(/\./g, '')
  whole = whole.replace(/^0+(?=\d)/, '').slice(0, MAX_WHOLE_DIGITS)
  if (fraction === null) return whole
  if (decimals <= 0) return whole
  return `${whole || '0'}.${fraction.slice(0, decimals)}`
}

/**
 * A token's exact base units as a plain figure ("12.5"), for an amount field
 * or a sum beside its ticker: no grouping, no trailing zeros. String surgery
 * on the digits, because a token amount can pass 2^53, where a number rounds.
 */
export function plainTokenFigure(units: bigint, decimals: number): string {
  const digits = units.toString().padStart(decimals + 1, '0')
  const whole = digits.slice(0, digits.length - decimals)
  const fraction = digits.slice(digits.length - decimals).replace(/0+$/, '')
  return fraction ? `${whole}.${fraction}` : whole
}
