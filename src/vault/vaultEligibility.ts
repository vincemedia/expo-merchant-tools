// Whether this wallet may set up a Vault. The Vault's salt, marker and record
// keys derive from the wallet's primary key. Only a wallet made from a recovery
// phrase has a phrase to bring a Vault back, so one restored from a key (a
// stored key, no phrase) is refused. A check that can't tell refuses too.
import { useCallback, useEffect, useState } from 'react'
import { hasSecret } from '@bsv/expo-wallet-toolbox/core/services/secrets'
import { appT } from '../i18n'
import { canSetUpVault } from '@bsv/expo-wallet-toolbox/core/services/vault/walletKind'

export type VaultEligibility = 'ok' | 'no-mnemonic' | 'unknown'

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const VAULT_ELIGIBILITY_COPY = {
  get noMnemonic() {
    return appT('vault.eligibility.noMnemonic')
  },
  get unknown() {
    return appT('vault.eligibility.unknown')
  },
  get back() {
    return appT('common.back')
  },
  get retry() {
    return appT('common.tryAgain')
  }
}

type SecretName = 'mnemonic' | 'recoveredKey'

export async function vaultEligibility(
  deps: { hasSecret: (name: SecretName) => Promise<boolean>; canSetUp?: () => Promise<{ ok: boolean }> } = {
    hasSecret: n => hasSecret(n, { strict: true }),
    canSetUp: canSetUpVault
  }
): Promise<VaultEligibility> {
  try {
    // the toolbox refuses a wallet with a stored key and no phrase too; its answer comes first
    if (deps.canSetUp && !(await deps.canSetUp()).ok) return 'no-mnemonic'
    if (await deps.hasSecret('mnemonic')) return 'ok'
    if (await deps.hasSecret('recoveredKey')) return 'no-mnemonic'
    return 'unknown'
  } catch {
    return 'unknown'
  }
}

export function useVaultEligibility(): { status: 'checking' | VaultEligibility; recheck: () => void } {
  const [status, setStatus] = useState<'checking' | VaultEligibility>('checking')
  const [round, setRound] = useState(0)
  useEffect(() => {
    let live = true
    setStatus('checking')
    void vaultEligibility().then(s => live && setStatus(s))
    return () => {
      live = false
    }
  }, [round])
  const recheck = useCallback(() => setRound(r => r + 1), [])
  return { status, recheck }
}
