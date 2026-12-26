// The person on the other side of a nearby payment wears the same face here
// as everywhere else in the wallet: the sigil of their identity key
// (src/ui/Face), not a grey head. These screens get that key from the core —
// the one the session was adopted from on the payer's side, the one read off
// the arriving frame on the payee's.
import React from 'react'
import { render, screen } from '@testing-library/react-native'

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn(), canGoBack: () => true, dismissTo: jest.fn() }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({ sounds: { paymentSend: jest.fn(), paymentReceive: jest.fn(), release: jest.fn() } }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/motion', () => ({ enter: () => null, useReducedMotion: () => true }))
jest.mock('../src/ui/haptics', () => ({ haptics: { error: jest.fn(), success: jest.fn() } }))
// the sigil itself is the core's; what matters here is which key it is handed
jest.mock('../src/ui/Face', () => {
  const react = require('react')
  const { View } = require('react-native')
  return {
    Face: ({ counterparty, size }: { counterparty: { kind: string; value: string }; size: number }) =>
      react.createElement(View, { testID: 'sigil', accessibilityValue: { text: `${counterparty.kind}:${counterparty.value}` }, accessibilityLabel: String(size) })
  }
})

// eslint-disable-next-line import/first
import { NearbyDoneScreen, NearbyReceivedScreen, NearbySendingScreen } from '../src/pay/NearbyPayScreens'

const KEY = '02' + 'ab'.repeat(32)
const PAYER = '03' + 'cd'.repeat(32)
const drawnFor = () => screen.getByTestId('sigil').props.accessibilityValue.text

it('the payer watching it go sees the payee’s own sigil', () => {
  render(<NearbySendingScreen s={{ amount: 5000, recipient: { name: 'Rosa', identityKey: KEY }, presence: null }} />)
  expect(drawnFor()).toBe(`identityKey:${KEY}`)
})

it('the payer’s done screen keeps the same face, not a generic one', () => {
  render(<NearbyDoneScreen d={{ amount: 5000, recipientName: 'Rosa', recipientKey: KEY, dismiss: jest.fn() }} />)
  expect(drawnFor()).toBe(`identityKey:${KEY}`)
})

it('the payee sees whoever paid them, from the key on the frame', () => {
  render(
    <NearbyReceivedScreen
      r={{ amount: 5000, verification: 'verified', payerName: 'Dave', payerKey: PAYER, dismiss: jest.fn() }}
    />
  )
  expect(drawnFor()).toBe(`identityKey:${PAYER}`)
})

it('falls back to the plain head only when no key came through', () => {
  render(<NearbySendingScreen s={{ amount: 5000, recipient: { name: 'Rosa' }, presence: null }} />)
  expect(screen.queryByTestId('sigil')).toBeNull()
})
