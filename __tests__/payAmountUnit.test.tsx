// Pay's amount step in money rather than bitcoin: the mark beside the figure
// switches the unit (src/state/amountUnit.ts), the line under it always shows
// the other side of the same amount, and the underlined balance fills the
// field in whichever unit it is taking.
//
// The preference store is the real one, so a tap on the mark moves the whole
// screen the way it does on a phone. The rate is a round $50 to the BSV.
import React from 'react'
import type { ReactNode } from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { setPref } from '../src/state/prefs'

const KEY = '02' + 'aa'.repeat(32)
const USD = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' }
const RATE = 50
const SATS_PER_BSV = 100_000_000
const contact = { identityKey: KEY, name: 'Rosa Lind', cachedHandle: 'rosa@bitcoinsv.com', favourite: false, source: 'search' }
const mockContacts = {
  list: [contact],
  byKey: new Map([[KEY, contact]]),
  // the key check runs as the screen opens; it has nothing to say here
  checkKey: jest.fn(async () => ({ kind: 'ok' })),
  payAtNewHandle: jest.fn(async () => {}),
  adoptNewKey: jest.fn(async () => null)
}
// one whole BSV to spend: $50 at the rate above
const mockSpendable = SATS_PER_BSV

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ to: '02' + 'aa'.repeat(32) }),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() })
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  classifyRecipientInput: (q: string) => ({ kind: 'search', query: q }),
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com', url: 'https://registry.example' }),
  sounds: { paymentSend: jest.fn() },
  useWallet: () => ({
    selectedNetwork: 'main',
    walletBuilt: true,
    storage: null,
    switchProfile: jest.fn(),
    managers: { permissionsManager: {} },
    adminOriginator: 'admin'
  })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  makeIdentityClient: () => null,
  searchIdentities: jest.fn(async () => []),
  useMandala: () => ({ assets: [], balances: [], available: true }),
  useSpendableBalance: () => 100_000_000
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore', () => ({
  createKeyPinStore: () => ({ get: jest.fn(async () => null), set: jest.fn(async () => {}) })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({
  createHandleRegistryClient: () => ({ resolveHandle: jest.fn(), lookupProfile: jest.fn(), acceptKey: jest.fn(), search: jest.fn(async () => []) })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui/tokenFormat', () => ({ parseTokenAmount: () => 0n }))
// a live rate, which is what makes money typeable at all
jest.mock('../src/state/displayCurrency', () => {
  const currency = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2, flag: 'us' }
  return {
    DISPLAY_CURRENCIES: [currency],
    currentDisplayCurrency: () => currency,
    useDisplayCurrency: () => ({ currency, set: jest.fn(), fromSats: (sats: number) => (sats / 100_000_000) * 50, dollarsOf: (sats: number) => (sats / 100_000_000) * 50 })
  }
})
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => mockContacts }))
jest.mock('../src/pay/useSendPayment', () => ({ useSendPayment: () => ({ send: jest.fn(async () => null), canPayLive: true }) }))
jest.mock('../src/requests/useRequests', () => ({ useRequests: () => ({ requests: [], paid: jest.fn(), ready: false }) }))
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => [{ index: 0, active: true, name: 'Main', handle: null, look: null }] }))
jest.mock('../src/activity/shareCard', () => ({ useShareCard: () => ({ share: jest.fn() }) }))
jest.mock('../src/activity/receipt', () => ({ receiptFileName: jest.fn(), receiptHtml: jest.fn() }))
jest.mock('../src/ui/sharePdf', () => ({ sharePdf: jest.fn() }))
jest.mock('../src/feedback/feedback', () => ({ askForFeedbackSoon: jest.fn(), countFeedbackEvent: jest.fn() }))
jest.mock('../src/notify/MoneyToast', () => ({ notifyMoney: jest.fn() }))
jest.mock('../src/e2e/flags', () => ({ E2E_MOCK_SPENDABLE_SATS: 0, e2eMockBroadcast: false }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Handle', () => ({ Handle: () => null, useOwnDomains: () => [] }))
jest.mock('../src/ui/BottomSheet', () => ({ BottomSheet: ({ open, children }: { open: boolean; children: ReactNode }) => (open ? <>{children}</> : null) }))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/focusRing', () => ({ useFocusRing: () => ({ style: null, handlers: {} }) }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: ({ children }: { children: ReactNode }) => children }))
jest.mock('../src/ui/RollingAmount', () => ({ RaisedAmount: () => null }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/Avatar', () => ({ Avatar: () => null }))
// the mark itself is drawn away, but the button around it is the real one:
// it is what a tap on the coin lands on
jest.mock('../src/ui/CoinMark', () => ({ CoinMark: () => null }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/Coin', () => ({ Coin: () => null }))
jest.mock('../src/ui/CoinName', () => ({ CoinName: () => null }))
jest.mock('../src/ui/ViewInfo', () => ({ ViewInfo: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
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

const field = (label: string) => screen.getByLabelText(label)
const type = (label: string, text: string) => fireEvent.changeText(field(label), text)
const tapUnit = () => fireEvent.press(screen.getByTestId('pay-unit'))

beforeEach(() => {
  // the store is real and lives across tests in this file
  setPref('amountUnit', 'coin')
})

describe('in bitcoin, which is where it starts', () => {
  it('offers the switch on the mark, and says what to', () => {
    render(<Send />)
    expect(field('Amount in BSV')).toBeTruthy()
    expect(screen.getByLabelText('Switch the amount to USD')).toBeTruthy()
  })

  it('shows what the figure is worth underneath', () => {
    render(<Send />)
    type('Amount in BSV', '0.1')
    expect(screen.getByText('≈ $5')).toBeTruthy()
  })

  it('writes the balance in bitcoin, and fills the field with it', () => {
    render(<Send />)
    expect(screen.getByLabelText('Available: 1 BSV. Send it all')).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Available: 1 BSV. Send it all'))
    expect(field('Amount in BSV').props.value).toBe('1')
  })
})

describe('switched to money', () => {
  it('takes the figure in the display currency', () => {
    render(<Send />)
    tapUnit()
    expect(field('Amount in USD')).toBeTruthy()
    expect(screen.getByLabelText('Switch the amount to BSV')).toBeTruthy()
  })

  it('shows the bitcoin it comes to underneath', () => {
    render(<Send />)
    tapUnit()
    type('Amount in USD', '5')
    expect(screen.getByText('≈ 0.1 BSV')).toBeTruthy()
  })

  it('keeps what was already typed, rewritten in money', () => {
    render(<Send />)
    type('Amount in BSV', '0.1')
    tapUnit()
    expect(field('Amount in USD').props.value).toBe('5')
  })

  it('writes the balance in money, and fills the field with it', () => {
    render(<Send />)
    tapUnit()
    expect(screen.getByLabelText('Available: $50. Send it all')).toBeTruthy()
    fireEvent.press(screen.getByLabelText('Available: $50. Send it all'))
    expect(field('Amount in USD').props.value).toBe('50')
  })

  it('switches back, with the figure rewritten in bitcoin', () => {
    render(<Send />)
    tapUnit()
    type('Amount in USD', '5')
    tapUnit()
    expect(field('Amount in BSV').props.value).toBe('0.1')
  })

  it('is remembered: the next payment opens in money', () => {
    render(<Send />)
    tapUnit()
    screen.unmount()
    render(<Send />)
    expect(field('Amount in USD')).toBeTruthy()
  })
})
