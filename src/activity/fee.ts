// What the network charged for a payment, from the action the wallet kept
// (src/activity/items.ts, and the statement's own read in
// src/settings/useExport.ts).
//
// A wallet action records the inputs it spent and the outputs it made, so for
// a payment this wallet built the fee is simply what went in less what came
// out. For a payment that arrived it is not: the wallet only ever sees the
// outputs addressed to it, never the payer's inputs, so the same subtraction
// would produce a number that looks like a fee and is nothing of the kind.
// Hence the rule this file exists to keep — a fee is only ever reported for a
// payment this wallet sent, and only when the action carries both sides of it.
import type { WalletAction } from '@bsv/sdk'

/** Past this, the arithmetic found something other than a fee; say nothing rather than print it. */
const ABSURD_SATS = 1_000_000

export type FeeSource = Pick<WalletAction, 'isOutgoing' | 'inputs' | 'outputs'>

/**
 * The fee in satoshis, or undefined where it cannot be known: an incoming
 * payment, an action listed without its inputs or outputs, or a difference
 * that is not a plausible fee.
 */
export function actionFee(a: FeeSource): number | undefined {
  if (!a.isOutgoing || !a.inputs?.length || !a.outputs?.length) return undefined
  const spent = a.inputs.reduce((n, i) => n + (Number(i.sourceSatoshis) || 0), 0)
  const made = a.outputs.reduce((n, o) => n + (Number(o.satoshis) || 0), 0)
  const fee = spent - made
  return Number.isFinite(fee) && fee > 0 && fee < ABSURD_SATS ? fee : undefined
}
