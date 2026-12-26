// Typing an amount in money rather than in bitcoin (src/state/amountUnit.ts).
// Only the writing changes: every figure here turns back into satoshis, which
// is what a payment is made of, at the rate the screen is holding as the
// figure is typed.
//
// One BSV's worth in the display currency ("perBsv") is the whole rate: the
// conversion is linear, so the screen's own `display.fromSats(SATS_PER_BSV)`
// inverts it without reaching past useDisplayCurrency for a rate of its own.
//
// Pure, so it can be tested without a wallet or a price feed.
import { bsvFigure } from '../activity/format'

const SATS_PER_BSV = 100_000_000

/** Whether money can be typed at all: a live rate, in a currency that isn't bitcoin. */
export const canTypeMoney = (perBsv: number | null, currencyCode: string) => perBsv != null && perBsv > 0 && currencyCode !== 'BSV'

/** Satoshis for a sum of money, 0 for nothing usable. */
export function satsFromMoney(amount: number, perBsv: number): number {
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(perBsv) || perBsv <= 0) return 0
  return Math.round((amount / perBsv) * SATS_PER_BSV)
}

/** What satoshis are worth, or null without a usable rate. */
export function moneyFromSats(sats: number, perBsv: number): number | null {
  if (!Number.isFinite(perBsv) || perBsv <= 0) return null
  return (sats / SATS_PER_BSV) * perBsv
}

/**
 * A sum of money as a figure for an amount field: plain digits, no grouping,
 * no symbol, never more places than the currency has.
 *
 * Rounded *down*, so filling in a balance can never ask for more than it
 * holds: $12.349 is "12.34", not "12.35".
 */
export function moneyFigure(amount: number, decimals: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return ''
  const step = 10 ** Math.max(0, decimals)
  // 1.15 * 100 is 114.99999999999999: settle the float noise before flooring,
  // or a balance of $1.15 fills in as "1.14"
  const down = Math.floor(Number((amount * step).toFixed(6))) / step
  if (down <= 0) return ''
  return decimals > 0 ? String(Number(down.toFixed(decimals))) : String(Math.floor(down))
}

/**
 * What's typed, rewritten in the other unit, so switching the field keeps the
 * amount rather than clearing it. An empty or unusable figure stays empty.
 */
export function convertFigure(raw: string, { toMoney, perBsv, decimals }: { toMoney: boolean; perBsv: number; decimals: number }): string {
  const n = parseFloat(raw)
  if (!Number.isFinite(n) || n <= 0) return ''
  return toMoney ? moneyFigure(n * perBsv, decimals) : bsvFigure(satsFromMoney(n, perBsv))
}
