import React from 'react'
import { fireEvent, render } from '@testing-library/react-native'
import { CreditTools, InvoiceTools } from '../src/pos/BookDocuments'
import { CloseTools, Exports, TreasuryTools } from '../src/pos/Books'
import { accountingExport } from '../src/pos/exports'
import { periodSales } from '../src/pos/reports'
import { apply, defaults, empty, fresh, menu, type Action } from '../src/pos/store'
import type { Till } from '../src/pos/useTill'
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('expo-file-system', () => ({ File: jest.fn(), Paths: {} }))
jest.mock('expo-sharing', () => ({}))
function setup() {
  let s = fresh({ ...defaults, zone: 'UTC', legalName: 'Demo shop', address: 'Demo street' }, true),
    i = 0
  function send(action: Action) {
    s = apply(s, 'owner', 'owner', { id: String(++i), action }, Date.now())
  }
  send({ type: 'open', float: 0 })
  send({ type: 'checkout', basket: { ...empty(), lines: [{ ...menu[0], qty: 1 }] }, tender: 'Cash', cash: 500 })
  send({ type: 'request', sale: '2', reason: 'Drink', amount: 350 })
  send({ type: 'resolve', request: '3', status: 'Approved', note: 'Checked' })
  const t = {
    s,
    shift: s.shifts[0],
    demo: true,
    owner: true,
    busy: false,
    submit: jest.fn(),
    run: (task: () => void) => task()
  } as unknown as Till
  return {
    s,
    t,
    data: accountingExport(s, periodSales(s, 'Today', '', ''), { demo: true, network: 'test', owner: 'demo' })
  }
}
it('requires a separate financial decision and keeps invoice details out of the cashier UI', () => {
  const { s, t } = setup()
  const screen = render(<CreditTools t={t} request={s.requests[0]} sale={s.sales[0]} />)
  fireEvent.press(screen.getByText('Record a credit'))
  expect(screen.getByText(/Reduces tax by/)).toBeTruthy()
  expect(t.submit).not.toHaveBeenCalled()
  fireEvent.changeText(screen.getByLabelText('Unique credit reference'), 'R001')
  fireEvent.press(screen.getByText(/Record credit ·/))
  expect(t.submit).toHaveBeenCalledWith(
    expect.objectContaining({ type: 'credit', request: '3', method: 'External', reference: 'R001' })
  )
  screen.rerender(<InvoiceTools t={{ ...t, owner: false }} sale={s.sales[0]} />)
  expect(screen.toJSON()).toBeNull()
})
it('exposes owner mappings, close and export options through progressive disclosure', () => {
  const { t, data } = setup()
  const screen = render(
    <>
      <CloseTools t={t} data={data} />
      <Exports t={t} data={data} />
      <TreasuryTools t={t} />
    </>
  )
  expect(screen.queryByText('Save account')).toBeNull()
  fireEvent.press(screen.getByText(/Account mapping/))
  expect(screen.getByText('Save account')).toBeTruthy()
  fireEvent.press(screen.getByText('Close an accounting period'))
  expect(screen.getByText('Review close')).toBeTruthy()
  expect(screen.getByText('Export sales and credit lines')).toBeTruthy()
  expect(screen.getByText('BSV reconciliation')).toBeTruthy()
})
