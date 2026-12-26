// Restoring a Vault on a phone that has none (or a wrong one): the recovery phrase brings the record back from the
// chain, a YubiKey proves which vault is meant.
//  - restoreWithKey: scan, tap one key (PIN and touch), keep the vault that key opens. If several vaults contain
//    that key, nothing is restored and the groups are listed; the person picks one and taps again (`groupId`).
//    Its scan can take minutes, so it says how far it is (`progress`, src/vault/scanProgress.ts).
//  - restoreFromTxids: the same tap, but the deposits come from transaction IDs (the exit when an address is too
//    busy to read).
//  - forgetSetup: the way out of conflicting or planted records on this phone. It removes the local setup only.
// A restore never happens without a tap. // A restore never writes a lock: it only brings back records and outputs. Funds are not touched, so R1 holds.
import { useCallback, useRef, useState } from 'react'
import {
  VaultError,
  forgetVaultSetup,
  proveHeldVaultKey,
  recoverVaultFromTxidsWithKey,
  recoverVaultWithKey,
  useWallet,
  type AdoptPhase,
  type VaultInstructionKey,
  type VaultInstructionsV7,
  type VaultScanResult,
  type VaultWallet
} from '@bsv/expo-wallet-toolbox'
import { vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { NO_PROGRESS, SCAN_GAP, trackScan, type ScanProgress } from './scanProgress'
import { scanView, type ScanView } from './scanView'
import { parseTxids } from './txidInput'
import { vaultChainLookup } from './vaultEnv'

const PIN = /^[0-9]{6,8}$/

export type RestorePhase = 'scanning' | AdoptPhase | null

type Prove = (records: readonly VaultInstructionsV7[]) => Promise<VaultInstructionKey>

export function useVaultRestore(opts: { onRestored?: (result: VaultScanResult) => void } = {}) {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const pm = managers?.permissionsManager
  const [pin, setPinState] = useState('')
  const [phase, setPhase] = useState<RestorePhase>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [view, setView] = useState<ScanView | null>(null)
  // how far the scan of a key restore is; null when no such scan runs
  const [progress, setProgress] = useState<ScanProgress | null>(null)
  const running = useRef(false)
  const onRestored = useRef(opts.onRestored)
  onRestored.current = opts.onRestored

  const setPin = useCallback((next: string) => {
    setError(null)
    setPinState(next)
  }, [])

  const finish = useCallback((result: VaultScanResult & { key?: unknown }) => {
    setView(scanView(result))
    // restored: something came back, or the tapped key was checked on a vault the phone already held. A tapped key
    // that opens ONLY a vault the phone did not take (a locally set-up vault A, a tap of a key of vault B) comes back
    // with `found: 0`, `key` set, no conflict and that vault in `setApart`: nothing was restored and no key was
    // checked, so it is not "restored" (the screen keeps its Forget this setup exit)
    const apart = (result.setApart?.length ?? 0) > 0
    if (!result.conflict && (result.found > 0 || (!!result.key && !apart))) onRestored.current?.(result)
  }, [])

  const fail = useCallback((e: unknown) => {
    const vaultError = e instanceof VaultError ? e : undefined
    console.error('[vault] restore failed:', e instanceof Error ? e.message : e)
    if (vaultError?.code === 'pin-invalid') setPinState('')
    setError(vaultErrorCopy(vaultError?.code, { count: vaultError?.retriesLeft }))
  }, [])

  const runTapped = useCallback(
    async (call: (w: VaultWallet, prove: Prove) => Promise<VaultScanResult>): Promise<VaultScanResult | null> => {
      if (!pm || running.current || !PIN.test(pin)) return null
      running.current = true
      setBusy(true)
      setError(null)
      setPhase('scanning')
      try {
        const result = await call(pm as unknown as VaultWallet, records =>
          proveHeldVaultKey({
            records,
            getPin: async () => pin,
            onPhase: setPhase,
            nfcMessage: i18n.t('vault_nfc_adopt_message') as string
          })
        )
        finish(result)
        return result
      } catch (e) {
        fail(e)
        return null
      } finally {
        running.current = false
        setBusy(false)
        setPhase(null)
        setProgress(null)
      }
    },
    [pm, pin, finish, fail]
  )

  const restoreWithKey = useCallback(
    (groupId?: string) =>
      runTapped((w, prove) => {
        setProgress(NO_PROGRESS)
        return recoverVaultWithKey(
          w,
          adminOriginator,
          trackScan(vaultChainLookup(selectedNetwork), SCAN_GAP, setProgress),
          selectedNetwork,
          prove,
          SCAN_GAP,
          groupId ? { groupId } : undefined
        )
      }),
    [runTapped, adminOriginator, selectedNetwork]
  )

  /** Restore from transaction IDs with one tap. Text that is not transaction IDs is refused before any scan or tap. */
  const restoreFromTxids = useCallback(
    (text: string, groupId?: string): Promise<VaultScanResult | null> => {
      const parsed = parseTxids(text)
      if (!parsed.ok) {
        setError(parsed.message)
        return Promise.resolve(null)
      }
      return runTapped((w, prove) =>
        recoverVaultFromTxidsWithKey(
          w,
          adminOriginator,
          vaultChainLookup(selectedNetwork),
          selectedNetwork,
          parsed.txids,
          prove,
          undefined,
          groupId ? { groupId } : undefined
        )
      )
    },
    [runTapped, adminOriginator, selectedNetwork]
  )

  /** Returns true when the setup was forgotten. The screen asks first (RESTORE_COPY.forgetBody). */
  const forgetSetup = useCallback(async (): Promise<boolean> => {
    if (!pm || running.current) return false
    running.current = true
    setBusy(true)
    setError(null)
    try {
      await forgetVaultSetup(pm as unknown as VaultWallet, adminOriginator)
      setView(null)
      return true
    } catch (e) {
      fail(e)
      return false
    } finally {
      running.current = false
      setBusy(false)
    }
  }, [pm, adminOriginator, fail])

  return {
    pin,
    setPin,
    pinOk: PIN.test(pin),
    phase,
    progress: phase === 'scanning' ? progress : null,
    busy,
    error,
    view,
    restoreWithKey,
    restoreFromTxids,
    forgetSetup
  }
}
