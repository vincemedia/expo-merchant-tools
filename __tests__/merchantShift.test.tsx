import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { Office } from '../src/pos/Office'
import { TerminalHome, checkTerminal } from '../src/pos/TerminalHome'
import { empty, fresh } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('expo-sqlite/kv-store', () => ({ getItemSync: jest.fn(), setItemSync: jest.fn() }))
jest.mock('expo-camera', () => ({}))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
function till() {
  return {
    page: 'Shift',
    s: fresh(),
    b: empty(),
    user: 'owner',
    config: { owner: 'owner', user: 'owner' },
    layout: { mode: 'Payment terminal' },
    owner: true,
    queue: [],
    demo: true,
    bsvReady: true,
    go: jest.fn(),
    submit: jest.fn(),
    lock: jest.fn(),
    run: (fn: () => void) => fn()
  } as unknown as Till
}
function page(t: Till) {
  return <Office t={t} explore={jest.fn()} theme="Light" setTheme={jest.fn()} />
}
test('start and end terminal shifts with one tap each, restoring the cash count if needed', async () => {
  const t = till()
  const screen = render(page(t))
  fireEvent.press(screen.getByText('Open terminal'))
  await waitFor(() => expect(t.go).toHaveBeenCalledWith('Counter'))
  expect(t.submit).toHaveBeenCalledWith({ type: 'open', float: 0, cashless: true })
  const shift = { id: 'first', at: 10, user: 'owner', float: 0 }
  screen.rerender(page({ ...t, shift }))
  fireEvent.press(screen.getByText('Close terminal and lock'))
  await waitFor(() => expect(t.lock).toHaveBeenCalled())
  expect(t.submit).toHaveBeenCalledWith({ type: 'close', count: 0, expected: 0, shift: 'first', cashless: true })
  screen.rerender(page({ ...t, shift: { ...shift, float: 20 } }))
  expect(screen.queryByText('Close terminal and lock')).toBeNull()
  expect(screen.getByTestId('input-Counted cash')).toBeTruthy()
})
test('dashboard routes a new till to opening and a stale price or approval cannot pass checks', async () => {
  const t = till()
  const screen = render(<TerminalHome t={t} />)
  fireEvent.press(screen.getByText('Open terminal'))
  expect(t.go).toHaveBeenCalledWith('Shift')
  const quote = jest.fn().mockResolvedValue({ rate: 100, expires: Date.now() + 50000, source: 'lab' })
  const info = jest.fn().mockResolvedValue({ owner: 'owner', user: 'owner', cashier: { state: 'active' } })
  const live = { ...t, api: { quote, info }, demo: false } as unknown as Till
  await expect(checkTerminal(live)).resolves.toMatchObject({ rate: 100 })
  info.mockResolvedValueOnce({ owner: 'other', user: 'owner', cashier: { state: 'active' } })
  await expect(checkTerminal(live)).rejects.toThrow()
  quote.mockResolvedValueOnce({ rate: 100, expires: Date.now(), source: 'lab' })
  await expect(checkTerminal(live)).rejects.toThrow()
})
jest.mock('expo-file-system', () => ({}))
jest.mock('expo-sharing', () => ({}))
jest.mock('expo-image-picker', () => ({}))
jest.mock('../src/pos/Setup', () => ({}))
