// Taking the rate for payments as they happen, for the receipts and
// statements written later (src/state/rateSnapshot.ts, which keeps them).
//
// Called from Home (app/index.tsx): every session passes through it, and it
// already has both the payments and the rate. A payment only gets a rate while
// it is new — half an hour is far longer than one takes to appear and far
// shorter than the price takes to matter — so what is kept is always the rate
// from about when the payment happened, never from whenever the app was next
// opened.
import { useEffect } from 'react'
import { useDisplayCurrency } from './displayCurrency'
import { rateKey, rememberRates, type Dated } from './rateSnapshot'

const SATS_PER_BSV = 100_000_000
/** How new a payment has to be for now to count as then. */
const FRESH_MS = 30 * 60_000

/** Takes the rate for any payment on screen that is new enough for now to be then. */
export function useRateMemory(items: Dated[] | null): void {
  const { currency, fromSats, dollarsOf } = useDisplayCurrency()
  useEffect(() => {
    if (!items?.length) return
    const usdPerBsv = dollarsOf(SATS_PER_BSV)
    // no price on testnet, and none before the first rate arrives
    if (!usdPerBsv) return
    const inDisplay = currency.code === 'BSV' ? null : fromSats(SATS_PER_BSV)
    const at = new Date().toISOString()
    const now = Date.now()
    rememberRates(
      items
        .filter(it => it.createdAt && now - new Date(it.createdAt).getTime() < FRESH_MS)
        .map(it => [
          rateKey(it),
          { at, usdPerBsv, currency: inDisplay ? currency.code : 'USD', perBsv: inDisplay ?? usdPerBsv }
        ])
    )
  }, [items, currency.code, fromSats, dollarsOf])
}
