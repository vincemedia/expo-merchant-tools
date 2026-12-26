// Parsing, copy and outcome mapping for a legacy paymail recipient.
// No toolbox import at run time: errors are read by shape.
import { appT } from '../i18n'

const LOCAL_RE = /^[a-z0-9][a-z0-9._+-]{0,63}$/
const LABEL_RE = /^[a-z0-9-]+$/
const TLD_RE = /^[a-z]{2,}$/

/** Strict: the exact text `local@domain`, lower case, nothing else. */
export function isPaymailAddress(text: string): boolean {
  if (typeof text !== 'string' || text.length > 254) return false
  const parts = text.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts
  if (!LOCAL_RE.test(local)) return false
  const labels = domain.split('.')
  if (labels.length < 2) return false
  if (!labels.every(l => LABEL_RE.test(l))) return false
  return TLD_RE.test(labels[labels.length - 1])
}

/** For typed input: trim, lower-case, drop one leading `@`, then validate. */
export function parsePaymailInput(text: string): { paymail: string; domain: string } | null {
  if (typeof text !== 'string') return null
  let t = text.trim().toLowerCase()
  if (t.startsWith('@')) t = t.slice(1)
  if (!isPaymailAddress(t)) return null
  return { paymail: t, domain: t.slice(t.indexOf('@') + 1) }
}

export function classificationCopy(
  c: { kind: 'unsupported'; reason: 'unsecured' | 'no_capabilities' } | { kind: 'failed' }
): string {
  if (c.kind === 'failed') return appT('pay.paymail.unreachableAddress')
  if (c.reason === 'unsecured') return appT('pay.paymail.unsecured')
  return appT(NO_CAPABILITIES)
}

// Keys, not words: these are read when a payment fails, in whatever language
// the app is in by then.
const NO_CAPABILITIES = 'pay.paymail.noCapabilities'
const NOT_SENT_FALLBACK = 'pay.paymail.notSentFallback'
const MAYBE_SENT_GENERIC = 'pay.paymail.maybeSentGeneric'
const MAYBE_SENT_UNCLEAR = 'pay.paymail.maybeSentUnclear'

const NOT_SENT_COPY: Record<string, string> = {
  send_all_unsupported: 'pay.paymail.notSent.sendAllUnsupported',
  invalid_paymail: 'pay.paymail.notSent.invalidPaymail',
  unsupported: NO_CAPABILITIES,
  unreachable: 'pay.paymail.notSent.unreachable',
  refused: 'pay.paymail.notSent.refused',
  invalid_destination: 'pay.paymail.notSent.invalidDestination',
  mint_failed: 'pay.paymail.notSent.mintFailed',
  invalid_amount: 'pay.paymail.notSent.invalidAmount',
  recipient_refused: 'pay.paymail.notSent.recipientRefused'
}

const MAYBE_SENT_COPY: Record<string, string> = {
  no_answer: MAYBE_SENT_UNCLEAR,
  unreadable_receipt: MAYBE_SENT_UNCLEAR,
  status_unavailable: MAYBE_SENT_UNCLEAR,
  already_delivered: 'pay.paymail.maybeSent.alreadyDelivered',
  abort_failed: 'pay.paymail.maybeSent.abortFailed'
}

const has = (o: Record<string, string>, k: string) => Object.prototype.hasOwnProperty.call(o, k)

/** Maps by `kind` first; `code` only picks the message. */
export function paymailFailureOutcome(error: unknown): {
  kind: 'failed'
  message: string
  refused?: boolean
  maybeSent?: boolean
} {
  const e =
    error !== null && typeof error === 'object'
      ? (error as { kind?: unknown; code?: unknown; message?: unknown })
      : null
  const kind = e?.kind
  const code = typeof e?.code === 'string' ? e.code : ''
  if (kind === 'maybe_sent' || kind === 'abort_failed') {
    return {
      kind: 'failed',
      message: appT(has(MAYBE_SENT_COPY, code) ? MAYBE_SENT_COPY[code] : MAYBE_SENT_GENERIC),
      maybeSent: true
    }
  }
  if (kind === 'not_sent' || kind === 'refused') {
    return {
      kind: 'failed',
      message: appT(has(NOT_SENT_COPY, code) ? NOT_SENT_COPY[code] : NOT_SENT_FALLBACK),
      refused: true
    }
  }
  const msg = typeof e?.message === 'string' && e.message.length > 0 ? e.message : appT(NOT_SENT_FALLBACK)
  return { kind: 'failed', message: msg }
}

// Read once, for the tests that pin the words. The app asks appT when it
// shows one (src/pay/useSendPayment.ts), so a language change is followed.
export const PAYMAIL_SENT_NOTE = appT('pay.paymail.sentNote')
export const PAYMAIL_BROADCAST_PENDING_NOTE = appT('pay.paymail.broadcastPendingNote')
