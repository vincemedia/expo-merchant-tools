import { useReadiness } from '../src/pos/useReadiness'
import React from 'react'
import { fireEvent, render, act, waitFor, renderHook } from '@testing-library/react-native'
import { Readiness } from '../src/pos/Readiness'
import { empty, fresh } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
const network = jest.requireMock('../src/pos/gateway')
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
function guide(amount?: number) {
  const config = {
    name: 'Shop',
    api: 'https://store.invalid',
    gateway: 'https://gateway.invalid',
    owner: 'merchant',
    user: 'merchant'
  }
  const s = fresh()
  const invoice = 'a'.repeat(32),
    txid = 'b'.repeat(64)
  if (amount !== undefined)
    s.sales.push({
      invoice,
      txid,
      tender: 'BSV',
      id: 'example',
      paid: true,
      at: Date.now(),
      cash: 0,
      total: 100,
      sats: 200
    } as (typeof s.sales)[number])
  const t = {
    config,
    s,
    owner: true,
    b: empty(),
    offline: false,
    queue: [],
    bsvReady: true,
    busy: false,
    shift: { id: 'shift' },
    go: jest.fn(),
    basket: jest.fn(),
    setOwnerReady: jest.fn(),
    refresh: async () => s,
    run: (fn: () => void) => fn(),
    api: {
      statement: async () => ({
        sats: 200,
        at: Date.now(),
        health: { backup: 0, checked: 0, expiry: 0 },
        receipt: amount === undefined ? null : { invoice, txid, amount }
      }),
      info: async () => ({ ...config, cashier: { state: 'active' } }),
      discover: async () => ({ configured: true, name: s.config.name, recoveryReady: true }),
      quote: async () => ({ rate: 55, source: 'local', expires: Date.now() + 10000 }),
      gateway: async () => []
    }
  } as unknown as Till
  return { t, screen: render(<Readiness t={t} />) }
}
test('verified testnet till prepares checkout only when the owner chooses it', async () => {
  const { screen, t } = guide()
  await screen.findByText('Service checks passed')
  expect(screen.queryByText(/Share wallet test results/)).toBeNull()
  expect(t.basket).not.toHaveBeenCalled()
  fireEvent.press(screen.getByText('Review €1.00 test sale'))
  expect(t.basket).toHaveBeenCalledWith(
    expect.objectContaining({ lines: [{ id: 'custom', name: 'Testnet checkout', price: 100, qty: 1 }] })
  )
  expect(t.go).toHaveBeenCalledWith('Checkout')
})
test('mainnet keeps test sales out of the go-live guide', async () => {
  Object.assign(network, { chain: 'main' })
  try {
    const { screen, t } = guide()
    await screen.findByText('Service checks passed')
    expect(screen.queryByText(/Review .*test sale/)).toBeNull()
    expect(screen.getByText('Before your first live sale')).toBeTruthy()
    fireEvent.press(screen.getByText('Pair a cashier'))
    expect(t.go).toHaveBeenCalledWith('Team')
    expect(t.basket).not.toHaveBeenCalled()
  } finally {
    Object.assign(network, { chain: 'test' })
  }
})

test('the first payment milestone needs both a paid store sale and a matching gateway receipt', async () => {
  const { screen, t } = guide(200)
  await screen.findByText('First payment verified')
  fireEvent.press(screen.getByText('Review money and backups'))
  expect(t.go).toHaveBeenCalledWith('Treasury')
  screen.unmount()
  const mismatch = guide(199).screen
  await mismatch.findByText(/Receipt on file/)
  expect(mismatch.queryByText('First payment verified')).toBeNull()
})

test('header checks require live gateway, a fresh rate and a healthy broadcaster, and flag pending orders', async () => {
  const config = { owner: 'owner', user: 'staff', gateway: 'https://gateway.test', api: 'https://store.test' }
  const api = {
    info: async () => ({ ...config, cashier: { state: 'active' } }),
    probe: jest.fn().mockResolvedValue({ rate: 50, source: 'lab', expires: Date.now() + 90000, healthy: true })
  }
  const t = { config, api, bsvReady: true, queue: [] } as unknown as Till
  const h = renderHook(
    ({ waiting, offline }: { waiting: number; offline: boolean }) => useReadiness({ ...t, offline }, waiting),
    {
      initialProps: { waiting: 0, offline: false }
    }
  )
  await waitFor(() => expect(h.result.current.label).toBe('BSV ready'))
  h.rerender({ waiting: 1, offline: false })
  expect(h.result.current.label).toBe('Needs attention')
  api.probe.mockResolvedValueOnce({ rate: 50, source: 'lab', expires: Date.now() + 90000, healthy: false })
  act(() => h.result.current.refresh())
  await waitFor(() => expect(h.result.current.reason).toMatch(/broadcaster/))
  h.rerender({ waiting: 0, offline: true })
  expect(h.result.current.label).toBe('BSV unavailable')
  h.unmount()
})
