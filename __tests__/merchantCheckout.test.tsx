import React from 'react'
import { act, fireEvent, render } from '@testing-library/react-native'
import { AppState, Text } from 'react-native'
import { connectCustomerDisplay } from '../src/pos/customerDisplay'
import { CheckoutForm } from '../src/pos/CheckoutForm'
import { defaults, empty, fresh, menu } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
  SafeAreaView: require('react-native').View
}))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))

function checkout(overrides: Partial<Till> = {}) {
  const charge = jest.fn(),
    quote = jest.fn()
  const t = {
    demo: true,
    preferred: 'BSV',
    queue: [],
    offline: false,
    bsvReady: true,
    s: fresh({ ...defaults, currency: 'EUR', included: true }, true),
    b: {
      ...empty(),
      lines: [
        { ...menu[0], qty: 2 },
        { ...menu[1], qty: 1 }
      ]
    },
    q: { rate: 5000, source: 'Demo rate', expires: Date.now() + 120000 },
    charge,
    quote,
    fail: jest.fn(),
    run: (task: () => void) => task(),
    ...overrides
  } as unknown as Till
  t.basket = next => {
    t.b = next
    screen.rerender(draw())
  }
  let open = false
  const draw = () => (
    <CheckoutForm
      t={t}
      splitOpen={open}
      editSplit={next => {
        open = next
        screen.rerender(draw())
      }}
    >
      <Text>Order lines</Text>
    </CheckoutForm>
  )
  const screen = render(draw())
  const press = (name: string | RegExp) => fireEvent.press(screen.getByRole('button', { name }))
  const enter = (value: string) => fireEvent.changeText(screen.getByLabelText('How much cash did you receive?'), value)
  return {
    t,
    screen,
    charge,
    quote,
    press,
    enter,
    back: () => {
      open = false
      screen.rerender(draw())
    },
    refresh: () => screen.rerender(draw())
  }
}

test('payment tiles show one current choice and keep the split shortcut in sync', () => {
  const { press, screen, charge } = checkout()
  for (const name of ['BSV', 'Card', 'Cash', 'BSV']) {
    press(name)
    expect(screen.getByRole('button', { name, selected: true })).toBeTruthy()
    expect(screen.getAllByRole('button', { name: /^(BSV|Card|Cash)$/, selected: true })).toHaveLength(1)
    if (name === 'Cash') expect(screen.queryByRole('button', { name: 'Split with cash' })).toBeNull()
    else expect(screen.getByText('Cash + ' + name)).toBeTruthy()
  }
  expect(charge).not.toHaveBeenCalled()
})

test('the card tile stays out of live checkout', () => {
  const { screen } = checkout({ demo: false })
  expect(screen.queryByRole('button', { name: 'Card' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Cash' })).toBeTruthy()
  expect(screen.getByRole('button', { name: 'BSV', selected: true })).toBeTruthy()
})

test('standard BSV stays one tap and uses the full amount', () => {
  const { press, charge } = checkout()
  press('Request €10.80 in BSV')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 0, tender: 'BSV' }))
})
test('only the split step takes cash, and a new tip updates the remainder without resetting cash', () => {
  const { t, screen, press, enter, back, charge } = checkout()
  press('Split with cash')
  expect(screen.queryByText('Customer view')).toBeNull()
  expect(screen.queryByText('BSV')).toBeNull()
  expect(screen.getByRole('button', { name: 'Enter cash received' })).toBeDisabled()
  enter('2,80')
  expect(screen.getByText('€8.00')).toBeTruthy()
  expect(screen.getByText('0.16000000 BSV')).toBeTruthy()
  back()
  expect(screen.getByText('Cash received · €2.80')).toBeTruthy()
  expect(screen.queryByText(/Request .* in BSV/)).toBeNull()
  press('Customer view')
  press('10%')
  press('Back to cashier')
  press('Review split')
  expect(charge).not.toHaveBeenCalled()
  expect(screen.getByDisplayValue('2,80')).toBeTruthy()
  press('Request €9.08 in BSV')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 280, tender: 'BSV', basket: t.b, quote: t.q }))
})
test('invalid input cannot charge, overpayment switches to cash with the correct change', () => {
  const { enter, press, screen, charge } = checkout()
  press('Split with cash')
  for (const value of ['0', '5.555', '-1']) {
    enter(value)
    expect(screen.getByRole('button', { name: 'Enter cash received' })).toBeDisabled()
  }
  enter('15')
  press('Use cash only')
  expect(charge).not.toHaveBeenCalled()
  expect(screen.getByText('€4.20')).toBeTruthy()
  press('Confirm cash received')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 1500, tender: 'Cash' }))
})
test('dropping a split restores the full amount. Card splits remain demo-only', () => {
  const { press, charge } = checkout()
  press('Split with cash')
  press(/Half/)
  press('Use BSV only')
  press('Card')
  press('Split with cash')
  press(/Half/)
  press('Finish practice card payment · €5.40')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 540, tender: 'Card' }))
})
test('quotes stay quiet until near expiry. Refreshing preserves the split and never charges', () => {
  jest.useFakeTimers()
  try {
    const { press, screen, charge, quote, t, refresh } = checkout()
    press('Split with cash')
    press(/Half/)
    expect(screen.queryByText(/Rate expires soon/)).toBeNull()
    act(() => {
      jest.advanceTimersByTime(101000)
    })
    expect(screen.getByText(/Rate expires soon/)).toBeTruthy()
    act(() => {
      jest.advanceTimersByTime(19000)
    })
    expect(screen.queryByText(/Request .* in BSV/)).toBeNull()
    press('Get a new rate')
    expect(quote).toHaveBeenCalledTimes(2)
    expect(charge).not.toHaveBeenCalled()
    t.q = { ...t.q!, expires: Date.now() + 120000, rate: 10000 }
    refresh()
    expect(screen.getByText('0.05400000 BSV')).toBeTruthy()
    expect(screen.getByText(/Price changed.*10800000 sat/)).toBeTruthy()
    press('Request €5.40 in BSV')
    expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 540, quote: t.q }))
    screen.unmount()
  } finally {
    jest.useRealTimers()
  }
})
test('offline tills keep only cash available and require the complete amount', () => {
  const { press, screen, charge } = checkout({ demo: false, offline: true })
  expect(screen.queryByText('Split with cash')).toBeNull()
  expect(screen.queryByText('BSV')).toBeNull()
  expect(screen.getByRole('button', { name: 'Save cash on this till' })).toBeDisabled()
  press('Exact')
  press('Save cash on this till')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 1080, tender: 'Cash' }))
})

test('the item count opens the order. The rate is available from the BSV amount', () => {
  const { press, screen, charge } = checkout({ demo: false })
  expect(screen.queryByText('Card')).toBeNull()
  press('3 items')
  expect(screen.getByText('Order lines')).toBeTruthy()
  press('Close')
  press(/Exchange rate/)
  expect(screen.getByText(/1 BSV = €50.00/)).toBeTruthy()
  press('Close')
  expect(charge).not.toHaveBeenCalled()
})

test('zero-total orders skip tender controls and keep the original fulfilment action', () => {
  const { press, screen, charge, t, refresh } = checkout()
  t.b = { ...t.b, discount: 1080 }
  refresh()
  expect(screen.queryByText('Split with cash')).toBeNull()
  press('Finish free order')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ tender: 'Cash', cash: 0 }))
})
test('a connection change keeps cash already received and requires review before charging', () => {
  const { t, screen, press, enter, back, refresh, charge } = checkout({ demo: false })
  press('Split with cash')
  enter('2.80')
  t.offline = true
  back()
  expect(screen.getByDisplayValue('2.80')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Save cash on this till' })).toBeDisabled()
  t.offline = false
  refresh()
  press('Review split')
  press('Request €8.00 in BSV')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 280, tender: 'BSV' }))
})
test('unresolved orders route staff to the original payment before they can collect more', () => {
  const go = jest.fn()
  const { t, screen, refresh, press } = checkout({ demo: false, user: 'staff', go })
  t.s.sales.push({ user: 'staff', paid: false } as (typeof t.s.sales)[number])
  refresh()
  expect(screen.queryByText('Cash')).toBeNull()
  press('Review payment')
  expect(go).toHaveBeenCalledWith('Payments')
})
test('exact cash fills the total but still requires confirmation', () => {
  const { press, charge } = checkout()
  press('Exact cash · €10.80')
  expect(charge).not.toHaveBeenCalled()
  press('Confirm cash received')
  expect(charge).toHaveBeenCalledWith(expect.objectContaining({ cash: 1080, tender: 'Cash' }))
})
test('customer view can request the complete BSV amount including a tip', () => {
  const present = jest.fn()
  const { press, charge, screen } = checkout({ present })
  press('Customer view')
  press('10%')
  fireEvent.press(screen.getAllByRole('button', { name: 'Request €11.88 in BSV' }).at(-1)!)
  expect(present).toHaveBeenCalledWith(true)
  expect(charge).toHaveBeenCalledWith(
    expect.objectContaining({ cash: 0, tender: 'BSV', basket: expect.objectContaining({ tip: 108 }) })
  )
})

test('customer display receives the order without operator data and clears on close', () => {
  const state = AppState.currentState
  Object.assign(AppState, { currentState: 'active' })
  try {
    const sink = jest.fn()
    const stop = connectCustomerDisplay(sink)
    const { press } = checkout()
    press('Customer view')
    expect(sink).toHaveBeenLastCalledWith({
      stage: 'review',
      shop: 'Caffeine Corner',
      total: '€10.80',
      tip: '€0.00',
      items: [
        { product: 'Cappuccino', quantity: 2, amount: '€7.00' },
        { product: 'Flat white', quantity: 1, amount: '€3.80' }
      ]
    })
    press('Back to cashier')
    expect(sink).toHaveBeenLastCalledWith(null)
    stop()
  } finally {
    Object.assign(AppState, { currentState: state })
  }
})
