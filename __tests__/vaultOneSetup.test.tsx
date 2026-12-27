// One vault per wallet: which page Vault shows, and the one set-up both kinds start from.
import React from 'react'
import { Alert } from 'react-native'
import { fireEvent, render, screen } from '@testing-library/react-native'

const mockPush = jest.fn()
let mockEnrolled: boolean | null = false
let mockProfile = 0
let mockPqc = { stored: { kind: 'none' } as { kind: string } | null, offered: true, holds: false }
let mockWizard: Record<string, unknown> | null = null

jest.mock('expo-router', () => ({
  Redirect: ({ href }: { href: string }) => {
    const { Text } = require('react-native')
    return <Text>{`redirect:${href}`}</Text>
  },
  useRouter: () => ({ push: (...a: unknown[]) => mockPush(...a), back: jest.fn(), replace: jest.fn() })
}))
jest.mock('../src/nav/home', () => ({ HomeRedirect: () => null }))
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 })
}))
jest.mock('@bsv/expo-wallet-toolbox', () => ({
  isVaultEnabled: () => true,
  useWallet: () => ({ activeProfile: mockProfile }),
  VAULT_PQC_ACTION_LABEL: 'vault-pqc'
}))
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  useVaultBalance: () => ({ balance: 5 }),
  EnrollWizard: (props: Record<string, unknown>) => {
    mockWizard = props
    const { Text } = require('react-native')
    return <Text>wizard</Text>
  }
}))
jest.mock('@bsv/expo-wallet-toolbox/ui/components/vault/EnrollWizard', () => ({
  EnrollWizard: (props: Record<string, unknown>) => {
    mockWizard = props
    const { Text } = require('react-native')
    return <Text>wizard</Text>
  }
}))
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({
  __esModule: true,
  default: { t: (k: string) => k }
}))
jest.mock('../src/i18n', () => ({ useAppT: () => (k: string) => k, appT: (k: string) => k }))
jest.mock('../src/theme', () => ({ font: () => ({}), usePalette: () => new Proxy({}, { get: () => '#000000' }) }))
jest.mock('../src/ui/PageHeader', () => ({
  PageHeader: ({ title, onBack }: { title: string; onBack?: () => void }) => {
    const { Text } = require('react-native')
    return (
      <>
        <Text>{title}</Text>
        <Text onPress={onBack}>header-back</Text>
      </>
    )
  }
}))
jest.mock('../src/ui/BalancedText', () => ({ BalancedText: require('react-native').Text }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('../src/ui/ColumnEdges', () => ({ ColumnEdges: () => null }))
jest.mock('../src/ui/ViewInfo', () => ({ ViewInfo: () => null }))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, title, children }: { open: boolean; title?: string; children: React.ReactNode }) => {
    const { Text, View } = require('react-native')
    return open ? (
      <View testID="sheet">
        <Text>{`sheet:${title}`}</Text>
        {children}
      </View>
    ) : null
  }
}))
jest.mock('../src/ui/GlassButton', () => ({
  GlassButton: ({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) => {
    const { Pressable, Text } = require('react-native')
    return (
      <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
}))
jest.mock('../src/ui/motion', () => ({ coinBob: {}, useReducedMotion: () => true }))
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: { View: require('react-native').View } }))
jest.mock('../src/vault/HardwareKeyArt', () => ({ HardwareKeyArt: () => null }))
jest.mock('../src/vault/DevKeys', () => ({ DevKeys: () => null }))
jest.mock('../src/vault/VaultMoveSheet', () => ({ VaultMoveSheet: () => null }))
jest.mock('../src/vault/ScanProgressBar', () => ({ ScanProgressBar: () => null }))
jest.mock('../src/vault/aboutKey', () => ({ ABOUT_KEY: [] }))
jest.mock('../src/vault/scanView', () => ({ SCAN_COPY: { button: 'scan', again: 'again' } }))
jest.mock('../src/vault/setupScan', () => ({
  SETUP_SCAN_COPY: {},
  setupView: () => ({ mode: 'idle', showSetup: true, showScan: true, confirmSetup: false })
}))
jest.mock('../src/vault/useVaultScan', () => ({
  dropKeptScan: jest.fn(async () => {}),
  useVaultScan: () => ({ state: { phase: 'idle' }, ready: true, scanning: false, scan: jest.fn() })
}))
jest.mock('../src/vault/vaultEligibility', () => ({
  VAULT_ELIGIBILITY_COPY: {},
  useVaultEligibility: () => ({ status: 'ok', recheck: jest.fn() }),
  vaultEligibility: async () => 'ok'
}))
jest.mock('../src/vault/useCardGate', () => ({ useCardGate: () => undefined }))
jest.mock('../src/vault/useVaultEnrolled', () => ({
  useVaultEnrolled: () => ({ enrolled: mockEnrolled, recheck: jest.fn() })
}))
jest.mock('../src/vault/VaultSummary', () => {
  const { Text, View } = require('react-native')
  return {
    VaultShell: ({ children }: { children: React.ReactNode }) => <View>{children}</View>,
    VaultSummary: ({ protectedBy, children }: { protectedBy: string; children?: React.ReactNode }) => (
      <View>
        <Text>{protectedBy}</Text>
        {children}
      </View>
    )
  }
})
jest.mock('../src/vaultPqc/PqcOverview', () => ({
  PqcOverview: () => {
    const { Text } = require('react-native')
    return <Text>pqc-overview</Text>
  }
}))
jest.mock('../src/vaultPqc/PqcCard', () => ({
  PqcCard: () => {
    const { Text } = require('react-native')
    return mockPqc.holds ? <Text>pqc-card</Text> : null
  }
}))
jest.mock('../src/vaultPqc/usePqcVault', () => ({ usePqcVault: () => mockPqc }))
jest.mock('../src/state/useHomeData', () => ({ useHomeData: () => ({ backedUp: true }) }))
jest.mock('../src/activity/useActivity', () => ({ useActivity: () => ({ items: [] }) }))

import VaultPage from '../wallet-routes/vault/index'
import VaultSetup from '../wallet-routes/vault/setup'

beforeEach(() => {
  jest.clearAllMocks()
  mockEnrolled = false
  mockProfile = 0
  mockPqc = { stored: { kind: 'none' }, offered: true, holds: false }
  mockWizard = null
})

const shown = (words: string) => screen.queryByText(words) !== null

describe('Vault shows the vault this wallet has', () => {
  it.each([
    ['no vault', false, false, { setup: true, standard: false, pqc: false, card: false }],
    ['a YubiKey vault', true, false, { setup: false, standard: true, pqc: false, card: false }],
    ['a Post-quantum vault', false, true, { setup: false, standard: false, pqc: true, card: false }],
    ['both, from an earlier version', true, true, { setup: false, standard: true, pqc: false, card: true }]
  ])('%s', (_name, enrolled, holds, want) => {
    mockEnrolled = enrolled
    mockPqc = { stored: { kind: holds ? 'ready' : 'none' }, offered: true, holds }
    render(<VaultPage />)
    expect({
      setup: shown('vault.page.connectTitle'),
      standard: shown('vault.page.protectedBy'),
      pqc: shown('pqc-overview'),
      card: shown('pqc-card')
    }).toEqual(want)
  })

  it.each([
    ['the YubiKey vault is not read yet', null, { kind: 'none' }],
    ['the Post-quantum record is not read yet', false, null]
  ])('shows nothing while %s: never "Set up" by mistake', (_name, enrolled, stored) => {
    mockEnrolled = enrolled
    mockPqc = { stored, offered: true, holds: false }
    render(<VaultPage />)
    expect(screen.toJSON()).toBeNull()
  })

  it('keeps a Post-quantum vault on show in a build that no longer offers it', () => {
    mockPqc = { stored: { kind: 'ready' }, offered: false, holds: true }
    render(<VaultPage />)
    expect(shown('pqc-overview')).toBe(true)
  })
})

describe('restoring', () => {
  it('asks which kind, and goes to its own page', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    render(<VaultPage />)
    fireEvent.press(screen.getByText('vault.page.restoreExisting'))
    expect(mockPush).not.toHaveBeenCalled()
    const buttons = alert.mock.calls[0][2]!
    buttons.find(b => b.text === 'vault.choose.ecdsa.name')!.onPress!()
    buttons.find(b => b.text === 'vault.choose.pqc.name')!.onPress!()
    expect(mockPush.mock.calls).toEqual([['/vault/restore'], ['/vault/pq-restore']])
    alert.mockRestore()
  })

  it('does not ask where only one kind is offered', () => {
    mockPqc.offered = false
    render(<VaultPage />)
    fireEvent.press(screen.getByText('vault.page.restoreExisting'))
    expect(mockPush).toHaveBeenCalledWith('/vault/restore')
  })
})

describe('set-up', () => {
  const toChoice = () => {
    render(<VaultSetup />)
    fireEvent.press(screen.getByRole('checkbox'))
    fireEvent.press(screen.getByText('vault_continue'))
  }

  it('asks for the terms before the choice', () => {
    render(<VaultSetup />)
    fireEvent.press(screen.getByText('vault_continue'))
    expect(shown('vault.choose.title')).toBe(false)
    fireEvent.press(screen.getByRole('checkbox'))
    fireEvent.press(screen.getByText('vault_continue'))
    expect(shown('vault.choose.title')).toBe(true)
  })

  it('the YubiKey choice opens the wizard, which does not ask for the terms again', () => {
    toChoice()
    fireEvent.press(screen.getByText('vault.choose.ecdsa.name'))
    expect(shown('wizard')).toBe(true)
    expect(mockWizard).toMatchObject({ mode: 'enroll', termsAccepted: true })
    expect(mockPush).not.toHaveBeenCalled()
  })

  it.each([true, false])('the wizard page names the kind of vault it sets up (choice offered: %s)', offered => {
    mockPqc.offered = offered
    if (offered) {
      toChoice()
      fireEvent.press(screen.getByText('vault.choose.ecdsa.name'))
    } else render(<VaultSetup />)
    expect(shown('wizard')).toBe(true)
    expect(shown('vault.choose.ecdsa.name')).toBe(true)
  })

  it('the Post-quantum choice goes to its own set-up', () => {
    toChoice()
    fireEvent.press(screen.getByText('vault.choose.pqc.name'))
    expect(mockPush).toHaveBeenCalledWith('/vault/pq-setup')
    expect(shown('wizard')).toBe(false)
  })

  it.each(['ecdsa', 'pqc'])('says more about %s in a sheet, and choosing stays separate', kind => {
    toChoice()
    fireEvent.press(screen.getByText(`vault.choose.${kind}.what`))
    expect(shown(`sheet:vault.choose.${kind}.what`)).toBe(true)
    for (const part of ['how', 'limit', 'use', 'pick']) expect(shown(`vault.choose.${kind}.${part}`)).toBe(true)
    expect(shown('wizard')).toBe(false)
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('is the wizard alone, with its own terms, where only one kind is offered', () => {
    mockPqc.offered = false
    render(<VaultSetup />)
    expect(shown('wizard')).toBe(true)
    expect(mockWizard).toMatchObject({ termsAccepted: false })
  })

  it('goes to Vault when this wallet already has a Post-quantum vault', () => {
    mockPqc = { stored: { kind: 'ready' }, offered: true, holds: true }
    render(<VaultSetup />)
    expect(shown('redirect:/vault')).toBe(true)
  })
})

// money goes into the first wallet's vault only: another wallet must hear that before its keys are written, not after
describe('a wallet that is not the first on this phone', () => {
  beforeEach(() => {
    mockProfile = 2
    mockPqc.offered = false
  })

  it('says so on Vault in place of "Set up", and keeps restoring and the scan', () => {
    render(<VaultPage />)
    expect(shown('vault.firstWalletOnly')).toBe(true)
    expect(shown('vault.page.setUp')).toBe(false)
    expect(shown('vault.page.restoreExisting')).toBe(true)
    expect(shown('scan')).toBe(true)
  })

  it('says so on the set-up page too, and opens no wizard', () => {
    render(<VaultSetup />)
    expect(shown('vault.firstWalletOnly')).toBe(true)
    expect(shown('wizard')).toBe(false)
  })

  it('still shows a vault it set up in an earlier version', () => {
    mockEnrolled = true
    render(<VaultPage />)
    expect(shown('vault.page.protectedBy')).toBe(true)
  })
})

it('the first wallet has "Set up" and no such message', () => {
  render(<VaultPage />)
  expect(shown('vault.page.setUp')).toBe(true)
  expect(shown('vault.firstWalletOnly')).toBe(false)
})
