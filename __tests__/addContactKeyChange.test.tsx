// Add contact: a search row whose handle now sits on a different key than the
// one pinned on this device is shown with a plain notice and two actions,
// Cancel and then Add with the new key, so a contact is never saved on a new
// key without the warning Send gives.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import type { ReactNode } from 'react'

const mockSearch = jest.fn()
const mockAdd = jest.fn()
const mockAccept = jest.fn()
const mockBack = jest.fn()
const KEY_A = '02' + 'aa'.repeat(32)
const KEY_B = '02' + 'bb'.repeat(32)

jest.mock('expo-router', () => ({ useLocalSearchParams: () => ({}), useRouter: () => ({ back: mockBack, replace: jest.fn(), push: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com', url: 'https://registry.example' }),
  useWallet: () => ({ selectedNetwork: 'main' })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client', () => ({ createHandleRegistryClient: () => ({ search: mockSearch, acceptKey: mockAccept }) }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => ({ byKey: new Map(), add: mockAdd }) }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: [] }) }))
jest.mock('../src/contacts/useKeyHandle', () => ({ useKeyHandle: () => null }))
jest.mock('../src/ui/Handle', () => ({ useOwnDomains: () => [] }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
// the camera and the sheet with your own code in it: neither is what this
// file is about, and both reach native modules on import
jest.mock('@bsv/expo-wallet-toolbox/ui/components/QRScanner', () => 'QRScanner')
jest.mock('../src/contacts/MyCodeSheet', () => ({ MyCodeSheet: () => null }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/PageHeader', () => ({ PageHeader: () => null }))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: ({ children }: { children: ReactNode }) => children }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: jest.requireActual('react-native').TextInput }))

// eslint-disable-next-line import/first
import AddContact from '../wallet-routes/contacts/add'

const row = (handle: string, identityKey: string, extra: object = {}) => ({ handle, paymail: `${handle}@bitcoinsv.com`, identityKey, displayName: handle, ...extra })

beforeEach(() => {
  jest.useFakeTimers()
  mockSearch.mockReset()
})
afterEach(() => jest.useRealTimers())

it('offers a matching handle on its pinned key', async () => {
  mockSearch.mockResolvedValue([row('rosa', KEY_A)])
  render(<AddContact />)
  fireEvent.changeText(screen.getByLabelText('Search handles'), '@rosa')
  await act(async () => void jest.advanceTimersByTime(400))
  expect(mockSearch).toHaveBeenCalledWith('rosa@bitcoinsv.com')
  expect(screen.getByText('rosa')).toBeTruthy()
})

const NOTICE = 'This handle has a new key. Confirm it with the person before you add it.'
const searchFor = async (text: string) => {
  fireEvent.changeText(screen.getByLabelText('Search handles'), text)
  await act(async () => void jest.advanceTimersByTime(400))
}
const labels = () => screen.getAllByRole('button').map(b => b.props.accessibilityLabel).filter(Boolean)

describe('a handle whose key differs from the pinned one', () => {
  beforeEach(() => {
    mockAdd.mockReset().mockResolvedValue(undefined)
    mockAccept.mockReset().mockResolvedValue(undefined)
    mockBack.mockReset()
    mockSearch.mockResolvedValue([row('rosa', KEY_B, { changedFrom: KEY_A })])
  })

  it('shows the row with a plain notice, and adds nothing yet', async () => {
    render(<AddContact />)
    await searchFor('@rosa')
    expect(screen.getByText('rosa')).toBeTruthy()
    expect(screen.getByText(NOTICE)).toBeTruthy()
    expect(mockAdd).not.toHaveBeenCalled()
    expect(mockAccept).not.toHaveBeenCalled()
  })

  it('offers Cancel first, then Add with the new key', async () => {
    render(<AddContact />)
    await searchFor('@rosa')
    fireEvent.press(screen.getByText('rosa'))
    expect(screen.getByText(NOTICE)).toBeTruthy()
    const l = labels()
    expect(l.indexOf('Cancel')).toBeGreaterThanOrEqual(0)
    expect(l.indexOf('Add with the new key')).toBeGreaterThan(l.indexOf('Cancel'))
    expect(l).not.toContain('Add contact')
  })

  it('Cancel adds nothing, accepts nothing and goes back to the search', async () => {
    render(<AddContact />)
    await searchFor('@rosa')
    fireEvent.press(screen.getByText('rosa'))
    fireEvent.press(screen.getByLabelText('Cancel'))
    expect(mockAccept).not.toHaveBeenCalled()
    expect(mockAdd).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Search handles')).toBeTruthy()
  })

  it('Add with the new key accepts the key, then saves the contact on it', async () => {
    const order: string[] = []
    mockAccept.mockImplementation(async () => void order.push('accept'))
    mockAdd.mockImplementation(async () => void order.push('add'))
    render(<AddContact />)
    await searchFor('@rosa')
    fireEvent.press(screen.getByText('rosa'))
    await act(async () => fireEvent.press(screen.getByLabelText('Add with the new key')))
    expect(mockAccept).toHaveBeenCalledWith('rosa@bitcoinsv.com', KEY_B)
    expect(mockAdd).toHaveBeenCalledWith(expect.objectContaining({ identityKey: KEY_B, cachedHandle: 'rosa@bitcoinsv.com' }))
    expect(order).toEqual(['accept', 'add'])
    expect(mockBack).toHaveBeenCalled()
  })

  it('Return in the name field does not accept the key or add anything', async () => {
    render(<AddContact />)
    await searchFor('@rosa')
    fireEvent.press(screen.getByText('rosa'))
    await act(async () => void fireEvent(screen.getByLabelText('Name'), 'submitEditing'))
    expect(mockAccept).not.toHaveBeenCalled()
    expect(mockAdd).not.toHaveBeenCalled()
  })

  it('adds nothing when the key could not be accepted', async () => {
    mockAccept.mockRejectedValue(new Error('no'))
    render(<AddContact />)
    await searchFor('@rosa')
    fireEvent.press(screen.getByText('rosa'))
    await act(async () => fireEvent.press(screen.getByLabelText('Add with the new key')))
    expect(mockAdd).not.toHaveBeenCalled()
  })
})

it('Return in the name field adds a handle on its pinned key', async () => {
  mockAdd.mockReset().mockResolvedValue(undefined)
  mockSearch.mockResolvedValue([row('rosa', KEY_A)])
  render(<AddContact />)
  await searchFor('@rosa')
  fireEvent.press(screen.getByText('rosa'))
  await act(async () => void fireEvent(screen.getByLabelText('Name'), 'submitEditing'))
  expect(mockAdd).toHaveBeenCalledWith(expect.objectContaining({ identityKey: KEY_A }))
})

it('a handle on its pinned key shows no notice and the ordinary Add contact button', async () => {
  mockSearch.mockResolvedValue([row('rosa', KEY_A)])
  render(<AddContact />)
  await searchFor('@rosa')
  expect(screen.queryByText(NOTICE)).toBeNull()
  fireEvent.press(screen.getByText('rosa'))
  expect(screen.queryByText(NOTICE)).toBeNull()
  expect(labels()).toContain('Add contact')
  expect(labels()).not.toContain('Add with the new key')
})
