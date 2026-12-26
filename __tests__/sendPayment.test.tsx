// useSendPayment: BSV to a person goes live first (the core's direct pay),
// asks before it falls back to the message box, and never offers a second
// payment once one may have gone.
import { act, renderHook } from '@testing-library/react-native'
import { NotSentError } from '@bsv/expo-wallet-toolbox/core/directpay/payFlow'

const mockSendDirect = jest.fn()
const mockSendViaHandle = jest.fn()
const mockCheckKey = jest.fn()
const mockContacts = { list: [] as unknown[] | null, byKey: new Map<string, unknown>(), checkKey: mockCheckKey }
const mockDirectPay = { canSendDirect: true, sendDirect: mockSendDirect }

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string, p?: Record<string, string>) => (p?.name ? `${k}:${p.name}` : k) })
}))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  ...jest.requireActual('@bsv/expo-wallet-toolbox/core/directpay/payFlow'),
  useDirectPay: () => mockDirectPay,
  useWallet: () => ({ managers: { permissionsManager: {} }, adminOriginator: 'admin', storage: {}, selectedNetwork: 'main' })
}))
const mockSendViaPaymail = jest.fn()
const mockStatusFn = jest.fn()
const mockPaymailClient = {}
const mockTools = { resolver: {}, client: mockPaymailClient, own: ['bitcoinsv.com'] }
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/paymail', () => ({ sendViaPaymail: (...a: unknown[]) => mockSendViaPaymail(...a) }))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck', () => ({ statusFnFromStorage: () => mockStatusFn }))
jest.mock('../src/pay/usePaymailTools', () => ({ usePaymailTools: () => mockTools }))
let mockOutbox: unknown[] = []
const mockGetOutbox = jest.fn(async () => mockOutbox)
jest.mock('@bsv/expo-wallet-toolbox/core/peerpay/outbox', () => ({
  getOutboxEntries: () => mockGetOutbox(),
  isPaymailEntry: (e: { kind?: string }) => e.kind === 'paymail'
}))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => mockContacts }))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/handle', () => ({
  NO_MESSAGE_BOX: 'none',
  isMessageBoxNetworkError: () => false,
  makePeerPayClient: () => ({}),
  sendViaHandle: (...args: unknown[]) => mockSendViaHandle(...args)
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/address', () => ({ sendToAddress: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  formatTokenAmountWithUnit: jest.fn(),
  tokenSendCopy: jest.fn(),
  tokenThrowCopy: jest.fn(),
  useMandala: () => ({}),
  useMessageBoxConfig: () => ({ messageBoxUrl: 'https://box.example' })
}))

// eslint-disable-next-line import/first
import { useSendPayment } from '../src/pay/useSendPayment'
// eslint-disable-next-line import/first
import { useKeyGate } from '../src/contacts/useKeyGate'
// eslint-disable-next-line import/first
import { KEY_CHECK_TIMEOUT_MS, checkHandleKey } from '../src/contacts/keyCheck'

const KEY = '02' + 'ab'.repeat(32)
const person = { kind: 'person' as const, identityKey: KEY, name: 'Rosa', messageBoxUrl: 'https://their.box' }

const hook = () => renderHook(() => useSendPayment()).result.current

const legacy = { kind: 'paymail' as const, paymail: 'deggen@handcash.io' }
const railError = (kind: string, code: string) => Object.assign(new Error('x'), { kind, code })

beforeEach(() => {
  mockSendViaPaymail.mockReset()
  mockSendDirect.mockReset()
  mockSendViaHandle.mockReset()
  mockDirectPay.canSendDirect = true
})

it('pays live when it can, and says so', async () => {
  mockSendDirect.mockResolvedValue({ satoshis: 5000, ackStatus: 'accepted' })
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'sent', live: true, statusNote: 'direct_pay_sent_live', amountText: '0.00005 BSV' })
  expect(mockSendDirect).toHaveBeenCalledWith(expect.objectContaining({ recipient: KEY, satoshis: 5000, recipientHost: 'https://their.box' }))
  expect(mockSendViaHandle).not.toHaveBeenCalled()
})

it('sends to their message box without asking when they are offline', async () => {
  mockSendDirect.mockRejectedValue(new NotSentError('offline', '', 'offline'))
  mockSendViaHandle.mockResolvedValue({ satoshis: 5000 })
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'sent', settled: true, statusNote: 'Sent. Rosa will get it when they next open their wallet.' })
  expect(r).not.toHaveProperty('live')
  expect(mockSendViaHandle).toHaveBeenCalledTimes(1)
  expect(mockSendViaHandle).toHaveBeenCalledWith(expect.objectContaining({ recipient: KEY, satoshis: 5000 }))
})

it('sends to their message box without asking when the live link fails', async () => {
  mockSendDirect.mockRejectedValue(new NotSentError('timeout', '', 'timeout'))
  mockSendViaHandle.mockResolvedValue({ satoshis: 5000 })
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'sent' })
  expect(mockSendViaHandle).toHaveBeenCalledTimes(1)
})

it('takes the message box when the payer chose it', async () => {
  mockSendViaHandle.mockResolvedValue({ satoshis: 5000 })
  const r = await hook().send({ target: person, units: 5000, route: 'messagebox' })
  expect(r).toMatchObject({ kind: 'sent' })
  expect(r).not.toHaveProperty('live')
  expect(mockSendDirect).not.toHaveBeenCalled()
  expect(mockSendViaHandle).toHaveBeenCalledTimes(1)
})

it('never offers another payment when one may have gone', async () => {
  mockSendDirect.mockRejectedValue(new Error('no ack'))
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'failed', maybeSent: true })
  expect(mockSendViaHandle).not.toHaveBeenCalled()
})

it('uses the message box when this wallet cannot pay live', async () => {
  mockDirectPay.canSendDirect = false
  mockSendViaHandle.mockResolvedValue({ satoshis: 5000 })
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'sent' })
  expect(mockSendDirect).not.toHaveBeenCalled()
})

it('uses the message box for a payment too large to send live', async () => {
  mockSendDirect.mockRejectedValue(new NotSentError('too large', '', 'too_large'))
  mockSendViaHandle.mockResolvedValue({ satoshis: 5000 })
  const r = await hook().send({ target: person, units: 5000 })
  expect(r).toMatchObject({ kind: 'sent' })
  expect(mockSendViaHandle).toHaveBeenCalledTimes(1)
})

describe('a refusal the rails wrote for a log', () => {
  /** @bsv/sdk's own WERR_INSUFFICIENT_FUNDS message, verbatim: what createAction throws. */
  const SDK_FUNDS =
    'Insufficient funds in the available inputs to cover the cost of the required outputs and the transaction fee (30 more satoshis are needed, for a total of 199984), plus whatever would be required in order to pay the fee to unlock and spend the outputs used to provide the additional satoshis.'

  it('says how short the payer is, not how the fee unlocks the outputs', async () => {
    mockDirectPay.canSendDirect = false
    mockSendViaHandle.mockRejectedValue(new Error(SDK_FUNDS))
    const r = await hook().send({ target: person, units: 5000 })
    expect(r).toEqual({ kind: 'failed', title: 'Not enough BSV', message: expect.stringContaining('0.0000003 BSV') })
    expect((r as { message: string }).message.length).toBeLessThan(90)
  })

  it('reads the cause the live route only logged, instead of "could not be sent"', async () => {
    mockSendDirect.mockRejectedValue(new NotSentError('The wallet could not make the payment', SDK_FUNDS))
    const r = await hook().send({ target: person, units: 5000 })
    expect(r).toMatchObject({ kind: 'failed', title: 'Not enough BSV' })
    expect(r).not.toMatchObject({ message: 'direct_pay_failed_not_sent' })
  })

  it('claims nothing about the money when the payment may already have gone', async () => {
    mockSendDirect.mockRejectedValue(new Error(SDK_FUNDS))
    const r = await hook().send({ target: person, units: 5000 })
    expect(r).toEqual({ kind: 'failed', message: 'direct_pay_failed_maybe_sent:Rosa', maybeSent: true })
    expect(r).not.toHaveProperty('title')
  })

  it('leaves the heading to the screen when the cause has no name, and still cuts the sentence down', async () => {
    mockDirectPay.canSendDirect = false
    mockSendViaHandle.mockRejectedValue(new Error('createAction failed in storage. The action was not signed.'))
    const r = await hook().send({ target: person, units: 5000 })
    expect(r).toEqual({ kind: 'failed', message: 'createAction failed in storage.' })
  })

  // A throw here does not say whether the payment was spent, so a cause whose
  // words claim "Nothing left your wallet" must not be named from it.
  it.each([
    ['Broadcast failed. Connect to the internet and try again.', 'Broadcast failed.'],
    ['The transaction is too large to relay.', 'The transaction is too large to relay.']
  ])('makes no money claim for a thrown "%s"', async (thrown, first) => {
    mockDirectPay.canSendDirect = false
    mockSendViaHandle.mockRejectedValue(new Error(thrown))
    const r = await hook().send({ target: person, units: 5000 })
    expect(r).toEqual({ kind: 'failed', message: first })
  })
})

describe('a paymail target', () => {
  beforeEach(() => {
    mockOutbox = []
    mockGetOutbox.mockImplementation(async () => mockOutbox)
  })

  // The Send screen forgets a maybe-sent answer when the person leaves it.
  // The outbox row does not, so the rail is never called twice for one address.
  it.each(['unsent', 'import_hold'])('an %s row to the same address blocks a second payment', async status => {
    mockOutbox = [{ kind: 'paymail', status, paymail: 'Deggen@HandCash.io', txid: 'aa'.repeat(32) }]
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(mockSendViaPaymail).not.toHaveBeenCalled()
    expect(r).toEqual({
      kind: 'failed',
      maybeSent: true,
      message: 'A payment to this address may already be on its way. Open it in Activity to retry or cancel. Don’t pay again.'
    })
  })

  it('a sent row, another address or a PeerPay row does not block', async () => {
    mockSendViaPaymail.mockResolvedValue({ outboxId: 'o', txid: 't', satoshis: 5000, broadcastPending: false })
    mockOutbox = [
      { kind: 'paymail', status: 'sent', paymail: 'deggen@handcash.io', txid: 'aa'.repeat(32) },
      { kind: 'paymail', status: 'unsent', paymail: 'rosa@handcash.io', txid: 'bb'.repeat(32) },
      { status: 'unsent', handle: 'deggen@handcash.io' }
    ]
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toMatchObject({ kind: 'sent' })
  })

  it('an unreadable outbox sends nothing', async () => {
    mockGetOutbox.mockRejectedValue(new Error('disk'))
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(mockSendViaPaymail).not.toHaveBeenCalled()
    expect(r).toEqual({ kind: 'failed', message: 'Couldn’t check your earlier payments. Nothing was sent. Try again.' })
  })

  it('pays through the paymail rail', async () => {
    mockSendViaPaymail.mockResolvedValue({ outboxId: 'o', txid: 't', satoshis: 5000, broadcastPending: false })
    const r = await hook().send({ target: legacy, units: 5000, note: 'lunch' })
    expect(r).toEqual({ kind: 'sent', amountText: '0.00005 BSV', statusNote: 'Sent to their wallet. They have it now.', settled: true })
    expect(mockSendViaPaymail).toHaveBeenCalledWith(
      expect.objectContaining({ paymail: 'deggen@handcash.io', satoshis: 5000, note: 'lunch', adminOriginator: 'admin', client: mockPaymailClient, getStatusForTxids: mockStatusFn })
    )
  })

  it('never tries live pay or the message box', async () => {
    mockSendViaPaymail.mockResolvedValue({ outboxId: 'o', txid: 't', satoshis: 5000, broadcastPending: false })
    mockDirectPay.canSendDirect = true
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(mockSendDirect).not.toHaveBeenCalled()
    expect(mockSendViaHandle).not.toHaveBeenCalled()
    expect(r).not.toHaveProperty('live')
    expect(r).not.toMatchObject({ kind: 'ask_fallback' })
  })

  it('says when the network is still being told', async () => {
    mockSendViaPaymail.mockResolvedValue({ outboxId: 'o', txid: 't', satoshis: 5000, broadcastPending: true })
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toMatchObject({ kind: 'sent', statusNote: 'Their wallet has it. The wallet is still telling the network.' })
  })

  it('a refused payment says Not sent', async () => {
    mockSendViaPaymail.mockRejectedValue(railError('refused', 'recipient_refused'))
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toEqual({ kind: 'failed', refused: true, message: 'Their wallet refused the payment. Your money is unlocked.' })
  })

  it('a maybe-sent payment blocks a second payment', async () => {
    mockSendViaPaymail.mockRejectedValue(railError('maybe_sent', 'no_answer'))
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toMatchObject({ kind: 'failed', maybeSent: true })
    expect(r).not.toHaveProperty('refused')
  })

  it('send all reaches the rail unchanged and its refusal is mapped', async () => {
    mockSendViaPaymail.mockRejectedValue(railError('not_sent', 'send_all_unsupported'))
    const r = await hook().send({ target: legacy, units: 2099999999999999 })
    expect(mockSendViaPaymail).toHaveBeenCalledWith(expect.objectContaining({ satoshis: 2099999999999999 }))
    expect(r).toMatchObject({ kind: 'failed', refused: true, message: 'Pick an amount. This address can’t take “send all”.' })
  })

  it('a token to a paymail target is refused with nothing spent', async () => {
    const r = await hook().send({ target: legacy, units: 5n, asset: { assetId: 'a', ticker: 'T' } as never })
    expect(r).toEqual({ kind: 'failed', message: 'Tokens can’t be sent to this address. Send BSV instead.' })
    expect(mockSendViaPaymail).not.toHaveBeenCalled()
  })

  it('an unknown code under maybe_sent still blocks a second payment', async () => {
    mockSendViaPaymail.mockRejectedValue(railError('maybe_sent', 'future_code'))
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toMatchObject({ kind: 'failed', maybeSent: true, message: 'This payment may have been sent. Open it in Activity to check. Don’t pay again.' })
  })

  it('a plain Error gives a failed outcome with no flags', async () => {
    mockSendViaPaymail.mockRejectedValue(new Error('boom'))
    const r = await hook().send({ target: legacy, units: 5000 })
    expect(r).toEqual({ kind: 'failed', message: 'boom' })
  })
})

describe('the key check before Review', () => {
  const client = {} as never
  const gate = () => renderHook(() => useKeyGate(client, 'rosa@bitcoinsv.com', KEY)).result

  beforeEach(() => {
    mockCheckKey.mockReset()
    mockContacts.list = []
  })

  it('starts when the recipient is chosen and hands Review the answer', async () => {
    const changed = { kind: 'changed', newKey: '03' + 'cd'.repeat(32), ownersHandle: null, hasContact: false }
    mockCheckKey.mockResolvedValue(changed)
    const g = gate()
    expect(mockCheckKey).toHaveBeenCalledTimes(1)
    expect(mockCheckKey).toHaveBeenCalledWith(client, { paymail: 'rosa@bitcoinsv.com', contact: undefined })
    await expect(g.current.review()).resolves.toBe(changed)
    expect(mockCheckKey).toHaveBeenCalledTimes(1)
  })

  it('asks again after a cancel, so the warning shows on the next attempt', async () => {
    mockCheckKey.mockResolvedValue({ kind: 'ok' })
    const g = gate()
    g.current.forget()
    await g.current.review()
    expect(mockCheckKey).toHaveBeenCalledTimes(2)
  })

  it('checks nothing for a recipient with no handle', async () => {
    const g = renderHook(() => useKeyGate(client, null, KEY)).result
    await expect(g.current.review()).resolves.toEqual({ kind: 'ok' })
    expect(mockCheckKey).not.toHaveBeenCalled()
  })

  it('Review is let through after at most 3 seconds when the lookup does not answer', async () => {
    jest.useFakeTimers()
    try {
      const never = { resolveHandle: () => new Promise(() => {}), lookupProfile: jest.fn(), acceptKey: jest.fn() }
      const deps = { client: never, store: {}, userId: 1 } as never
      let result: unknown
      const p = checkHandleKey(deps, { paymail: 'rosa@bitcoinsv.com' }).then(r => (result = r))
      await act(async () => {
        jest.advanceTimersByTime(KEY_CHECK_TIMEOUT_MS - 1)
      })
      expect(result).toBeUndefined()
      await act(async () => {
        jest.advanceTimersByTime(1)
      })
      await p
      expect(result).toEqual({ kind: 'ok' })
    } finally {
      jest.useRealTimers()
    }
  })
})
