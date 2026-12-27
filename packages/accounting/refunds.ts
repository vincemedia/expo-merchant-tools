import { verify, type Signed, type Rpc } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import type { Payment, Refund } from '../payments'
import { reconcilePayment } from './settlement'

// A durable decision for back-office review. This never signs or sends a transaction.
export async function verifiedRefund(payment: Payment, refund: Refund & { decision: unknown }, owner: string) {
  await reconcilePayment(payment, owner)
  const signed = await verify(refund.decision as Signed<Rpc>, owner)
  const terms = signed.body.refund as Record<string, unknown>
  if (
    signed.method !== 'mt.refund' ||
    signed.version !== 1 ||
    signed.body.owner !== owner ||
    signed.body.chain !== payment.network ||
    payment.id !== refund.paymentId ||
    payment.txid !== refund.txid ||
    payment.currency !== refund.currency ||
    payment.externalOrderId !== refund.externalOrderId ||
    payment.locationId !== refund.locationId ||
    !Number.isSafeInteger(refund.amount) ||
    refund.amount < 1 ||
    refund.amount > payment.amount ||
    refund.status !== 'approved' ||
    !terms ||
    (['id', 'amount', 'currency', 'paymentId', 'externalRefundId', 'txid', 'reason', 'status'] as const).some(
      k => terms[k] !== refund[k]
    )
  )
    throw Error('Check owner approval and original order')
  return {
    idempotencyKey: refund.id,
    paymentId: payment.id,
    order: payment.externalOrderId,
    amount: refund.amount,
    currency: refund.currency,
    reason: refund.reason
  }
}
