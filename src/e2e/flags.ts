// Test hooks for the E2E build (eas.json profile `e2e`, scripts/e2e/env.sh).
//
// Every flag is an EXPO_PUBLIC_ value inlined at bundle time. Production and
// the development profile leave them unset, so none of these are true there.
// The build still cannot spend mainnet coins: a fresh install starts on
// testnet (index.js + the profileStore patch), and useSendPayment records the
// payment instead of calling a broadcaster.

export const isE2E = process.env.EXPO_PUBLIC_E2E === '1'

/** The send screen may offer this balance, and the rails are not called. */
export const e2eMockBroadcast =
  isE2E && process.env.EXPO_PUBLIC_E2E_MOCK_BROADCAST === '1'

/**
 * The two-device suite (scripts/sim): the pay rails are called, with coins
 * from a faucet. No eas.json profile sets this, and the mock broadcaster
 * turns it off. A network with value still refuses (e2eRailsAllowed).
 */
export const e2eLiveTestnet =
  isE2E && !e2eMockBroadcast && process.env.EXPO_PUBLIC_E2E_LIVE_TESTNET === '1'

/** An E2E build may call a rail only in the live suite, and never on mainnet. */
export function e2eRailsAllowed(args: { live: boolean; network: string }): boolean {
  return args.live && (args.network === 'test' || args.network === 'teratest')
}

/** 0.001 BSV. Enough to review a 0.0001 payment. Not a real output. */
export const E2E_MOCK_SPENDABLE_SATS = 100_000

export const E2E_BROADCAST_NOTE =
  'Recorded by the test broadcaster. Nothing was published.'

export type E2ESendOutcome =
  | { kind: 'sent'; amountText: string; statusNote: string; settled: true }
  | { kind: 'failed'; message: string }

/**
 * What an E2E build does instead of the pay rails. Testnet only, and only
 * when the mock broadcaster is on. Anything else fails closed: no broadcast.
 */
export function e2eRecordedSend(args: {
  mock: boolean
  network: string
  units: number | bigint
}): E2ESendOutcome {
  if (!args.mock || args.network !== 'test') {
    return {
      kind: 'failed',
      message: 'This test build only records a payment on testnet. Nothing was sent.'
    }
  }
  const sats = typeof args.units === 'bigint' ? Number(args.units) : args.units
  const amountText = `${(sats / 100_000_000).toFixed(8).replace(/\.?0+$/, '')} BSV`
  return { kind: 'sent', amountText, statusNote: E2E_BROADCAST_NOTE, settled: true }
}
