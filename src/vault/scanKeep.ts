// The last report-only scan of this wallet, kept on this phone so the Vault pages do not scan again on every
// visit: a scan can take minutes. One record, for one wallet (`owner` = network + identity key): a different
// wallet never reads it. It is a convenience, not the record: the record is the blockchain, and "Scan again"
// reads it afresh. App-local AsyncStorage, this installation's own.
import AsyncStorage from '@react-native-async-storage/async-storage'
import type { VaultScanResult } from '@bsv/expo-wallet-toolbox'

const KEY = 'bitcoinsv.vaultScan.v1'

export interface KeptScan {
  /** when the scan ended, ISO */
  at: string
  result: VaultScanResult
}

/** The kept scan of `owner`, or null (none, another wallet's, unreadable). Never throws. */
export async function loadKeptScan(owner: string): Promise<KeptScan | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY)
    if (!raw) return null
    const kept = JSON.parse(raw) as { owner?: unknown; at?: unknown; result?: unknown }
    if (kept.owner !== owner || typeof kept.at !== 'string' || !kept.result || typeof kept.result !== 'object') {
      return null
    }
    return { at: kept.at, result: kept.result as VaultScanResult }
  } catch {
    return null
  }
}

/** Keep `result` as the last scan of `owner`. Never throws. */
export async function keepScan(owner: string, result: VaultScanResult, at: string): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify({ owner, at, result }))
  } catch {
    // not kept: the next visit offers a scan
  }
}

/** Drop the kept scan: the vault on this phone changed, so the report is out of date. Never throws. */
export async function forgetKeptScan(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEY)
  } catch {
    // stays until the next scan replaces it
  }
}
