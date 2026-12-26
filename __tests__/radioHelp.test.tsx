// Why a radio gave up (src/pay/RadioHelpSheet.tsx), opened from the (i) the
// core's notice now carries. The notice itself has to stay one line, so this
// is where the reason lives — and the one thing it must never let a payee
// believe is that "Wi-Fi unavailable" means they are offline.
import React from 'react'
import { render, screen } from '@testing-library/react-native'

// the sheet's own modal and motion are not what is tested here; it stays
// rendered when closed, which is how the real one survives its slide out
jest.mock('../src/ui/BottomSheet', () => {
  const react = require('react')
  const { Text, View } = require('react-native')
  return {
    BottomSheet: ({ open, title, children }: { open: boolean; title: string; children: React.ReactNode }) =>
      react.createElement(
        View,
        { testID: 'sheet', accessibilityState: { expanded: open } },
        react.createElement(Text, null, title),
        children
      )
  }
})

// eslint-disable-next-line import/first
import { RADIO_HELP_LABEL, RadioHelpSheet } from '../src/pay/RadioHelpSheet'

const open = () => screen.getByTestId('sheet').props.accessibilityState.expanded

it('names the radio that stopped: Bluetooth', () => {
  render(<RadioHelpSheet kind="ble" onClose={() => {}} />)
  expect(screen.getByText('Bluetooth isn’t being used')).toBeTruthy()
  expect(screen.getByText(/Bluetooth is switched off/)).toBeTruthy()
  expect(open()).toBe(true)
})

it('treats both Wi-Fi radios as Wi-Fi, since the payee has one word for them', () => {
  const { rerender } = render(<RadioHelpSheet kind="awdl" onClose={() => {}} />)
  expect(screen.getByText('Wi-Fi isn’t being used')).toBeTruthy()
  rerender(<RadioHelpSheet kind="nearby" onClose={() => {}} />)
  expect(screen.getByText('Wi-Fi isn’t being used')).toBeTruthy()
})

it('says first that this is not the internet, because a nearby payment needs none', () => {
  render(<RadioHelpSheet kind="awdl" onClose={() => {}} />)
  expect(screen.getByText(/not your internet connection/)).toBeTruthy()
  expect(screen.getByText(/never needs one/)).toBeTruthy()
})

it('ends on the part that decides whether any of it matters', () => {
  render(<RadioHelpSheet kind="ble" onClose={() => {}} />)
  expect(screen.getByText(/carries the whole payment on its own/)).toBeTruthy()
})

it('keeps its words through the close, so the sheet does not empty as it slides', () => {
  const { rerender } = render(<RadioHelpSheet kind="nearby" onClose={() => {}} />)
  rerender(<RadioHelpSheet kind={null} onClose={() => {}} />)
  expect(open()).toBe(false)
  expect(screen.getByText('Wi-Fi isn’t being used')).toBeTruthy()
})

it('has a label for the (i) that opens it', () => {
  expect(RADIO_HELP_LABEL).toBeTruthy()
})
