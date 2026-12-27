// The "Couldn't open your wallet" screen: when Sync's history is still pending it
// offers the way in without it, so a user is never locked out of their own wallet.
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'

jest.mock('../src/ui/splash', () => ({ hideSplash: jest.fn() }))
jest.mock('../src/theme', () => ({
  font: () => ({}),
  usePalette: () => ({ background: '#fff', foreground: '#000', mutedForeground: '#666' })
}))
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable, Text } = require('react-native')
  return {
    GlassButton: ({ label, onPress }: { label: string; onPress: () => void }) => (
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
})
jest.mock('../src/ui/BalancedText', () => {
  const { Text } = require('react-native')
  return { BalancedText: Text }
})

// The route file imports the whole home screen. Only OpenFailed is under test, so every other
// module it imports is replaced by an inert stand-in (any export is a component or a no-op).
const mockStub = (): unknown => {
  const fn: any = () => null
  return new Proxy(fn, { get: (_t, key) => (key === '__esModule' ? true : key === 'then' ? undefined : mockStub()) })
}
const REAL = [
  'react',
  'react-native',
  '../src/theme',
  '../src/ui/GlassButton',
  '../src/ui/BalancedText',
  '../src/ui/splash',
  // the words on the screen: without it every label is undefined
  '../src/i18n'
]
const heavyModules = (require('fs').readFileSync(require('path').join(__dirname, '../wallet-routes/index.tsx'), 'utf8') as string)
  .split('\n')
  .map(l => /^import .* from '([^']+)'/.exec(l)?.[1])
  .filter((m): m is string => !!m && !REAL.includes(m))
for (const m of heavyModules) jest.doMock(m, () => mockStub())
const { OpenFailed } = require('../wallet-routes/index')

test('without pending history there is no Continue without history button', () => {
  render(<OpenFailed onRetry={jest.fn()} onOpenWithoutHistory={jest.fn()} />)
  expect(screen.getByLabelText('Try again')).toBeTruthy()
  expect(screen.queryByLabelText('Continue without history')).toBeNull()
  expect(screen.queryByText('Your history didn’t come back from Sync yet.')).toBeNull()
})

test('with pending history it shows the line and the button, and the button calls onOpenWithoutHistory', () => {
  const onOpen = jest.fn()
  const onRetry = jest.fn()
  render(<OpenFailed onRetry={onRetry} historyPending onOpenWithoutHistory={onOpen} />)
  expect(screen.getByText('Your history didn’t come back from Sync yet.')).toBeTruthy()
  fireEvent.press(screen.getByLabelText('Continue without history'))
  expect(onOpen).toHaveBeenCalledTimes(1)
  expect(onRetry).not.toHaveBeenCalled()
})
