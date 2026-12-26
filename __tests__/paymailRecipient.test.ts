import {
  PAYMAIL_BROADCAST_PENDING_NOTE,
  PAYMAIL_SENT_NOTE,
  classificationCopy,
  isPaymailAddress,
  parsePaymailInput,
  paymailFailureOutcome,
} from '../src/pay/paymailRecipient'

const NO_CAP = 'This address can’t receive from this wallet.'
const MAYBE = 'Their wallet didn’t answer clearly, so it may have been sent. The wallet keeps trying. Open it in Activity to retry or cancel. Don’t pay again.'
const GENERIC_MAYBE = 'This payment may have been sent. Open it in Activity to check. Don’t pay again.'
const NOT_SENT = 'Not sent. Try again.'

const err = (kind: string, code: string) => Object.assign(new Error(code), { kind, code })

describe('isPaymailAddress', () => {
  it('accepts only the exact lower-case form', () => {
    expect(isPaymailAddress('deggen@handcash.io')).toBe(true)
    for (const bad of [
      '@deggen@handcash.io',
      'deggen@handcash.io\n',
      ' deggen@handcash.io',
      'deggen@handcash.io ',
      'Deggen@handcash.io',
      'deggen@handcash.io‮',
      'deg⁦gen@handcash.io',
      'a@b..io',
      'x'.repeat(250) + '@a.io',
    ]) {
      expect(isPaymailAddress(bad)).toBe(false)
    }
  })
})

describe('parsePaymailInput', () => {
  it('reads a plain and an @-prefixed paymail in lower case', () => {
    const want = { paymail: 'deggen@handcash.io', domain: 'handcash.io' }
    expect(parsePaymailInput('deggen@handcash.io')).toEqual(want)
    expect(parsePaymailInput(' @Deggen@HandCash.io ')).toEqual(want)
  })
  it('refuses what is not a complete paymail', () => {
    for (const bad of ['', 'deggen', '@deggen', 'a@b', 'a@b.c', 'a@b@c.io', 'a b@c.io', 'deggen@handcash.io/x', 'x'.repeat(250) + '@a.io']) {
      expect(parsePaymailInput(bad)).toBeNull()
    }
  })
})

describe('copy', () => {
  it('classificationCopy returns the exact strings', () => {
    expect(classificationCopy({ kind: 'unsupported', reason: 'unsecured' })).toBe('This address isn’t on a secured domain, so the wallet can’t pay it.')
    expect(classificationCopy({ kind: 'unsupported', reason: 'no_capabilities' })).toBe(NO_CAP)
    expect(classificationCopy({ kind: 'failed' })).toBe('Couldn’t reach this address. Check your connection.')
  })
  it('exports the sent notes', () => {
    expect(PAYMAIL_SENT_NOTE).toBe('Sent to their wallet. They have it now.')
    expect(PAYMAIL_BROADCAST_PENDING_NOTE).toBe('Their wallet has it. The wallet is still telling the network.')
  })
})

describe('paymailFailureOutcome', () => {
  const table: Array<[string, string, 'refused' | 'maybeSent', string]> = [
    ['not_sent', 'invalid_amount', 'refused', 'Enter a valid amount.'],
    ['not_sent', 'send_all_unsupported', 'refused', 'Pick an amount. This address can’t take “send all”.'],
    ['not_sent', 'invalid_paymail', 'refused', 'That address isn’t valid. Check it and try again.'],
    ['not_sent', 'unsupported', 'refused', NO_CAP],
    ['not_sent', 'unreachable', 'refused', 'Couldn’t reach their wallet. Nothing was sent.'],
    ['not_sent', 'refused', 'refused', 'Their wallet turned the payment down. Nothing was sent.'],
    ['not_sent', 'invalid_destination', 'refused', 'Their wallet gave bad payment details. Nothing was sent.'],
    ['not_sent', 'mint_failed', 'refused', 'The payment couldn’t be made. Nothing was sent.'],
    ['refused', 'recipient_refused', 'refused', 'Their wallet refused the payment. Your money is unlocked.'],
    ['maybe_sent', 'no_answer', 'maybeSent', MAYBE],
    ['maybe_sent', 'unreadable_receipt', 'maybeSent', MAYBE],
    ['maybe_sent', 'status_unavailable', 'maybeSent', MAYBE],
    ['maybe_sent', 'already_delivered', 'maybeSent', 'Their wallet already has this payment, so it can’t be cancelled. The wallet is finishing it.'],
    ['abort_failed', 'abort_failed', 'maybeSent', 'Their wallet refused the payment, but your money isn’t unlocked yet. The wallet keeps trying. Open it in Activity to retry or cancel.'],
  ]
  it.each(table)('maps %s / %s', (kind, code, flag, message) => {
    const out = paymailFailureOutcome(err(kind, code))
    expect(out.kind).toBe('failed')
    expect(out.message).toBe(message)
    if (flag === 'refused') {
      expect(out.refused).toBe(true)
      expect(out.maybeSent).toBeUndefined()
    } else {
      expect(out.maybeSent).toBe(true)
      expect(out.refused).toBeUndefined()
    }
  })

  it('maps an unknown code by kind', () => {
    for (const kind of ['not_sent', 'refused']) {
      expect(paymailFailureOutcome(err(kind, 'future_code'))).toEqual({ kind: 'failed', message: NOT_SENT, refused: true })
    }
    for (const kind of ['maybe_sent', 'abort_failed']) {
      expect(paymailFailureOutcome(err(kind, 'future_code'))).toEqual({ kind: 'failed', message: GENERIC_MAYBE, maybeSent: true })
    }
  })

  it('gives a maybe_sent kind the generic copy for a not_sent-only code', () => {
    expect(paymailFailureOutcome(err('maybe_sent', 'unreachable'))).toEqual({ kind: 'failed', message: GENERIC_MAYBE, maybeSent: true })
  })

  it('gives a plain failure with no flags for anything else', () => {
    expect(paymailFailureOutcome(new Error('boom'))).toEqual({ kind: 'failed', message: 'boom' })
    expect(paymailFailureOutcome(new Error(''))).toEqual({ kind: 'failed', message: NOT_SENT })
    expect(paymailFailureOutcome('oops')).toEqual({ kind: 'failed', message: NOT_SENT })
    expect(paymailFailureOutcome(null)).toEqual({ kind: 'failed', message: NOT_SENT })
    expect(paymailFailureOutcome({ kind: 'weird', code: 'x' })).toEqual({ kind: 'failed', message: NOT_SENT })
  })
})
