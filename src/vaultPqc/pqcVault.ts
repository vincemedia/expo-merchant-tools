// The Post-quantum Vault as the app reads it: is it offered, what this phone holds, and how much is in it.
// The toolbox does the work (core/services/vaultPqc); it has no balance reader, so the basket is summed here.
import {
  VAULT_PQC_BASKET,
  VaultError,
  isVaultAvailable,
  isVaultPqcAvailable,
  resolveHeldVaultPqcDeposit,
  resolveHeldVaultPqcWithdrawal,
  vaultPqcStoreReader,
  type VaultPqcDepositWallet,
  type VaultPqcKeyRecord,
  type VaultPqcMeta
} from '@bsv/expo-wallet-toolbox'

/** Bytes of one `wots-plus-rfc8391` lock: what a deposit's network fee pays for. */
export const PQC_LOCK_BYTES = 39_619

export type PqcStored =
  | { kind: 'none' }
  | { kind: 'ready'; meta: VaultPqcMeta }
  /** a record is stored but does not read as a Vault: only Forget and Restore help */
  | { kind: 'damaged' }

export async function readPqcStored(): Promise<PqcStored> {
  try {
    const meta = await vaultPqcStoreReader.getMeta()
    return meta ? { kind: 'ready', meta } : { kind: 'none' }
  } catch (e) {
    // the wallet changed under the read: the next read answers for the new one
    if (e instanceof VaultError && e.code === 'scope-changed') return { kind: 'none' }
    return { kind: 'damaged' }
  }
}

type Chain = Parameters<typeof isVaultPqcAvailable>[0]

/**
 * offered: set up, deposit and restore are open. holds: this phone has one, for this wallet. A phone that already
 * holds this Vault keeps showing it when the switch is off, so money is never locked in by a rollback.
 */
export function pqcAccess(chain: Chain, profile: number, stored: PqcStored['kind'] | null) {
  const offered = isVaultPqcAvailable(chain, profile)
  const holds = stored === 'ready' || stored === 'damaged'
  const reach = holds && isVaultAvailable(chain, profile)
  return { offered, holds: reach }
}

const PAGE = 1000

/** Satoshis in the Post-quantum basket. Throws when the wallet can't list it: an unknown amount is never 0. */
export async function readPqcBalance(w: VaultPqcDepositWallet, admin: string): Promise<number> {
  let sum = 0
  for (let offset = 0; ;) {
    const page = (await w.listOutputs({ basket: VAULT_PQC_BASKET, limit: PAGE, offset }, admin)) as {
      totalOutputs: number
      outputs: { satoshis: number }[]
    }
    for (const o of page.outputs) sum += o.satoshis
    offset += page.outputs.length
    if (page.outputs.length === 0 || offset >= page.totalOutputs) return sum
  }
}

/** Finish what a crash left half done. Every move refuses (`action-pending`) until this has run. */
export async function finishHeldPqc(w: VaultPqcDepositWallet, admin: string): Promise<'finished' | 'nothing'> {
  let finished = false
  for (const resolve of [resolveHeldVaultPqcDeposit, resolveHeldVaultPqcWithdrawal]) {
    const result = await resolve(w, admin)
    if (result.kind === 'failed') throw result.error
    if (result.kind !== 'nothing-held') finished = true
  }
  return finished ? 'finished' : 'nothing'
}

export const pqcKeyLabel = (k: Pick<VaultPqcKeyRecord, 'nickname' | 'serial'>) =>
  k.nickname ? `${k.nickname} · ${k.serial}` : k.serial
