// Settings → Denomination: whether this app writes bitcoin figures in BSV
// ("0.0015") or in satoshis ("150k"). One BSV is 100,000,000 satoshis, so the
// choice is only how a figure is spelled — never what it is worth, and never
// which coin it is. It sits beside the display currency rather than instead of
// it: the display currency is the money a total is *converted* to, this is how
// the bitcoin side of the same screen is written.
//
// It holds on both networks. On testnet, where coins have no price and totals
// are always BSV (src/state/displayCurrency.ts), it is the only thing the
// balance can flip between — which is what the home hero's tap does there.
import { getPrefs, setPref, usePrefs } from './prefs'

export type Denomination = 'bsv' | 'sats'

/**
 * The denomination as it stands, outside React: the pure formatters in
 * src/ui/moneyFormat.ts and src/activity/format.ts read it this way, as
 * formatMoney reads currentDisplayCurrency().
 */
export const currentDenomination = (): Denomination => getPrefs().denomination

/** True when figures are written in satoshis. */
export const inSats = () => currentDenomination() === 'sats'

export function useDenomination(): {
  denomination: Denomination
  /** the same thing as a question, for the common case */
  sats: boolean
  set: (d: Denomination) => void
} {
  const { denomination } = usePrefs()
  return { denomination, sats: denomination === 'sats', set: (d: Denomination) => setPref('denomination', d) }
}
