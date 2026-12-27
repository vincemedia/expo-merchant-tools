import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { Payments } from '../src/pos/Payments'
import { apply, empty, fresh, menu, defaults } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
import type { Outcome } from '../src/pos/recovery'
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('../src/pos/EmptyState', () => ({}))
function review(outcome: Outcome, owner = true) {
  const started = apply(fresh(defaults, true), 'shop', 'shop', { id: 'shift', action: { type: 'open', float: 0 } }, 1)
  const s = apply(
    started,
    'shop',
    'shop',
    {
      id: 'order',
      action: {
        type: 'checkout',
        basket: { ...empty(), lines: [{ ...menu[0], qty: 2 }] },
        tender: 'BSV',
        invoice: 'invoice',
        cash: 150,
        quote: { rate: 5000, expires: 1000, source: 'test' }
      }
    },
    2
  )
  const release = jest.fn()
  const t = {
    demo: false,
    s,
    config: { owner: 'shop' },
    owner,
    queue: [],
    outcomes: { order: outcome },
    release,
    run: (fn: () => void) => fn(),
    recover: jest.fn()
  } as unknown as Till
  return { screen: render(<Payments t={t} />), release, s }
}
test.each(['pending', 'unknown', 'confirming'] as const)('no release for %s', state => {
  const { screen } = review({ state })
  expect(screen.queryByText('Review unpaid order')).toBeNull()
  expect(screen.getByText('€1.50 cash received · €7.00 total')).toBeTruthy()
})
test('cashier cannot release an expired order', () => {
  const { screen } = review({ state: 'unpaid' }, false)
  expect(screen.queryByText('Review unpaid order')).toBeNull()
  expect(screen.getByText(/Ask the owner/)).toBeTruthy()
})
test('owner confirms the cash returned and records a reason', () => {
  const { screen, release, s } = review({ state: 'unpaid' })
  fireEvent.press(screen.getByText('Review unpaid order'))
  const close = () => fireEvent.press(screen.getByText('I returned €1.50 · close unpaid'))
  close()
  expect(release).not.toHaveBeenCalled()
  fireEvent.changeText(screen.getByLabelText('Reason for closing'), 'Customer left')
  close()
  expect(release).toHaveBeenCalledWith(s.sales[0], 'Customer left')
})
