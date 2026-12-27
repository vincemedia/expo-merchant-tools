import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { EmptyState, orderAction } from '../src/pos/EmptyState'
import { Counter } from '../src/pos/Counter'
import { empty, fresh } from '../src/pos/store'
import { Loyalty } from '../src/pos/Loyalty'
import type { Till } from '../src/pos/useTill'
import { EmptyArt, type Scene } from '../src/pos/EmptyArt'
import { useReducedMotion } from '../src/ui/motion'

jest.mock('expo-sqlite/kv-store', () => ({ getItemSync: jest.fn(), setItemSync: jest.fn() }))
jest.mock('expo-camera', () => ({}))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/ui/motion', () => ({ useReducedMotion: jest.fn(() => true) }))
jest.mock('../src/pos/rewards/Card', () => ({
  Cards: ({ preview }: { preview: () => React.ReactNode }) => preview()
}))

function till(overrides: object = {}) {
  return {
    owner: true,
    shift: { id: 'open' },
    b: { lines: [] },
    s: { items: [], program: { reward: 'missing', step: 500, goal: 10, color: 'Blue' } },
    go: jest.fn(),
    ...overrides
  } as unknown as Till
}

it.each([
  ['Shift', 'Start your shift', { shift: undefined }],
  ['Basket', 'View basket', { b: { lines: [{ qty: 1 }] } }],
  ['Counter', 'Start an order', {}]
] as const)('picks the safe next step for %s', (page, label, props) => {
  const t = till(props)
  const tree = render(<EmptyState scene="held" title="No held orders" action={orderAction(t)} />)
  expect(tree.getByRole('header', { name: 'No held orders' })).toBeTruthy()
  fireEvent.press(tree.getByRole('button', { name: label }))
  expect(t.go).toHaveBeenCalledWith(page)
})

it('only offers stock setup to the owner when no reward exists', () => {
  const owner = till()
  const tree = render(<Loyalty t={owner} />)
  fireEvent.press(tree.getByRole('button', { name: 'Manage stock' }))
  expect(owner.go).toHaveBeenCalledWith('Stock')
  const cashier = till({ owner: false })
  tree.rerender(<Loyalty t={cashier} />)
  expect(tree.queryByRole('button', { name: 'Manage stock' })).toBeNull()
  fireEvent.press(tree.getByRole('button', { name: 'Start an order' }))
  expect(cashier.go).toHaveBeenCalledWith('Counter')
})

it('offers the programme editor once the shop has a product', () => {
  const t = till()
  t.s.items.push({ id: 'muffin', name: 'Muffin', price: 300, category: 'Food', stock: 12, barcode: '' })
  const tree = render(<Loyalty t={t} />)
  expect(tree.getByRole('button', { name: 'Choose a reward' })).toBeTruthy()
})

it('keeps the artwork out of the accessibility tree with Reduce Motion on', () => {
  const scenes: Scene[] = [
    'basket',
    'receipts',
    'held',
    'stock',
    'stockOk',
    'team',
    'search',
    'requests',
    'report',
    'reward',
    'bsv'
  ]
  const action = orderAction(till())
  for (const scene of scenes) {
    const tree = render(<EmptyState scene={scene} title={scene} action={action} />)
    expect(tree.getAllByRole('button')).toHaveLength(1)
    expect(
      tree.UNSAFE_getByProps({ importantForAccessibility: 'no-hide-descendants' }).props.accessibilityElementsHidden
    ).toBe(true)
    expect(
      tree.root.findAll(
        node =>
          Array.isArray(node.props.style) &&
          node.props.style.some((style: { animationName?: unknown } | null) => style?.animationName)
      )
    ).toHaveLength(0)
    tree.unmount()
  }
})

it('gives staff a usable counter before the owner has added any products', () => {
  const t = till({ b: empty(), s: fresh(), owner: false, page: 'Counter' })
  const tree = render(<Counter t={t} />)
  expect(tree.queryByRole('button', { name: 'Manage stock' })).toBeNull()
  fireEvent.press(tree.getByRole('button', { name: 'Enter a price' }))
  expect(tree.getByRole('button', { name: 'Add amount' })).toBeTruthy()
  fireEvent.press(tree.getByRole('button', { name: 'Items' }))
  const owner = till({ b: empty(), s: fresh(), page: 'Counter' })
  tree.rerender(<Counter t={owner} />)
  fireEvent.press(tree.getByRole('button', { name: 'Manage stock' }))
  expect(owner.go).toHaveBeenCalledWith('Stock')
})

it('settles the moving layers and stops them if Reduce Motion changes', () => {
  const motion = jest.mocked(useReducedMotion)
  motion.mockReturnValueOnce(false)
  const tree = render(<EmptyArt scene="held" />)
  const layers = () =>
    tree.root
      .findAll(node => Array.isArray(node.props.style))
      .flatMap(node => node.props.style)
      .filter(style => style?.animationName)
  expect(layers().length).toBeGreaterThan(2)
  for (const style of layers()) {
    expect(style.animationIterationCount ?? 1).toBe(1)
    expect(style.animationDuration + style.animationDelay).toBeLessThan(4000)
  }
  tree.rerender(<EmptyArt scene="held" />)
  expect(layers()).toHaveLength(0)
})

it('rejects a partial double zero and lets staff start again without adding the wrong price', () => {
  const t = till({ b: empty(), s: fresh(), page: 'Counter', basket: jest.fn(), fail: jest.fn() })
  const screen = render(<Counter t={t} />)
  const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }))
  tap('Keypad')
  for (const key of ['1', '2', '3', '4', '5', '6', '00']) tap(key)
  expect(screen.getByText(/Use up to 7 digits/)).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Add amount' })).toBeDisabled()
  tap('Clear amount')
  tap('5')
  tap('00')
  tap('Add amount')
  expect(t.basket).toHaveBeenCalledWith(expect.objectContaining({ lines: [expect.objectContaining({ price: 500 })] }))
})

it('restores a removed last item with its order notes and adjustments', () => {
  const original = {
    ...empty(),
    note: 'No ice',
    discount: 20,
    lines: [{ id: 'custom', name: 'Water', price: 300, qty: 1 }]
  }
  const t = till({ b: original, s: fresh(), page: 'Basket', basket: jest.fn(), fail: jest.fn() })
  const screen = render(<Counter t={t} />)
  fireEvent.press(screen.getByLabelText('Remove Water'))
  screen.rerender(<Counter t={{ ...t, b: (t.basket as jest.Mock).mock.calls[0][0] }} />)
  fireEvent.press(screen.getByLabelText('Undo removal'))
  expect(t.basket).toHaveBeenLastCalledWith(original)
})
