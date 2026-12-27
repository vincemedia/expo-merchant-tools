// The Contacts empty state on a wallet that has been paid: its first button
// is the person who paid last, by handle, and one tap saves them with an Undo
// (src/contacts/ContactsEmpty.tsx). Favourites with nobody starred offers to
// star that person instead, since the address book isn't what's empty there.
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react-native'

const KEY_A = '02' + 'aa'.repeat(32)
const KEY_B = '02' + 'bb'.repeat(32)
const SHORT_A = `${KEY_A.slice(0, 8)}…${KEY_A.slice(-8)}`
const mockAdd = jest.fn()
const mockRemove = jest.fn()
const mockFavourite = jest.fn()
const mockUndo = jest.fn()
const mockToast = jest.fn()
const mockPush = jest.fn()

let mockRows: unknown[] = []
let mockSaved = new Map<string, { identityKey: string; name: string; favourite?: boolean }>()
let mockFound: string | null = null

// the factories run as the module under test is imported, before the consts
// above are assigned: each reads its mock when called, not when built
jest.mock('expo-router', () => ({ useRouter: () => ({ push: (...a: unknown[]) => mockPush(...a) }) }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: mockRows }) }))
jest.mock('../src/contacts/useContacts', () => ({
  useContacts: () => ({ byKey: mockSaved, add: mockAdd, remove: mockRemove, setFavourite: mockFavourite })
}))
jest.mock('../src/contacts/useKeyHandle', () => ({ useKeyHandle: () => mockFound }))
jest.mock('../src/ui/Handle', () => ({ useOwnDomains: () => ['bitcoinsv.com'] }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
jest.mock('../src/ui/UndoBar', () => ({ showUndo: (...a: unknown[]) => mockUndo(...a) }))
jest.mock('../src/art/ContactsArt', () => ({ ContactsArt: () => null }))

// eslint-disable-next-line import/first
import { ContactsEmpty } from '../src/contacts/ContactsEmpty'

const received = (key: string) => ({ incoming: true, counterparty: { kind: 'identityKey', value: key } })
const show = (props: Partial<React.ComponentProps<typeof ContactsEmpty>> = {}) =>
  render(<ContactsEmpty tab="all" query="" hasContacts={false} onShowAll={jest.fn()} {...props} />)
const buttons = () => screen.getAllByRole('button').map(b => b.props.accessibilityLabel)
const press = async (label: string) => {
  fireEvent.press(screen.getByLabelText(label))
  await act(async () => {})
}

beforeEach(() => {
  mockRows = []
  mockSaved = new Map()
  mockFound = null
  for (const m of [mockAdd, mockRemove, mockFavourite, mockUndo, mockToast, mockPush]) m.mockReset()
  mockAdd.mockResolvedValue(undefined)
  mockFavourite.mockResolvedValue(undefined)
})

describe('an empty address book', () => {
  it('offers the last sender by their handle, and saves them with it', async () => {
    mockRows = [received(KEY_A)]
    mockFound = 'rosa@bitcoinsv.com'
    show()
    expect(screen.getByText('No contacts yet. Add whoever paid you last, or find someone by their @handle.')).toBeTruthy()
    expect(buttons()).toEqual(['Add @rosa, who sent your last received payment', 'Add a contact'])

    await press('Add @rosa, who sent your last received payment')
    expect(mockAdd).toHaveBeenCalledWith({ identityKey: KEY_A, name: '@rosa', source: 'pay', cachedHandle: 'rosa@bitcoinsv.com' })
  })

  it('names a sender with no handle by their shortened key, and keeps no handle for them', async () => {
    mockRows = [received(KEY_A)]
    show()
    await press(`Add ${SHORT_A}, who sent your last received payment`)
    expect(mockAdd).toHaveBeenCalledWith({ identityKey: KEY_A, name: SHORT_A, source: 'pay' })
  })

  it('offers Undo, which takes them out again', async () => {
    mockRows = [received(KEY_A)]
    mockFound = 'rosa@bitcoinsv.com'
    show()
    await press('Add @rosa, who sent your last received payment')
    expect(mockUndo).toHaveBeenCalledWith('@rosa added to contacts', expect.any(Function))
    mockUndo.mock.calls[0][1]()
    expect(mockRemove).toHaveBeenCalledWith(KEY_A)
  })

  it('says so and adds nobody when the save fails', async () => {
    mockRows = [received(KEY_A)]
    mockAdd.mockRejectedValue(new Error('no wallet open'))
    show()
    await press(`Add ${SHORT_A}, who sent your last received payment`)
    expect(mockToast).toHaveBeenCalledWith('Could not add that contact', { type: 'error' })
    expect(mockUndo).not.toHaveBeenCalled()
  })

  it('falls back to Add a contact with no payments in', () => {
    show()
    expect(screen.getByText('No contacts yet. Add someone by their @handle.')).toBeTruthy()
    expect(buttons()).toEqual(['Add a contact'])
  })

  it('falls back to Add a contact when the last sender is already saved', () => {
    mockRows = [received(KEY_A)]
    mockSaved = new Map([[KEY_A.toLowerCase(), { identityKey: KEY_A, name: 'Rosa' }]])
    show()
    expect(buttons()).toEqual(['Add a contact'])
  })
})

describe('Favourites with nobody starred', () => {
  const favourites = { tab: 'favourites' as const, hasContacts: true }

  it('offers to star the last sender who is already a contact', async () => {
    mockRows = [received(KEY_B)]
    mockSaved = new Map([[KEY_B.toLowerCase(), { identityKey: KEY_B, name: 'Sam Vimes' }]])
    show(favourites)
    expect(screen.getByText('No favourites yet. Star a contact to pin them here.')).toBeTruthy()
    expect(buttons()).toEqual(['Star Sam Vimes, who paid you recently', 'See all contacts'])

    await press('Star Sam Vimes, who paid you recently')
    expect(mockFavourite).toHaveBeenCalledWith(KEY_B, true)
    expect(mockToast).toHaveBeenCalledWith('Sam added to favourites', { type: 'success' })
  })

  it('shows the pill as the first name only', () => {
    mockRows = [received(KEY_B)]
    mockSaved = new Map([[KEY_B.toLowerCase(), { identityKey: KEY_B, name: 'Sam Vimes' }]])
    show(favourites)
    expect(screen.getByText('Star Sam')).toBeTruthy()
  })

  it('sends them to All contacts when there is nobody to star', () => {
    const onShowAll = jest.fn()
    show({ ...favourites, onShowAll })
    expect(buttons()).toEqual(['See all contacts'])
    fireEvent.press(screen.getByLabelText('See all contacts'))
    expect(onShowAll).toHaveBeenCalled()
  })

  it('does not offer to add on this tab: a new contact leaves it just as empty', () => {
    mockRows = [received(KEY_A)]
    mockFound = 'rosa@bitcoinsv.com'
    show(favourites)
    expect(buttons()).toEqual(['See all contacts'])
  })
})

it('offers nothing while searching', () => {
  mockRows = [received(KEY_A)]
  show({ query: 'zz' })
  expect(screen.getByText('No contacts match “zz”')).toBeTruthy()
  expect(screen.queryAllByRole('button')).toEqual([])
})

/**
 * The component is only worth anything if the screen uses it.
 *
 * It was written, tested and then not reached: app/contacts/index.tsx kept an
 * inline empty state of its own, so Favourites with nobody starred offered no
 * way to the full list even though the button existed here. Every test above
 * passed throughout. This is the one that would have failed.
 */
describe('the screen renders it', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const screenSource: string = require('fs').readFileSync(
    require('path').join(__dirname, '..', 'wallet-routes/contacts/index.tsx'),
    'utf8'
  )

  it('is the list’s empty state, and gets what it needs to decide which one to be', () => {
    expect(screenSource).toContain('<ContactsEmpty')
    for (const prop of ['tab={tab}', 'query={query}', 'hasContacts=', 'onShowAll=']) {
      expect(screenSource).toContain(prop)
    }
  })

  it('has no second empty state of its own to drift from this one', () => {
    expect(screenSource).not.toContain('No favourites yet')
    expect(screenSource).not.toContain('No contacts yet')
  })
})
