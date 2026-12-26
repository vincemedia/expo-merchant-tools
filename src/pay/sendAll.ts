// "Send all": everything in the wallet, less the network's fee.
//
// The core has one amount that means it (maxPossibleSatoshis): the wallet
// sends whatever the balance can fund once the fee is taken, and the rails
// read back what was paid off the transaction (core/pay/rails/address.ts,
// handle.ts, core/localpay/build.ts). Until that transaction exists nobody
// knows the exact figure, so a screen in between shows the balance that was
// offered, never this amount itself: it reads as 20,999,999 BSV.

/** The core's send-max amount. */
export const SEND_ALL_SATS = 2099999999999999

// The balance "send all" was pressed on. A nearby payment's screens are the
// core's to order (NearbyFlow) and only hand back the amount it was given, so
// the figure to show for it is kept here, between the confirm and what follows.
let offered = 0

/** Remember the balance a send-all was asked of. */
export function offerAll(spendable: number): void {
  offered = spendable
}

/** The satoshis to show for an amount the core holds: the balance offered, for a send-all. */
export const shownSats = (amount: number): number => (amount === SEND_ALL_SATS ? offered : amount)
