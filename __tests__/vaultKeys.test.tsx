// useVaultKeys: removing a key writes a durable tombstone that only a re-lock
// clears, so every refusal must come first; disabling refuses while the vault
// holds money or its balance isn't known.
import { Alert } from 'react-native'
import { act, renderHook, waitFor } from '@testing-library/react-native'

const mockBegin = jest.fn()
const mockFinalize = jest.fn()
const mockDisableWhenSafe = jest.fn()
const mockWallet = { selectedNetwork: 'main', activeProfile: 0 }
const mockBalance = { balance: 0 as number | null, loading: false }
let mockMeta: unknown
let mockProven: unknown[] = []
let mockBackupOn = true

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: jest.fn() }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({ __esModule: true, default: { t: (k: string) => k } }))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    constructor(code: string, message: string) {
      super(message)
      this.code = code
    }
  }
  return {
    VAULT_MIN_KEYS: 2,
    VAULT_DEPOSIT_MIN: 100_000,
    VAULT_MAX_KEYS: 5,
    VAULT_MAX_ACTIVE_KEYS: 6,
    R1C_LOCK_LEN: (n: number) => n,
    VaultError,
    haptics: { success: jest.fn(), error: jest.fn(), warning: jest.fn() },
    estimateRelockFee: () => 1000,
    getBackupUrl: () => 'https://backup.example',
    getOnline: () => true,
    isBackupPushEnabled: async () => mockBackupOn,
    isVaultEnabled: () => true,
    isVaultAvailable: (network: string, profile: number) => network === 'main' && profile === 0,
    recoverVaultMetaFromOutputs: async () => mockMeta,
    beginVaultKeyRemoval: (...a: unknown[]) => mockBegin(...a),
    finalizeVaultKeyRemoval: (...a: unknown[]) => mockFinalize(...a),
    disableVault: jest.fn(),
    disableVaultWhenSafe: (...a: unknown[]) => mockDisableWhenSafe(...a),
    vaultStore: { getMeta: async () => mockMeta, captureScopeToken: () => 'scope', provenKeyRecords: () => mockProven },
    useWallet: () => ({ managers: { permissionsManager: {} }, adminOriginator: 'admin', storage: null, ...mockWallet })
  }
})
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  useVaultBalance: () => ({ ...mockBalance, refresh: jest.fn() }),
  useVaultCoverage: () => ({ coverage: { outputs: 1, missingKeys: [], stale: 0, unreachableOutputs: 0, removedKeyOutputs: 0 }, refresh: jest.fn() }),
  useExportWalletData: () => ({ exportData: jest.fn(), exporting: false }),
  vaultErrorCopy: (code?: string) => `err:${code}`,
  vaultKeyLabel: (k: { nickname: string }) => k.nickname
}))

// eslint-disable-next-line import/first
import { failureDetail, useVaultKeys } from '../src/vault/useVaultKeys'
// eslint-disable-next-line import/first
import { VaultError } from '@bsv/expo-wallet-toolbox'

const key = (n: number) => ({ serial: `1000${n}`, nickname: `Key ${n}`, pubkey: `02${n}`, enrolledAt: 0 })
const vault = (count: number, extra: Record<string, unknown> = {}) => ({ keys: Array.from({ length: count }, (_, i) => key(i + 1)), ...extra })

/** answers each alert by pressing the button with this key's text, and records titles and messages */
let alerts: { title: string; message?: string; buttons: string[] }[] = []
function pressing(text: string | null) {
  alerts = []
  jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
    alerts.push({ title, message, buttons: (buttons ?? []).map(b => b.text ?? '') })
    const b = (buttons ?? []).find(x => x.text === text) ?? (buttons ?? []).find(x => x.style === 'cancel') ?? buttons?.[0]
    b?.onPress?.()
  })
}

async function load() {
  const hook = renderHook(() => useVaultKeys())
  await waitFor(() => expect(hook.result.current.meta).toBeTruthy())
  return hook
}

beforeEach(() => {
  mockBegin.mockReset()
  mockFinalize.mockReset()
  mockFinalize.mockResolvedValue(false)
  mockDisableWhenSafe.mockReset()
  mockWallet.selectedNetwork = 'main'
  mockBalance.balance = 0
  mockBalance.loading = false
  mockProven = []
  mockBackupOn = true
})

describe('removing a key', () => {
  it('refuses off mainnet before writing anything', async () => {
    mockMeta = vault(3)
    const { result, rerender } = await load()
    mockWallet.selectedNetwork = 'test'
    rerender({})
    // off mainnet the key still offers rename and remove; remove is what refuses
    pressing('vault_key_action_remove')
    await act(() => result.current.keyActions(key(1) as never))
    expect(alerts.at(-1)?.message).toBe('vault_not_on_mainnet_body')
    expect(mockBegin).not.toHaveBeenCalled()
  })

  it('never offers removal at the two-key minimum', async () => {
    mockMeta = vault(2)
    const { result } = await load()
    pressing('vault_cancel')
    await act(() => result.current.keyActions(key(1) as never))
    expect(alerts[0].buttons).not.toContain('vault_key_action_remove')
    expect(mockBegin).not.toHaveBeenCalled()
  })

  it('never offers a second removal while one is pending', async () => {
    mockMeta = vault(3, { pendingRemoval: { key: key(9), state: 'prepared' } })
    const { result } = await load()
    pressing('vault_cancel')
    await act(() => result.current.keyActions(key(1) as never))
    expect(alerts[0].buttons).not.toContain('vault_key_action_remove')
  })

  it('writes nothing when the removal is not confirmed', async () => {
    mockMeta = vault(3)
    const { result } = await load()
    let n = 0
    alerts = []
    jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
      alerts.push({ title, message, buttons: (buttons ?? []).map(b => b.text ?? '') })
      // first the key's choices (remove), then the fee confirmation (cancel)
      const want = n++ === 0 ? 'vault_key_action_remove' : 'vault_cancel'
      buttons?.find(b => b.text === want)?.onPress?.()
    })
    await act(() => result.current.keyActions(key(1) as never))
    expect(alerts[1].title).toBe('vault_remove_title')
    expect(mockBegin).not.toHaveBeenCalled()
  })

  it('starts the removal and asks for the re-lock that finishes it', async () => {
    mockMeta = vault(3)
    mockBegin.mockResolvedValue({ complete: false })
    const { result } = await load()
    let n = 0
    jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      const want = n++ === 0 ? 'vault_key_action_remove' : 'vault_remove_only'
      buttons?.find(b => b.text === want)?.onPress?.()
    })
    await act(() => result.current.keyActions(key(1) as never))
    expect(mockBegin).toHaveBeenCalledWith({}, 'admin', '10001')
    expect(result.current.relockShown).toBe(true)
    expect(result.current.relock?.revoke?.serial).toBe('10001')
  })

  // A funded vault ends a removal with a re-lock, and after the tombstone nothing else moves the money.
  // So what the re-lock would refuse on is refused here, with nothing written.
  describe('on a vault that holds money', () => {
    const remove = async () => {
      const { result } = await load()
      let n = 0
      alerts = []
      jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
        alerts.push({ title, message, buttons: (buttons ?? []).map(b => b.text ?? '') })
        const want = n++ === 0 ? 'vault_key_action_remove' : 'vault_remove_only'
        const b = (buttons ?? []).find(x => x.text === want) ?? (buttons ?? []).find(x => x.style === 'cancel') ?? buttons?.[0]
        b?.onPress?.()
      })
      await act(() => result.current.keyActions(key(1) as never))
      return result
    }
    beforeEach(() => {
      mockMeta = vault(3)
      mockProven = vault(3).keys
      mockBalance.balance = 500_000
      mockBegin.mockResolvedValue({ complete: false })
    })

    it('starts the removal when the re-lock can run', async () => {
      const result = await remove()
      expect(mockBegin).toHaveBeenCalledWith({}, 'admin', '10001')
      expect(result.current.relockShown).toBe(true)
    })

    it('refuses while the balance is not known', async () => {
      mockBalance.balance = null
      await remove()
      expect(alerts.at(-1)?.message).toBe('The vault’s balance isn’t known yet. Try again in a moment.')
      expect(mockBegin).not.toHaveBeenCalled()
    })

    it('refuses a balance the re-lock would leave under the floor', async () => {
      mockBalance.balance = 100_500 // less the 1,000 fee: under 100,000
      await remove()
      expect(alerts.at(-1)?.message).toBe('err:too-small-to-relock')
      expect(mockBegin).not.toHaveBeenCalled()
    })

    it('refuses when fewer than two checked keys would be left', async () => {
      mockProven = [key(1), key(2)] // key 1 goes: only key 2 is checked
      await remove()
      expect(alerts.at(-1)?.message).toMatch(/fewer than two keys checked/)
      expect(mockBegin).not.toHaveBeenCalled()
    })

    it('refuses with private backup off', async () => {
      mockBackupOn = false
      await remove()
      expect(alerts.at(-1)?.title).toBe('vault_backup_off_title')
      expect(mockBegin).not.toHaveBeenCalled()
    })
  })
})

describe('disabling the vault', () => {
  it.each([
    ['holds money', 5000],
    ['has a balance not yet known', null]
  ])('refuses while it %s', async (_, balance) => {
    mockMeta = vault(2)
    mockBalance.balance = balance
    const { result } = await load()
    pressing('vault_disable_confirm')
    let gone = true
    await act(async () => {
      gone = await result.current.disable()
    })
    expect(gone).toBe(false)
    expect(alerts[0].title).toBe('vault_disable_blocked_title')
    expect(mockDisableWhenSafe).not.toHaveBeenCalled()
  })

  it('disables an empty vault once confirmed', async () => {
    mockMeta = vault(2)
    mockDisableWhenSafe.mockResolvedValue(true)
    const { result } = await load()
    pressing('vault_disable_confirm')
    let gone = false
    await act(async () => {
      gone = await result.current.disable()
    })
    expect(gone).toBe(true)
    expect(mockDisableWhenSafe).toHaveBeenCalledTimes(1)
  })
})

describe('a removal that is stuck', () => {
  it('says on the Keys screen why its check failed, with the toolbox reason', async () => {
    mockMeta = vault(2, { pendingRemoval: { key: key(9), state: 'prepared' } })
    mockFinalize.mockRejectedValue(
      new (VaultError as unknown as new (c: string, m: string) => Error)('no-transaction', 'Vault output listing did not include source transactions')
    )
    const { result } = await load()
    await waitFor(() =>
      expect(result.current.removalError).toBe('err:no-transaction\n\nVault output listing did not include source transactions')
    )
  })

  it('says nothing while the check runs clean', async () => {
    mockMeta = vault(2, { pendingRemoval: { key: key(9), state: 'prepared' } })
    const { result } = await load()
    await waitFor(() => expect(mockFinalize).toHaveBeenCalled())
    expect(result.current.removalError).toBeNull()
  })
})

// 'no-transaction' is one sentence of copy for many causes, and a release build has no console.
describe('the reason under a failure that names none', () => {
  const coded = (code: string, message: string) => new (VaultError as unknown as new (c: string, m: string) => Error)(code, message)

  it('adds the toolbox reason to no-transaction and to an error with no code', () => {
    expect(failureDetail(coded('no-transaction', 'Wallet did not confirm release of the held Vault relock'))).toBe(
      '\n\nWallet did not confirm release of the held Vault relock'
    )
    expect(failureDetail(new Error('WERR_INVALID_PARAMETER'))).toBe('\n\nWERR_INVALID_PARAMETER')
  })

  it('adds nothing where the copy already says what happened', () => {
    expect(failureDetail(coded('too-small-to-relock', 'Re-locking 100000 satoshis…'))).toBe('')
    expect(failureDetail('not an error')).toBe('')
  })
})
