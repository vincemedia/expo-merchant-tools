// The warning before a payment when a handle's key is not the saved one: the
// actions, their order, and what each one calls back.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'

jest.mock('@bsv/expo-wallet-toolbox', () => ({
  getHandleRegistryConfig: () => ({ domain: 'bitcoinsv.com' }),
  useWallet: () => ({ selectedNetwork: 'main' })
}))

// the sheet's own motion and modal are not what is tested here
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: React.ReactNode }) => (open ? <>{children}</> : null)
}))

// eslint-disable-next-line import/first
import { KeyChangedSheet } from '../src/contacts/KeyChangedSheet'

const sheet = (over: Partial<React.ComponentProps<typeof KeyChangedSheet>> = {}) => {
  const fns = { onCancel: jest.fn(), onPayOwner: jest.fn(), onUseNewKey: jest.fn() }
  render(<KeyChangedSheet open name="Rosa" handle="rosa@bitcoinsv.com" ownersHandle="ableotter07@bitcoinsv.com" hasContact {...fns} {...over} />)
  return fns
}
const labels = () => screen.getAllByRole('button').map(b => b.props.accessibilityLabel ?? '')

it('form A: three actions in order, and the new handle named', () => {
  sheet()
  expect(screen.getByText('Rosa now goes by @ableotter07')).toBeTruthy()
  expect(labels().filter(l => /payment|Pay|key/.test(l))).toEqual(['Cancel payment', 'Pay Rosa at @ableotter07', 'Use the new key and update contact'])
  expect(screen.getByText(/Confirm the change with Rosa before you pay/)).toBeTruthy()
})

it('form B: cancel and the new key only', () => {
  sheet({ ownersHandle: null })
  expect(screen.queryByText(/now goes by/)).toBeNull()
  expect(labels().filter(l => /payment|Pay|key/.test(l))).toEqual(['Cancel payment', 'Use the new key and update contact'])
})

it('with no contact the second action reads Use the new key', () => {
  sheet({ ownersHandle: null, hasContact: false })
  expect(labels()).toContain('Use the new key')
  expect(labels()).not.toContain('Use the new key and update contact')
})

it('each action calls back once', () => {
  const f = sheet()
  fireEvent.press(screen.getByLabelText('Pay Rosa at @ableotter07'))
  expect(f.onPayOwner).toHaveBeenCalledTimes(1)
  fireEvent.press(screen.getByLabelText('Use the new key and update contact'))
  expect(f.onUseNewKey).toHaveBeenCalledTimes(1)
  fireEvent.press(screen.getByLabelText('Cancel payment'))
  expect(f.onCancel).toHaveBeenCalledTimes(1)
})
