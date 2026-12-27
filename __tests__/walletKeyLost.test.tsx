// The restore screen shown when the phone removed the wallet key: the copy,
// the confirmation before anything is cleared, and what each answer does.
import React from 'react'
import { Alert } from 'react-native'
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import fs from 'fs'
import path from 'path'

const mockDelete = jest.fn()
const mockReplace = jest.fn()
const mockToast = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }))
jest.mock('@bsv/expo-wallet-toolbox', () => ({ useLocalStorage: () => ({ deleteAllWalletKeys: mockDelete }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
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

// eslint-disable-next-line import/first
import { WALLET_KEY_LOST_COPY as COPY, WalletKeyLost } from '../src/home/WalletKeyLost'

let alertSpy: jest.SpyInstance
beforeEach(() => {
  mockDelete.mockReset()
  mockReplace.mockClear()
  mockToast.mockClear()
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})
afterEach(() => alertSpy.mockRestore())

const press = () => fireEvent.press(screen.getByLabelText(COPY.button))
const buttons = () => alertSpy.mock.calls[0][2] as { text: string; style?: string; onPress?: () => unknown }[]

test('shows the title, body and button', () => {
  render(<WalletKeyLost />)
  expect(screen.getByText(COPY.title)).toBeTruthy()
  expect(screen.getByText(COPY.body)).toBeTruthy()
  expect(screen.getByLabelText(COPY.button)).toBeTruthy()
})

test('pressing the button asks first and clears nothing yet', () => {
  render(<WalletKeyLost />)
  press()
  expect(mockDelete).not.toHaveBeenCalled()
  expect(alertSpy).toHaveBeenCalledTimes(1)
  expect(alertSpy.mock.calls[0][0]).toBe(COPY.confirmTitle)
  expect(alertSpy.mock.calls[0][1]).toBe(COPY.confirmBody)
})

test('confirming clears the keys then opens the import', async () => {
  mockDelete.mockResolvedValue(true)
  render(<WalletKeyLost />)
  press()
  const go = buttons().find(b => b.style === 'destructive')!
  expect(go.text).toBe(COPY.confirmGo)
  await go.onPress!()
  expect(mockDelete).toHaveBeenCalledTimes(1)
  expect(mockReplace).toHaveBeenCalledWith('/welcome?import=1')
})

test('a failed clear stays on the screen and says so', async () => {
  mockDelete.mockResolvedValue(false)
  render(<WalletKeyLost />)
  press()
  await buttons().find(b => b.style === 'destructive')!.onPress!()
  expect(mockReplace).not.toHaveBeenCalled()
  expect(mockToast).toHaveBeenCalledWith(COPY.failed, { type: 'error' })
})

test('a clear that throws stays on the screen and says so', async () => {
  mockDelete.mockRejectedValue(new Error('boom'))
  render(<WalletKeyLost />)
  press()
  await buttons().find(b => b.style === 'destructive')!.onPress!()
  expect(mockReplace).not.toHaveBeenCalled()
  expect(mockToast).toHaveBeenCalledWith(COPY.failed, { type: 'error' })
})

test('cancel changes nothing', async () => {
  render(<WalletKeyLost />)
  press()
  const cancel = buttons().find(b => b.style === 'cancel')!
  expect(cancel.text).toBe(COPY.confirmCancel)
  cancel.onPress?.()
  await waitFor(() => expect(mockDelete).not.toHaveBeenCalled())
  expect(mockReplace).not.toHaveBeenCalled()
  expect(mockToast).not.toHaveBeenCalled()
})

test('Home shows it only when the key is lost', () => {
  const home = fs.readFileSync(path.join(__dirname, '../wallet-routes/index.tsx'), 'utf8')
  expect(home).toContain('keyLost ? <WalletKeyLost /> : <OpenFailed')
})
