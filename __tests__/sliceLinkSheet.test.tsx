// A key slice's QR code scanned with the phone's own camera (bsv-wallet://s/<slice>, src/restore/sliceLink.ts):
// the import sheet opens with that slice already collected, and a second slice, scanned in the app or pasted, in
// its new link form or bare as printed before links, makes the wallet. A wallet on the phone is never replaced.
import React from 'react'
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native'

const PHRASE = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'
const mockHasStoredIdentity = jest.fn()
const mockDecide = jest.fn()
const mockSweep = jest.fn()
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
  secretFromShares: (shares: string[]) => mockFromShares(shares)
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/sweep', () => ({
  DEFAULT_SWEEP_PATHS: [],
  normalizeMnemonic: (s: string) => s.trim(),
  isWif: () => false,
  decideMnemonicImport: (...args: unknown[]) => mockDecide(...args),
  sweepMnemonic: (...args: unknown[]) => mockSweep(...args)
}))
jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/address', () => ({ wocConfigFor: () => ({ network: 'testnet' }) }))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  QRScanner: ({ onScan, hintText }: { onScan: (raw: string) => void; hintText: string }) => {
    const { Pressable, Text } = require('react-native')
    return (
      <>
        <Text>{hintText}</Text>
        <Pressable onPress={() => onScan(mockScanned.next)}>
          <Text>Scan slice</Text>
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
import { showToast } from '../src/ui/Toast'
import { redirectSystemPath } from '../wallet-routes/+native-intent'
import { hasPendingSlice, resetPendingSlice, setPendingSlice, sliceLink } from '../src/restore/sliceLink'
import { useRefuseSliceLink } from '../src/restore/useSliceLink'

jest.mock('../src/links/linkDomain', () => ({ LINK_DOMAIN: '' }))

// format-valid slices of one print (the core checks the maths; here only the collecting is under test)
const ONE = '1A2b3C.4D5e6F.2.ab12cd34.K7Q3MF'
const TWO = '7G8h9J.1K2m3N.2.ab12cd34.K7Q3MF'
const OLD_ONE = '1A2b3C.4D5e6F.2.ab12cd34'
const OLD_TWO = '7G8h9J.1K2m3N.2.ab12cd34'
const OTHER_PRINT = '7G8h9J.1K2m3N.2.ab12cd34.ZZZZZZ'

beforeEach(() => {
  jest.clearAllMocks()
  resetPendingSlice()
  mockHasStoredIdentity.mockResolvedValue(false)
  mockFromShares.mockReturnValue({ secret: { kind: 'mnemonic', mnemonic: PHRASE, identityKey: 'test-identity' } })
})

async function openFromLink(link = sliceLink(ONE)) {
  // the OS hands the link over; Home then sends a phone with no wallet to the import sheet
  expect(redirectSystemPath({ path: link, initial: true })).toBe('/')
  render(<ImportWalletSheet open onOpenChange={jest.fn()} onDone={jest.fn()} />)
  await act(async () => {})
}

const restoreAsked = () => screen.queryByText('Use this wallet on one device')

test('the link lands on slice collection with that slice already collected', async () => {
  await openFromLink()
  expect(screen.getByText(/Slice 1 of 2 scanned\. Scan another\./)).toBeTruthy()
  expect(hasPendingSlice()).toBe(false)
  expect(restoreAsked()).toBeNull()
})

test('a second slice scanned in the app as a link completes it, and the restore still asks first', async () => {
  await openFromLink()
  mockScanned.next = sliceLink(TWO)
  await act(async () => {
    fireEvent.press(screen.getByText('Scan slice'))
  })
  expect(mockFromShares).toHaveBeenCalledWith(['1A2b3C.4D5e6F.2.ab12cd34', '7G8h9J.1K2m3N.2.ab12cd34'])
  expect(restoreAsked()).toBeTruthy()
  expect(mockDeps.setMnemonic).not.toHaveBeenCalled()
})

test('slices printed before links (bare, no Print ID) still restore through the in-app scanner', async () => {
  render(<ImportWalletSheet open onOpenChange={jest.fn()} onDone={jest.fn()} />)
  await act(async () => {})
  fireEvent.press(screen.getByText('Scan key slices'))
  for (const old of [OLD_ONE, OLD_TWO]) {
    mockScanned.next = old
    await act(async () => {
      fireEvent.press(screen.getByText('Scan slice'))
    })
  }
  expect(mockFromShares).toHaveBeenCalledWith([OLD_ONE, OLD_TWO])
  expect(restoreAsked()).toBeTruthy()
})

test('the same slice scanned again in the app, as its link or bare, is a duplicate, not a second slice', async () => {
  await openFromLink()
  mockScanned.next = ONE
  await act(async () => {
    fireEvent.press(screen.getByText('Scan slice'))
  })
  expect(showToast).toHaveBeenCalledWith('You’ve scanned that slice already. Scan another one.', { type: 'error' })
  expect(restoreAsked()).toBeNull()
})

test('a slice of another print is told apart by its Print ID', async () => {
  await openFromLink()
  mockScanned.next = sliceLink(OTHER_PRINT)
  await act(async () => {
    fireEvent.press(screen.getByText('Scan slice'))
  })
  expect(showToast).toHaveBeenCalledWith(expect.stringMatching(/different prints/), { type: 'error' })
  expect(restoreAsked()).toBeNull()
})

test('with a wallet on the phone the link is refused and the slice is not kept', async () => {
  mockHasStoredIdentity.mockResolvedValue(true)
  await openFromLink()
  expect(screen.getByText(/Import never replaces a wallet/)).toBeTruthy()
  expect(screen.queryByText('Scan slice')).toBeNull()
  expect(hasPendingSlice()).toBe(false)
  expect(mockFromShares).not.toHaveBeenCalled()
})

test('a slice link that arrives mid-restore does not pull the person off it, and is not kept', async () => {
  await openFromLink()
  mockScanned.next = sliceLink(TWO)
  await act(async () => {
    fireEvent.press(screen.getByText('Scan slice'))
  })
  expect(restoreAsked()).toBeTruthy()
  await act(async () => {
    setPendingSlice(OTHER_PRINT)
  })
  expect(restoreAsked()).toBeTruthy()
  expect(hasPendingSlice()).toBe(false)
  expect(showToast).not.toHaveBeenCalled()
})

describe('Home, where the link first lands', () => {
  test('with a wallet: says no, and drops the slice', () => {
    setPendingSlice(ONE)
    renderHook(() => useRefuseSliceLink(true))
    expect(showToast).toHaveBeenCalledWith(expect.stringMatching(/A slice never replaces it/), { type: 'error' })
    expect(hasPendingSlice()).toBe(false)
  })

  test('with no wallet: leaves the slice for the import sheet', () => {
    setPendingSlice(ONE)
    renderHook(() => useRefuseSliceLink(false))
    expect(showToast).not.toHaveBeenCalled()
    expect(hasPendingSlice()).toBe(true)
  })
})

describe('the paste field', () => {
  async function paste(text: string) {
    render(<ImportWalletSheet open onOpenChange={jest.fn()} onDone={jest.fn()} />)
    await act(async () => {})
    fireEvent.changeText(screen.getByLabelText('Recovery phrase or private key'), text)
    await act(async () => {
      fireEvent.press(screen.getByText('Continue'))
    })
  }

  test('takes two slices, one bare and one a link', async () => {
    await paste(`${TWO}\n${sliceLink(ONE)}`)
    expect(mockFromShares).toHaveBeenCalledWith([OLD_TWO, OLD_ONE])
    expect(restoreAsked()).toBeTruthy()
  })

  test('takes two slices printed before links', async () => {
    await paste(`${OLD_ONE} ${OLD_TWO}`)
    expect(mockFromShares).toHaveBeenCalledWith([OLD_ONE, OLD_TWO])
    expect(restoreAsked()).toBeTruthy()
  })

  test('takes one slice, then opens the scanner for the next', async () => {
    await paste(ONE)
    expect(screen.getByText(/Slice 1 of 2 scanned/)).toBeTruthy()
  })

  test('refuses slices with a wallet on the phone', async () => {
    mockHasStoredIdentity.mockResolvedValue(true)
    await paste(`${ONE} ${TWO}`)
    expect(screen.getByText(/Import never replaces a wallet/)).toBeTruthy()
    expect(mockFromShares).not.toHaveBeenCalled()
  })
})
