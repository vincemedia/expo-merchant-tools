import React from 'react'
import { render, fireEvent, waitFor } from '@testing-library/react-native'
import { Terminal } from '../src/pos/Terminal'
import { fresh } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
function terminal(linked = false) {
  const t = {
    config: {},
    shift: {},
    demo: true,
    layout: { mode: linked ? 'Integrated checkout' : 'Payment terminal' },
    bsvReady: true,
    s: fresh(),
    quote: async () => ({ rate: 50 }),
    run: (fn: () => void) => fn(),
    charge: jest.fn()
  } as unknown as Till
  return { t, screen: render(<Terminal t={t} />) }
}
test('keyed terminal charges the exact authorised total', async () => {
  const { t, screen } = terminal()
  fireEvent.changeText(screen.getByTestId('input-Total including tax'), '10,80')
  fireEvent.changeText(screen.getByTestId('input-Register receipt number (optional)'), ' #10482 ')
  fireEvent.press(screen.getByLabelText(/Request BSV/))
  await waitFor(() =>
    expect(t.charge).toHaveBeenCalledWith(
      expect.objectContaining({
        tender: 'BSV',
        cash: 0,
        basket: expect.objectContaining({
          payment: expect.objectContaining({ registerReference: '#10482' }),
          lines: [expect.objectContaining({ price: 1080 })]
        })
      })
    )
  )
})
test('integrated checkout presents an immutable mapped request', async () => {
  const { t, screen } = terminal(true)
  await screen.findByText('ORDER-1042')
  expect(screen.queryByTestId('input-Total including tax')).toBeNull()
  fireEvent.press(screen.getByLabelText(/Request BSV/))
  await waitFor(() =>
    expect(t.charge).toHaveBeenCalledWith(
      expect.objectContaining({
        basket: expect.objectContaining({ payment: expect.objectContaining({ externalOrderId: 'ORDER-1042' }) })
      })
    )
  )
})
