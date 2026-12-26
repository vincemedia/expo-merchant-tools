// "Scan the blockchain for deposits": reads the chain for a Vault's deposits on the toolbox's one lookup
// (found / none / unknown). A scan only REPORTS, unless this phone already holds a vault with a checked key; then it
// adds what the chain shows (idempotent, safe at any time). It never restores a vault this phone does not hold (that
// needs a tap: src/vault/useVaultRestore.ts), never removes anything and never infers that a key was removed.
//
// A scan can take minutes, so it starts only when the person asks, it says how far it is (src/vault/scanProgress.ts)
// and, with `keep`, its report is kept for this wallet (src/vault/scanKeep.ts). The screens that pass `keep` share
// one scan: a scan started on one shows on the other, and it goes on when the person leaves the screen.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  VaultError,
  scanVaultDeposits,
  useWallet,
  type VaultScanResult,
  type VaultWallet
} from '@bsv/expo-wallet-toolbox'
import { vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import { forgetKeptScan, keepScan, loadKeptScan } from './scanKeep'
import { NO_PROGRESS, SCAN_GAP, trackScan, type ScanProgress } from './scanProgress'
import { scanView, type ScanView } from './scanView'
import { vaultChainLookup } from './vaultEnv'

export type ScanState =
  | { phase: 'idle' }
  | { phase: 'scanning'; progress?: ScanProgress }
  /** `at`: when the scan ended (ISO). `kept`: read from this phone, not scanned in this visit. */
  | { phase: 'done'; result: VaultScanResult; view: ScanView; at?: string; kept?: boolean }
  | { phase: 'failed'; code?: string; message: string }

interface Session {
  state: ScanState
  busy: boolean
  /** The wallet the state is about (kept scans only). */
  owner: string | null
  listeners: Set<() => void>
}

const newSession = (): Session => ({ state: { phase: 'idle' }, busy: false, owner: null, listeners: new Set() })

/** The one scan the `keep` screens share. */
const shared = newSession()

function put(session: Session, state: ScanState) {
  session.state = state
  session.listeners.forEach(l => l())
}

/** The vault on this phone changed (set up, restored, forgotten): the kept report and the shared one are out of
 * date. A "nothing found" report from before must never open Set up once a vault is on the chain. */
export async function dropKeptScan(): Promise<void> {
  await forgetKeptScan()
  if (!shared.busy && shared.state.phase !== 'idle') put(shared, { phase: 'idle' })
}

/** Test seam: the shared scan as new. */
export function resetSharedScan(): void {
  shared.busy = false
  shared.owner = null
  put(shared, { phase: 'idle' })
}

export function useVaultScan(opts: { onFound?: () => void; keep?: boolean } = {}) {
  const { managers, adminOriginator, selectedNetwork } = useWallet()
  const pm = managers?.permissionsManager
  const keep = !!opts.keep
  const own = useRef<Session | null>(null)
  if (!own.current) own.current = newSession()
  const session = keep ? shared : own.current
  const state = useSyncExternalStore(
    useCallback(
      (l: () => void) => {
        session.listeners.add(l)
        return () => void session.listeners.delete(l)
      },
      [session]
    ),
    () => session.state
  )
  const onFound = useRef(opts.onFound)
  onFound.current = opts.onFound
  const mounted = useRef(true)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // Whose scan this is: a kept report is read and written for one wallet only. '' = could not tell: keep nothing.
  const [owner, setOwner] = useState<string | null>(keep ? null : '')
  useEffect(() => {
    if (!keep || !pm) return
    let live = true
    void (pm as unknown as VaultWallet)
      .getPublicKey({ identityKey: true }, adminOriginator)
      .then(r => `${selectedNetwork}:${r.publicKey}`)
      .catch(() => '')
      .then(async who => {
        if (!live) return
        if (session.owner !== who) {
          // another wallet's scan is not this wallet's
          session.owner = who
          if (!session.busy) put(session, { phase: 'idle' })
        }
        if (who && session.state.phase === 'idle') {
          const kept = await loadKeptScan(who)
          if (kept && live && session.owner === who && session.state.phase === 'idle' && !session.busy) {
            put(session, { phase: 'done', result: kept.result, view: scanView(kept.result), at: kept.at, kept: true })
          }
        }
        if (live) setOwner(who)
      })
    return () => {
      live = false
    }
  }, [keep, pm, adminOriginator, selectedNetwork, session])

  /** "Scan the blockchain for deposits" and "Scan again". */
  const scan = useCallback(async (): Promise<VaultScanResult | null> => {
    if (!pm || session.busy || owner === null) return null
    session.busy = true
    const mine = () => !keep || session.owner === owner
    put(session, { phase: 'scanning', progress: NO_PROGRESS })
    try {
      const lookup = trackScan(vaultChainLookup(selectedNetwork), SCAN_GAP, progress => {
        if (mine()) put(session, { phase: 'scanning', progress })
      })
      const result = await scanVaultDeposits(
        pm as unknown as VaultWallet,
        adminOriginator,
        lookup,
        selectedNetwork,
        SCAN_GAP
      )
      const at = new Date().toISOString()
      if (keep && owner) {
        // only a report is kept: a scan that added deposits changed the vault on this phone
        if (result.found === 0) await keepScan(owner, result, at)
        else await forgetKeptScan()
      }
      if (mine()) put(session, { phase: 'done', result, view: scanView(result), at })
      if (result.found > 0 && mounted.current) onFound.current?.()
      return result
    } catch (error) {
      const code = error instanceof VaultError ? error.code : undefined
      console.error('[vault] chain read failed:', error instanceof Error ? error.message : error)
      if (mine()) put(session, { phase: 'failed', code, message: vaultErrorCopy(code) })
      return null
    } finally {
      session.busy = false
      // the wallet changed while this scan ran: its result is not shown, and the new wallet starts with no scan
      if (!mine() && session.state.phase === 'scanning') put(session, { phase: 'idle' })
    }
  }, [pm, session, owner, keep, adminOriginator, selectedNetwork])

  /** The vault on this phone changed (a restore): the kept report is out of date. */
  const forgetKept = useCallback(() => dropKeptScan(), [])

  return { state, scan, scanning: state.phase === 'scanning', ready: !!pm && owner !== null, forgetKept }
}
