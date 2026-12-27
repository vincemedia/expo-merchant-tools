import React from 'react'
import { act, fireEvent, render, renderHook } from '@testing-library/react-native'
import { Demo } from '../src/pos/Demo'
import { useTill, type Till } from '../src/pos/useTill'
import { empty } from '../src/pos/store'

const mockData = new Map<string, string>()
const mockRemote = jest.fn()
let mockNext = 0

jest.mock('expo-sqlite/kv-store', () => ({
  getItemSync: (key: string) => mockData.get(key),
  setItemSync: (key: string, value: string) => mockData.set(key, value),
  removeItemSync: (key: string) => mockData.delete(key)
}))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('expo-local-authentication', () => ({ authenticateAsync: () => mockRemote() }))
jest.mock('@react-native-community/netinfo', () => ({ useNetInfo: () => ({ isConnected: false }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/context/WalletContext', () => ({ useWallet: () => ({ managers: {} }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/pos/protocol', () => ({
  randomId: () => String(++mockNext).padStart(32, '0')
}))
jest.mock('../src/pos/gateway', () => ({
  chain: 'test',
  client: () => ({ quote: mockRemote, store: mockRemote, settle: mockRemote, issue: mockRemote })
}))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))

beforeEach(() => {
  mockData.clear()
  mockRemote.mockClear()
})

it('resumes an offline basket, simulates BSV and clears only practice data on reset', async () => {
  const saved = { owner: 'my-shop', user: 'my-shop', name: 'Books' }
  const live = {
    'connection.test': JSON.stringify(saved),
    'test.my-shop.my-shop.basket': 'untouched',
    'mt.test.my-shop.my-shop': 'private',
    catalogueSize: 'Compact'
  }
  for (const [k, v] of Object.entries(live)) mockData.set(k, v)
  const { result } = renderHook(useTill)
  expect(result.current.hasPractice()).toBe(false)
  await act(async () => result.current.connect())
  const { id, name, price } = result.current.s.items[0]
  const order = { ...empty(), lines: [{ id, name, price, qty: 2 }] }
  act(() => result.current.basket(order))
  act(() => result.current.lock())
  expect(result.current.hasPractice()).toBe(true)
  expect(result.current.stored).toEqual(saved)
  await act(async () => result.current.connect())
  expect(result.current.b).toEqual(order)
  await act(async () => {
    const quote = await result.current.quote()
    await result.current.charge({ type: 'checkout', basket: order, cash: 0, tender: 'BSV', quote })
  })
  act(() => result.current.resetDemo())
  expect(result.current.ticket).toBeDefined()
  await act(async () => result.current.accept())
  expect(result.current.s.sales[0]).toMatchObject({ paid: true, total: 700 })
  expect(mockRemote).not.toHaveBeenCalled()
  mockData.set('mt.test.owner.owner', 'practice')
  mockData.set('sample.catalogueSize', 'Compact')
  act(() => result.current.resetDemo())
  expect(result.current.hasPractice()).toBe(false)
  expect(mockData.has('sample.catalogueSize')).toBe(false)
  expect(mockData.has('mt.test.owner.owner')).toBe(false)
  for (const [key, value] of Object.entries(live)) expect(mockData.get(key)).toBe(value)
  await act(async () => result.current.connect())
  expect(result.current.s.sales).toHaveLength(0)
  expect(result.current.s.items[0].stock).toBe(40)
  expect(result.current.b).toEqual(empty())
})

it('shows only relevant practice tasks and routes a paired till back to unlock', () => {
  const t = { demo: true, b: empty(), shift: {}, s: { sales: [] }, go: jest.fn() } as unknown as Till
  const actions = { close: jest.fn(), start: jest.fn(), setup: jest.fn() }
  const tree = render(<Demo t={t} {...actions} />)
  expect(tree.queryByText('Find a receipt')).toBeNull()
  fireEvent.press(tree.getByText('Guide me through a sale'))
  expect(actions.start).toHaveBeenCalled()
  expect(t.go).toHaveBeenCalledWith('Counter')
  fireEvent.press(tree.getByText('Set up my shop'))
  expect(actions.setup).toHaveBeenCalledWith('Merchant')
  fireEvent.press(tree.getByText('Join as a cashier'))
  expect(actions.setup).toHaveBeenCalledWith('Cashier')
  Object.assign(t, { stored: { name: 'Existing shop' }, s: { sales: [{ paid: true }] } })
  tree.rerender(<Demo t={t} {...actions} />)
  fireEvent.press(tree.getByText('Find a receipt'))
  expect(t.go).toHaveBeenCalledWith('Sales')
  expect(tree.queryByText('Set up my shop')).toBeNull()
  fireEvent.press(tree.getByText('Return to my till'))
  expect(actions.setup).toHaveBeenLastCalledWith('')
  for (const props of [{ demo: false }, { busy: true }, { ticket: {} }, { job: {} }]) {
    const state = { ...t, ...props } as Till
    tree.rerender(<Demo t={state} {...actions} />)
    expect(tree.toJSON()).toBeNull()
  }
})
