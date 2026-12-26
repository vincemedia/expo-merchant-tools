// Money in and out of the Post-quantum Vault: the gates before a deposit, the one tap when no lock is left, a move a
// crash left half done, and what a withdrawal says.
import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'

const mockDeposit = jest.fn()
const mockWithdraw = jest.fn()
const mockRefill = jest.fn()
const mockFinish = jest.fn()
const mockAttested = jest.fn()
const mockSync = jest.fn()
const mockToast = jest.fn()
const mockPush = jest.fn()
jest.mock('expo-router', () => ({ useRouter: () => ({ push: mockPush }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockToast(...a) }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/FieldBox', () => ({ FieldBox: ({ children }: { children: React.ReactNode }) => children }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: require('react-native').TextInput }))
jest.mock('../src/theme', () => ({
  font: () => ({}),
  usePalette: () => new Proxy({}, { get: () => '#000000' }),
  CHROME_SCALE: 1.3
}))
jest.mock('../src/ui/BottomSheet', () => ({
  BottomSheet: ({ open, children }: { open: boolean; children: React.ReactNode }) => (open ? children : null)
}))
jest.mock('../src/ui/GlassButton', () => {
  const { Pressable, Text } = require('react-native')
  return {
    GlassButton: ({ label, disabled, onPress }: { label: string; disabled?: boolean; onPress: () => void }) => (
      <Pressable accessibilityRole="button" testID="go" disabled={disabled} onPress={onPress}>
        <Text>{label}</Text>
      </Pressable>
    )
  }
})
jest.mock('../src/vaultPqc/pqcVault', () => ({
  PQC_LOCK_BYTES: 39_619,
  finishHeldPqc: (...a: unknown[]) => mockFinish(...a),
  pqcKeyLabel: (k: { nickname: string }) => k.nickname
}))
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({
  __esModule: true,
  default: { t: (k: string) => k, language: 'en', on: () => {}, addResourceBundle: () => {} }
}))
jest.mock('../src/i18n', () => {
  const t = (k: string, o?: Record<string, unknown>) => (o ? `${k} ${JSON.stringify(o)}` : k)
  return { appT: t, useAppT: () => t }
})
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  useSpendableBalance: () => 50_000_000,
  vaultErrorCopy: (code?: string) => `copy:${code}`
}))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string) {
      super(code)
      this.code = code
    }
  }
  return {
    VAULT_DEPOSIT_MIN: 100_000,
    VaultError,
    depositToVaultPqc: (...a: unknown[]) => mockDeposit(...a),
    withdrawFromVaultPqc: (...a: unknown[]) => mockWithdraw(...a),
    refillVaultPqcPool: (...a: unknown[]) => mockRefill(...a),
    readBackupAttestation: () => mockAttested(),
    isBackupPushEnabled: () => mockSync(),
    getBackupUrl: () => 'https://backup.example',
    getOnline: jest.fn(),
    estimateRelockFee: () => 5_000,
    sounds: { vaultDeposit: jest.fn(), vaultWithdraw: jest.fn() }
  }
})
import { VaultError } from '@bsv/expo-wallet-toolbox'
import { PqcMoveSheet } from '../src/vaultPqc/PqcMoveSheet'

const onOpenChange = jest.fn()
const onMoved = jest.fn()
const wallet = { w: 1 } as never
const meta = { keys: [{ nickname: 'Key 1' }, { nickname: 'Key 2' }] } as never
const show = (direction: 'in' | 'out', balance: number | null, onlyAll = false) =>
  render(
    <PqcMoveSheet
      open
      onOpenChange={onOpenChange}
      direction={direction}
      wallet={wallet}
      admin="admin"
      meta={meta}
      balance={balance}
      onlyAll={onlyAll}
      onMoved={onMoved}
    />
  )
const type = (v: string) => fireEvent.changeText(screen.getByLabelText('vault.move.amountLabel'), v)
const go = () => act(async () => void fireEvent.press(screen.getByTestId('go')))
/** answers every alert with its last button (the action) or its first (cancel) */
let answer: 'yes' | 'no' = 'yes'
const alerts: string[] = []

beforeEach(() => {
  jest.resetAllMocks()
  answer = 'yes'
  alerts.length = 0
  jest.spyOn(Alert, 'alert').mockImplementation((title, _body, buttons) => {
    alerts.push(title)
    const b = answer === 'yes' ? buttons?.[buttons.length - 1] : buttons?.[0]
    b?.onPress?.()
  })
  mockAttested.mockResolvedValue(true)
  mockSync.mockResolvedValue(true)
  mockDeposit.mockResolvedValue({ txid: 'a', index: 0 })
  mockWithdraw.mockResolvedValue({ cappedInputs: 0, unreachable: { count: 0, satoshis: 0, keys: [] } })
})

describe('in', () => {
  test('a deposit into a vault that holds money goes straight through, with no key', async () => {
    show('in', 1_000_000)
    type('0.01')
    await go()
    expect(mockDeposit).toHaveBeenCalledWith(
      wallet,
      'admin',
      1_000_000,
      expect.objectContaining({ isOnline: expect.any(Function) })
    )
    expect(mockRefill).not.toHaveBeenCalled()
    expect(alerts).toEqual([])
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(onMoved).toHaveBeenCalled()
  })
  test('the first deposit names the keys and asks', async () => {
    answer = 'no'
    show('in', 0)
    type('0.01')
    await go()
    expect(alerts).toEqual(['vaultPqc.move.firstTitle'])
    expect(mockDeposit).not.toHaveBeenCalled()
  })
  test.each([
    ['the phrase was not kept', mockAttested],
    ['Sync is off', mockSync]
  ])('nothing moves when %s', async (_, gate) => {
    gate.mockResolvedValue(false)
    show('in', 1_000_000)
    type('0.01')
    await go()
    expect(mockDeposit).not.toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/settings?backup=1')
  })
  test('under the floor, over what can be spent, or an unknown balance: no button', () => {
    show('in', 1_000_000)
    type('0.0009')
    expect(screen.getByTestId('go').props.accessibilityState?.disabled).toBe(true)
    type('0.5')
    expect(screen.getByTestId('go').props.accessibilityState?.disabled).toBe(true)
    screen.unmount()
    show('in', null)
    type('0.01')
    expect(screen.getByTestId('go').props.accessibilityState?.disabled).toBe(true)
  })
  test('no lock left: one tap makes more, then the same deposit runs', async () => {
    mockDeposit.mockRejectedValueOnce(new VaultError('pqc-pool-empty'))
    show('in', 1_000_000)
    type('0.01')
    await go()
    expect(screen.getByText('vaultPqc.move.refillBody')).toBeTruthy()
    await go()
    expect(mockRefill).toHaveBeenCalledTimes(1)
    expect(mockDeposit).toHaveBeenCalledTimes(2)
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
  test('a held move is finished first, and does not send this one', async () => {
    mockDeposit.mockRejectedValueOnce(new VaultError('action-pending'))
    mockFinish.mockResolvedValue('finished')
    show('in', 1_000_000)
    type('0.01')
    await go()
    expect(screen.getByText('vaultPqc.move.finish')).toBeTruthy()
    await go()
    expect(mockFinish).toHaveBeenCalledWith(wallet, 'admin')
    expect(mockDeposit).toHaveBeenCalledTimes(1)
  })
})

describe('out', () => {
  test('part of it', async () => {
    show('out', 1_000_000)
    type('0.005')
    await go()
    expect(mockWithdraw.mock.calls[0].slice(0, 4)).toEqual([wallet, 'admin', 500_000, 'vaultPqc.tap.reasonWithdraw'])
  })
  test('a rest too small to lock again comes out too, after asking', async () => {
    show('out', 1_000_000)
    type('0.0095')
    await go()
    expect(alerts).toEqual(['vaultPqc.move.restTitle'])
    expect(mockWithdraw.mock.calls[0][2]).toBe('all')
  })
  test('and stays put on a no', async () => {
    answer = 'no'
    show('out', 1_000_000)
    type('0.0095')
    await go()
    expect(mockWithdraw).not.toHaveBeenCalled()
  })
  test('with the switch off, everything is the one choice', async () => {
    show('out', 1_000_000, true)
    await go()
    expect(mockWithdraw.mock.calls[0][2]).toBe('all')
  })
  test('what is left behind is said, and no sum is claimed as moved', async () => {
    mockWithdraw.mockResolvedValue({ cappedInputs: 2, unreachable: { count: 1, satoshis: 7, keys: [] } })
    show('out', 1_000_000, true)
    await go()
    expect(alerts).toEqual(['vaultPqc.title'])
    expect(mockToast).not.toHaveBeenCalled()
  })
  test('a cancel says nothing; another failure stays in the sheet', async () => {
    mockWithdraw.mockRejectedValueOnce(new VaultError('user-cancelled'))
    show('out', 1_000_000)
    type('0.005')
    await go()
    expect(screen.queryByText(/^copy:/)).toBeNull()
    mockWithdraw.mockRejectedValueOnce(new VaultError('wrong-key'))
    await go()
    expect(screen.getByText('copy:wrong-key')).toBeTruthy()
    expect(onOpenChange).not.toHaveBeenCalled()
  })
})
