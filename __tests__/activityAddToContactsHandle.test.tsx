// The Add to contacts sheet on a payment's detail: the person you paid (not
// only the one who paid you) is shown by the handle the registry's reverse
// lookup returns, drawn after the key, and that handle is what is saved. A
// contact's own cached handle is looked up first, so nothing is asked then.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import TransactionDetail from '../wallet-routes/activity/[id]'
import { forgetKeyHandles } from '../src/contacts/useKeyHandle'

const KEY = '02' + 'aa'.repeat(32)
const mockAdd = jest.fn()
const mockLookup = jest.fn()
// one object, as the real hook memoises its client
const mockClient = { lookupProfile: (...a: unknown[]) => mockLookup(...a) }
let mockItem: Record<string, unknown>
let mockContacts = new Map<string, unknown>()

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: 'a1' }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() })
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }))
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => ({ storage: {}, managers: { permissionsManager: {} }, adminOriginator: 'admin', selectedNetwork: 'main', mandalaSettlement: null, refreshProof: jest.fn() }),
  ExchangeRateContext: jest.requireActual('react').createContext({ satoshisPerUSD: 0, usdToFiat: {} })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ PaymentQrDisplay: () => null, useMandala: () => ({ runtime: {} }), useMessageBoxConfig: () => ({ messageBoxUrl: undefined }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/offline/cancelParked', () => ({ cancelParkedPayment: jest.fn(), runCancelParkedFlow: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck', () => ({ statusFnFromStorage: () => jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/peerpay/outbox', () => ({}))
jest.mock('../src/pay/usePaymailTools', () => ({ usePaymailTools: () => ({ client: {}, resolver: {}, own: [] }) }))
jest.mock('../src/pay/paymailRowActions', () => ({ findUnsentPaymailEntry: async () => undefined, cancelPaymailRow: jest.fn(), retryPaymailRow: jest.fn() }))
jest.mock('../src/activity/useActivity', () => ({
  activityItem: () => mockItem,
  useActivity: () => ({ items: [mockItem], more: false, loadMore: jest.fn(), loadingMore: false })
}))
jest.mock('../src/activity/paymentHelp', () => ({ RESEND_FAILED: {}, canResend: () => false, resendPayment: jest.fn(), storedPaymentCode: async () => null }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => ({ byKey: mockContacts, list: [], add: mockAdd }) }))
// the registry itself is the stand-in, so the real reverse lookup runs
jest.mock('../src/contacts/useKeyGate', () => ({ useRegistryClient: () => mockClient }))
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => [] }))
jest.mock('../src/activity/shareCard', () => ({ useShareCard: () => ({ share: jest.fn(), sharing: false, offstage: null }) }))
jest.mock('../src/activity/receipt', () => ({ receiptFileName: jest.fn(), receiptHtml: jest.fn() }))
jest.mock('../src/ui/sharePdf', () => ({ sharePdf: jest.fn() }))
jest.mock('../src/state/denomination', () => ({ currentDenomination: () => 'bsv', useDenomination: () => ({ sats: false }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Handle', () => ({ Handle: ({ handle }: { handle: string }) => jest.requireActual('react').createElement(jest.requireActual('react-native').Text, null, `handle:${handle}`), useOwnDomains: () => ['bitcoinsv.com'] }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/RollingAmount', () => ({ RollingAmount: () => null }))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: ReactNode }) => (open ? <>{children}</> : null),
  afterSheetCloses: (fn: () => void) => fn()
}))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))

const outgoing = {
  id: 'a1',
  txid: 'ab'.repeat(32),
  incoming: false,
  title: 'Payment',
  sats: -1000,
  status: { tone: 'settled' },
  statusText: 'Sent',
  counterparty: { kind: 'identityKey', value: KEY }
}

async function openSheet() {
  render(<TransactionDetail />)
  await act(async () => {})
  fireEvent.press(screen.getByLabelText('More'))
  fireEvent.press(screen.getByText('Add to contacts'))
}

beforeEach(() => {
  jest.clearAllMocks()
  forgetKeyHandles()
  mockItem = outgoing
  mockContacts = new Map()
  mockAdd.mockResolvedValue(undefined)
})

describe('Add to contacts for a payment you sent', () => {
  it('asks the registry for the person you paid, shows their handle after the key, and saves it', async () => {
    let answer: (v: unknown) => void = () => {}
    mockLookup.mockReturnValue(new Promise(r => (answer = r)))
    await openSheet()
    // the key is there at once; nothing waits on the registry
    expect(mockLookup).toHaveBeenCalledWith(KEY)
    expect(screen.getByText(/Identifier · /)).toBeTruthy()
    expect(screen.queryByText(/^handle:/)).toBeNull()
    await act(async () => answer({ kind: 'found', profile: { paymail: 'rosa@bitcoinsv.com' } }))
    expect(screen.getByText('handle:rosa@bitcoinsv.com')).toBeTruthy()
    await act(async () => {
      fireEvent.press(screen.getByText('Add contact'))
    })
    expect(mockAdd).toHaveBeenCalledWith({ identityKey: KEY, name: '@rosa', source: 'pay', cachedHandle: 'rosa@bitcoinsv.com' })
  })

  it('keeps the key and saves no handle when the registry has none', async () => {
    mockLookup.mockResolvedValue({ kind: 'notFound' })
    await openSheet()
    await act(async () => {})
    expect(screen.queryByText(/^handle:/)).toBeNull()
    await act(async () => {
      fireEvent.press(screen.getByText('Add contact'))
    })
    const saved = mockAdd.mock.calls[0][0]
    expect(saved.identityKey).toBe(KEY)
    expect('cachedHandle' in saved).toBe(false)
  })

  it('asks nothing when a saved contact already keeps their handle', async () => {
    mockContacts = new Map([[KEY, { identityKey: KEY, name: 'Rosa', cachedHandle: 'rosa@bitcoinsv.com' }]])
    render(<TransactionDetail />)
    await act(async () => {})
    expect(mockLookup).not.toHaveBeenCalled()
  })
})
