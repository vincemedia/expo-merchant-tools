// Evidence tests for the Vault refusal, run against the real toolbox code with only the
// platform modules faked.
//  - the strict keychain read behaves as vaultEligibility needs (both platforms share this JS path)
//  - a wallet restored from a key (slices or hex) stores only a recovered key, never a mnemonic
const mockItems = new Map<string, string>()
const mockState = { failReads: false }

jest.mock('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'afterFirstUnlockThisDeviceOnly',
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'whenUnlockedThisDeviceOnly',
  getItemAsync: async (key: string) => {
    if (mockState.failReads) throw new Error('keychain unavailable')
    return mockItems.get(key) ?? null
  },
  setItemAsync: async () => {},
  deleteItemAsync: async () => {}
}))
jest.mock('expo-local-authentication', () => ({}))
jest.mock('@react-native-async-storage/async-storage', () => ({}))
// The secrets index pulls in modules that do not load in jest. Point hasSecret at the real store.ts.
jest.mock('@bsv/expo-wallet-toolbox/core/services/secrets', () => ({
  hasSecret: (...args: unknown[]) =>
    (
      jest.requireActual('@bsv/expo-wallet-toolbox/core/services/secrets/store').hasSecret as (
        ...a: unknown[]
      ) => unknown
    )(...args)
}))

import { restoreWallet, type RestoreWalletDeps } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import { hasSecret } from '@bsv/expo-wallet-toolbox/core/services/secrets'
import { vaultEligibility } from '../src/vault/vaultEligibility'

type Name = 'mnemonic' | 'recoveredKey'

describe('hasSecret strict (real store.ts, faked keychain)', () => {
  beforeEach(() => {
    mockItems.clear()
    mockState.failReads = false
  })

  // the default dependency: the real wiring, no deps passed
  test('a stored mnemonic item gives ok', async () => {
    mockItems.set('envV1.mnemonic', '{}')
    expect(await vaultEligibility()).toBe('ok')
  })

  test('only a stored recovered key item gives no-mnemonic', async () => {
    mockItems.set('envV1.recoveredKey', '{}')
    expect(await vaultEligibility()).toBe('no-mnemonic')
  })

  test('an empty keychain gives unknown (fails closed)', async () => {
    expect(await vaultEligibility()).toBe('unknown')
  })

  test('an unreadable keychain gives unknown, not no-mnemonic', async () => {
    mockItems.set('envV1.recoveredKey', '{}')
    mockState.failReads = true
    await expect(hasSecret('mnemonic', { strict: true })).rejects.toThrow('keychain unavailable')
    expect(await vaultEligibility()).toBe('unknown')
  })

  test('without strict an unreadable keychain reads as absent (why strict is needed)', async () => {
    mockState.failReads = true
    expect(await hasSecret('mnemonic')).toBe(false)
  })
})

describe('a wallet restored from a key stores no mnemonic (real restoreWallet)', () => {
  function fakeDeps() {
    const store = new Set<Name>()
    const calls: string[] = []
    const deps: RestoreWalletDeps = {
      setMnemonic: async () => (calls.push('setMnemonic'), store.add('mnemonic'), true),
      setRecoveredKey: async () => (calls.push('setRecoveredKey'), store.add('recoveredKey'), true),
      deleteMnemonic: async () => (calls.push('deleteMnemonic'), void store.delete('mnemonic')),
      deleteRecoveredKey: async () => (calls.push('deleteRecoveredKey'), void store.delete('recoveredKey')),
      buildWalletFromMnemonic: async () => {},
      buildWalletFromRecoveredKey: async () => {},
      rebuildWallet: async () => {},
      isWalletBuilt: () => false,
      hasStoredIdentity: async () => store.size > 0,
      getBackupRestore: () => ({ phase: 'idle' }),
      attest: async () => {}
    }
    return { store, calls, deps }
  }

  test('a key secret (slices or hex key) replaces any mnemonic and the Vault is refused', async () => {
    const { store, calls, deps } = fakeDeps()
    store.add('mnemonic') // an earlier mnemonic wallet on this device
    const out = await restoreWallet(
      deps,
      { kind: 'wif', wif: 'x', identityKey: 'id' },
      { restore: false, medium: 'shares' }
    )
    expect(out.kind).toBe('ok')
    expect(calls).toContain('setRecoveredKey')
    expect(calls).not.toContain('setMnemonic')
    expect(calls).toContain('deleteMnemonic')
    expect([...store]).toEqual(['recoveredKey'])
    expect(await vaultEligibility({ hasSecret: async n => store.has(n) })).toBe('no-mnemonic')
  })

  test('a phrase secret leaves a mnemonic only and the Vault is allowed', async () => {
    const { store, deps } = fakeDeps()
    store.add('recoveredKey')
    await restoreWallet(
      deps,
      { kind: 'mnemonic', mnemonic: 'm', identityKey: 'id' },
      { restore: false, medium: 'phrase' }
    )
    expect([...store]).toEqual(['mnemonic'])
    expect(await vaultEligibility({ hasSecret: async n => store.has(n) })).toBe('ok')
  })
})
