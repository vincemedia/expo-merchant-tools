import React from 'react'
import { fireEvent, render, waitFor } from '@testing-library/react-native'
import { Statements } from '../src/pos/statements/Statements'
import { fresh, defaults, apply, empty, menu } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
import { shareReport } from '../src/pos/statements/share'
jest.mock('../src/pos/statements/share', () => ({ shareReport: jest.fn() }))
jest.mock('../src/pos/gateway', () => ({ chain: 'test' }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('expo-sqlite/kv-store', () => ({ getItemSync: jest.fn(), setItemSync: jest.fn() }))
function mockTill() {
  const now = Date.now()
  let s = apply(
    fresh({ ...defaults, zone: 'UTC' }, true),
    'owner',
    'owner',
    { id: '1', action: { type: 'open', float: 0 } },
    now
  )
  s = apply(
    s,
    'owner',
    'owner',
    {
      id: '2',
      action: {
        type: 'checkout',
        basket: { ...empty(), lines: [{ ...menu[0], qty: 1 }] },
        tender: 'BSV',
        cash: 0,
        invoice: 'one',
        quote: { expires: now + 5, rate: 5000, source: 'test' }
      }
    },
    now
  )
  s = apply(s, 'owner', 'owner', { id: '3', action: { type: 'accept', sale: '2', txid: 'f'.repeat(64) } }, now)
  return {
    s,
    demo: true,
    owner: true,
    config: { owner: 'owner', gateway: 'simulated' },
    api: { statement: jest.fn() },
    run: (fn: () => void) => fn()
  } as unknown as Till
}
it('hides exports from cashiers and lets owners preview practice data, share the bundle or select a transaction', async () => {
  const t = mockTill()
  const ui = render(<Statements t={{ ...t, owner: false }} />)
  expect(ui.toJSON()).toBeNull()
  ui.rerender(<Statements t={t} />)
  fireEvent.press(ui.getByText('Wallet statements and accountant ZIP'))
  expect(ui.queryByText('Share accountant ZIP')).toBeNull()
  fireEvent.press(ui.getByText('Preview statement'))
  expect(t.api.statement).not.toHaveBeenCalled()
  fireEvent.press(ui.getByText('Share accountant ZIP'))
  await waitFor(() =>
    expect(shareReport).toHaveBeenCalledWith(
      expect.objectContaining({ base: expect.objectContaining({ scope: 'Practice' }) }),
      'All activity',
      'zip',
      undefined,
      undefined
    )
  )
  fireEvent.press(ui.getByText(/R-000001/))
  fireEvent.press(ui.getByText('Share transaction PDF'))
  await waitFor(() =>
    expect(shareReport).toHaveBeenCalledWith(
      expect.anything(),
      'All activity',
      'pdf',
      undefined,
      expect.objectContaining({ txid: 'f'.repeat(64) })
    )
  )
  fireEvent.press(ui.getByText(/Currency and financial year/))
  fireEvent.changeText(ui.getByLabelText(/First month/), '5')
  expect(ui.queryByText('Share accountant ZIP')).toBeNull()
})
it('checks the store revision and both signed balances before exposing a live export', async () => {
  const t = mockTill()
  const state = { ...t.s, revision: 'one' }
  const statement = jest.fn().mockResolvedValue({ sats: 100, at: Date.now() })
  const store = jest.fn().mockResolvedValue(state)
  const api = {
    statement,
    store,
    compare: jest.fn().mockResolvedValue([]),
    historical: jest.fn().mockResolvedValue([])
  }
  const error = jest.fn()
  const live = {
    ...t,
    s: state,
    demo: false,
    api,
    run: (fn: () => Promise<void>) => fn().catch(error)
  } as unknown as Till
  const ui = render(<Statements t={live} />)
  fireEvent.press(ui.getByText('Wallet statements and accountant ZIP'))
  const preview = () => fireEvent.press(ui.getByText('Preview statement'))
  preview()
  await ui.findByText('Share accountant ZIP')
  expect(statement).toHaveBeenCalledTimes(2)
  expect(store).toHaveBeenCalledTimes(2)
  statement.mockResolvedValueOnce({ sats: 101, at: Date.now() })
  preview()
  await waitFor(() =>
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringMatching(/balance changed/) }))
  )
  expect(ui.queryByText('Share accountant ZIP')).toBeNull()
  store.mockResolvedValueOnce(state).mockResolvedValueOnce({ ...state, revision: 'two' })
  preview()
  await waitFor(() =>
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ message: expect.stringMatching(/activity changed/) }))
  )
  expect(ui.queryByText('Share accountant ZIP')).toBeNull()
})
