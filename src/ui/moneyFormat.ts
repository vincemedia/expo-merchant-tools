// The number formats behind Money (src/ui/Money.tsx), kept apart from its
// components so they can be used (and tested) without React Native.

export function formatAmount(amount: number, decimals = 2, maxDecimals = decimals): string {
  return amount.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: maxDecimals })
}

/** BSV to the satoshi: at least two decimals, up to eight, no trailing zeros past two. */
export const formatBsvAmount = (amount: number) => formatAmount(amount, 2, 8)

const SATS_PER_BSV = 100_000_000

/** BSV as satoshis, rounded to the whole satoshi. */
export const satsOf = (bsv: number) => Math.round(bsv * SATS_PER_BSV)

/** Satoshis in full, grouped: "12,313". What a figure being committed to or kept shows. */
export const formatSatsExact = (sats: number) => formatAmount(Math.round(Math.abs(sats)), 0)

/**
 * Satoshis shortened to three significant figures: "842", "12.3k", "1.23M",
 * "123M", "2.5B". Trailing zeros go, so a round number reads "1k", not
 * "1.00k".
 *
 * The figure is rounded to three significant figures *before* its band is
 * picked, so a number that rounds up into the next band is written there:
 * 999,999 is "1M", never "1000k".
 */
export function formatSatsShort(sats: number): string {
  const n = Math.round(Math.abs(sats))
  if (n < 1000) return String(n)
  const rounded = Number(n.toPrecision(3))
  const [size, suffix]: [number, string] = rounded >= 1e9 ? [1e9, 'B'] : rounded >= 1e6 ? [1e6, 'M'] : [1e3, 'k']
  // at most two decimals survive three significant figures; bare zeros go
  const figure = (rounded / size).toFixed(2).replace(/\.?0+$/, '')
  return `${figure}${suffix}`
}

/** Satoshis as they are written: short for a glance, in full where it counts. */
export const formatSats = (sats: number, exact = false) => (exact ? formatSatsExact(sats) : formatSatsShort(sats))
