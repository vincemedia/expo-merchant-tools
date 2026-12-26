// The chain check the Vault wizard runs before a YubiKey is reset or its Vault slot replaced, wired to this app's
// wallet, chain lookup (with the WhatsOnChain key header) and rules (src/vault/resetGate.ts).
//
// `check` takes two options from the wizard:
//  - `onProgress`: called after each place the scan checks, so the screen can show how far the check is;
//  - `signal`: aborted when the person skips the check or leaves the page. The scan then stops in seconds.
//
// The scan starts only from a button. The wizard calls `check` by itself when its reset page opens, so that call is
// answered "skipped" at once and nothing is sent: the page then shows "Check the blockchain" beside the sentence about
// lost funds, and a skipped check never opens the plain reset (resetGate.ts). That button makes the wizard drop the
// old check and ask again in the same step; a page that opens later asks without that, and waits for the button again.
// The returned object changes only when the wallet changes. The wizard restarts its check when it changes, so
// progress is kept in the wizard, never here.
import { useMemo } from 'react'
import { checkVaultCardFunds, useWallet, type VaultCardFunds, type VaultWallet } from '@bsv/expo-wallet-toolbox'
import { guardCardCheckLookup } from './cardCheckLookup'
import { resetArgs } from './resetGate'
import { SCAN_GAP, trackScan, type ScanProgress } from './scanProgress'
import { vaultChainLookup } from './vaultEnv'

export interface CardCheckOptions {
  onProgress?: (progress: ScanProgress) => void
  signal?: AbortSignal
}

export function useCardGate() {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const pm = managers?.permissionsManager
  return useMemo(() => {
    /** the key whose check was dropped in this same step: the next call for it comes from the person's button */
    let again: string | null = null
    return pm
      ? {
          check: async (serial: string, options: CardCheckOptions = {}): Promise<VaultCardFunds> => {
            const asked = again === serial
            again = null
            options.signal?.addEventListener('abort', () => {
              again = serial
              // a closed page drops its check too, but no call follows it in the same step
              queueMicrotask(() => {
                again = null
              })
            })
            if (!asked) return { kind: 'unknown', serial, reason: 'skipped', problems: 0 }
            const guarded = guardCardCheckLookup(vaultChainLookup(selectedNetwork), { signal: options.signal })
            const lookup = options.onProgress ? trackScan(guarded.lookup, SCAN_GAP, options.onProgress) : guarded.lookup
            const result = await checkVaultCardFunds(
              pm as unknown as VaultWallet,
              adminOriginator,
              lookup,
              selectedNetwork,
              serial,
              SCAN_GAP
            )
            if (result.kind !== 'unknown') return result
            // the first lookup that failed says more than the scan's own summary of the failures after it
            const failure = guarded.failure()
            return failure ? { ...result, reason: failure } : result
          },
          args: resetArgs
        }
      : undefined
  }, [pm, adminOriginator, selectedNetwork])
}
