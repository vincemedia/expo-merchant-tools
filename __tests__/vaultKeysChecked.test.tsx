// useVaultKeys: which keys are checked on this phone, adding a key (staged, then activated by a re-lock or, for an
// empty vault, by a confirmation), and what a re-lock does when keys are unchecked. R1 and R2 hold throughout:
// a re-lock never commits an unchecked key unless the person said yes, and "Withdraw everything" is always offered.
import { Alert } from 'react-native'
import { act, renderHook, waitFor } from '@testing-library/react-native'

const mockRelock = jest.fn()
const mockActivateEmpty = jest.fn()
const mockDiscard = jest.fn()
const mockAdopt = jest.fn()
const mockBegin = jest.fn()
const mockBack = jest.fn()
const mockWallet = { selectedNetwork: 'main', activeProfile: 0 }
const mockBalance = { balance: 500_000 as number | null, loading: false }
let mockMeta: unknown
let mockProven: unknown[] = []
const pm = { pm: true }

jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), back: (...a: unknown[]) => mockBack(...a) }) }))
jest.mock('../src/ui/Toast', () => ({ showToast: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/i18n/translations', () => ({
  __esModule: true,
  default: { t: (k: string) => k }
}))
jest.mock('@bsv/expo-wallet-toolbox', () => {
  class VaultError extends Error {
    code: string
    details?: Record<string, string | number>
    constructor(code: string, message?: string, _retriesLeft?: number, details?: Record<string, string | number>) {
      super(message ?? code)
      this.code = code
      this.details = details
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
    isBackupPushEnabled: async () => true,
    isVaultEnabled: () => true,
    isVaultAvailable: () => true,
    recoverVaultMetaFromOutputs: async () => mockMeta,
    beginVaultKeyRemoval: (...a: unknown[]) => mockBegin(...a),
    finalizeVaultKeyRemoval: async () => true,
    relockVault: (...a: unknown[]) => mockRelock(...a),
    activateStagedKeyWithoutOutputs: (...a: unknown[]) => mockActivateEmpty(...a),
    discardStagedVaultKey: (...a: unknown[]) => mockDiscard(...a),
    adoptVaultKey: (...a: unknown[]) => mockAdopt(...a),
    disableVault: jest.fn(),
    disableVaultWhenSafe: jest.fn(),
    vaultStore: {
      getMeta: async () => mockMeta,
      captureScopeToken: () => 'scope',
      provenKeyRecords: () => mockProven
    },
    useWallet: () => ({ managers: { permissionsManager: pm }, adminOriginator: 'admin', storage: null, ...mockWallet })
  }
})
jest.mock('@bsv/expo-wallet-toolbox/ui', () => ({
  useVaultBalance: () => ({ ...mockBalance, refresh: jest.fn() }),
  useVaultCoverage: () => ({
    coverage: { outputs: 1, missingKeys: [], stale: 0, unreachableOutputs: 0, removedKeyOutputs: 0 },
    refresh: jest.fn()
  }),
  useExportWalletData: () => ({ exportData: jest.fn(), exporting: false }),
  vaultErrorCopy: (code?: string) => `err:${code}`,
  vaultKeyLabel: (k: { nickname: string }) => k.nickname
}))

// eslint-disable-next-line import/first
import { VaultError } from '@bsv/expo-wallet-toolbox'
// eslint-disable-next-line import/first
import { useVaultKeys } from '../src/vault/useVaultKeys'

const key = (n: number) => ({ serial: `1000${n}`, slot: 0x82, nickname: `Key ${n}`, pubkey: `02${n}`, enrolledAt: 0 })
const vault = (count: number, extra: Record<string, unknown> = {}) => ({
  keys: Array.from({ length: count }, (_, i) => key(i + 1)),
  ...extra
})
const spend = { txid: 't', cappedInputs: 0, unreachable: { count: 0, satoshis: 0, keys: [] } }

let alerts: { title: string; message?: string; buttons: string[] }[] = []
/** answers each alert by pressing the button with this text (else cancel) */
function pressing(...texts: string[]) {
  alerts = []
  let n = 0
  jest.spyOn(Alert, 'alert').mockImplementation((title, message, buttons) => {
    alerts.push({ title, message, buttons: (buttons ?? []).map(b => b.text ?? '') })
    const want = texts[Math.min(n++, texts.length - 1)]
    const b =
      (buttons ?? []).find(x => x.text === want) ?? (buttons ?? []).find(x => x.style === 'cancel') ?? buttons?.[0]
    b?.onPress?.()
  })
}

async function load() {
  const hook = renderHook(() => useVaultKeys())
  await waitFor(() => expect(hook.result.current.meta).toBeTruthy())
  return hook
}

beforeEach(() => {
  jest.restoreAllMocks()
  mockRelock.mockReset().mockResolvedValue(spend)
  mockActivateEmpty.mockReset().mockResolvedValue({})
  mockDiscard.mockReset().mockResolvedValue({})
  mockAdopt.mockReset().mockResolvedValue({})
  mockBegin.mockReset()
  mockBack.mockReset()
  mockBalance.balance = 500_000
  mockProven = [key(1), key(2)]
  jest.spyOn(console, 'error').mockImplementation(() => {})
})

describe('which keys are checked', () => {
  test('the rows and the notice follow the toolbox’s proven keys', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    const { result } = await load()
    expect(result.current.rows.map(r => [r.nickname, r.checked])).toEqual([
      ['Key 1', true],
      ['Key 2', false],
      ['Key 3', false]
    ])
    expect(result.current.uncheckedNotice).toBe(
      'These keys haven’t been checked on this phone: Key 2, Key 3. Check each one before you move money in, or remove it.'
    )
    expect(result.current.isAdopted(key(1) as never)).toBe(true)
    expect(result.current.isAdopted(key(2) as never)).toBe(false)
  })

  test('no notice when every key is checked', async () => {
    mockMeta = vault(2)
    const { result } = await load()
    expect(result.current.uncheckedNotice).toBeNull()
  })

  test('checking a key passes the wallet authority, so the proof outlives a restart, and reads the keys again', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    const { result } = await load()
    act(() => result.current.openAdoption(key(2) as never))
    act(() => result.current.setAdoptionPin('123456'))
    mockProven = [key(1), key(2)]
    await act(async () => {
      await result.current.runAdoption()
    })
    expect(mockAdopt.mock.calls[0][0].authority).toEqual({ wallet: pm, adminOriginator: 'admin' })
    expect(result.current.rows.map(r => r.checked)).toEqual([true, true, false])
  })

  test('an unchecked key’s menu offers Check key, and it opens the check', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    const { result } = await load()
    pressing('Check key')
    await act(() => result.current.keyActions(key(2) as never))
    expect(alerts[0].buttons).toContain('Check key')
    expect(result.current.adopting?.record.serial).toBe('10002')
  })

  test('a checked key’s menu has no Check key', async () => {
    mockMeta = vault(3)
    const { result } = await load()
    pressing('vault_cancel')
    await act(() => result.current.keyActions(key(1) as never))
    expect(alerts[0].buttons).not.toContain('Check key')
  })
})

describe('a re-lock signs with checked keys only', () => {
  test('lists and selects only the checked key', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'x' }))
    expect(result.current.relockCandidates.map(k => k.serial)).toEqual(['10001'])
    expect(result.current.relockSerial).toBe('10001')
  })

  test('offers nothing and selects nothing when no key is checked', async () => {
    mockMeta = vault(3)
    mockProven = []
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'x' }))
    expect(result.current.relockCandidates).toEqual([])
    expect(result.current.relockSerial).toBeUndefined()
  })

  test('the key a request leaves out is not offered either', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'x', exclude: '10001' }))
    expect(result.current.relockCandidates).toEqual([])
    expect(result.current.relockSerial).toBeUndefined()
  })
})

describe('adding a key: staged, then activated', () => {
  test('a re-lock is only signed by a checked key, never the staged one', async () => {
    mockMeta = vault(3, { staged: key(9) })
    mockProven = [key(1), key(3)]
    const { result } = await load()
    await act(() => result.current.openActivate())
    expect(result.current.relock).toMatchObject({ activate: true, confirmEmpty: false })
    expect(result.current.relockCandidates.map(k => k.serial)).toEqual(['10001', '10003'])
  })

  test('the first pass commits the staged key; later passes do not', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockRelock
      .mockResolvedValueOnce({ ...spend, cappedInputs: 2 })
      .mockResolvedValueOnce({ ...spend, cappedInputs: 1 })
      .mockResolvedValueOnce(spend)
    const { result } = await load()
    await act(() => result.current.openActivate())
    await act(async () => {
      await result.current.runRelock()
    })
    expect(mockRelock).toHaveBeenCalledTimes(3)
    expect(mockRelock.mock.calls[0][4]).toMatchObject({ activateStagedKey: '10009' })
    expect(mockRelock.mock.calls[1][4]).not.toHaveProperty('activateStagedKey')
    expect(mockRelock.mock.calls[2][4]).not.toHaveProperty('activateStagedKey')
    expect(mockRelock.mock.calls[0][4]).not.toHaveProperty('acceptDroppingUnproven')
  })

  // the library commits the staged key in the first pass and then refuses a second activateStagedKey (not-enrolled)
  const commitsStaged = (after: (n: number) => unknown) => {
    let n = 0
    return async (...a: unknown[]) => {
      const opts = a[4] as { activateStagedKey?: string }
      const m = mockMeta as { staged?: { serial: string } }
      if (opts.activateStagedKey) {
        if (m.staged?.serial !== opts.activateStagedKey) throw new VaultError('not-enrolled')
        mockMeta = { ...m, staged: undefined }
      }
      return after(n++)
    }
  }

  test('a capped pass that fails after the commit: the retry sends no staged key', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockRelock.mockImplementation(
      commitsStaged(n => {
        if (n === 0) return { ...spend, cappedInputs: 2 }
        if (n === 1) throw new VaultError('touch-timeout')
        return spend
      })
    )
    const { result } = await load()
    await act(() => result.current.openActivate())
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockError).toBe('err:touch-timeout')
    expect(result.current.meta?.staged).toBeUndefined()
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockError).toBeNull()
    expect(result.current.relock).toBeNull()
    expect(mockRelock.mock.calls[2][4]).not.toHaveProperty('activateStagedKey')
  })

  test('removal at five keys: unreachable deposits after the commit, the retry still finishes', async () => {
    mockMeta = vault(5, { staged: key(9) })
    mockProven = vault(5).keys
    mockBegin.mockResolvedValue({ complete: false })
    mockRelock.mockImplementation(
      commitsStaged(n =>
        n === 0 ? { ...spend, unreachable: { count: 1, satoshis: 5, keys: [{ pubkey: '021' }] } } : spend
      )
    )
    pressing('vault_key_action_remove', 'vault_remove_only', 'vault_ok')
    const { result } = await load()
    await act(() => result.current.keyActions(key(5) as never))
    await act(async () => {
      await result.current.runRelock()
    })
    // pass 1 committed the staged key: the screen knows, and the sheet is back for another key
    expect(result.current.meta?.staged).toBeUndefined()
    expect(result.current.relockShown).toBe(true)
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockError).toBeNull()
    expect(mockRelock).toHaveBeenCalledTimes(2)
    expect(mockRelock.mock.calls[1][4]).not.toHaveProperty('activateStagedKey')
    expect(mockRelock.mock.calls[1][4]).toMatchObject({ revokePubkey: '025' })
  })

  test('unreachable deposits without a removal: the keys screen sees the key as active', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockRelock.mockImplementation(
      commitsStaged(() => ({ ...spend, unreachable: { count: 1, satoshis: 5, keys: [{ pubkey: '029' }] } }))
    )
    pressing('vault_ok')
    const { result } = await load()
    await act(() => result.current.openActivate())
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relock).toBeNull()
    expect(result.current.meta?.staged).toBeUndefined()
  })

  test('a plain re-lock never passes the staged key', async () => {
    mockMeta = vault(2, { staged: key(9) })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    expect(mockRelock.mock.calls[0][4]).not.toHaveProperty('activateStagedKey')
  })

  test('a vault that holds nothing is confirmed by an existing key, with no re-lock', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockBalance.balance = 0
    const { result } = await load()
    await act(() => result.current.openActivate())
    expect(result.current.relock).toMatchObject({ activate: true, confirmEmpty: true })
    await act(async () => {
      await result.current.runRelock()
    })
    expect(mockActivateEmpty).toHaveBeenCalledWith(
      pm,
      'admin',
      '10001',
      expect.objectContaining({ isOnline: expect.any(Function) })
    )
    expect(mockRelock).not.toHaveBeenCalled()
  })

  test('if funds turn out to exist, the empty path falls back to a re-lock', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockBalance.balance = 0
    mockActivateEmpty.mockRejectedValue(new VaultError('relock-required'))
    const { result } = await load()
    await act(() => result.current.openActivate())
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relock?.confirmEmpty).toBe(false)
    expect(result.current.relockError).toBe('err:relock-required')
    await act(async () => {
      await result.current.runRelock()
    })
    expect(mockRelock.mock.calls[0][4]).toMatchObject({ activateStagedKey: '10009' })
  })

  test('while the balance is unknown it waits instead of choosing a path', async () => {
    mockMeta = vault(2, { staged: key(9) })
    mockBalance.balance = null
    const { result } = await load()
    await act(() => result.current.openActivate())
    expect(result.current.relock).toBeNull()
  })

  test('at five keys it says to remove one first and opens no re-lock', async () => {
    mockMeta = vault(5, { staged: key(9) })
    mockProven = vault(5).keys
    pressing('vault_ok')
    const { result } = await load()
    await act(() => result.current.openActivate())
    expect(alerts[0].message).toBe(
      'The vault locks to at most five keys. Remove a key you no longer use. The new key is activated at the same time.'
    )
    expect(result.current.relock).toBeNull()
  })

  test('removing a key at five keys commits the staged key in the same re-lock', async () => {
    mockMeta = vault(5, { staged: key(9) })
    mockProven = vault(5).keys
    mockBegin.mockResolvedValue({ complete: false })
    pressing('vault_key_action_remove', 'vault_remove_only')
    const { result } = await load()
    await act(() => result.current.keyActions(key(5) as never))
    expect(result.current.relock).toMatchObject({
      activate: true,
      revoke: expect.objectContaining({ serial: '10005' })
    })
    await act(async () => {
      await result.current.runRelock()
    })
    expect(mockRelock.mock.calls[0][4]).toMatchObject({ activateStagedKey: '10009', revokePubkey: '025' })
  })

  test('removing a key below five keys leaves the staged key alone', async () => {
    mockMeta = vault(3, { staged: key(9) })
    mockProven = vault(3).keys
    mockBegin.mockResolvedValue({ complete: false })
    pressing('vault_key_action_remove', 'vault_remove_only')
    const { result } = await load()
    await act(() => result.current.keyActions(key(3) as never))
    expect(result.current.relock?.activate).toBeFalsy()
  })

  test('one staged key at a time: Add a key is off while one waits', async () => {
    mockMeta = vault(2, { staged: key(9) })
    const { result } = await load()
    expect(result.current.canAdd).toBe(false)
  })

  test('removing the staged key asks first, then needs no tap', async () => {
    mockMeta = vault(2, { staged: key(9) })
    pressing('Remove this key', 'Remove this key')
    const { result } = await load()
    await act(() => result.current.stagedActions())
    expect(alerts[1].message).toBe('The key stays on the YubiKey. You can add it again.')
    expect(mockDiscard).toHaveBeenCalledWith('scope', { wallet: pm, adminOriginator: 'admin' })
  })

  test('a cancelled removal changes nothing', async () => {
    mockMeta = vault(2, { staged: key(9) })
    pressing('Remove this key', 'vault_cancel')
    const { result } = await load()
    await act(() => result.current.stagedActions())
    expect(mockDiscard).not.toHaveBeenCalled()
  })
})

describe('a re-lock with unchecked keys', () => {
  const refuse = (code: string, details?: Record<string, string | number>) =>
    mockRelock.mockRejectedValueOnce(
      new VaultError(code as ConstructorParameters<typeof VaultError>[0], code, undefined, details)
    )

  test('keys-unproven shows Check key and Continue without them, and re-locks nothing yet', async () => {
    mockMeta = vault(3)
    mockProven = [key(1), key(2)]
    refuse('keys-unproven', { serials: '10003' })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockError).toBe('err:keys-unproven')
    expect(result.current.relockFailureActions).toEqual(['check-key', 'continue-without'])
    expect(mockRelock).toHaveBeenCalledTimes(1)
    expect(mockRelock.mock.calls[0][4]).not.toHaveProperty('acceptDroppingUnproven')
  })

  test('Continue without them warns, naming the keys, and only a yes drops them', async () => {
    mockMeta = vault(3)
    mockProven = [key(1), key(2)]
    refuse('keys-unproven', { serials: '10003' })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    pressing('Check keys first')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(alerts[0]).toMatchObject({
      title: 'Leave out unchecked keys?',
      message:
        'These keys haven’t been checked on this phone: Key 3. The money left in the vault will no longer open with them.',
      buttons: ['Check keys first', 'Continue']
    })
    expect(mockRelock).toHaveBeenCalledTimes(1)
    pressing('Continue')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(mockRelock).toHaveBeenCalledTimes(2)
    expect(mockRelock.mock.calls[1][4]).toMatchObject({ acceptDroppingUnproven: true })
  })

  test('Continue without them names the unchecked keys when the toolbox error names none', async () => {
    mockMeta = vault(3)
    mockProven = [key(1), key(2)]
    refuse('keys-unproven')
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    pressing('Check keys first')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(alerts[0].message).toBe(
      'These keys haven’t been checked on this phone: Key 3. The money left in the vault will no longer open with them.'
    )
    expect(mockRelock).toHaveBeenCalledTimes(1)
  })

  test('the fallback names every unchecked key, in lock order', async () => {
    mockMeta = vault(4)
    mockProven = [key(1)]
    refuse('keys-unproven')
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    pressing('Check keys first')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(alerts[0].message).toContain('Key 2, Key 3, Key 4')
  })

  test('a named list still wins over the fallback', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    refuse('keys-unproven', { serials: '10003' })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    pressing('Check keys first')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(alerts[0].message).toContain('Key 3')
    expect(alerts[0].message).not.toContain('Key 2')
  })

  test('the fallback still needs a yes', async () => {
    mockMeta = vault(3)
    mockProven = [key(1), key(2)]
    refuse('keys-unproven')
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    pressing('Check keys first')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(mockRelock).toHaveBeenCalledTimes(1)
    pressing('Continue')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(mockRelock).toHaveBeenCalledTimes(2)
    expect(mockRelock.mock.calls[1][4]).toMatchObject({ acceptDroppingUnproven: true })
  })

  test('Check key closes the sheet and opens the check for the key named', async () => {
    mockMeta = vault(3)
    mockProven = [key(1), key(2)]
    refuse('keys-unproven', { serials: '10003' })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    await act(() => result.current.runFailureAction('check-key'))
    expect(result.current.relock).toBeNull()
    expect(result.current.adopting?.record.serial).toBe('10003')
  })

  test('not-enough-proven-keys offers a way out each time, including Withdraw everything', async () => {
    mockMeta = vault(3)
    mockProven = [key(1)]
    refuse('not-enough-proven-keys', { proven: 1 })
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockFailureActions).toEqual(['check-another', 'add-key', 'withdraw-all'])
    await act(() => result.current.runFailureAction('withdraw-all'))
    expect(mockBack).toHaveBeenCalled()
    expect(mockRelock.mock.calls.every(c => !('acceptDroppingUnproven' in c[4]))).toBe(true)
  })

  test('lookup-unknown is a retry, and the retry runs the re-lock again', async () => {
    mockMeta = vault(2)
    refuse('lookup-unknown')
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockFailureActions).toEqual(['retry'])
    await act(() => result.current.runFailureAction('retry'))
    expect(mockRelock).toHaveBeenCalledTimes(2)
  })

  test('no checked key means no key to tap', async () => {
    mockMeta = vault(2)
    mockProven = []
    const { result } = await load()
    act(() => result.current.openRelock({ reason: 'r' }))
    expect(result.current.relockCandidates).toEqual([])
    expect(result.current.relockSerial).toBeUndefined()
  })

  test('the lost-key walk: one checked key, a staged key, Continue without them carries both flags', async () => {
    // two keys listed, only Key 1 is held; Key 3 is staged. The phone has Key 1 and the phrase.
    mockMeta = vault(2, { staged: key(3) })
    mockProven = [key(1)]
    refuse('keys-unproven', { serials: '10002' })
    const { result } = await load()
    await act(() => result.current.openActivate())
    await act(async () => {
      await result.current.runRelock()
    })
    expect(result.current.relockFailureActions).toEqual(['check-key', 'continue-without'])
    pressing('Continue')
    await act(() => result.current.runFailureAction('continue-without'))
    expect(mockRelock).toHaveBeenCalledTimes(2)
    expect(mockRelock.mock.calls[1][4]).toMatchObject({ activateStagedKey: '10003', acceptDroppingUnproven: true })
    // the first try carried neither the drop flag nor anything else the person had not agreed to
    expect(mockRelock.mock.calls[0][4]).toMatchObject({ activateStagedKey: '10003' })
    expect(mockRelock.mock.calls[0][4]).not.toHaveProperty('acceptDroppingUnproven')
  })
})
