// A contact's page checks the handle against the saved key when it opens, and
// says so when the handle is now on a different one.
import React from 'react'
import { render, screen, waitFor } from '@testing-library/react-native'
import type { ReactNode } from 'react'

const KEY_A = '02' + 'aa'.repeat(32)
const KEY_B = '02' + 'bb'.repeat(32)
const mockCheckKey = jest.fn()
const mockClient = {}
const contact = { identityKey: KEY_A, name: 'Rosa Lind', cachedHandle: 'rosa@bitcoinsv.com', favourite: false, source: 'search' }
const mockContacts = { list: [contact], byKey: new Map([[KEY_A, contact]]), checkKey: mockCheckKey, setFavourite: jest.fn() }

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({ key: '02' + 'aa'.repeat(32) }), useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('react-i18next', () => ({ useTranslation: () => ({ t: (k: string) => k }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  NO_MESSAGE_BOX: 'none',
  peerPayLinkFor: jest.fn(),
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com' }),
  // the totals card converts (src/state/displayCurrency.ts); no rate here
  ExchangeRateContext: jest.requireActual('react').createContext({ satoshisPerUSD: 0, usdToFiat: {} }),
  useWallet: () => ({ selectedNetwork: 'main', managers: {}, adminOriginator: 'admin', settings: undefined, updateSettings: jest.fn() })
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({ useMessageBoxConfig: () => ({ messageBoxUrl: 'https://box.example' }) }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => mockContacts }))
jest.mock('../src/contacts/useKeyGate', () => ({ useRegistryClient: () => mockClient }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: [] }) }))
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

beforeEach(() => mockCheckKey.mockReset())

it('shows the notice when the handle is now on a different key', async () => {
  mockCheckKey.mockResolvedValue({ kind: 'changed', newKey: KEY_B, newProfile: {}, ownersHandle: null, hasContact: true })
  render(<ContactScreen />)
  expect(await screen.findByTestId('key-changed-notice')).toBeTruthy()
  expect(screen.getByText(/has a new key/)).toBeTruthy()
  expect(mockCheckKey).toHaveBeenCalledWith(expect.anything(), { paymail: 'rosa@bitcoinsv.com', contact })
})

it('shows no notice when the key is the saved one', async () => {
  mockCheckKey.mockResolvedValue({ kind: 'ok' })
  render(<ContactScreen />)
  await waitFor(() => expect(mockCheckKey).toHaveBeenCalled())
  expect(screen.queryByTestId('key-changed-notice')).toBeNull()
})
