// Settings → Display currency (the prototype's lib/data/display-currencies.ts):
// the currency totals and conversions are shown in. The choice is the shared
// core's own wallet setting (settings.currency), and the rates are the core's
// (WhatsOnChain's USD, crossed with Frankfurter for the rest), so nothing here
// is a frozen demo rate. BitcoinSV itself can be chosen too: then totals are
// shown in BSV.
import { useCallback, useContext } from 'react'
import { ExchangeRateContext, useWallet } from '@bsv/expo-wallet-toolbox'

// the list itself is a fact about currencies, not about this wallet (currencies.ts)
import { DISPLAY_CURRENCIES, type DisplayCurrency } from './currencies'
export { DISPLAY_CURRENCIES }
export type { DisplayCurrency }

const SATS_PER_BSV = 100_000_000
const BSV = DISPLAY_CURRENCIES[0]
const USD = DISPLAY_CURRENCIES[1]
const byCode = new Map(DISPLAY_CURRENCIES.map(c => [c.code, c]))

/** What the money components draw fiat figures in; kept by useDisplayCurrency. */
let current: DisplayCurrency = USD
export const currentDisplayCurrency = () => current

export function useDisplayCurrency() {
  const { settings, updateSettings, selectedNetwork } = useWallet()
  const { satoshisPerUSD, usdToFiat } = useContext(ExchangeRateContext)
  // testnet coins are worth nothing: their totals are in BSV, never a price
  const chosen = selectedNetwork === 'test' ? BSV : (byCode.get(settings?.currency ?? '') ?? USD)
  // Whether anyone has actually chosen one. The core's default settings carry
  // no currency at all, so an unset one means dollars by this app's fallback
  // above and not by anybody's decision — which is worth knowing before a
  // document leaves the phone with a figure in it (src/state/exportAmounts.ts).
  const picked = !!settings?.currency
  current = chosen
  const set = useCallback(
    (code: string) => (settings ? updateSettings({ ...settings, currency: code }) : Promise.resolve()),
    [settings, updateSettings]
  )
  /** satoshis in the display currency; null until there's a rate */
  const fromSats = useCallback(
    (sats: number): number | null => {
      if (chosen.code === 'BSV') return sats / SATS_PER_BSV
      if (!satoshisPerUSD) return null
      const per = chosen.code === 'USD' ? 1 : usdToFiat[chosen.code]
      return per ? (sats / satoshisPerUSD) * per : null
    },
    [chosen.code, satoshisPerUSD, usdToFiat]
  )
  /**
   * satoshis in US dollars, whatever the display currency: what BSV totals
   * flip to when BitcoinSV is the display currency. Null without a rate, and
   * on testnet, whose coins have no price.
   */
  const dollarsOf = useCallback(
    (sats: number): number | null => (selectedNetwork === 'test' || !satoshisPerUSD ? null : sats / satoshisPerUSD),
    [selectedNetwork, satoshisPerUSD]
  )
  return { currency: chosen, picked, set, fromSats, dollarsOf }
}
