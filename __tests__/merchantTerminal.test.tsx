import React from 'react'
import { render, fireEvent, waitFor } from '@testing-library/react-native'
import { Mode, Terminal } from '../src/pos/Terminal'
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
test('the public wallet guide loads ratings only on demand and keeps purchase links off testnet', async () => {
  const prev = global.fetch
  const request = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [
      { name: 'Unsafe', slug: '../x', rating: 5, reviews: 4 },
      ...['Alpha', 'Beta', 'Gamma', 'Delta'].map(name => ({ name, slug: name, rating: 4, reviews: 5 }))
    ]
  })
  global.fetch = request
  try {
    const { screen, t } = terminal()
    const real = {
      ...t,
      demo: false,
      config: { ...t.config!, api: 'https://shop.example', gateway: 'https://gateway.example' }
    } as Till
    screen.rerender(<Terminal t={real} />)
    expect(request).not.toHaveBeenCalled()
    fireEvent.press(screen.getByText('Help customers pay with BSV'))
    expect(await screen.findByText(/1\. Alpha/)).toBeTruthy()
    expect(screen.getByText(/3\. Gamma/)).toBeTruthy()
    expect(screen.getByText(/No shop approval or registration/)).toBeTruthy()
    expect(screen.queryByText(/untested here|verified here|Versions tested by this shop/i)).toBeNull()
    expect(screen.queryByText(/Delta|Unsafe|Where and how to buy/)).toBeNull()
    expect(request).toHaveBeenCalledWith('https://shop.example/api/v1/wallets', expect.anything())
  } finally {
    global.fetch = prev
  }
})

test('repeat register amounts require a distinct order decision before a new quote', async () => {
  const { t, screen } = terminal()
  t.s.sales = [
    {
      id: 'previous',
      at: Date.now(),
      paid: true,
      user: t.user,
      config: t.s.config,
      total: 1080,
      payment: { locationId: 'default', registerReference: 'R1' }
    } as (typeof t.s.sales)[number]
  ]
  fireEvent.changeText(screen.getByTestId('input-Total including tax'), '10,80')
  fireEvent.changeText(screen.getByTestId('input-Register receipt number (optional)'), 'r1')
  expect(screen.getByText(/See original payment/)).toBeTruthy()
  expect(screen.queryByLabelText(/^Request BSV/)).toBeNull()
  expect(t.charge).not.toHaveBeenCalled()
  fireEvent.press(screen.getByLabelText(/different order/))
  await waitFor(() =>
    expect(t.charge).toHaveBeenCalledWith(
      expect.objectContaining({
        basket: expect.objectContaining({ payment: expect.objectContaining({ duplicateOf: 'previous' }) })
      })
    )
  )
})

test('owner can keep the register, link orders or run the shop', () => {
  const set = jest.fn()
  const screen = render(<Mode onboarding value={{ mode: 'Payment terminal' }} set={set} />)
  expect(screen.getByRole('button', { name: 'Accept BSV payments', selected: true })).toBeTruthy()
  fireEvent.press(screen.getByText('Connect my existing system'))
  fireEvent.press(screen.getByText('Run my entire shop'))
  expect(set.mock.calls).toEqual([[{ mode: 'Integrated checkout' }], [{ mode: 'Standalone POS' }]])
})
