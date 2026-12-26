// What the Import screen shows while the core looks for coins and moves them:
// one row per derivation path, then one row per sweep transaction. The core
// reports what it is doing (SweepProgress, toolbox 0.24.2); these reducers
// turn its events into rows. Pure, and free of the wallet core, like
// importRoute.ts: the event type below mirrors the core's.

/** The core's SweepProgress, as far as the screen reads it. */
export type SweepProgressEvent =
  | { stage: 'backup' }
  | {
      stage: 'address'
      name: string
      pathIndex: number
      pathCount: number
      chain: 'receive' | 'change'
      chainPath: string
      index: number
    }
  | { stage: 'found'; name: string; pathIndex: number; path: string; utxoCount: number; satoshis: number }
  | { stage: 'path-done'; name: string; pathIndex: number; usedAddresses: number; utxoCount: number; satoshis: number }
  | { stage: 'batch'; index: number; count: number; inputCount: number }
  | { stage: 'batch-done'; index: number; count: number; txid?: string; error?: string }

export type RowState = 'waiting' | 'checking' | 'done'

/** One derivation path of the scan. */
export interface ScanRow {
  name: string
  /** The receive chain, as the core scans it: what the person can compare with the old wallet. */
  path: string
  state: RowState
  /** While checking: the chain and the address under it that is looked at now. */
  chain?: 'receive' | 'change'
  chainPath?: string
  index?: number
  /** Coins found so far on this path: raw, before tokens and dust are taken out. */
  coins: number
  satoshis: number
}

export interface ScanBoard {
  /** The Sync backup check that comes before the scan; 'none' when this look has none. */
  backup: RowState | 'none'
  rows: ScanRow[]
}

/** The board before anything is reported: every path waits. */
export function newScanBoard(paths: readonly { name: string; receive: string }[], withBackup: boolean): ScanBoard {
  return {
    backup: withBackup ? 'waiting' : 'none',
    rows: paths.map(p => ({ name: p.name, path: p.receive, state: 'waiting', coins: 0, satoshis: 0 }))
  }
}

/** The board after one event. Events for a path the board doesn't have are dropped. */
export function scanStep(board: ScanBoard, event: SweepProgressEvent): ScanBoard {
  if (event.stage === 'backup') return { ...board, backup: board.backup === 'none' ? 'none' : 'checking' }
  if (event.stage !== 'address' && event.stage !== 'found' && event.stage !== 'path-done') return board
  const at = event.pathIndex
  if (at < 0 || at >= board.rows.length) return board
  // the scan started, so the backup check is over
  const backup = board.backup === 'none' ? 'none' : 'done'
  const rows = board.rows.map((row, n): ScanRow => {
    if (n < at) return row.state === 'done' ? row : { ...row, state: 'done', chain: undefined, chainPath: undefined, index: undefined }
    if (n > at) return row
    if (event.stage === 'address')
      return { ...row, state: 'checking', chain: event.chain, chainPath: event.chainPath, index: event.index }
    if (event.stage === 'found') return { ...row, coins: row.coins + event.utxoCount, satoshis: row.satoshis + event.satoshis }
    return { ...row, state: 'done', chain: undefined, chainPath: undefined, index: undefined, coins: event.utxoCount, satoshis: event.satoshis }
  })
  return { backup, rows }
}

/** Coins found so far, over every path. */
export function scanFound(board: ScanBoard): { coins: number; satoshis: number } {
  return board.rows.reduce((sum, r) => ({ coins: sum.coins + r.coins, satoshis: sum.satoshis + r.satoshis }), { coins: 0, satoshis: 0 })
}

/** One sweep transaction. */
export interface BatchRow {
  state: RowState
  /** Coins this transaction spends: known once it starts. */
  coins?: number
  /** How it ended. 'empty': it had nothing it could spend. */
  end?: 'sent' | 'failed' | 'empty'
}

/** The sweep before it starts: one waiting row per planned transaction. */
export function newBatchBoard(planned: number): BatchRow[] {
  return Array.from({ length: Math.max(1, planned) }, (): BatchRow => ({ state: 'waiting' }))
}

/** The sweep after one event. The core's count wins over the plan's when they differ. */
export function batchStep(board: BatchRow[], event: SweepProgressEvent): BatchRow[] {
  if (event.stage !== 'batch' && event.stage !== 'batch-done') return board
  const sized: BatchRow[] =
    event.count === board.length ? board : Array.from({ length: Math.max(1, event.count) }, (_, n): BatchRow => board[n] ?? { state: 'waiting' })
  return sized.map((row, n): BatchRow => {
    if (n !== event.index) return row
    if (event.stage === 'batch') return { state: 'checking', coins: event.inputCount }
    return { ...row, state: 'done', end: event.txid ? 'sent' : event.error ? 'failed' : 'empty' }
  })
}
