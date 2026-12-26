// Retry and cancel for an unsent paymail payment, from the Activity detail
// screen. The toolbox does the work and removes the row; this maps the answer
// to words for people.
import { getOutboxEntries, isPaymailEntry, type PaymailOutboxEntry } from '@bsv/expo-wallet-toolbox/core/peerpay/outbox'
import {
  cancelPaymailPayment,
  retryPaymailDelivery,
  type PaymailRailDeps
} from '@bsv/expo-wallet-toolbox/core/pay/rails/paymail'
import { paymailFailureOutcome } from './paymailRecipient'
import { appT } from '../i18n'

const CANCELLED = 'pay.paymailRow.cancelled'
const ALREADY_SENT = 'pay.paymailRow.alreadySent'
const STATUS_UNAVAILABLE = 'pay.paymailRow.statusUnavailable'
const ABORT_FAILED = 'pay.paymailRow.abortFailed'
const CANCEL_GENERIC = 'pay.paymailRow.cancelGeneric'
const RETRIED = 'pay.paymailRow.retried'
const REFUSED = 'pay.paymailRow.refused'
const ROW_GONE = 'pay.paymailRow.rowGone'
const RETRY_GENERIC = 'pay.paymailRow.retryGeneric'

const KINDS = ['not_sent', 'refused', 'maybe_sent', 'abort_failed']
const shape = (error: unknown): { kind?: string; code?: string } | null =>
  error !== null && typeof error === 'object' && KINDS.includes((error as { kind?: string }).kind as string)
    ? (error as { kind: string; code?: string })
    : null

export async function findUnsentPaymailEntry(storage: unknown, txid: string): Promise<PaymailOutboxEntry | undefined> {
  const want = txid.toLowerCase()
  const entries = await getOutboxEntries(storage as never)
  return entries.find(
    (e): e is PaymailOutboxEntry => isPaymailEntry(e) && e.status === 'unsent' && e.txid.toLowerCase() === want
  )
}

export async function cancelPaymailRow(args: {
  entry: PaymailOutboxEntry
  deps: PaymailRailDeps
}): Promise<{ outcome: 'cancelled' | 'already_sent' | 'kept'; message: string }> {
  try {
    const result = await cancelPaymailPayment({ ...args.deps, entry: args.entry })
    if (result.aborted) return { outcome: 'cancelled', message: appT(CANCELLED) }
    if (result.sent) return { outcome: 'already_sent', message: appT(ALREADY_SENT) }
    return { outcome: 'kept', message: appT(CANCEL_GENERIC) }
  } catch (error) {
    const e = shape(error)
    if (!e) return { outcome: 'kept', message: appT(CANCEL_GENERIC) }
    if (e.code === 'status_unavailable') return { outcome: 'kept', message: appT(STATUS_UNAVAILABLE) }
    if (e.code === 'abort_failed') return { outcome: 'kept', message: appT(ABORT_FAILED) }
    return { outcome: 'kept', message: paymailFailureOutcome(error).message }
  }
}

export async function retryPaymailRow(args: {
  entry: PaymailOutboxEntry
  deps: PaymailRailDeps
}): Promise<{ outcome: 'retried' | 'failed'; message: string }> {
  try {
    // the toolbox does nothing for a refused row or one that is gone: say so
    // rather than "tried again"
    const current = await findUnsentPaymailEntry(args.deps.storage, args.entry.txid)
    if (!current) return { outcome: 'failed', message: appT(ROW_GONE) }
    if (current.refused) return { outcome: 'failed', message: appT(REFUSED) }
    await retryPaymailDelivery({ ...args.deps, entry: args.entry })
    return { outcome: 'retried', message: appT(RETRIED) }
  } catch (error) {
    return { outcome: 'failed', message: shape(error) ? paymailFailureOutcome(error).message : appT(RETRY_GENERIC) }
  }
}
