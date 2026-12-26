// VaultMoveSheet: a deposit needs a key's PIN and touch on the core's ceremony
// sheet, which is drawn at the root, under any modal. So the move sheet must
// step aside once the ceremony shows, name the key to tap, and keep an error
// that comes before the ceremony in the sheet.
import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'

const mockDeposit = jest.fn()
const mockShowToast = jest.fn()
let mockPhase = 'idle'
let mockMeta: unknown
/** the keys a tap has checked; null means every key in the meta */
let mockProven: unknown[] | null = null
const mockPreview = jest.fn()
const mockWithdraw = jest.fn()
const mockPush = jest.fn()

jest.mock('expo-router', () => ({ useRouter: () => ({ push: (...a: unknown[]) => mockPush(...a), back: jest.fn() }) }))
jest.mock('lucide-react-native', () => ({ ArrowDownToLine: () => null, ArrowRight: () => null, ArrowUpFromLine: () => null }))
jest.mock('../src/ui/Toast', () => ({ showToast: (...a: unknown[]) => mockShowToast(...a) }))
jest.mock('../src/ui/BsvMark', () => ({ BsvMark: () => null }))
jest.mock('../src/ui/TextInput', () => ({ TextInput: require('react-native').TextInput }))
jest.mock('../src/theme', () => ({
  font: () => ({}),
  usePalette: () => new Proxy({}, { get: () => '#000000' }),
  CHROME_SCALE: 1.3,
  useLargeText: () => false
}))
jest.mock('../src/ui/BottomSheet', () => {
  const { View } = require('react-native')
  return { BottomSheet: ({ open, children }: { open: boolean; children: React.ReactNode }) => (open ? <View testID="move-sheet">{children}</View> : null) }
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
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({ __esModule: true, default: { t: (k: string) => k } }))
jest.mock('@bsv/expo-wallet-toolbox/ui/hooks/useVaultBalance', () => ({ expectVaultBalance: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string, message?: string) {
      super(message ?? code)
      this.code = code
    }
  }
  return {
    R1C_LOCK_LEN: (n: number) => n,
    VAULT_DEPOSIT_MIN: 100_000,
    VAULT_MAX_KEYS: 5,
    VaultError,
    ceremony: {
      get state() {
        return { phase: mockPhase }
      }
    },
    depositToVault: (...a: unknown[]) => mockDeposit(...a),
    estimateRelockFee: () => 1000,
    getBackupUrl: () => 'https://backup.example',
    getOnline: () => true,
    isBackupPushEnabled: async () => true,
    isVaultAvailable: () => true,
    previewVaultWithdrawal: (...a: unknown[]) => mockPreview(...a),
    readBackupAttestation: async () => true,
    sounds: { vaultDeposit: jest.fn(), vaultWithdraw: jest.fn() },
    useVault: () => ({ state: { phase: mockPhase } }),
    useWallet: () => ({ managers: { permissionsManager: {} }, adminOriginator: 'admin', selectedNetwork: 'main', storage: null, activeProfile: 0 }),
    vaultStore: { getMeta: async () => mockMeta, provenKeyRecords: (m: { keys: unknown[] }) => mockProven ?? m.keys },
    withdrawFromVault: (...a: unknown[]) => mockWithdraw(...a)
  }
})
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  useSpendableBalance: () => 5_000_000,
  useVaultBalance: () => ({ balance: 300_000, refresh: jest.fn() }),
  vaultErrorCopy: (code?: string) => `err:${code}`,
  vaultKeyLabel: (k: { nickname: string }) => k.nickname
}))

// eslint-disable-next-line import/first
import { VaultError } from '@bsv/expo-wallet-toolbox'
// eslint-disable-next-line import/first
import { VaultMoveSheet } from '../src/vault/VaultMoveSheet'

const key = (n: number) => ({ serial: `1000${n}`, nickname: `Key ${n}`, pubkey: `02${n}`, enrolledAt: 0 })

function Harness({ onOpenChange, direction = 'in' }: { onOpenChange: (o: boolean) => void; direction?: 'in' | 'out' }) {
  const [open, setOpen] = React.useState(true)
  return (
    <VaultMoveSheet
      open={open}
      direction={direction}
      onOpenChange={o => {
        onOpenChange(o)
        setOpen(o)
      }}
    />
  )
}

/** a deposit under way: resolve or reject it from the test */
function pendingDeposit() {
  let resolve!: (v: { txid: string }) => void
  let reject!: (e: unknown) => void
  mockDeposit.mockImplementation(
    () =>
      new Promise((res, rej) => {
        resolve = res
        reject = rej
      })
  )
  return { resolve: (v = { txid: 'aa' }) => resolve(v), reject: (e: unknown) => reject(e) }
}

async function startDeposit(onOpenChange = jest.fn()) {
  const view = render(<Harness onOpenChange={onOpenChange} />)
  // the keys load, the last one used is the one to tap
  await waitFor(() => expect(screen.getByText('Key 2')).toBeTruthy())
  fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.002')
  await act(async () => {
    fireEvent.press(screen.getByText('Move 0.002 BSV into vault'))
  })
  await waitFor(() => expect(mockDeposit).toHaveBeenCalled())
  return { view, onOpenChange }
}

const showPhase = async (view: ReturnType<typeof render>, onOpenChange: (o: boolean) => void, phase: string) => {
  mockPhase = phase
  await act(async () => {
    view.rerender(<Harness onOpenChange={onOpenChange} />)
  })
}

beforeEach(() => {
  mockDeposit.mockReset()
  mockShowToast.mockReset()
  mockPhase = 'idle'
  mockMeta = { keys: [key(1), key(2)], lastUsedSerial: '10002' }
  mockProven = null
  mockPush.mockReset()
  mockPreview.mockReset()
  mockWithdraw.mockReset()
  jest.spyOn(Alert, 'alert').mockImplementation(() => {})
})

describe('moving money into the vault', () => {
  it('the amount has no box, so its whole row focuses the field', async () => {
    render(<Harness onOpenChange={jest.fn()} />)
    await waitFor(() => expect(screen.getByText('Key 2')).toBeTruthy())
    // the row around the figure and the BSV mark is a pressable, not a plain view
    let node = screen.getByLabelText('Amount in BSV').parent
    while (node && typeof node.props.onPress !== 'function') node = node.parent
    expect(node).toBeTruthy()
  })

  it('asks for the key the sheet names', async () => {
    pendingDeposit()
    await startDeposit()
    expect(mockDeposit.mock.calls[0][2]).toBe(200_000)
    expect(mockDeposit.mock.calls[0][3]).toMatchObject({ outputKeySerial: '10002' })
  })

  it('stays open until the key ceremony shows, then steps aside for it', async () => {
    pendingDeposit()
    const { view, onOpenChange } = await startDeposit()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    expect(screen.getByTestId('move-sheet')).toBeTruthy()

    await showPhase(view, onOpenChange, 'pin-entry')
    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.queryByTestId('move-sheet')).toBeNull()
  })

  it('keeps an error from before the ceremony in the sheet', async () => {
    const deposit = pendingDeposit()
    const { onOpenChange } = await startDeposit()
    await act(async () => {
      deposit.reject(new VaultError('requires-online'))
    })
    expect(screen.getByText('err:requires-online')).toBeTruthy()
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    expect(mockShowToast).not.toHaveBeenCalled()
  })

  it('says nothing more when the ceremony is cancelled', async () => {
    const deposit = pendingDeposit()
    const { view, onOpenChange } = await startDeposit()
    await showPhase(view, onOpenChange, 'pin-entry')
    // a cancel hides the ceremony first, then fails the deposit
    await showPhase(view, onOpenChange, 'idle')
    await act(async () => {
      deposit.reject(new VaultError('user-cancelled'))
    })
    expect(mockShowToast).not.toHaveBeenCalled()
  })

  it('leaves a key error to the ceremony sheet that shows it', async () => {
    const deposit = pendingDeposit()
    const { view, onOpenChange } = await startDeposit()
    await showPhase(view, onOpenChange, 'pin-entry')
    mockPhase = 'error'
    await act(async () => {
      deposit.reject(new VaultError('wrong-key'))
    })
    expect(mockShowToast).not.toHaveBeenCalled()
  })

  it('reports a failure after the ceremony in a toast', async () => {
    const deposit = pendingDeposit()
    const { view, onOpenChange } = await startDeposit()
    await showPhase(view, onOpenChange, 'pin-entry')
    // the key's part is done and its sheet is gone: the deposit fails after
    await showPhase(view, onOpenChange, 'idle')
    await act(async () => {
      deposit.reject(new VaultError('template-invalid'))
    })
    expect(mockShowToast).toHaveBeenCalledWith('err:template-invalid', { type: 'error' })
  })

  it('says the money moved once the deposit is done', async () => {
    const deposit = pendingDeposit()
    const { view, onOpenChange } = await startDeposit()
    await showPhase(view, onOpenChange, 'pin-entry')
    await showPhase(view, onOpenChange, 'idle')
    await act(async () => {
      deposit.resolve()
    })
    expect(mockShowToast).toHaveBeenLastCalledWith('Moved 0.002 BSV into your vault', { type: 'success' })
  })
})

describe('R2: a deposit needs every key checked', () => {
  const press = async () => {
    render(<Harness onOpenChange={jest.fn()} />)
    await waitFor(() => expect(screen.getByLabelText('Amount in BSV')).toBeTruthy())
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.002')
    await act(async () => {
      fireEvent.press(screen.getByText('Move 0.002 BSV into vault'))
    })
  }

  it('names the unchecked keys, moves nothing and points to Check key', async () => {
    mockProven = [key(1)]
    await press()
    expect(mockDeposit).not.toHaveBeenCalled()
    expect(screen.getByText('Check these keys before you move money in: Key 2.')).toBeTruthy()
    fireEvent.press(screen.getByText('Check key'))
    expect(mockPush).toHaveBeenCalledWith('/vault/keys')
  })

  it('shows Check key when the toolbox refuses with keys-unproven too', async () => {
    mockDeposit.mockRejectedValue(new VaultError('keys-unproven'))
    await press()
    expect(screen.getByText('err:keys-unproven')).toBeTruthy()
    expect(screen.getByText('Check key')).toBeTruthy()
  })

  it('with no checked key there is no key to tap and Check key is the way forward', async () => {
    mockProven = []
    render(<Harness onOpenChange={jest.fn()} />)
    await waitFor(() =>
      expect(screen.getByText('Check one of your keys first. Only a checked key can sign.')).toBeTruthy()
    )
    expect(screen.getByText('Check key')).toBeTruthy()
  })
})

describe('a failed chain lookup', () => {
  it('says so truthfully and the button turns into Try again', async () => {
    mockDeposit.mockRejectedValueOnce(new VaultError('lookup-unknown'))
    render(<Harness onOpenChange={jest.fn()} />)
    await waitFor(() => expect(screen.getByLabelText('Amount in BSV')).toBeTruthy())
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.002')
    await act(async () => {
      fireEvent.press(screen.getByText('Move 0.002 BSV into vault'))
    })
    expect(screen.getByText('err:lookup-unknown')).toBeTruthy()
    mockDeposit.mockResolvedValueOnce({ txid: 'aa' })
    await act(async () => {
      fireEvent.press(screen.getByText('Try again'))
    })
    expect(mockDeposit).toHaveBeenCalledTimes(2)
  })
})

describe('taking money out', () => {
  const spend = { txid: 'bb', cappedInputs: 0, unreachable: { count: 0, satoshis: 0, keys: [] } }
  const plan = (over: Record<string, unknown>) => ({
    selectedTotal: 300_000,
    cappedInputs: 0,
    unreachable: { count: 0, satoshis: 0, keys: [] },
    lockPlan: { needsRelock: true, provenSerials: ['10001', '10002'], unprovenSerials: [], ...over }
  })
  const start = async (amount: string | 'all') => {
    render(<Harness onOpenChange={jest.fn()} direction="out" />)
    await waitFor(() => expect(screen.getByText('Key 2')).toBeTruthy())
    if (amount === 'all') fireEvent.press(screen.getByText('All'))
    else fireEvent.changeText(screen.getByLabelText('Amount in BSV'), amount)
    await act(async () => {
      fireEvent.press(screen.getByText(amount === 'all' ? 'Take everything out' : `Take ${Number(amount)} BSV out`))
    })
  }
  const alertPressing = (text: string) => {
    const spy = jest.spyOn(Alert, 'alert')
    spy.mockClear()
    return spy.mockImplementation((_t, _m, buttons) => {
      buttons?.find(b => b.text === text)?.onPress?.()
    })
  }

  beforeEach(() => {
    mockMeta = { keys: [key(1), key(2), key(3)], lastUsedSerial: '10002' }
    mockProven = [key(1), key(2)]
    mockWithdraw.mockResolvedValue(spend)
  })

  it('a partial withdrawal that would leave unchecked keys out warns first, naming them', async () => {
    mockPreview.mockResolvedValue(plan({ unprovenSerials: ['10003'] }))
    const alert = alertPressing('Continue')
    await start('0.001')
    expect(alert.mock.calls[0][0]).toBe('Leave out unchecked keys?')
    expect(alert.mock.calls[0][1]).toBe(
      'These keys haven’t been checked on this phone: Key 3. The money left in the vault will no longer open with them.'
    )
    expect(mockWithdraw.mock.calls[0][5]).toMatchObject({ acceptDroppingUnproven: true })
  })

  it('Check keys first goes to the keys and withdraws nothing', async () => {
    mockPreview.mockResolvedValue(plan({ unprovenSerials: ['10003'] }))
    alertPressing('Check keys first')
    await start('0.001')
    expect(mockWithdraw).not.toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/vault/keys')
  })

  it('cancelling the warning withdraws nothing', async () => {
    mockPreview.mockResolvedValue(plan({ unprovenSerials: ['10003'] }))
    alertPressing('Cancel')
    await start('0.001')
    expect(mockWithdraw).not.toHaveBeenCalled()
  })

  it('never asks to drop keys when all are checked', async () => {
    mockProven = null
    mockPreview.mockResolvedValue(plan({}))
    const alert = alertPressing('Continue')
    await start('0.001')
    expect(alert).not.toHaveBeenCalled()
    expect(mockWithdraw.mock.calls[0][5]).not.toHaveProperty('acceptDroppingUnproven')
  })

  it('a lock that cannot be made refuses a partial amount before any tap and says what to do', async () => {
    mockPreview.mockResolvedValue(plan({ blocked: 'not-enough-proven-keys', provenSerials: ['10001'] }))
    await start('0.001')
    expect(mockWithdraw).not.toHaveBeenCalled()
    expect(screen.getByText('A new lock needs two checked keys. Withdraw everything, or add a new key.')).toBeTruthy()
  })

  it('R1: with one checked key a partial amount is off and Withdraw everything works', async () => {
    mockProven = [key(2)]
    mockPreview.mockResolvedValue(plan({ needsRelock: false }))
    render(<Harness onOpenChange={jest.fn()} direction="out" />)
    await waitFor(() =>
      expect(screen.getByText('A new lock needs two checked keys. Withdraw everything, or add a new key.')).toBeTruthy()
    )
    fireEvent.changeText(screen.getByLabelText('Amount in BSV'), '0.001')
    // a partial amount cannot be sent: pressing the button reads nothing and moves nothing
    await act(async () => {
      fireEvent.press(screen.getByText('Take 0.001 BSV out'))
    })
    expect(mockPreview).not.toHaveBeenCalled()
    expect(mockWithdraw).not.toHaveBeenCalled()
    fireEvent.press(screen.getByText('All'))
    await act(async () => {
      fireEvent.press(screen.getByText('Take everything out'))
    })
    await waitFor(() => expect(mockWithdraw).toHaveBeenCalled())
    expect(mockWithdraw.mock.calls[0][2]).toBe('all')
    expect(mockWithdraw.mock.calls[0][5]).not.toHaveProperty('acceptDroppingUnproven')
  })
})
