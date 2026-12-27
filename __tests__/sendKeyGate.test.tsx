// Send, wired to the key check: what Review does for each answer, and which
// recipient (key and handle) reaches the payment after each action in the
// warning. The key check hook, the contacts' actions and the sheet are real;
// the registry, the contact store and the payment itself are stood in for.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { KEY_CHECK_TIMEOUT_MS, checkHandleKey } from '../src/contacts/keyCheck'
import { showToast } from '../src/ui/Toast'

const KEY_OLD = '02' + 'aa'.repeat(32)
const KEY_NEW = '02' + 'bb'.repeat(32)
const HANDLE = 'rosa@bitcoinsv.com'
const mockRegistry = { resolveHandle: jest.fn(), lookupProfile: jest.fn(), acceptKey: jest.fn(), search: jest.fn(async () => []) }
const mockCheckKey = jest.fn()
const mockPins = { get: jest.fn(async () => null as string | null), set: jest.fn(async () => {}) }
const mockPayAtNewHandle = jest.fn(async () => {})
const mockAdoptNewKey = jest.fn(async () => null)
const mockSend = jest.fn(async () => null)
const contact = { identityKey: KEY_OLD, name: 'Rosa Lind', cachedHandle: HANDLE, favourite: false, source: 'search' }
const mockContacts = {
  list: [contact],
  byKey: new Map([[KEY_OLD, contact]]),
  checkKey: (client: unknown, input: unknown) => mockCheckKey(client, input),
  payAtNewHandle: (...a: unknown[]) => (mockPayAtNewHandle as (...x: unknown[]) => Promise<void>)(...a),
  adoptNewKey: (...a: unknown[]) => (mockAdoptNewKey as (...x: unknown[]) => Promise<null>)(...a)
}
const mockWallets = [{ index: 0, active: true, name: 'Main', handle: null, look: null }]
const mockMandala = { assets: [], balances: [], available: true }
const mockPayment = { send: (...a: unknown[]) => (mockSend as (...x: unknown[]) => Promise<null>)(...a), canPayLive: true }
const mockWalletCtx = {
  selectedNetwork: 'main',
  walletBuilt: true,
  storage: null,
  switchProfile: jest.fn(),
  managers: { permissionsManager: {} },
  adminOriginator: 'admin'
}

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ to: '02' + 'aa'.repeat(32) }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() })
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  classifyRecipientInput: (q: string) => ({ kind: 'search', query: q }),
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com', url: 'https://registry.example' }),
  sounds: { paymentSend: jest.fn() },
  useWallet: () => mockWalletCtx
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  makeIdentityClient: () => null,
  searchIdentities: jest.fn(async () => []),
  useMandala: () => mockMandala,
  useSpendableBalance: () => 100_000_000
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore', () => ({ createKeyPinStore: () => mockPins }))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({ createHandleRegistryClient: () => mockRegistry }))
jest.mock('@bsv/expo-wallet-toolbox/ui/tokenFormat', () => ({ parseTokenAmount: () => 0n }))
// Pay reads the rate to offer quick amounts; this suite mocks the toolbox, so
// there is no ExchangeRateContext behind the real hook. No rate here, which is
// the branch where the amount step offers none.
jest.mock('../src/state/displayCurrency', () => {
  const USD = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' }
  return {
    DISPLAY_CURRENCIES: [USD],
    currentDisplayCurrency: () => USD,
    useDisplayCurrency: () => ({ currency: USD, set: jest.fn(), fromSats: () => null, dollarsOf: () => null })
  }
})
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => mockContacts }))
jest.mock('../src/pay/useSendPayment', () => ({ useSendPayment: () => mockPayment }))
jest.mock('../src/requests/useRequests', () => ({ useRequests: () => ({ requests: [], paid: jest.fn(), ready: false }) }))
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => mockWallets }))
jest.mock('../src/activity/shareCard', () => ({ useShareCard: () => ({ share: jest.fn() }) }))
jest.mock('../src/activity/receipt', () => ({ receiptFileName: jest.fn(), receiptHtml: jest.fn() }))
jest.mock('../src/ui/sharePdf', () => ({ sharePdf: jest.fn() }))
jest.mock('../src/feedback/feedback', () => ({ askForFeedbackSoon: jest.fn(), countFeedbackEvent: jest.fn() }))
jest.mock('../src/notify/MoneyToast', () => ({ notifyMoney: jest.fn() }))
jest.mock('../src/state/prefs', () => ({
  getPrefs: () => ({ paymentAlerts: false }),
  // Pay reads the amount unit from prefs (src/state/amountUnit.ts)
  usePrefs: () => ({ amountUnit: 'coin' }),
  setPref: jest.fn()
}))
jest.mock('../src/state/denomination', () => ({ currentDenomination: () => 'bsv' }))
jest.mock('../src/e2e/flags', () => ({ E2E_MOCK_SPENDABLE_SATS: 0, e2eMockBroadcast: false }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Handle', () => ({ Handle: () => null, useOwnDomains: () => [] }))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: ReactNode }) => (open ? <>{children}</> : null)
}))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/focusRing', () => ({ useFocusRing: () => ({ style: null, handlers: {} }) }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: ({ children }: { children: ReactNode }) => children }))
jest.mock('../src/ui/RollingAmount', () => ({ RaisedAmount: () => null }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/Avatar', () => ({ Avatar: () => null }))
jest.mock('../src/ui/CoinMark', () => ({ CoinMark: () => null }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/Coin', () => ({ Coin: () => null }))
jest.mock('../src/ui/CoinName', () => ({ CoinName: () => null }))
jest.mock('../src/ui/ViewInfo', () => ({ ViewInfo: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/pay/CoinButton', () => ({ CoinButton: () => null }))
jest.mock('../src/pay/FlipCard', () => ({ FlipCard: () => null }))
jest.mock('../src/pay/AmountInput', () => {
  const { TextInput } = jest.requireActual('react-native')
  return {
    AmountInput: ({ value, onChange, accessibilityLabel }: { value: string; onChange: (v: string) => void; accessibilityLabel: string }) => (
      <TextInput value={value} onChangeText={onChange} accessibilityLabel={accessibilityLabel} />
    )
  }
})

// eslint-disable-next-line import/first
import Send from '../wallet-routes/send'

const changed = (over: object = {}) => ({ kind: 'changed', newKey: KEY_NEW, newProfile: {}, ownersHandle: 'ableotter07@bitcoinsv.com', hasContact: true, ...over })

/** open Send on Rosa's amount step and press Review with 0.001 BSV */
const review = async () => {
  fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.001')
  await act(async () => {
    fireEvent.press(screen.getByLabelText('Review payment'))
  })
}
const onConfirm = () => !!screen.queryByLabelText('Send Payment')
const sheetOpen = () => !!screen.queryByLabelText('Cancel payment')
const sendAndRead = async () => {
  await act(async () => {
    fireEvent.press(screen.getByLabelText('Send Payment'))
  })
  return (mockSend.mock.calls[mockSend.mock.calls.length - 1] as unknown as [{ target: { identityKey: string } }])[0]
}

beforeEach(() => {
  jest.clearAllMocks()
  mockCheckKey.mockReset()
  mockCheckKey.mockResolvedValue({ kind: 'ok' })
  mockPins.get.mockReset()
  mockPins.get.mockResolvedValue(null)
})

describe('Review', () => {
  it.each([{ kind: 'ok' }, { kind: 'relabel', handle: 'rosa2@bitcoinsv.com' }])('opens no sheet for $kind and goes to confirm', async answer => {
    mockCheckKey.mockResolvedValue(answer)
    render(<Send />)
    await review()
    expect(sheetOpen()).toBe(false)
    expect(onConfirm()).toBe(true)
  })

  it('goes to confirm within 3 seconds when the lookup hangs', async () => {
    jest.useFakeTimers()
    try {
      mockRegistry.resolveHandle.mockReturnValue(new Promise(() => {}))
      mockCheckKey.mockImplementation((client, input) => checkHandleKey({ client, store: {} as never, userId: 1 }, input))
      render(<Send />)
      fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.001')
      await act(async () => {
        fireEvent.press(screen.getByLabelText('Review payment'))
      })
      expect(onConfirm()).toBe(false)
      await act(async () => void jest.advanceTimersByTime(KEY_CHECK_TIMEOUT_MS))
      expect(sheetOpen()).toBe(false)
      expect(onConfirm()).toBe(true)
      expect((await sendAndRead()).target.identityKey).toBe(KEY_OLD)
    } finally {
      jest.useRealTimers()
    }
  })
})

describe('a handle on a new key', () => {
  beforeEach(() => mockCheckKey.mockResolvedValue(changed()))

  it('shows the sheet and stays off confirm', async () => {
    render(<Send />)
    await review()
    expect(sheetOpen()).toBe(true)
    expect(onConfirm()).toBe(false)
    expect(mockSend).not.toHaveBeenCalled()
  })

  it('Cancel goes back to choosing the recipient, and the next attempt warns again', async () => {
    render(<Send />)
    await review()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Cancel payment'))
    })
    expect(sheetOpen()).toBe(false)
    expect(screen.getByLabelText('Who to pay')).toBeTruthy()
    const asked = mockCheckKey.mock.calls.length
    // choose Rosa again, and Review
    await act(async () => {
      fireEvent.press(screen.getByText('Rosa Lind'))
    })
    await review()
    expect(mockCheckKey.mock.calls.length).toBeGreaterThan(asked)
    expect(sheetOpen()).toBe(true)
    expect(onConfirm()).toBe(false)
  })

  it('form A: Pay <name> at @handle reaches confirm with the stored key, at the new handle', async () => {
    render(<Send />)
    await review()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Pay Rosa at @ableotter07'))
    })
    expect(mockPayAtNewHandle).toHaveBeenCalledWith(expect.anything(), contact, 'ableotter07@bitcoinsv.com')
    expect(mockAdoptNewKey).not.toHaveBeenCalled()
    expect(sheetOpen()).toBe(false)
    expect(onConfirm()).toBe(true)
    expect(screen.getByText(/ableotter07/)).toBeTruthy()
    expect((await sendAndRead()).target.identityKey).toBe(KEY_OLD)
  })

  it('Use the new key reaches confirm with the new key', async () => {
    render(<Send />)
    await review()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Use the new key and update contact'))
    })
    expect(mockAdoptNewKey).toHaveBeenCalledWith(expect.anything(), { paymail: HANDLE, newKey: KEY_NEW, contact })
    expect(sheetOpen()).toBe(false)
    expect(onConfirm()).toBe(true)
    expect((await sendAndRead()).target.identityKey).toBe(KEY_NEW)
  })
})

describe('the key recorded on this phone', () => {
  it('a pin that differs blocks Review even when the lookup hangs', async () => {
    jest.useFakeTimers()
    try {
      mockPins.get.mockResolvedValue(KEY_NEW)
      mockRegistry.resolveHandle.mockReturnValue(new Promise(() => {}))
      mockCheckKey.mockImplementation((client, input) => checkHandleKey({ client, store: {} as never, userId: 1 }, input))
      render(<Send />)
      fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.001')
      await act(async () => {
        fireEvent.press(screen.getByLabelText('Review payment'))
      })
      await act(async () => void jest.advanceTimersByTime(KEY_CHECK_TIMEOUT_MS))
      expect(sheetOpen()).toBe(true)
      expect(onConfirm()).toBe(false)
      expect(mockSend).not.toHaveBeenCalled()
    } finally {
      jest.useRealTimers()
    }
  })

  it('Use the new key after that warning pays the new key', async () => {
    mockPins.get.mockResolvedValue(KEY_NEW)
    render(<Send />)
    await review()
    expect(sheetOpen()).toBe(true)
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Use the new key'))
    })
    expect(mockAdoptNewKey).toHaveBeenCalledWith(expect.anything(), { paymail: HANDLE, newKey: KEY_OLD, contact })
    expect(onConfirm()).toBe(true)
    expect((await sendAndRead()).target.identityKey).toBe(KEY_OLD)
  })

  it('a record that cannot be read blocks Review and shows the message', async () => {
    mockPins.get.mockRejectedValue(new Error('x'))
    render(<Send />)
    await review()
    expect(showToast).toHaveBeenCalledWith('Couldn’t check this person’s saved key. Try again.', { type: 'error' })
    expect(onConfirm()).toBe(false)
    expect(sheetOpen()).toBe(false)
  })
})
