import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { Payment } from '../src/pos/Payment'
import { empty, fresh } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0 }),
  SafeAreaView: require('react-native').View
}))
jest.mock('../src/pos/rewards/wallet', () => ({ stampsDue: jest.fn() }))
jest.mock('expo-camera', () => ({}))
jest.mock('expo-sqlite/kv-store', () => ({ getItemSync: jest.fn(), setItemSync: jest.fn() }))
jest.mock('expo-file-system', () => ({}))
jest.mock('expo-sharing', () => ({}))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('../src/ui/PayQr', () => ({
  PayQr: ({ value }: { value: string }) => require('react').createElement(require('react-native').Text, null, value)
}))

function request(id: string, capability?: string) {
  const s = fresh()
  const t = {
    page: 'Payment',
    s,
    config: { api: 'https://shop.invalid/' },
    b: empty(),
    ticket: {
      id,
      capability,
      invoice: { payload: { expires: Date.now() + 60000 } },
      action: { quote: { expires: Date.now() + 60000 } }
    },
    api: { collect: jest.fn() },
    run: (fn: () => void) => fn()
  } as unknown as Till
  s.sales = [{ id, config: s.config, cash: 0, total: 300, sats: 123, paid: false } as (typeof s.sales)[number]]
  return <Payment t={t} explore={jest.fn()} splitOpen={false} editSplit={jest.fn()} />
}
test('the till defaults to a private link without wallet evidence and scopes the two-way fallback to one invoice', () => {
  const key = 'a'.repeat(64),
    link = 'https://shop.invalid/pay.html#' + key
  const screen = render(request('first', key))
  const press = (label: string) => fireEvent.press(screen.getByText(label))
  expect(screen.getByText(link)).toBeTruthy()
  expect(screen.getByText('Share private payment link')).toBeTruthy()
  expect(screen.queryByText('Use two-way wallet QR instead')).toBeNull()
  press('Trouble opening the link?')
  press('Use two-way wallet QR instead')
  expect(screen.getByText(/^bsvpos1:/)).toBeTruthy()
  expect(screen.queryByText(link)).toBeNull()
  press('Back to payment link')
  expect(screen.getByText(link)).toBeTruthy()
  press('Trouble opening the link?')
  press('Use two-way wallet QR instead')
  screen.rerender(request('second', 'b'.repeat(64)))
  expect(screen.getByText('https://shop.invalid/pay.html#' + 'b'.repeat(64))).toBeTruthy()
  screen.rerender(request('legacy'))
  expect(screen.getByText(/^bsvpos1:/)).toBeTruthy()
  expect(screen.getByText('Scan customer payment')).toBeTruthy()
})
