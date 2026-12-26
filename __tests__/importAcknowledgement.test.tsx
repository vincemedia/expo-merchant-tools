// Exercise the real import screen and restoreWallet orchestration. No secret may
// reach storage or a wallet build before the one-device acknowledgement.
import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'

const PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const ACK = 'I will not continue using this recovery phrase on any other device.'
const mockHasStoredIdentity = jest.fn()
const mockDecide = jest.fn()
const mockSweep = jest.fn()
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
  useWallet: () => ({ managers: { permissionsManager: {} }, selectedNetwork: 'test', walletBuilt: true }),
  getProfilesState: () => ({ active: 0, profiles: [] })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/profiles/profileStore', () => ({ updateProfile: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/profiles/discovery', () => ({ backupProbe: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/recovery/secret', () => ({
  classifyImportInput: (text: string) =>
    text.includes(' ')
      ? { kind: 'mnemonic', mnemonic: text, identityKey: 'test-identity' }
      : { kind: 'wif', wif: 'test-key', identityKey: 'test-identity' },
  secretFromShares: () => ({
    secret: { kind: 'mnemonic', mnemonic: PHRASE, identityKey: 'test-identity' }
  })
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/sweep', () => ({
  DEFAULT_SWEEP_PATHS: [],
  normalizeMnemonic: (s: string) => s.trim(),
  isWif: () => false,
  decideMnemonicImport: (...args: unknown[]) => mockDecide(...args),
  sweepMnemonic: (...args: unknown[]) => mockSweep(...args)
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/address', () => ({ wocConfigFor: () => ({ network: 'testnet' }) }))
jest.mock('@bsv/expo-wallet-toolbox/core/recovery/shareCollector', () => ({
  emptyShareCollection: { shares: [] },
  collectShare: (collection: { shares: string[] }, raw: string) => {
    const shares = [...collection.shares, raw]
    return {
      collection: { shares },
      event: shares.length === 2 ? { kind: 'complete', shareStrings: shares } : { kind: 'added' }
    }
  }
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  QRScanner: ({ onScan }: { onScan: (raw: string) => void }) => {
    const { Pressable, Text } = require('react-native')
    return (
      <Pressable onPress={() => onScan('test-share')}>
        <Text>Scan slice</Text>
      </Pressable>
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
  TransferTimeline: ({ reached, onSettled }: { reached: number; onSettled: () => void }) => {
    const { Pressable, Text } = require('react-native')
    return reached === 4 ? (
      <Pressable onPress={onSettled}>
        <Text>Finish restore</Text>
      </Pressable>
    ) : null
  }
}))

import { ImportWalletSheet } from '../src/restore/ImportWalletSheet'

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
  mockHasStoredIdentity.mockResolvedValue(false)
  mockDecide.mockReset().mockResolvedValue({ kind: 'restore' })
  mockDeps.setMnemonic.mockReset().mockResolvedValue(true)
  mockDeps.setRecoveredKey.mockReset().mockResolvedValue(true)
  mockDeps.getBackupRestore.mockReset().mockReturnValue({ phase: 'restored', verified: true })
  mockSweep.mockResolvedValue({ importedSatoshis: 999, feeSatoshis: 1, batches: [{ txid: 'test-tx' }], skipped: [] })
})

function untouched() {
  expect(mockDeps.setMnemonic).not.toHaveBeenCalled()
  expect(mockDeps.setRecoveredKey).not.toHaveBeenCalled()
  expect(mockDeps.buildWalletFromMnemonic).not.toHaveBeenCalled()
  expect(mockDeps.buildWalletFromRecoveredKey).not.toHaveBeenCalled()
  expect(mockSweep).not.toHaveBeenCalled()
}

async function open() {
  const props = { open: true, onOpenChange: jest.fn(), onDone: jest.fn() }
  render(<ImportWalletSheet {...props} />)
  await act(async () => {})
  return props
}

async function enter(text = PHRASE) {
  fireEvent.changeText(screen.getByLabelText('Recovery phrase or private key'), text)
  await act(async () => {
    fireEvent.press(screen.getByText('Continue'))
  })
}

async function acknowledge() {
  fireEvent.press(screen.getByRole('checkbox'))
  await act(async () => {
    fireEvent.press(screen.getByRole('button', { name: 'Restore wallet' }))
  })
}

test.each(['restore', 'empty'])('requires explicit acknowledgement even when the backup decision is %s', async kind => {
  mockDecide.mockResolvedValue({ kind })
  await open()
  await enter()
  expect(screen.getByText('Use this wallet on one device')).toBeTruthy()
  expect(screen.getByText(ACK)).toBeTruthy()
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  expect(screen.getByRole('button', { name: 'Restore wallet' })).toBeDisabled()
  fireEvent.press(screen.getByText('Restore wallet'))
  untouched()

  // Checking and then unchecking must close the gate again.
  fireEvent.press(screen.getByRole('checkbox'))
  expect(screen.getByRole('button', { name: 'Restore wallet' })).toBeEnabled()
  fireEvent.press(screen.getByRole('checkbox'))
  expect(screen.getByRole('button', { name: 'Restore wallet' })).toBeDisabled()
  untouched()

  await acknowledge()
  expect(mockDeps.setMnemonic).toHaveBeenCalledTimes(1)
  expect(mockDeps.buildWalletFromMnemonic).toHaveBeenCalledWith(PHRASE, { restoreFromBackup: true })
})

test('the restore-anyway path after a failed backup check also requires acknowledgement', async () => {
  mockDecide.mockRejectedValue(new Error('offline'))
  await open()
  await enter()
  await act(async () => {
    fireEvent.press(screen.getByText('These are my BSV Wallet words: restore that wallet anyway'))
  })
  expect(screen.getByText(ACK)).toBeTruthy()
  untouched()
  await acknowledge()
  expect(mockDeps.setMnemonic).toHaveBeenCalledTimes(1)
})

test.each(['Back', 'Cancel', 'Close'])(
  '%s saves nothing and a new attempt needs a fresh acknowledgement',
  async button => {
    const props = await open()
    await enter()
    fireEvent.press(screen.getByRole('checkbox'))
    fireEvent.press(screen.getByText(button))
    untouched()
    if (button !== 'Back') {
      expect(props.onOpenChange).toHaveBeenCalledWith(false)
      screen.rerender(<ImportWalletSheet {...props} open={false} />)
      await act(async () => {
        screen.rerender(<ImportWalletSheet {...props} />)
      })
    }
    await enter()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Restore wallet' })).toBeDisabled()
    untouched()
  }
)

test('a private key restore is gated too, with wording that does not assume words', async () => {
  await open()
  await enter('1'.repeat(64))
  expect(screen.getByText('I will not continue using this wallet on any other device.')).toBeTruthy()
  untouched()
  await acknowledge()
  expect(mockDeps.setRecoveredKey).toHaveBeenCalledWith('test-key')
})

test('joining key slices cannot save the recovered phrase before acknowledgement', async () => {
  await open()
  fireEvent.press(screen.getByText('Scan key slices'))
  fireEvent.press(screen.getByText('Scan slice'))
  await act(async () => {
    fireEvent.press(screen.getByText('Scan slice'))
  })
  expect(screen.getByText(ACK)).toBeTruthy()
  untouched()
  await acknowledge()
  expect(mockDeps.setMnemonic).toHaveBeenCalledWith(PHRASE)
  expect(mockDeps.attest).toHaveBeenCalledWith('test-identity', 'shares')
})

test('restore-then-sweep acknowledges after the preview and before either operation', async () => {
  mockDecide.mockResolvedValue({ kind: 'sweep', plan: sweepPlan })
  await open()
  await enter()
  await act(async () => {
    fireEvent.press(screen.getByText('Bring it in'))
  })
  expect(screen.getByText(ACK)).toBeTruthy()
  untouched()
  fireEvent.press(screen.getByRole('checkbox'))
  fireEvent.press(screen.getByText('Back'))
  expect(screen.getByText('Bring it in')).toBeTruthy()
  await act(async () => {
    fireEvent.press(screen.getByText('Bring it in'))
  })
  expect(screen.getByRole('checkbox')).not.toBeChecked()
  await acknowledge()
  expect(mockDeps.setMnemonic).toHaveBeenCalledTimes(1)
  expect(mockSweep).not.toHaveBeenCalled()
  await act(async () => {
    fireEvent.press(screen.getByText('Finish restore'))
  })
  expect(mockSweep).toHaveBeenCalledTimes(1)
})

test('a wallet already on this phone is still refused without restoring', async () => {
  mockHasStoredIdentity.mockResolvedValue(true)
  await open()
  await enter()
  expect(screen.queryByText('Use this wallet on one device')).toBeNull()
  expect(screen.getByText(/this phone already has a wallet/)).toBeTruthy()
  untouched()
})

test('leaving a restore-then-sweep preview cancels its pending check and discards its sweep', async () => {
  mockDecide.mockResolvedValue({ kind: 'sweep', plan: sweepPlan })
  await open()
  await enter()
  let finishCheck!: (exists: boolean) => void
  mockHasStoredIdentity.mockImplementationOnce(
    () =>
      new Promise<boolean>(resolve => {
        finishCheck = resolve
      })
  )
  fireEvent.press(screen.getByText('Bring it in'))
  fireEvent.press(screen.getByText('Back'))
  await act(async () => {
    finishCheck(false)
  })
  expect(screen.queryByText('Use this wallet on one device')).toBeNull()
  untouched()

  await enter('1'.repeat(64))
  await acknowledge()
  await act(async () => {
    fireEvent.press(screen.getByText('Finish restore'))
  })
  expect(screen.getByText('Your wallet is back')).toBeTruthy()
  expect(mockSweep).not.toHaveBeenCalled()
})

test('a sweep into an existing wallet does not ask about restoring the source phrase', async () => {
  mockHasStoredIdentity.mockResolvedValue(true)
  mockDecide.mockResolvedValue({ kind: 'sweep', plan: sweepPlan })
  await open()
  await enter()
  await act(async () => {
    fireEvent.press(screen.getByText('Bring it in'))
  })
  expect(screen.queryByText('Use this wallet on one device')).toBeNull()
  expect(mockDeps.setMnemonic).not.toHaveBeenCalled()
  expect(mockSweep).toHaveBeenCalledTimes(1)
})

test('retrying a failed history restore keeps the acknowledgement for that same attempt', async () => {
  mockDeps.getBackupRestore.mockReturnValueOnce({ phase: 'failed' })
  await open()
  await enter()
  await acknowledge()
  expect(screen.getByText('History not restored')).toBeTruthy()
  await act(async () => {
    fireEvent.press(screen.getByText('Try again'))
  })
  await waitFor(() => expect(mockDeps.buildWalletFromMnemonic).toHaveBeenCalledTimes(2))
  expect(screen.queryByRole('checkbox')).toBeNull()
})
