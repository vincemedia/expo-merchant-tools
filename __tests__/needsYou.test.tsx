// The band on Home that answers "is anything stuck?" (src/home/NeedsYou.tsx):
// it is absent when the answer is no, and every row it does show opens the
// payment's own screen, where the repairs already live.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import type { ActivityItem } from '../src/activity/items'

const mockPush = jest.fn()
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
jest.mock('../src/ui/BottomSheet', () => {
  const react = require('react')
  const { Text, View } = require('react-native')
  return {
    BottomSheet: ({ open, title, children }: { open: boolean; title: string; children: React.ReactNode }) =>
      open ? react.createElement(View, null, react.createElement(Text, null, title), children) : null
  }
})

// eslint-disable-next-line import/first
import { NeedsYou } from '../src/home/NeedsYou'
// eslint-disable-next-line import/first
import { stuckItems } from '../src/activity/stuck'

// only the fields stuck.ts and the band read; the rest of a row is not in play here
const tx = (id: string, offlineStatus: string, title: string): ActivityItem =>
  ({ id, title, counterparty: null, statusText: '', pending: true, rawStatus: 'unproven', labels: [], incoming: false, offlineStatus }) as unknown as ActivityItem

const band = (...rows: ActivityItem[]) => {
  mockPush.mockReset()
  render(<NeedsYou stuck={stuckItems(rows, { online: true })} />)
}

it('is not there at all when nothing is stuck', () => {
  band()
  expect(screen.toJSON()).toBeNull()
})

it('says how many and what, in one line', () => {
  band(tx('a', 'parked', 'Rosa'))
  expect(screen.getByText('A payment needs you')).toBeTruthy()
  expect(screen.getByText('It never reached them. Nothing has been spent.')).toBeTruthy()
})

it('opens a list naming each one and the way out', () => {
  band(tx('a', 'parked', 'Rosa'), tx('b', 'rejected', 'Dave'))
  fireEvent.press(screen.getByLabelText(/2 payments need you/))
  // the sheet's own words come through the hook, which falls back to English
  // when no i18next instance is up (src/i18n)
  expect(screen.getByText('Needs you')).toBeTruthy()
  expect(screen.getByText('Each one opens where you can put it right.')).toBeTruthy()
  expect(screen.getByText('Rosa')).toBeTruthy()
  expect(screen.getByText('Send it again')).toBeTruthy()
  expect(screen.getByText('Dave')).toBeTruthy()
  expect(screen.getByText('Check it')).toBeTruthy()
})

it('a row goes to that payment, rather than repairing it from here', () => {
  band(tx('abc', 'parked', 'Rosa'))
  fireEvent.press(screen.getByLabelText(/A payment needs you/))
  fireEvent.press(screen.getByLabelText(/Rosa. Never handed over. Send it again/))
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/activity/[id]', params: { id: 'abc' } })
})
