// The Connected sites screen: every site that may use or spend from the wallet, what each may spend each
// month, and a Remove action that asks first.
import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'

const mockMgr = { id: 'signing' }
const mockList = jest.fn()
const mockRemove = jest.fn()
const mockToast = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 })
}))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useWallet: () => ({
    managers: { signingPermissionsManager: mockMgr, unverifiedSigningPermissionsManager: undefined }
  })
}))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
jest.mock('../src/theme', () => ({
  font: () => ({}),
  usePalette: () => ({
    background: '#fff',
    foreground: '#000',
    mutedForeground: '#666',
    card: '#fff',
    border: '#ddd',
    secondary: '#eee',
    destructive: '#f00',
    positive: '#0a0',
    goldForeground: '#000'
  }),
  CHROME_SCALE: 1.3,
  useLargeText: () => false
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
jest.mock('../src/ui/PageHeader', () => {
  const { Text } = require('react-native')
  return { PageHeader: ({ title }: { title: string }) => <Text>{title}</Text> }
})
jest.mock('../src/connections/allowances', () => ({
  listSiteAccess: (...a: unknown[]) => mockList(...a),
  removeSiteAccess: (...a: unknown[]) => mockRemove(...a)
}))

import ConnectedSites, { CONNECTED_COPY } from '../wallet-routes/connected-sites'
import { ROW_SECTION, searchableSettings } from '../src/settings/catalog'
import { inlineEnglish } from './support/inlineEnglish'

const site = (over: Record<string, unknown> = {}) => ({
  origin: 'shop.example',
  site: 'shop.example',
  verified: true,
  monthlyLimit: null,
  spentThisMonth: null,
  count: 1,
  tokens: [],
  ...over
})

let alertSpy: jest.SpyInstance
beforeEach(() => {
  mockList.mockReset()
  mockRemove.mockReset()
  mockToast.mockReset()
  alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})
afterEach(() => alertSpy.mockRestore())

const open = async () => {
  render(<ConnectedSites />)
  await waitFor(() => expect(mockList).toHaveBeenCalled())
}

/** Press Remove on the row, then press the destructive button of the confirm. */
const confirmRemove = async (name: string) => {
  fireEvent.press(screen.getByLabelText(`Remove ${name}`))
  const buttons = alertSpy.mock.calls[0][2] as { text: string; onPress?: () => void }[]
  await act(async () => {
    buttons.find(b => b.text === 'Remove')!.onPress!()
  })
}

test('shows a spending site with its monthly line and what was spent', async () => {
  mockList.mockResolvedValue([site({ monthlyLimit: 150000, spentThisMonth: 25000, count: 3 })])
  await open()
  expect(await screen.findByText('shop.example')).toBeTruthy()
  expect(screen.getByText('Up to 0.0015 BSV each month, until you remove it')).toBeTruthy()
  expect(screen.getByText('0.00025 BSV spent this month')).toBeTruthy()
  expect(screen.getByText('3 permissions')).toBeTruthy()
  expect(screen.queryByText('Not verified')).toBeNull()
  expect(mockList).toHaveBeenCalledWith([mockMgr])
})

test('shows Not verified for an unverified site', async () => {
  mockList.mockResolvedValue([site({ origin: 'x.gabcdefghij.unverified.invalid', site: 'x', verified: false })])
  await open()
  expect(await screen.findByText('x')).toBeTruthy()
  expect(screen.getByText('Not verified')).toBeTruthy()
  expect(screen.getByText('1 permission')).toBeTruthy()
})

test('shows the no-spending line for a protocol-only site', async () => {
  mockList.mockResolvedValue([site()])
  await open()
  expect(await screen.findByText('Can use your wallet. No spending allowance.')).toBeTruthy()
  expect(screen.queryByText(/BSV each month/)).toBeNull()
})

test('shows the empty state', async () => {
  mockList.mockResolvedValue([])
  await open()
  expect(await screen.findByText('No connected sites')).toBeTruthy()
  expect(
    screen.getByText(
      'Sites you let use or spend from your wallet show up here. You can remove their access at any time.'
    )
  ).toBeTruthy()
})

test('shows the error state and Try again reloads', async () => {
  mockList.mockRejectedValueOnce(new Error('boom'))
  await open()
  expect(await screen.findByText('Couldn’t load connected sites.')).toBeTruthy()
  mockList.mockResolvedValue([site()])
  fireEvent.press(screen.getByLabelText('Try again'))
  expect(await screen.findByText('shop.example')).toBeTruthy()
  expect(mockList).toHaveBeenCalledTimes(2)
})

test('Remove asks first and removes nothing yet', async () => {
  mockList.mockResolvedValue([site()])
  await open()
  fireEvent.press(await screen.findByLabelText('Remove shop.example'))
  expect(alertSpy).toHaveBeenCalledTimes(1)
  expect(alertSpy.mock.calls[0][0]).toBe('Remove shop.example?')
  expect(alertSpy.mock.calls[0][1]).toBe(
    'It loses all access to your wallet, including its monthly spending. It can ask again.'
  )
  const buttons = alertSpy.mock.calls[0][2] as { text: string; style?: string }[]
  expect(buttons.map(b => b.text)).toEqual(['Cancel', 'Remove'])
  expect(buttons[1].style).toBe('destructive')
  expect(mockRemove).not.toHaveBeenCalled()
})

test('confirming removes, reloads, and toasts "<site> removed"', async () => {
  mockList.mockResolvedValueOnce([site()]).mockResolvedValue([])
  mockRemove.mockResolvedValue('removed')
  await open()
  await screen.findByText('shop.example')
  await confirmRemove('shop.example')
  expect(mockRemove).toHaveBeenCalledWith([mockMgr], 'shop.example')
  expect(mockToast).toHaveBeenCalledWith('shop.example removed', expect.anything())
  expect(await screen.findByText('No connected sites')).toBeTruthy()
  expect(mockList).toHaveBeenCalledTimes(2)
})

test('a partial result toasts the partial message and keeps the row after the reload', async () => {
  mockList.mockResolvedValue([site()])
  mockRemove.mockResolvedValue('partial')
  await open()
  await screen.findByText('shop.example')
  await confirmRemove('shop.example')
  expect(mockToast).toHaveBeenCalledWith('Some of shop.example’s access is still there. Try again.', expect.anything())
  expect(await screen.findByText('shop.example')).toBeTruthy()
  expect(mockList).toHaveBeenCalledTimes(2)
})

test('a failed result toasts the failed message', async () => {
  mockList.mockResolvedValue([site()])
  mockRemove.mockResolvedValue('failed')
  await open()
  await screen.findByText('shop.example')
  await confirmRemove('shop.example')
  expect(mockToast).toHaveBeenCalledWith('Couldn’t remove shop.example. Try again.', expect.anything())
})

test('a busy row shows a spinner and its Remove button is disabled until the removal ends', async () => {
  let finish: (r: string) => void = () => {}
  mockList.mockResolvedValue([site()])
  mockRemove.mockReturnValue(new Promise(res => (finish = res)))
  await open()
  await screen.findByText('shop.example')
  await confirmRemove('shop.example')
  const btn = screen.getByLabelText('Remove shop.example')
  expect(btn.props.accessibilityState).toEqual(expect.objectContaining({ disabled: true, busy: true }))
  expect(screen.UNSAFE_queryAllByType(require('react-native').ActivityIndicator)).toHaveLength(1)
  expect(screen.queryByText('Remove')).toBeNull()
  fireEvent.press(btn)
  expect(alertSpy).toHaveBeenCalledTimes(1)
  await act(async () => {
    finish('removed')
  })
  await waitFor(() =>
    expect(screen.getByLabelText('Remove shop.example').props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: false, busy: false })
    )
  )
  expect(screen.getByText('Remove')).toBeTruthy()
})

test('Settings has the row', () => {
  const fs = require('fs')
  const path = require('path')
  const settings = inlineEnglish(fs.readFileSync(path.join(__dirname, '../wallet-routes/settings.tsx'), 'utf8') as string)
  expect(settings).toContain('label="Connected sites"')
  // which section it sits under is the catalog's word now, not this file's
  expect(ROW_SECTION['Connected sites']).toBe('Account')
})

test('Settings search finds Connected sites', () => {
  expect(searchableSettings().some(s => s.label === 'Connected sites')).toBe(true)
})

test('copy is exported', () => {
  expect(CONNECTED_COPY.title).toBe('Connected sites')
})
