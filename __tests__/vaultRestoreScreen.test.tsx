import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'

const mockReplace = jest.fn()
const mockRestore = {
  pin: '',
  setPin: jest.fn(),
  pinOk: true,
  phase: null as string | null,
  busy: false,
  error: null as string | null,
  view: null as unknown,
  restoreWithKey: jest.fn(async (_g?: string) => ({ conflict: false })),
  restoreFromTxids: jest.fn(async (_t: string, _g?: string) => ({ conflict: false })),
  forgetSetup: jest.fn(async () => true)
}
const mockScan = {
  ready: true,
  state: { phase: 'idle' } as unknown,
  scan: jest.fn(),
  restoreFromTxids: jest.fn(),
  forgetKept: jest.fn(async () => {}),
  txidError: null,
  scanning: false
}
let mockEnabled = true
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let mockViewProps: Record<string, any> = {}

jest.mock('expo-router', () => ({
  Redirect: ({ href }: { href: string }) => {
    const { Text } = require('react-native')
    return <Text>{`redirect:${href}`}</Text>
  },
  useRouter: () => ({ back: jest.fn(), replace: (...a: unknown[]) => mockReplace(...a), push: jest.fn() })
}))
// back to the Home on the stack, not a second one (src/nav/home.tsx)
jest.mock('../src/nav/home', () => ({
  HomeRedirect: () => {
    const { Text } = require('react-native')
    return <Text>home-redirect</Text>
  }
}))
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 })
}))
jest.mock('../src/theme', () => ({ font: () => ({}), usePalette: () => new Proxy({}, { get: () => '#000000' }) }))
jest.mock('../src/ui/PageHeader', () => ({
  PageHeader: ({ title }: { title: string }) => {
    const { Text } = require('react-native')
    return <Text>{title}</Text>
  }
}))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: require('react-native').Text }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: require('react-native').TextInput }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/BottomSheet', () => {
  const { View } = require('react-native')
  return {
    BottomSheet: ({ open, title, children }: { open: boolean; title?: string; children: React.ReactNode }) => {
      const { Text } = require('react-native')
      return open ? (
        <View testID="pin-sheet">
          <Text>{title}</Text>
          {children}
        </View>
      ) : null
    }
  }
})
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable, Text } = require('react-native')
  return {
    GlassButton: ({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) => (
      <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
})
jest.mock('../src/vault/ScanResultView', () => {
  const { Pressable, Text, View } = require('react-native')
  return {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ScanResultView: (props: any) => {
      mockViewProps = props
      const { view, groupAction } = props as {
        view: { title: string; groups: { id: string; amount: string }[] }
        groupAction: { label: string; onPress: (g: unknown) => void }
      }
      return (
        <View>
          <Text>{view.title}</Text>
          {view.groups.map(g => (
            <Pressable key={g.id} onPress={() => groupAction.onPress(g)}>
              <Text>{`${groupAction.label} ${g.amount}`}</Text>
            </Pressable>
          ))}
        </View>
      )
    }
  }
})
jest.mock('../src/vault/useVaultScan', () => ({ useVaultScan: () => mockScan }))
jest.mock('../src/vault/useVaultRestore', () => ({
  useVaultRestore: (opts: { onRestored?: (r: { found: number }) => void }) => {
    ;(mockRestore as unknown as { opts: unknown }).opts = opts
    return mockRestore
  }
}))
jest.mock('@bsv/expo-wallet-toolbox', () => ({ isVaultEnabled: () => mockEnabled }))

// eslint-disable-next-line import/first
import { showToast } from '../src/ui/Toast'
// eslint-disable-next-line import/first
import VaultRestore from '../wallet-routes/vault/restore'

beforeEach(() => {
  jest.clearAllMocks()
  mockEnabled = true
  mockViewProps = {}
  mockRestore.view = null
  mockRestore.error = null
  mockRestore.pin = ''
  mockRestore.phase = null
  mockRestore.busy = false
  mockScan.state = { phase: 'idle' }
})

test('is off when the Vault is not released', () => {
  mockEnabled = false
  render(<VaultRestore />)
  expect(screen.getByText('home-redirect')).toBeTruthy()
})

test('offers the key restore only, and asks for the PIN before the tap', async () => {
  render(<VaultRestore />)
  expect(screen.getByText('Restore with a key')).toBeTruthy()
  expect(screen.queryByText('Restore without a key')).toBeNull()
  expect(screen.queryByTestId('pin-sheet')).toBeNull()
  fireEvent.press(screen.getByText('Restore with a key'))
  expect(screen.getByTestId('pin-sheet')).toBeTruthy()
  fireEvent.press(screen.getByText('Continue'))
  expect(mockRestore.restoreWithKey).toHaveBeenCalledWith(undefined)
  await waitFor(() => expect(screen.queryByTestId('pin-sheet')).toBeNull())
})

test('the screen does not scan when it opens: a tap starts the scan, with a warning that it is slow', () => {
  render(<VaultRestore />)
  expect(mockScan.scan).not.toHaveBeenCalled()
  expect(screen.getByText(/can take several minutes/)).toBeTruthy()
  fireEvent.press(screen.getByText('Scan the blockchain for deposits'))
  expect(mockScan.scan).toHaveBeenCalledTimes(1)
})

test('a running scan shows how far it is', () => {
  mockScan.state = { phase: 'scanning', progress: { checked: 5, fraction: 0.25 } }
  render(<VaultRestore />)
  expect(screen.getByText('Checked 5 places · 25%')).toBeTruthy()
})

test('a kept scan result shows with its date and a new scan on offer', () => {
  mockScan.state = {
    phase: 'done',
    kept: true,
    at: '2026-12-01T10:00:00.000Z',
    view: { kind: 'needs-key', title: 'Vault found', groups: [] }
  }
  render(<VaultRestore />)
  expect(mockScan.scan).not.toHaveBeenCalled()
  expect(screen.getByText(/^Last scan: /)).toBeTruthy()
  fireEvent.press(screen.getByText('Scan again'))
  expect(mockScan.scan).toHaveBeenCalledTimes(1)
})

test('the scan result shows before any tap', () => {
  mockScan.state = { phase: 'done', view: { kind: 'needs-key', title: 'Vault found', groups: [] } }
  render(<VaultRestore />)
  expect(screen.getByText('Vault found')).toBeTruthy()
  expect(mockRestore.restoreWithKey).not.toHaveBeenCalled()
})

test('a group from the untapped report is restored with no group id', async () => {
  mockScan.state = {
    phase: 'done',
    view: { kind: 'needs-key', title: 'Vault found', groups: [{ id: 'a:1', amount: '0.001 BSV' }] }
  }
  mockRestore.view = null
  render(<VaultRestore />)
  fireEvent.press(screen.getByText('Use this one 0.001 BSV'))
  fireEvent.press(screen.getByText('Continue'))
  expect(mockRestore.restoreWithKey).toHaveBeenCalledWith(undefined)
  await waitFor(() => expect(screen.queryByTestId('pin-sheet')).toBeNull())
})

test('a conflict lists the vaults; choosing one asks for the key again and restores that vault', async () => {
  mockRestore.view = {
    kind: 'conflict',
    title: 'More than one vault fits this wallet',
    groups: [
      { id: 'a:1', amount: '0.001 BSV' },
      { id: 'b:2', amount: '0.5 BSV' }
    ]
  }
  render(<VaultRestore />)
  expect(screen.getByText('More than one vault fits this wallet')).toBeTruthy()
  fireEvent.press(screen.getByText('Use this one 0.5 BSV'))
  expect(screen.getByTestId('pin-sheet')).toBeTruthy()
  fireEvent.press(screen.getByText('Continue'))
  expect(mockRestore.restoreWithKey).toHaveBeenCalledWith('b:2')
  await waitFor(() => expect(screen.queryByTestId('pin-sheet')).toBeNull())
})

test('after a restore it goes back to the Vault page', () => {
  render(<VaultRestore />)
  ;(mockRestore as unknown as { opts: { onRestored: (r: { found: number }) => void } }).opts.onRestored({ found: 2 })
  expect(mockReplace).toHaveBeenCalledWith('/vault')
})

test('forget asks first, in plain words, and only then forgets', async () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
    buttons?.find(b => b.text === 'Forget')?.onPress?.()
  })
  render(<VaultRestore />)
  fireEvent.press(screen.getByText('Forget this setup on this phone'))
  expect(alert).toHaveBeenCalledWith(
    'Forget this setup on this phone',
    'This removes the vault from this phone only. Your funds stay on the blockchain and a new scan finds them.',
    expect.any(Array)
  )
  await waitFor(() => expect(mockRestore.forgetSetup).toHaveBeenCalled())
  // the vault left this phone: the scan report from before it is dropped
  await waitFor(() => expect(mockScan.forgetKept).toHaveBeenCalled())
})

test('a cancelled forget changes nothing', () => {
  jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
    buttons?.find(b => b.style === 'cancel')?.onPress?.()
  })
  render(<VaultRestore />)
  fireEvent.press(screen.getByText('Forget this setup on this phone'))
  expect(mockRestore.forgetSetup).not.toHaveBeenCalled()
})

test('tells the person to touch the key while the key is being checked', () => {
  render(<VaultRestore />)
  fireEvent.press(screen.getByText('Restore with a key'))
  mockRestore.busy = true
  mockRestore.phase = 'challenging'
  screen.rerender(<VaultRestore />)
  expect(screen.getByText('Touch the gold contact on your key when it blinks.')).toBeTruthy()
  mockRestore.phase = 'connecting'
  screen.rerender(<VaultRestore />)
  expect(screen.getByText('Hold your key to the phone.')).toBeTruthy()
})

test('a restore started after a scan shows the restore result, not the old scan card', () => {
  mockScan.state = { phase: 'done', view: { kind: 'empty', title: 'Old scan result', groups: [] } }
  mockRestore.view = { kind: 'conflict', title: 'Fresh restore result', groups: [] }
  render(<VaultRestore />)
  // nothing on this screen has run a scan yet: the restore result wins
  expect(screen.getByText('Fresh restore result')).toBeTruthy()
  expect(screen.queryByText('Old scan result')).toBeNull()
})

test('transaction IDs open the PIN sheet and restore with the tap', async () => {
  mockScan.state = { phase: 'done', view: { kind: 'needs-key', title: 'Vault found', groups: [] } }
  render(<VaultRestore />)
  act(() => mockViewProps.onRestoreTxids('a'.repeat(64)))
  expect(screen.getByTestId('pin-sheet')).toBeTruthy()
  expect(screen.getAllByText('Restore from these IDs').length).toBeGreaterThan(0)
  fireEvent.press(screen.getByText('Continue'))
  expect(mockRestore.restoreFromTxids).toHaveBeenCalledWith('a'.repeat(64), undefined)
  expect(mockRestore.restoreWithKey).not.toHaveBeenCalled()
  await waitFor(() => expect(screen.queryByTestId('pin-sheet')).toBeNull())
})

test('text that is not transaction IDs is refused before the sheet opens', () => {
  mockScan.state = { phase: 'done', view: { kind: 'needs-key', title: 'Vault found', groups: [] } }
  render(<VaultRestore />)
  act(() => mockViewProps.onRestoreTxids('nope'))
  expect(screen.queryByTestId('pin-sheet')).toBeNull()
  expect(mockViewProps.txidError).toBe('1 of those is not a transaction ID. An ID has 64 letters and numbers.')
})

test('a restore that only checked the key says so', () => {
  render(<VaultRestore />)
  ;(mockRestore as unknown as { opts: { onRestored: (r: { found: number }) => void } }).opts.onRestored({ found: 0 })
  expect(showToast).toHaveBeenCalledWith('Key checked. Your vault is ready.', { type: 'success' })
  expect(mockReplace).toHaveBeenCalledWith('/vault')
})

test('a key restore shows how far its scan is, with the warning that it is slow', () => {
  render(<VaultRestore />)
  fireEvent.press(screen.getByText('Restore with a key'))
  mockRestore.busy = true
  mockRestore.phase = 'scanning'
  ;(mockRestore as unknown as { progress: unknown }).progress = { checked: 8, fraction: 0.4 }
  screen.rerender(<VaultRestore />)
  try {
    expect(screen.getByText('Checked 8 places · 40%')).toBeTruthy()
    // once in the sheet, next to the bar (the page under it has its own line for its scan button)
    expect(screen.getAllByText(/can take several minutes/).length).toBeGreaterThan(0)
  } finally {
    mockRestore.busy = false
    mockRestore.phase = null
    ;(mockRestore as unknown as { progress: unknown }).progress = null
  }
})

