// The wallet's actions as lines of a statement (src/settings/statement.ts
// draws them; src/settings/useExport.ts fetches them).
//
// Pure, and everything it cannot work out for itself is handed in — who a key
// belongs to, how a status is worded, what the rate was — so the rules it does
// keep can be tested without a wallet: the sign of a payment, who was on the
// other side and what identifies them, what the network charged, and which
// rate a figure in money is allowed to use.
import type { WalletAction } from '@bsv/sdk'
import { counterpartyOf } from '@bsv/expo-wallet-toolbox/core/pay/counterparty'
import { actionFee } from '../activity/fee'
import type { RateSnapshot } from '../state/rateSnapshot'
import type { StatementRow } from './statement'
import { appT } from '../i18n'

const SATS_PER_BSV = 100_000_000

export interface RowSources {
  /** the name this wallet has for an identity key, where it has one */
  name: (identityKey: string) => string | undefined
  /** the payment's state, worded as the app words it */
  status: (a: WalletAction) => { text: string; pending: boolean }
  /** the rate this phone kept from when the payment was made */
  rateOf: (txid?: string) => RateSnapshot | undefined
  /** today's rate, for payments it kept none for; none at all on testnet */
  today?: { currency: string; perBsv: number }
}

/** The creation time, whatever shape the storage handed back. */
export const actionAt = (a: WalletAction): string | undefined => {
  const at = (a as WalletAction & { created_at?: string | Date }).created_at
  if (!at) return undefined
  const d = new Date(at)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

/**
 * The rows, and whether any of them had to fall back to today's rate — which
 * the foot of the statement then says, rather than letting a conversion pass
 * for a record of what the payment was worth at the time.
 */
export function toStatementRows(actions: WalletAction[], o: RowSources): { rows: StatementRow[]; anyToday: boolean } {
  let anyToday = false
  const rows = actions.map(a => {
    const cp = counterpartyOf(a)
    const sats = a.isOutgoing ? -Math.abs(a.satoshis) : Math.abs(a.satoshis)
    const state = o.status(a)
    const kept = o.rateOf(a.txid)
    // a rate kept in another currency is not this statement's column
    const per = kept && o.today && kept.currency === o.today.currency ? kept.perBsv : undefined
    const rate = per ?? o.today?.perBsv
    if (rate !== undefined && per === undefined) anyToday = true
    return {
      at: actionAt(a),
      description:
        (a.description ?? '').trim() ||
        (a.isOutgoing ? appT('prefs.statement.paymentSent') : appT('prefs.statement.paymentReceived')),
      who: cp?.kind === 'identityKey' ? o.name(cp.value) : undefined,
      whoId: cp && cp.kind !== 'txid' ? cp.value : undefined,
      sats,
      incoming: !a.isOutgoing,
      statusText: state.text,
      pending: state.pending,
      txid: a.txid,
      fee: actionFee(a),
      worth: rate === undefined ? null : (sats / SATS_PER_BSV) * rate
    }
  })
  return { rows, anyToday }
}
