import { cancelPaymailRow, findUnsentPaymailEntry, retryPaymailRow } from '../src/pay/paymailRowActions'
import { paymailFailureOutcome } from '../src/pay/paymailRecipient'

const mockEntries = jest.fn()
const mockCancel = jest.fn()
const mockRetry = jest.fn()
jest.mock('@bsv/expo-wallet-toolbox/core/peerpay/outbox', () => ({
  getOutboxEntries: (s: unknown) => mockEntries(s),
  isPaymailEntry: (e: { kind: string }) => e.kind === 'paymail'
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/paymail', () => ({
  cancelPaymailPayment: (a: unknown) => mockCancel(a),
  retryPaymailDelivery: (a: unknown) => mockRetry(a)
}))

const TX = 'ab'.repeat(32)
const row = (o: object = {}) => ({ kind: 'paymail', id: 'r1', status: 'unsent', txid: TX, paymail: 'a@b.io', ...o })
const entry = row() as never
const deps = { wallet: {}, adminOriginator: 'admin', storage: {}, client: {}, getStatusForTxids: jest.fn() } as never

beforeEach(() => jest.clearAllMocks())

describe('findUnsentPaymailEntry', () => {
  it('returns an unsent paymail row for the txid, also when the case differs', async () => {
    mockEntries.mockResolvedValue([row()])
    expect(await findUnsentPaymailEntry({}, TX.toUpperCase())).toMatchObject({ id: 'r1' })
    mockEntries.mockResolvedValue([row({ txid: TX.toUpperCase() })])
    expect(await findUnsentPaymailEntry({}, TX)).toMatchObject({ id: 'r1' })
  })
  it('ignores a sent row, a PeerPay row and another txid', async () => {
    mockEntries.mockResolvedValue([row({ status: 'sent' }), row({ kind: 'peerpay' }), row({ txid: 'cd'.repeat(32) })])
    expect(await findUnsentPaymailEntry({}, TX)).toBeUndefined()
  })
})

describe('cancelPaymailRow', () => {
  it('maps aborted to cancelled', async () => {
    mockCancel.mockResolvedValue({ aborted: true, sent: false })
    expect(await cancelPaymailRow({ entry, deps })).toEqual({ outcome: 'cancelled', message: 'Payment cancelled. The money is back in your wallet.' })
    expect(mockCancel).toHaveBeenCalledWith({ ...(deps as object), entry })
  })
  it('maps sent to already_sent', async () => {
    mockCancel.mockResolvedValue({ aborted: false, sent: true })
    expect(await cancelPaymailRow({ entry, deps })).toEqual({ outcome: 'already_sent', message: 'It was already sent, so it can’t be cancelled.' })
  })
  it.each([
    [{ kind: 'maybe_sent', code: 'already_delivered' }, paymailFailureOutcome({ kind: 'maybe_sent', code: 'already_delivered' }).message],
    [{ kind: 'maybe_sent', code: 'status_unavailable' }, 'Couldn’t check the network, so the payment was kept. Try again in a moment.'],
    [{ kind: 'abort_failed', code: 'abort_failed' }, 'Cancel didn’t work yet, so the payment was kept. The wallet keeps trying.'],
    [{ kind: 'maybe_sent', code: 'brand_new' }, paymailFailureOutcome({ kind: 'maybe_sent', code: 'brand_new' }).message]
  ])('keeps the row on %j', async (err, message) => {
    mockCancel.mockRejectedValue(err)
    expect(await cancelPaymailRow({ entry, deps })).toEqual({ outcome: 'kept', message })
  })
  it('keeps the row on a plain error', async () => {
    mockCancel.mockRejectedValue(new Error('boom'))
    expect(await cancelPaymailRow({ entry, deps })).toEqual({ outcome: 'kept', message: 'The payment couldn’t be cancelled. Try again in a moment.' })
  })
})

describe('retryPaymailRow', () => {
  beforeEach(() => mockEntries.mockResolvedValue([row()]))
  it('resolves to retried', async () => {
    mockRetry.mockResolvedValue(undefined)
    expect(await retryPaymailRow({ entry, deps })).toEqual({ outcome: 'retried', message: 'Tried again. The status updates in a moment.' })
    expect(mockRetry).toHaveBeenCalledWith({ ...(deps as object), entry })
  })
  it('maps a kind error through paymailFailureOutcome', async () => {
    const err = { kind: 'maybe_sent', code: 'no_answer' }
    mockRetry.mockRejectedValue(err)
    expect(await retryPaymailRow({ entry, deps })).toEqual({ outcome: 'failed', message: paymailFailureOutcome(err).message })
  })
  it('gives the generic message for a plain error', async () => {
    mockRetry.mockRejectedValue(new Error('outbox_txid_mismatch'))
    expect(await retryPaymailRow({ entry, deps })).toEqual({ outcome: 'failed', message: 'The payment couldn’t be retried. Try again in a moment.' })
  })
  it('does not retry a refused row, and points to Cancel', async () => {
    mockEntries.mockResolvedValue([row({ refused: true })])
    const r = await retryPaymailRow({ entry: row({ refused: true }) as never, deps })
    expect(mockRetry).not.toHaveBeenCalled()
    expect(r.outcome).toBe('failed')
    expect(r.message).toMatch(/Cancel/)
  })
  it('does not say retried when the row is gone', async () => {
    mockEntries.mockResolvedValue([])
    const r = await retryPaymailRow({ entry, deps })
    expect(mockRetry).not.toHaveBeenCalled()
    expect(r.outcome).toBe('failed')
  })
})
