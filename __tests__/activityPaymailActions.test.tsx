// The Activity detail screen: Retry and Cancel for an unsent paymail payment.
// The toolbox, the row actions and the sheet are stood in for.
import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import TransactionDetail from '../wallet-routes/activity/[id]'

const mockBack = jest.fn()
const mockClient = { tag: 'client' }
const mockFind = jest.fn()
const mockCancelRow = jest.fn()
const mockRetryRow = jest.fn()
let mockItem: Record<string, unknown>

const base = {
  id: 'a1',
  txid: 'ab'.repeat(32),
  incoming: false,
  title: 'a@b.io',
  sats: -1000,
  status: { tone: 'settled' },
  statusText: 'Sent',
  counterparty: { kind: 'txid', value: 'ab'.repeat(32) }
}
const ENTRY = { kind: 'paymail', id: 'r1', status: 'unsent', txid: 'ab'.repeat(32), paymail: 'a@b.io' }
const mockWalletCtx = {
  storage: {},
  managers: { permissionsManager: {} },
  adminOriginator: 'admin',
  selectedNetwork: 'main',
  mandalaSettlement: null,
  refreshProof: jest.fn()
}

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: 'a1' }),
  useRouter: () => ({ push: jest.fn(), back: mockBack, replace: jest.fn() })
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }))
jest.mock('expo-clipboard', () => ({ setStringAsync: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => mockWalletCtx,
  // the page writes amounts in the display currency; no rate here
  ExchangeRateContext: jest.requireActual('react').createContext({ satoshisPerUSD: 0, usdToFiat: {} })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  PaymentQrDisplay: () => null,
  useMandala: () => ({ runtime: {} }),
  useMessageBoxConfig: () => ({ messageBoxUrl: undefined })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/offline/cancelParked', () => ({ cancelParkedPayment: jest.fn(), runCancelParkedFlow: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck', () => ({ statusFnFromStorage: () => jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/peerpay/outbox', () => ({}))
jest.mock('../src/pay/usePaymailTools', () => ({ usePaymailTools: () => ({ client: mockClient, resolver: {}, own: [] }) }))
jest.mock('../src/pay/paymailRowActions', () => ({
  findUnsentPaymailEntry: (...a: unknown[]) => mockFind(...a),
  cancelPaymailRow: (...a: unknown[]) => mockCancelRow(...a),
  retryPaymailRow: (...a: unknown[]) => mockRetryRow(...a)
}))
jest.mock('../src/activity/useActivity', () => ({
  activityItem: () => mockItem,
  useActivity: () => ({ items: [mockItem], more: false, loadMore: jest.fn(), loadingMore: false })
}))
jest.mock('../src/activity/paymentHelp', () => ({
  RESEND_FAILED: {},
  canResend: () => false,
  resendPayment: jest.fn(),
  storedPaymentCode: async () => null
}))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => ({ byKey: new Map(), list: [] }) }))
jest.mock('../src/contacts/useKeyHandle', () => ({ useKeyHandle: () => undefined }))
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => [] }))
jest.mock('../src/activity/shareCard', () => ({ useShareCard: () => ({ share: jest.fn(), sharing: false, offstage: null }) }))
jest.mock('../src/activity/receipt', () => ({ receiptFileName: jest.fn(), receiptHtml: jest.fn() }))
jest.mock('../src/ui/sharePdf', () => ({ sharePdf: jest.fn() }))
jest.mock('../src/state/denomination', () => ({ currentDenomination: () => 'bsv', useDenomination: () => ({ sats: false }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Handle', () => ({ Handle: () => null, useOwnDomains: () => [] }))
jest.mock('../src/ui/RollingAmount', () => ({ RollingAmount: () => null }))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: ReactNode }) => (open ? <>{children}</> : null),
  afterSheetCloses: (fn: () => void) => fn()
}))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))

async function open() {
  render(<TransactionDetail />)
  await act(async () => {})
  fireEvent.press(screen.getByLabelText('More'))
}

let alertSpy: jest.SpyInstance
beforeEach(() => {
  jest.clearAllMocks()
  mockItem = { ...base, paymail: { address: 'a@b.io', claimed: false } }
  mockFind.mockResolvedValue(ENTRY)
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

describe('Retry and Cancel for an unsent paymail payment', () => {
  it('shows both in the menu for an outgoing paymail item with an unsent entry', async () => {
    await open()
    expect(screen.getByText('Retry sending')).toBeTruthy()
    expect(screen.getByText('Cancel payment')).toBeTruthy()
  })

  it('offers only Cancel for a refused entry', async () => {
    mockFind.mockResolvedValue({ ...ENTRY, refused: true })
    await open()
    expect(screen.queryByText('Retry sending')).toBeNull()
    expect(screen.getByText('Cancel payment')).toBeTruthy()
  })

  it.each([
    ['no entry', () => mockFind.mockResolvedValue(undefined)],
    ['an incoming item', () => (mockItem = { ...base, incoming: true, paymail: { address: 'a@b.io', claimed: true } })],
    ['an item without paymail', () => (mockItem = { ...base })]
  ])('shows neither for %s', async (_n, setup) => {
    setup()
    await open()
    expect(screen.queryByText('Retry sending')).toBeNull()
    expect(screen.queryByText('Cancel payment')).toBeNull()
  })

  it('shows neither when the entry is sent (the finder returns nothing for it)', async () => {
    mockFind.mockResolvedValue(undefined)
    await open()
    expect(screen.queryByText('Retry sending')).toBeNull()
  })

  it('asks first, and Keep it calls nothing', async () => {
    await open()
    fireEvent.press(screen.getByText('Cancel payment'))
    expect(alertSpy).toHaveBeenCalledWith('Cancel this payment?', expect.any(String), expect.any(Array))
    const buttons = alertSpy.mock.calls[0][2] as { text: string; onPress?: () => void }[]
    buttons.find(b => b.text === 'Keep it')?.onPress?.()
    expect(mockCancelRow).not.toHaveBeenCalled()
  })

  it('Cancel payment cancels once with the tools client, and a cancelled result goes back', async () => {
    mockCancelRow.mockResolvedValue({ outcome: 'cancelled', message: 'm' })
    await open()
    fireEvent.press(screen.getByText('Cancel payment'))
    const buttons = alertSpy.mock.calls[0][2] as { text: string; onPress?: () => Promise<void> }[]
    await act(async () => {
      await buttons.find(b => b.text === 'Cancel payment')?.onPress?.()
    })
    expect(mockCancelRow).toHaveBeenCalledTimes(1)
    expect(mockCancelRow.mock.calls[0][0].deps.client).toBe(mockClient)
    expect(mockCancelRow.mock.calls[0][0].entry).toBe(ENTRY)
    expect(mockBack).toHaveBeenCalled()
  })

  it('an already_sent result does not go back', async () => {
    mockCancelRow.mockResolvedValue({ outcome: 'already_sent', message: 'm' })
    await open()
    fireEvent.press(screen.getByText('Cancel payment'))
    const buttons = alertSpy.mock.calls[0][2] as { text: string; onPress?: () => Promise<void> }[]
    await act(async () => {
      await buttons.find(b => b.text === 'Cancel payment')?.onPress?.()
    })
    expect(mockBack).not.toHaveBeenCalled()
  })

  it('Retry sending retries once with the tools client', async () => {
    mockRetryRow.mockResolvedValue({ outcome: 'retried', message: 'm' })
    await open()
    await act(async () => {
      fireEvent.press(screen.getByText('Retry sending'))
    })
    await waitFor(() => expect(mockRetryRow).toHaveBeenCalledTimes(1))
    expect(mockRetryRow.mock.calls[0][0].deps.client).toBe(mockClient)
  })
})
