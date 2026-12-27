// Add contact: a person chosen by identity key alone (from a payment) is shown
// by the handle this wallet already knows for them, else the handle the
// registry's reverse lookup returns. Someone this wallet has dealt with and not
// saved is offered by handle on the empty search. A handle nothing returned is
// never saved.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'
import { suggestedKeys } from '../src/contacts/suggestedPeople'
import { counterpartyLookupKey } from '../src/activity/senderHandle'

const KEY = '02' + 'aa'.repeat(32)
const OTHER = '02' + 'bb'.repeat(32)
const NONE = '02' + 'cc'.repeat(32)

const mockAdd = jest.fn()
let mockParams: { identityKey?: string } = {}
let mockByKey = new Map<string, { identityKey: string; name: string; cachedHandle?: string }>()
let mockHandles: Record<string, string | null> = {}
let mockItems: { counterparty: { kind: string; value: string } | null }[] = []
const mockKeyHandle = jest.fn((k?: string) => (k ? (mockHandles[k.toLowerCase()] ?? null) : null))

jest.mock('expo-router', () => ({ useLocalSearchParams: () => mockParams, useRouter: () => ({ back: jest.fn(), replace: jest.fn(), push: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com', url: 'https://registry.example' }),
  useWallet: () => ({ selectedNetwork: 'main' })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({ createHandleRegistryClient: () => ({ search: jest.fn(), acceptKey: jest.fn() }) }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => ({ byKey: mockByKey, add: mockAdd }) }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: mockItems }) }))
jest.mock('../src/contacts/useKeyHandle', () => ({
  useKeyHandle: (k?: string) => mockKeyHandle(k),
  keyHandle: async (_client: unknown, k: string) => mockHandles[k.toLowerCase()] ?? null
}))
jest.mock('../src/contacts/useKeyGate', () => ({ useRegistryClient: () => ({}) }))
jest.mock('../src/ui/Handle', () => ({ useOwnDomains: () => ['bitcoinsv.com'] }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/ui/components/QRScanner', () => 'QRScanner')
jest.mock('../src/contacts/MyCodeSheet', () => ({ MyCodeSheet: () => null }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: ({ children }: { children: ReactNode }) => children }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))

// eslint-disable-next-line import/first
import AddContact from '../wallet-routes/contacts/add'

beforeEach(() => {
  mockAdd.mockReset().mockResolvedValue(undefined)
  mockKeyHandle.mockClear()
  mockParams = {}
  mockByKey = new Map()
  mockHandles = {}
  mockItems = []
})

describe('a person chosen by identity key', () => {
  beforeEach(() => {
    mockParams = { identityKey: KEY }
  })

  it('shows the handle the registry returns, and saves it', async () => {
    mockHandles[KEY] = 'rosa@bitcoinsv.com'
    render(<AddContact />)
    expect(screen.getByText('rosa@bitcoinsv.com')).toBeTruthy()
    await act(async () => {
      fireEvent.press(screen.getByText('Add contact'))
    })
    expect(mockAdd).toHaveBeenCalledWith(expect.objectContaining({ identityKey: KEY, name: '@rosa', cachedHandle: 'rosa@bitcoinsv.com' }))
  })

  it('looks in the contacts first, and asks the registry nothing when one keeps a handle', () => {
    mockByKey = new Map([[KEY, { identityKey: KEY, name: 'Rosa', cachedHandle: 'rosa@bitcoinsv.com' }]])
    render(<AddContact />)
    expect(screen.getByText('rosa@bitcoinsv.com')).toBeTruthy()
    expect(mockKeyHandle).toHaveBeenCalledWith(undefined)
    expect(mockKeyHandle).not.toHaveBeenCalledWith(KEY)
  })

  it('draws the key first and swaps in the handle when the lookup answers', () => {
    const view = render(<AddContact />)
    expect(screen.getByText(/Identity key · 02aaaaaa/)).toBeTruthy()
    expect(screen.queryByText('rosa@bitcoinsv.com')).toBeNull()
    mockHandles[KEY] = 'rosa@bitcoinsv.com'
    view.rerender(<AddContact />)
    expect(screen.getByText('rosa@bitcoinsv.com')).toBeTruthy()
    expect(screen.queryByText(/Identity key ·/)).toBeNull()
  })

  it('keeps the key on screen and saves no handle when none is returned', async () => {
    render(<AddContact />)
    expect(screen.getByText(/Identity key · 02aaaaaa/)).toBeTruthy()
    await act(async () => {
      fireEvent.press(screen.getByText('Add contact'))
    })
    expect(mockAdd).toHaveBeenCalledWith(expect.objectContaining({ identityKey: KEY, cachedHandle: undefined }))
  })
})

describe('people this wallet has dealt with', () => {
  it('offers those whose key resolves to a handle, and no one else', async () => {
    mockItems = [
      { counterparty: { kind: 'identityKey', value: KEY } },
      { counterparty: { kind: 'identityKey', value: NONE } }
    ]
    mockHandles[KEY] = 'rosa@bitcoinsv.com'
    render(<AddContact />)
    expect(await screen.findByText('@rosa')).toBeTruthy()
    expect(screen.queryByLabelText(/^Add .*cc/)).toBeNull()
    expect(screen.getAllByLabelText(/^Add /)).toHaveLength(1)
  })

  it('does not let keys with no handle use up the places: the sixth key may be the one that has one', async () => {
    const dead = Array.from({ length: 5 }, (_, i) => '02' + i.toString(16).padStart(2, '0').repeat(32))
    mockItems = [...dead, KEY].map(value => ({ counterparty: { kind: 'identityKey', value } }))
    mockHandles[KEY] = 'rosa@bitcoinsv.com'
    render(<AddContact />)
    expect(await screen.findByLabelText('Add @rosa')).toBeTruthy()
  })

  it('shows at most five people, the first five with a handle', async () => {
    const keys = Array.from({ length: 8 }, (_, i) => '02' + (i + 16).toString(16).repeat(32))
    mockItems = keys.map(value => ({ counterparty: { kind: 'identityKey', value } }))
    keys.forEach((k, i) => (mockHandles[k] = `p${i}@bitcoinsv.com`))
    render(<AddContact />)
    await screen.findByLabelText('Add @p0')
    expect(screen.getAllByLabelText(/^Add /)).toHaveLength(5)
    expect(screen.queryByLabelText('Add @p5')).toBeNull()
  })

  it('picking one saves that handle on that key', async () => {
    mockItems = [{ counterparty: { kind: 'identityKey', value: KEY } }]
    mockHandles[KEY] = 'rosa@bitcoinsv.com'
    render(<AddContact />)
    fireEvent.press(await screen.findByLabelText('Add @rosa'))
    await act(async () => {
      fireEvent.press(screen.getByText('Add contact'))
    })
    expect(mockAdd).toHaveBeenCalledWith(expect.objectContaining({ identityKey: KEY, cachedHandle: 'rosa@bitcoinsv.com' }))
  })
})

describe('suggestedKeys', () => {
  const tx = (kind: string, value: string) => ({ counterparty: { kind, value } })
  it('takes keys newest first, once each, skipping contacts, addresses and the rest', () => {
    const rows = [tx('identityKey', KEY), tx('address', '1abc'), { counterparty: null }, tx('identityKey', KEY.toUpperCase()), tx('identityKey', OTHER), tx('identityKey', NONE)]
    expect(suggestedKeys(rows, k => k === OTHER)).toEqual([KEY, NONE])
  })
  it('stops at the cap', () => {
    const rows = [KEY, OTHER, NONE].map(k => tx('identityKey', k))
    expect(suggestedKeys(rows, () => false, 2)).toEqual([KEY, OTHER])
  })
})

describe('counterpartyLookupKey', () => {
  const tx = { counterparty: { kind: 'identityKey', value: KEY } }
  it('looks up the person you paid as well as the one who paid you', () => {
    expect(counterpartyLookupKey(tx, () => undefined)).toBe(KEY)
  })
  it('asks nothing for an address, no payment, or a contact that keeps a handle', () => {
    expect(counterpartyLookupKey({ counterparty: { kind: 'address', value: '1abc' } }, () => undefined)).toBeUndefined()
    expect(counterpartyLookupKey(undefined, () => undefined)).toBeUndefined()
    expect(counterpartyLookupKey(tx, () => ({ cachedHandle: 'rosa@bitcoinsv.com' }))).toBeUndefined()
  })
})
