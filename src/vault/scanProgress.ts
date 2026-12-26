// How far a scan is. The toolbox's scan reports nothing while it runs, but every place it checks is one marker
// lookup on the chain lookup the app hands it, so a wrapper around that lookup can count. The scan stops after
// `gap` places in a row with no history: the end is `gap` minus the current run of empty places away, at the
// least. A place with history moves the end out, so the fraction is held and never goes back.
// A place with history also has transactions to read, one lookup each, and that can take minutes. The place counts
// as done in steps, one per transaction read, so the bar keeps moving while the scan reads them.
import type { VaultChainLookup } from '@bsv/expo-wallet-toolbox'
import { appT } from '../i18n'

/** Empty places in a row that end a scan. Passed to the scan and to the counter, so the two agree. */
export const SCAN_GAP = 20

export interface ScanProgress {
  /** Places checked so far. */
  checked: number
  /** 0 to 1, never lower than an earlier value. */
  fraction: number
}

export const NO_PROGRESS: ScanProgress = { checked: 0, fraction: 0 }

/** `lookup`, with `onProgress` called after each place the scan checks. */
export function trackScan(
  lookup: VaultChainLookup,
  gap: number,
  onProgress: (progress: ScanProgress) => void
): VaultChainLookup {
  let checked = 0
  let emptyRun = 0
  let best = 0
  // the transactions of the last place checked: how many it has, and how many were read
  let rows = 0
  let rowsRead = 0
  const emit = () => {
    const left = Math.max(0, gap - emptyRun)
    const done = checked - (rows > 0 ? 1 - rowsRead / rows : 0)
    best = Math.max(best, done / (checked + left))
    onProgress({ checked, fraction: best })
  }
  const note = (empty: boolean | null, rowCount = 0) => {
    checked++
    // null = the lookup could not tell: the scan counts it neither as empty nor as used
    if (empty !== null) emptyRun = empty ? emptyRun + 1 : 0
    rows = rowCount
    rowsRead = 0
    emit()
  }
  const rowRead = () => {
    if (rowsRead >= rows) return
    rowsRead++
    emit()
  }
  const { markerHistory, transactionsForLockingScript, transactionForTxid } = lookup
  const counted: VaultChainLookup['transactionForTxid'] = async txid => {
    try {
      return await transactionForTxid(txid)
    } finally {
      rowRead()
    }
  }
  if (markerHistory) {
    return {
      ...lookup,
      transactionForTxid: counted,
      markerHistory: async script => {
        try {
          const history = await markerHistory(script)
          const txids = history.status === 'none' ? [] : history.txids
          note(
            history.status === 'none' ? true : history.status === 'found' || txids.length > 0 ? false : null,
            new Set(txids.map(txid => txid.toLowerCase())).size
          )
          return history
        } catch (error) {
          note(null)
          throw error
        }
      }
    }
  }
  return {
    ...lookup,
    transactionForTxid: counted,
    transactionsForLockingScript: async script => {
      try {
        const txids = await transactionsForLockingScript(script)
        note(txids.length === 0, new Set(txids.map(txid => txid.toLowerCase())).size)
        return txids
      } catch (error) {
        note(null)
        throw error
      }
    }
  }
}

/** "Checked 12 places · 40%". */
export function progressLine(progress: ScanProgress): string {
  return appT('vault.progress.checked', { count: progress.checked, percent: Math.floor(progress.fraction * 100) })
}
