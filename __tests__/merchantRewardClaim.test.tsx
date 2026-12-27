import React from 'react'
import { act, fireEvent, render } from '@testing-library/react-native'
import { ClaimPanel } from '../src/pos/rewards/ClaimPanel'
import { createClaim, matchingCode } from '../src/pos/rewards/claim'

jest.mock('../src/pos/Counter', () => ({ Scan: () => null }))
jest.mock('../src/ui/haptics', () => ({ haptics: { tap: jest.fn() } }))
jest.mock('../src/ui/PayQr', () => ({
  PayQr: ({ value }: { value: string }) => require('react').createElement(require('react-native').Text, null, value)
}))

test('the till hides expired or changed codes, and only offers scanning for a live request', () => {
  jest.useFakeTimers()
  try {
    const request = createClaim({
      reward: 'Coffee',
      goal: 10,
      serial: '3'.repeat(32),
      nonce: '1'.repeat(32),
      tip: '2'.repeat(64),
      network: 'test',
      expires: Date.now() + 180000
    })
    const props = {
      request,
      valid: true,
      busy: false,
      api: 'https://counter.example/',
      start: jest.fn(),
      cancel: jest.fn(),
      receive: jest.fn(),
      fail: jest.fn()
    }
    const screen = render(<ClaimPanel {...props} />)
    const qr = props.api + 'card.html#' + request.fragment
    expect(screen.getByText(qr)).toBeTruthy()
    expect(screen.getByText(new RegExp(matchingCode(request) + '.*3:00'))).toBeTruthy()
    const scan = () => screen.queryByRole('button', { name: 'Scan customer confirmation' })
    expect(scan()).toBeTruthy()
    screen.rerender(<ClaimPanel {...props} busy />)
    expect(scan()).toBeNull()
    expect(screen.getByText(/Wait for “Serve/)).toBeTruthy()
    screen.rerender(<ClaimPanel {...props} valid={false} />)
    expect(screen.queryByText(qr)).toBeNull()
    expect(scan()).toBeNull()
    screen.rerender(<ClaimPanel {...props} />)
    act(() => {
      jest.advanceTimersByTime(180000)
    })
    expect(screen.queryByText(qr)).toBeNull()
    expect(scan()).toBeNull()
    fireEvent.press(screen.getByRole('button', { name: 'Get a new code' }))
    expect(props.start).toHaveBeenCalledTimes(1)
    fireEvent.press(screen.getByRole('button', { name: 'Back to loyalty card' }))
    expect(props.cancel).toHaveBeenCalledTimes(1)
    screen.unmount()
  } finally {
    jest.useRealTimers()
  }
})
