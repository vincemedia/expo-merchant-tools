import { backPage } from '../src/pos/navigation'

test('checkout returns to an editable basket and a paid receipt never reopens payment', () => {
  expect(backPage('Checkout', 'Basket', false)).toBe('Basket')
  expect(backPage('Checkout', 'Counter', true)).toBe('Counter')
  expect(backPage('Receipt', 'Payment', true)).toBe('Sales')
  expect(backPage('Receipt', 'Checkout', false)).toBe('Sales')
  expect(backPage('Receipt', 'Treasury', false)).toBe('Treasury')
})

test('secondary screens return to the point where staff opened them', () => {
  expect(backPage('Loyalty', 'Receipt', true)).toBe('Receipt')
  expect(backPage('Loyalty', 'More', false)).toBe('More')
  expect(backPage('Tabs', 'Counter', true)).toBe('Counter')
  expect(backPage('Tabs', 'More', false)).toBe('More')
  expect(backPage('Reports', 'Today', true)).toBe('Today')
  expect(backPage('Queue', 'Shift', true)).toBe('Shift')
})
