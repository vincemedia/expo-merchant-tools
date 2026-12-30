import { createHash } from 'node:crypto'
import type { Launch } from './launch'

// The operator records the independent release review on the intended host.
// Invalidate that record if the selected checkout or its credentials change.
export function reviewScope(owner: string, state: Launch, cashier: string) {
  return createHash('sha256')
    .update(
      JSON.stringify([
        owner,
        state.currency,
        state.route,
        cashier,
        process.env.CHECKOUT_ORIGIN,
        process.env.MERCHANT_GATEWAY_URL,
        process.env.BSV_BROADCASTER_URL,
        state.connections
          .filter(c => c.route === state.route)
          .map(c => c.id)
          .sort()
      ])
    )
    .digest('hex')
}
