// What you've sent and received with a contact is one amount with two faces,
// and the card shows both. Which leads follows Home's hero: the display
// currency, unless that is BitcoinSV — then bitcoin leads and dollars follow.
import React from 'react'
import { render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'

const KEY_A = '02' + 'aa'.repeat(32)
const contact = { identityKey: KEY_A, name: 'Rosa Lind', cachedHandle: null, favourite: false, source: 'search' }
const mockContacts = { list: [contact], byKey: new Map([[KEY_A, contact]]), checkKey: jest.fn().mockResolvedValue({ kind: 'ok' }), setFavourite: jest.fn() }
const party = { kind: 'identityKey', value: KEY_A }
const at = new Date('2026-11-20T12:00:00Z')
const mockItems = [
  { id: 'a', incoming: false, sats: -1_000_000, createdAt: at, counterparty: party, title: 'Rosa Lind', status: { tone: 'ok' }, statusText: '' },
  { id: 'b', incoming: true, sats: 2_000_000, createdAt: at, counterparty: party, title: 'Rosa Lind', status: { tone: 'ok' }, statusText: '' }
]

// BSV at $50: 1,000,000 sats is $0.50
const mockUsd = { code: 'USD', name: 'US Dollar', symbol: '$', decimals: 2 }
const mockBsv = { code: 'BSV', name: 'BitcoinSV', symbol: 'BSV', decimals: 2 }
const mockState = { currency: mockUsd }
jest.mock('../src/state/displayCurrency', () => ({
  DISPLAY_CURRENCIES: jest.requireActual('../src/state/currencies').DISPLAY_CURRENCIES,
  currentDisplayCurrency: () => mockState.currency,
  useDisplayCurrency: () => ({
    currency: mockState.currency,
    picked: true,
    set: jest.fn(),
    fromSats: (s: number) => (s / 1e8) * (mockState.currency.code === 'BSV' ? 1 : 50),
    dollarsOf: (s: number) => (s / 1e8) * 50
  })
}))
jest.mock('../src/state/denomination', () => ({ inSats: () => false, currentDenomination: () => 'bsv', useDenomination: () => ({ sats: false, set: jest.fn() }) }))

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({ key: '02' + 'aa'.repeat(32) }), useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  NO_MESSAGE_BOX: 'none',
  peerPayLinkFor: jest.fn(),
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com' }),
  useWallet: () => ({ selectedNetwork: 'main', managers: {}, adminOriginator: 'admin' })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ useMessageBoxConfig: () => ({ messageBoxUrl: 'https://box.example' }) }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => mockContacts }))
jest.mock('../src/contacts/useKeyGate', () => ({ useRegistryClient: () => null }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: mockItems }) }))
jest.mock('../src/requests/useRequests', () => ({ useRequests: () => ({ ready: false }) }))
jest.mock('../src/ui/Handle', () => ({ Handle: () => null, useOwnDomains: () => [] }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/ui/GlassButton', () => ({ GlassButton: () => null }))
jest.mock('../src/ui/BottomSheet', () => ({ BottomSheet: () => null }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/RollingAmount', () => ({ RaisedAmount: () => null }))
jest.mock('../src/activity/TxRow', () => ({ TxRow: () => null }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: ({ children }: { children: ReactNode }) => children }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))

// eslint-disable-next-line import/first
import ContactScreen from '../wallet-routes/contacts/[key]'

it('leads with the display currency and keeps bitcoin underneath', () => {
  mockState.currency = mockUsd
  render(<ContactScreen />)
  expect(screen.getByText('$0.50')).toBeTruthy()
  expect(screen.getByText('$1.00')).toBeTruthy()
  expect(screen.getByText('0.01 BSV')).toBeTruthy()
  expect(screen.getByText('0.02 BSV')).toBeTruthy()
})

it('leads with bitcoin and keeps dollars underneath when BitcoinSV is the display currency', () => {
  mockState.currency = mockBsv
  render(<ContactScreen />)
  expect(screen.getByText('0.01 BSV')).toBeTruthy()
  expect(screen.getByText('$0.50')).toBeTruthy()
})
