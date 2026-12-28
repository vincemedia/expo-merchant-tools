import type { Payment } from '../payments'
import { verify, type Receipt, type Signed } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
export type Settlement = {
  paymentId: string
  txid: string
  reference: string
  currency: string
  gross: number
  fee: number
  net: number
  sats: number
  at: number
}
export type Providers = {
  exchange: { quote: (currency: string) => Promise<{ rate: number; source: string; expires: number }> }
  settlement: { lookup: (payment: Payment) => Promise<Settlement | undefined> }
  treasury: { balance: (network: Payment['network']) => Promise<{ availableSats: number; at: number }> }
  refunds: {
    review: (request: {
      paymentId: string
      amount: number
      reason: string
    }) => Promise<{ reference: string; status: 'requested' | 'declined' }>
  }
}
export async function reconcilePayment(p: Payment, owner: string, provider?: Providers['settlement']) {
  if (
    p.status !== 'accepted' ||
    !p.txid ||
    !p.receipt ||
    !p.invoice ||
    !p.sats ||
    !Number.isSafeInteger(p.amount) ||
    p.amount <= 0
  )
    throw Error('Missing payment evidence')
  const receipt = await verify(p.receipt as Signed<Receipt>, owner)
  if (
    receipt.status !== 'accepted' ||
    receipt.txid !== p.txid ||
    receipt.invoice !== p.invoice ||
    receipt.amount !== p.sats
  )
    throw Error('Receipt mismatch')
  const settlement = await provider?.lookup(p)
  const base = {
    paymentId: p.id,
    locationId: p.locationId,
    order: p.externalOrderId,
    ...(p.registerReference ? { registerReference: p.registerReference } : {}),
    txid: p.txid,
    amount: p.amount,
    currency: p.currency,
    sats: p.sats,
    at: p.updatedAt
  }
  if (!settlement) return { ...base, state: 'accepted' as const }
  const s = settlement
  if (
    s.paymentId !== p.id ||
    s.txid !== p.txid ||
    s.currency !== p.currency ||
    !s.reference?.trim() ||
    s.sats !== p.sats ||
    ![s.at, s.gross, s.fee, s.net].every(x => Number.isSafeInteger(x) && x >= 0) ||
    s.at < p.updatedAt ||
    s.gross - s.fee !== s.net
  )
    throw Error('Settlement mismatch')
  return { ...base, state: 'converted' as const, settlement: s, variance: s.gross - p.amount }
}
export function statement(rows: Settlement[]): Providers['settlement'] {
  const data = new Map(rows.map(r => [r.paymentId, r]))
  if (
    data.size !== rows.length ||
    new Set(rows.map(r => r.reference)).size !== rows.length ||
    new Set(rows.map(r => r.txid)).size !== rows.length
  )
    throw Error('Duplicate settlement')
  return { lookup: async p => data.get(p.id) }
}
