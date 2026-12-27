// Send with a legacy paymail target: the Who step (legacy row, checking, errors),
// the amount step (BSV only, no send-all) and the confirm step. The paymail
// check hook is stood in for; everything else follows sendKeyGate.test.tsx.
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
const mockMandala = { assets: [] as unknown[], balances: [], available: true }
const mockRetry = jest.fn()
const mockCheckState: { check: Record<string, unknown>; retry: () => void } = { check: { state: 'idle' }, retry: () => mockRetry() }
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
  useLocalSearchParams: () => ({}),
  useRouter: () => ({ push: jest.fn(), back: jest.fn(), replace: jest.fn() })
}))
jest.mock('expo-clipboard', () => ({ hasStringAsync: jest.fn(async () => false), getStringAsync: jest.fn(async () => '') }))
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
  getPrefs: () => ({ paymentAlerts: false, amountUnit: 'coin' }),
  // the amount field's unit button reads this (src/state/amountUnit.ts)
  usePrefs: () => ({ paymentAlerts: false, amountUnit: 'coin', loaded: true }),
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
jest.mock('../src/ui/PageHeader', () => {
  const { Pressable } = jest.requireActual('react-native')
  return { PageHeader: ({ onBack }: { onBack?: () => void }) => (onBack ? <Pressable accessibilityLabel="Back" onPress={onBack} /> : null) }
})
jest.mock('../src/pay/CoinButton', () => {
  const { Pressable } = jest.requireActual('react-native')
  return {
    CoinButton: (props: { badge?: boolean; onPress: () => void; accessibilityLabel: string }) => {
      return <Pressable disabled={!props.badge} onPress={props.onPress} accessibilityLabel={props.accessibilityLabel} />
    }
  }
})
jest.mock('../src/pay/usePaymailCheck', () => ({ usePaymailCheck: () => mockCheckState }))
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

const PAYMAIL = 'deggen@handcash.io'
const SEND_ALL = 2099999999999999
const legacy = { state: 'legacy', paymail: PAYMAIL }

const typeAddress = (text = PAYMAIL) => fireEvent.changeText(screen.getByLabelText('Who to pay'), text)
const toAmount = async () => {
  mockCheckState.check = legacy
  render(<Send />)
  typeAddress()
  await act(async () => {
    fireEvent.press(screen.getByText(PAYMAIL))
  })
}
const toConfirm = async () => {
  await toAmount()
  fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.00001')
  await act(async () => {
    fireEvent.press(screen.getByLabelText('Review payment'))
  })
}
const labelsOf = (node: unknown, out: string[] = []): string[] => {
  if (!node || typeof node !== 'object') return out
  const n = node as { props?: Record<string, unknown>; children?: unknown[] | null }
  const l = n.props?.accessibilityLabel
  if (typeof l === 'string') out.push(l)
  for (const c of n.children ?? []) labelsOf(c, out)
  return out
}

beforeEach(() => {
  jest.clearAllMocks()
  mockCheckState.check = { state: 'idle' }
  mockMandala.assets = []
  mockContacts.list = []
  mockContacts.byKey = new Map()
  mockSend.mockResolvedValue(null)
  mockCheckKey.mockReset()
  mockCheckKey.mockResolvedValue({ kind: 'ok' })
})

describe('Who step', () => {
  it('a legacy answer shows one row for the address', async () => {
    mockCheckState.check = legacy
    render(<Send />)
    typeAddress()
    expect(screen.getByText(PAYMAIL)).toBeTruthy()
    expect(screen.queryByText('No one by that name or handle.')).toBeNull()
    await act(async () => {})
    expect(mockRegistry.search).not.toHaveBeenCalled()
  })

  it('unsupported shows its copy and no row', () => {
    mockCheckState.check = { state: 'unsupported', paymail: PAYMAIL, reason: 'no_capabilities' }
    render(<Send />)
    typeAddress()
    expect(screen.getByText('This address can’t receive from this wallet.')).toBeTruthy()
    expect(screen.queryByText('No one by that name or handle.')).toBeNull()
  })

  it('unsecured shows the secured-domain copy', () => {
    mockCheckState.check = { state: 'unsupported', paymail: PAYMAIL, reason: 'unsecured' }
    render(<Send />)
    typeAddress()
    expect(screen.getByText('This address isn’t on a secured domain, so the wallet can’t pay it.')).toBeTruthy()
    expect(screen.queryByText('No one by that name or handle.')).toBeNull()
  })

  it('failed offers Try again', () => {
    mockCheckState.check = { state: 'failed', paymail: PAYMAIL }
    render(<Send />)
    typeAddress()
    expect(screen.getByText('Couldn’t reach this address. Check your connection.')).toBeTruthy()
    expect(screen.queryByText('No one by that name or handle.')).toBeNull()
    fireEvent.press(screen.getByText('Try again'))
    expect(mockRetry).toHaveBeenCalledTimes(1)
  })

  it('checking shows a neutral line', () => {
    mockCheckState.check = { state: 'checking', paymail: PAYMAIL }
    render(<Send />)
    typeAddress()
    expect(screen.getByText('Checking this address…')).toBeTruthy()
    expect(screen.queryByText('No one by that name or handle.')).toBeNull()
    expect(screen.queryByText(/can’t receive|Couldn’t reach/)).toBeNull()
  })

  it('idle and peerpay keep today’s behaviour', async () => {
    jest.useFakeTimers()
    try {
      render(<Send />)
      typeAddress('rosa')
      await act(async () => void jest.advanceTimersByTime(400))
      expect(mockRegistry.search).toHaveBeenCalled()
    } finally {
      jest.useRealTimers()
    }
  })
})

describe('a paymail recipient', () => {
  it('picking it goes to the amount step; Review goes to confirm and never runs the key check', async () => {
    await toConfirm()
    expect(screen.getByLabelText('Send Payment')).toBeTruthy()
    expect(mockCheckKey).not.toHaveBeenCalled()
    expect(mockRegistry.resolveHandle).not.toHaveBeenCalled()
    expect(screen.queryByLabelText('Cancel payment')).toBeNull()
  })

  it('Send Payment sends the paymail target with no asset', async () => {
    await toConfirm()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Send Payment'))
    })
    expect(mockSend).toHaveBeenCalledWith(
      expect.objectContaining({ target: { kind: 'paymail', paymail: PAYMAIL }, asset: null, units: expect.any(Number) })
    )
  })

  it('the confirm step says when it arrives', async () => {
    await toConfirm()
    expect(screen.getByText('As soon as their wallet accepts it')).toBeTruthy()
    expect(screen.queryByText('Live, if they’re on Receive')).toBeNull()
  })

  it('tokens are hidden for a paymail target', async () => {
    mockMandala.assets = [{ assetId: 'a', ticker: 'USDX', decimals: 2 }]
    await toAmount()
    expect(screen.queryByText('Choose currency')).toBeNull()
  })

  it('a person target with a held token still shows the picker (control)', async () => {
    mockMandala.assets = [{ assetId: 'a', ticker: 'USDX', decimals: 2 }]
    const KEY = '02' + 'aa'.repeat(32)
    const person = { identityKey: KEY, name: 'Rosa Lind', cachedHandle: 'rosa@bitcoinsv.com', favourite: false, source: 'search' }
    mockContacts.list = [person]
    mockContacts.byKey = new Map([[KEY, person]])
    render(<Send />)
    await act(async () => {
      fireEvent.press(screen.getByText('Rosa Lind'))
    })
    expect(screen.getByText('Choose currency')).toBeTruthy()
  })

  it('Available does not request send-all', async () => {
    await toAmount()
    const available = screen.getByLabelText(/Available/)
    expect(available.props.accessibilityState?.disabled ?? available.props.disabled).toBe(true)
    fireEvent.press(available)
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.00001')
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Review payment'))
    })
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Send Payment'))
    })
    expect(mockSend).toHaveBeenCalled()
    for (const call of mockSend.mock.calls as unknown as Array<[{ units: unknown }]>) expect(call[0].units).not.toBe(SEND_ALL)
  })

  it('a maybe-sent result keeps Send disabled', async () => {
    mockSend.mockResolvedValue({ kind: 'failed', maybeSent: true, message: 'm' } as never)
    await toConfirm()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Send Payment'))
    })
    expect(screen.getByText('May have been sent')).toBeTruthy()
    const button = screen.getByLabelText('Send Payment')
    expect(button.props.accessibilityState?.disabled ?? button.props.disabled).toBe(true)
  })

  it('a maybe-sent block survives going back and picking the same paymail again', async () => {
    mockSend.mockResolvedValue({ kind: 'failed', maybeSent: true, message: 'm' } as never)
    await toConfirm()
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Send Payment'))
    })
    expect(mockSend).toHaveBeenCalledTimes(1)
    // back to the amount, back to Who, the same paymail again
    for (let i = 0; i < 2; i++) {
      await act(async () => {
        fireEvent.press(screen.getByLabelText('Back'))
      })
    }
    typeAddress()
    await act(async () => {
      fireEvent.press(screen.getByText(PAYMAIL))
    })
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.00002')
    await act(async () => {
      fireEvent.press(screen.getByLabelText('Review payment'))
    })
    expect(screen.getByText('May have been sent')).toBeTruthy()
    const button = screen.getByLabelText('Send Payment')
    expect(button.props.accessibilityState?.disabled ?? button.props.disabled).toBe(true)
    await act(async () => {
      fireEvent.press(button)
    })
    expect(mockSend).toHaveBeenCalledTimes(1)
  })

  it('no verified mark for a paymail recipient', async () => {
    await toConfirm()
    // every label the confirm step carries today; a new one (a badge) fails here
    const allowed = [/^Send Payment$/, /^Description$/, /^Back$/]
    const labels = labelsOf(screen.toJSON())
    const stray = labels.filter(l => !allowed.some(re => re.test(l)))
    expect(stray).toEqual([])
    expect(labels.some(l => /verif/i.test(l))).toBe(false)
  })
})
