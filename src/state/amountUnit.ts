// Which unit an amount field takes: the coin itself, or money. Someone who
// thinks in dollars should be able to type "20" and send twenty dollars'
// worth of bitcoin, rather than converting it themselves — so the coin's own
// mark beside the figure switches the field between the two, and the line
// under the figure always shows the other side of the same amount.
//
// It is remembered, like the denomination beside it: a wallet whose owner
// thinks in money opens Pay in money every time.
//
// It is only ever a way of *writing* the amount. What is sent is satoshis,
// converted at the rate as the figure is typed (src/pay/fiatEntry.ts) — the
// display currency is never what moves.
import { setPref, usePrefs } from './prefs'

export type AmountUnit = 'coin' | 'fiat'

export function useAmountUnit(): {
  unit: AmountUnit
  /** the same thing as a question, for the common case */
  fiat: boolean
  set: (u: AmountUnit) => void
  toggle: () => void
} {
  const { amountUnit } = usePrefs()
  const set = (u: AmountUnit) => setPref('amountUnit', u)
  return { unit: amountUnit, fiat: amountUnit === 'fiat', set, toggle: () => set(amountUnit === 'fiat' ? 'coin' : 'fiat') }
}
