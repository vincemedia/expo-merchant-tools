// Import's QR scanner reads key slices and a WIF (src/restore/ImportWalletSheet.tsx).
// A scanned WIF is previewed and swept into the wallet that's here, and the key
// is never stored. A code that is neither stays a failed slice. Pasting a WIF
// still works. With no wallet, slices still restore.
import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'

const PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const WIF = 'KwDiBf89QgGbjEhKnhXJuH7LrciVrZi3qYjgd9M7rFU73sVHnoWn'
const mockHasStoredIdentity = jest.fn()
const mockPlanWifSweep = jest.fn()
const mockSweepWif = jest.fn()
const mockParseWif = jest.fn()
const mockScanned = { next: '' }
const mockFromShares = jest.fn()
const mockDeps = {
  setMnemonic: jest.fn(),
  setRecoveredKey: jest.fn(),
  deleteMnemonic: jest.fn(),
  deleteRecoveredKey: jest.fn(),
  buildWalletFromMnemonic: jest.fn(),
  buildWalletFromRecoveredKey: jest.fn(),
  rebuildWallet: jest.fn(),
  isWalletBuilt: () => false,
  hasStoredIdentity: mockHasStoredIdentity,
  getBackupRestore: jest.fn(),
  attest: jest.fn()
}

jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useRecoveryDeps: () => mockDeps,
  useLocalStorage: () => ({ hasStoredIdentity: mockHasStoredIdentity }),
  useWallet: () => ({
    managers: { permissionsManager: {} },
    selectedNetwork: 'test',
    walletBuilt: true,
    storage: { getKeyValue: jest.fn().mockResolvedValue(undefined) }
  }),
  getProfilesState: () => ({ active: 0, profiles: [] })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/profiles/profileStore', () => ({ updateProfile: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/profiles/discovery', () => ({ backupProbe: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/recovery/secret', () => ({
  classifyImportInput: (text: string) =>
    text.includes(' ')
      ? { kind: 'mnemonic', mnemonic: text, identityKey: 'test-identity' }
      : { kind: 'wif', wif: 'test-key', identityKey: 'test-identity' },
  secretFromShares: (shares: string[]) => mockFromShares(shares)
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/sweep', () => ({
  DEFAULT_SWEEP_PATHS: [],
  normalizeMnemonic: (s: string) => s.trim(),
  isWif: (t: string) => t.trim() === WIF,
  parseWif: (...args: unknown[]) => mockParseWif(...args),
  planWifSweep: (...args: unknown[]) => mockPlanWifSweep(...args),
  sweepWif: (...args: unknown[]) => mockSweepWif(...args),
  decideMnemonicImport: jest.fn().mockResolvedValue({ kind: 'restore' }),
  sweepMnemonic: jest.fn()
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/address', () => ({ wocConfigFor: () => ({ network: 'testnet' }) }))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  QRScanner: ({
    onScan,
    hintText,
    onClose
  }: {
    onScan: (raw: string) => void
    hintText: string
    onClose: () => void
  }) => {
    const { Pressable, Text } = require('react-native')
    return (
      <>
        <Text>{hintText}</Text>
        <Pressable onPress={() => onScan(mockScanned.next)}>
          <Text>Scan code</Text>
        </Pressable>
        <Pressable onPress={onClose}>
          <Text>Close scanner</Text>
        </Pressable>
      </>
    )
  }
}))
jest.mock('@bsv/sdk', () => ({ Hash: {}, Utils: {} }))
jest.mock('expo-image', () => ({ Image: require('react-native').View }))
jest.mock('../src/state/prefs', () => ({ usePrefs: () => ({}) }))
jest.mock('../src/state/denomination', () => ({ inSats: () => true }))
jest.mock('../src/theme', () => ({
  font: () => ({}),
  radii: { '2xl': 16 },
  usePalette: () => new Proxy({}, { get: () => '#000000' }),
  CHROME_SCALE: 1.3,
  useLargeText: () => false
}))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({
    open,
    onBack,
    onOpenChange,
    children
  }: {
    open: boolean
    onBack?: () => void
    onOpenChange: (open: boolean) => void
    children: React.ReactNode
  }) => {
    const { View, Pressable, Text } = require('react-native')
    return open ? (
      <View>
        {onBack && (
          <Pressable onPress={onBack}>
            <Text>Back</Text>
          </Pressable>
        )}
        <Pressable onPress={() => onOpenChange(false)}>
          <Text>Close</Text>
        </Pressable>
        {children}
      </View>
    ) : null
  }
}))
jest.mock('../src/ui/GlassButton', () => ({
  GlassButton: ({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) => {
    const { Pressable, Text } = require('react-native')
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
        disabled={disabled}
        onPress={onPress}
      >
        <Text>{label}</Text>
      </Pressable>
    )
  }
}))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: require('react-native').Text }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: require('react-native').TextInput }))
jest.mock('../src/ui/Spinner', () => ({ Spinner: () => null }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/Avatar', () => ({ Avatar: () => null }))
jest.mock('../src/ui/Confetti', () => ({ ConfettiBurst: () => null }))
jest.mock('../src/art/SlicePuzzle', () => ({ SlicePuzzle: () => null }))
jest.mock('../src/ui/motion', () => ({ enter: () => ({}), useReducedMotion: () => true }))
jest.mock('../src/restore/TransferTimeline', () => ({
  TransferTimeline: () => null
}))

import { ImportWalletSheet } from '../src/restore/ImportWalletSheet'
import { showToast } from '../src/ui/Toast'

const ONE = '1A2b3C.4D5e6F.2.ab12cd34.K7Q3MF'
const TWO = '7G8h9J.1K2m3N.2.ab12cd34.K7Q3MF'

const sweepPlan = {
  paths: [],
  inputs: [{}],
  skipped: [],
  batchCount: 1,
  totalSatoshis: 1000,
  estimatedFeeSatoshis: 1,
  estimatedImportSatoshis: 999
}

beforeEach(() => {
  jest.clearAllMocks()
  mockHasStoredIdentity.mockResolvedValue(true)
  mockFromShares.mockReturnValue({ secret: { kind: 'mnemonic', mnemonic: PHRASE, identityKey: 'test-identity' } })
  mockParseWif.mockReturnValue({ network: 'testnet' })
  mockPlanWifSweep.mockResolvedValue(sweepPlan)
  mockSweepWif.mockResolvedValue({ importedSatoshis: 999, feeSatoshis: 1, batches: [{ txid: 'test-tx' }], skipped: [] })
  mockDeps.getBackupRestore.mockReturnValue({ phase: 'restored', verified: true })
})

async function openImport() {
  render(<ImportWalletSheet open onOpenChange={jest.fn()} onDone={jest.fn()} />)
  await act(async () => {})
}

function scan(raw: string) {
  mockScanned.next = raw
  fireEvent.press(screen.getByText('Scan code'))
}

function nothingStored() {
  expect(mockDeps.setMnemonic).not.toHaveBeenCalled()
  expect(mockDeps.setRecoveredKey).not.toHaveBeenCalled()
  expect(mockDeps.buildWalletFromMnemonic).not.toHaveBeenCalled()
  expect(mockDeps.buildWalletFromRecoveredKey).not.toHaveBeenCalled()
}

test('with a wallet here, scanning a WIF previews the sweep and does not keep the key', async () => {
  await openImport()
  await waitFor(() => expect(screen.getByText('Scan a QR code')).toBeTruthy())
  fireEvent.press(screen.getByText('Scan a QR code'))
  expect(screen.getByText('Scan the QR code of a private key from another wallet.')).toBeTruthy()
  scan(` ${WIF}\n`)
  await waitFor(() => expect(screen.getByText('Bring it in')).toBeTruthy())
  expect(screen.queryByText('Scan code')).toBeNull()
  expect(screen.getByText(/This key is from another wallet/)).toBeTruthy()
  expect(mockPlanWifSweep).toHaveBeenCalledWith(expect.objectContaining({ wif: WIF }))
  nothingStored()
  expect(mockSweepWif).not.toHaveBeenCalled()
})

test('confirming a scanned WIF sweep spends into the wallet and does not store the key', async () => {
  await openImport()
  await waitFor(() => expect(screen.getByText('Scan a QR code')).toBeTruthy())
  fireEvent.press(screen.getByText('Scan a QR code'))
  scan(WIF)
  await waitFor(() => expect(screen.getByText('Bring it in')).toBeTruthy())
  fireEvent.press(screen.getByText('Bring it in'))
  await waitFor(() => expect(mockSweepWif).toHaveBeenCalledWith(expect.objectContaining({ wif: WIF })))
  nothingStored()
})

test('with a wallet here, a key slice is refused and a code that is neither stays on the scanner', async () => {
  await openImport()
  await waitFor(() => expect(screen.getByText('Scan a QR code')).toBeTruthy())
  fireEvent.press(screen.getByText('Scan a QR code'))
  scan(ONE)
  expect(showToast).toHaveBeenCalledWith(
    'That is a key slice, and this phone already has a wallet. A slice never replaces it. To restore from your slices, back this wallet up, then forget it in Settings › Forget wallet.',
    { type: 'error' }
  )
  scan('not-a-wif')
  expect(showToast).toHaveBeenCalledWith('That isn’t a key slice.', { type: 'error' })
  expect(screen.getByText('Scan code')).toBeTruthy()
  expect(mockPlanWifSweep).not.toHaveBeenCalled()
  expect(mockFromShares).not.toHaveBeenCalled()
  nothingStored()
})

test('scanning a WIF with no wallet asks for a wallet first', async () => {
  mockHasStoredIdentity.mockResolvedValue(false)
  await openImport()
  fireEvent.press(screen.getByText('Scan key slices'))
  expect(screen.getByText(/Scan a key slice or a private key QR code/)).toBeTruthy()
  scan(WIF)
  await waitFor(() => expect(screen.getByText(/Make a wallet first/)).toBeTruthy())
  expect(mockPlanWifSweep).not.toHaveBeenCalled()
  nothingStored()
})

test('with no wallet, the slice scanner still collects slices and rejects a code that is not a slice', async () => {
  mockHasStoredIdentity.mockResolvedValue(false)
  await openImport()
  fireEvent.press(screen.getByText('Scan key slices'))
  scan('not-a-slice')
  expect(showToast).toHaveBeenCalledWith('That isn’t a key slice.', { type: 'error' })
  expect(mockPlanWifSweep).not.toHaveBeenCalled()
  scan(ONE)
  expect(screen.getByText(/Slice 1 of 2 scanned/)).toBeTruthy()
  mockScanned.next = TWO
  await act(async () => {
    fireEvent.press(screen.getByText('Scan code'))
  })
  expect(mockFromShares).toHaveBeenCalledWith(['1A2b3C.4D5e6F.2.ab12cd34', '7G8h9J.1K2m3N.2.ab12cd34'])
  expect(screen.getByText('Use this wallet on one device')).toBeTruthy()
})

test('pasting a WIF still previews the sweep when a wallet is here', async () => {
  await openImport()
  fireEvent.changeText(screen.getByLabelText('Recovery phrase or private key'), WIF)
  fireEvent.press(screen.getByText('Continue'))
  await waitFor(() => expect(screen.getByText('Bring it in')).toBeTruthy())
  expect(mockPlanWifSweep).toHaveBeenCalledWith(expect.objectContaining({ wif: WIF }))
  nothingStored()
})
