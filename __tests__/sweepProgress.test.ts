// The rows Import shows while the core scans and sweeps (src/restore/sweepProgress.ts).
import { batchStep, newBatchBoard, newScanBoard, scanFound, scanStep, type SweepProgressEvent } from '../src/restore/sweepProgress'

const PATHS = [
  { name: 'Centbee', receive: "m/44'/0/0" },
  { name: 'RockWallet', receive: "m/0'/0" },
  { name: 'BIP-44 (coin 0)', receive: "m/44'/0'/0'/0" }
]

const address = (pathIndex: number, index: number, chain: 'receive' | 'change' = 'receive'): SweepProgressEvent => ({
  stage: 'address',
  name: PATHS[pathIndex].name,
  pathIndex,
  pathCount: PATHS.length,
  chain,
  chainPath: chain === 'receive' ? PATHS[pathIndex].receive : PATHS[pathIndex].receive.replace(/0$/, '1'),
  index
})

const play = (events: SweepProgressEvent[], withBackup = true) => events.reduce(scanStep, newScanBoard(PATHS, withBackup))

describe('scan board', () => {
  it('starts with every path waiting, in the core’s order', () => {
    const board = newScanBoard(PATHS, true)
    expect(board.backup).toBe('waiting')
    expect(board.rows.map(r => [r.name, r.path, r.state])).toEqual([
      ['Centbee', "m/44'/0/0", 'waiting'],
      ['RockWallet', "m/0'/0", 'waiting'],
      ['BIP-44 (coin 0)', "m/44'/0'/0'/0", 'waiting']
    ])
  })

  it('has no backup row when the look has no backup check', () => {
    expect(play([{ stage: 'backup' }, address(0, 0)], false).backup).toBe('none')
  })

  it('checks the backup, then finishes it when the scan starts', () => {
    expect(play([{ stage: 'backup' }]).backup).toBe('checking')
    expect(play([{ stage: 'backup' }, address(0, 0)]).backup).toBe('done')
  })

  it('shows the chain and the address that is looked at now', () => {
    const board = play([address(0, 0), address(0, 7)])
    expect(board.rows[0]).toMatchObject({ state: 'checking', chain: 'receive', chainPath: "m/44'/0/0", index: 7 })
    expect(board.rows[1].state).toBe('waiting')
  })

  it('adds up what is found while a path is checked, then takes the path’s own total', () => {
    const found = (utxoCount: number, satoshis: number): SweepProgressEvent => ({
      stage: 'found',
      name: 'BIP-44 (coin 0)',
      pathIndex: 2,
      path: "m/44'/0'/0'/0/3",
      utxoCount,
      satoshis
    })
    const during = play([address(2, 3), found(2, 5000), address(2, 0, 'change'), found(1, 700)])
    expect(during.rows[2]).toMatchObject({ state: 'checking', chain: 'change', coins: 3, satoshis: 5700 })
    expect(scanFound(during)).toEqual({ coins: 3, satoshis: 5700 })

    const after = scanStep(during, { stage: 'path-done', name: 'BIP-44 (coin 0)', pathIndex: 2, usedAddresses: 2, utxoCount: 3, satoshis: 5700 })
    expect(after.rows[2]).toMatchObject({ state: 'done', coins: 3, satoshis: 5700 })
    expect(after.rows[2].index).toBeUndefined()
  })

  it('finishes the paths before the one in check, even without their own event', () => {
    const board = play([address(0, 0), address(2, 0)])
    expect(board.rows.map(r => r.state)).toEqual(['done', 'done', 'checking'])
  })

  it('drops an event for a path it does not have', () => {
    const board = newScanBoard(PATHS, false)
    expect(scanStep(board, { ...address(0, 0), pathIndex: 9 } as SweepProgressEvent)).toBe(board)
    expect(scanStep(board, { stage: 'batch', index: 0, count: 1, inputCount: 1 })).toBe(board)
  })
})

describe('batch board', () => {
  it('starts with one waiting row per planned transaction', () => {
    expect(newBatchBoard(3).map(r => r.state)).toEqual(['waiting', 'waiting', 'waiting'])
    expect(newBatchBoard(0)).toHaveLength(1)
  })

  it('walks a sweep of two transactions', () => {
    let board = newBatchBoard(2)
    board = batchStep(board, { stage: 'batch', index: 0, count: 2, inputCount: 100 })
    expect(board).toEqual([{ state: 'checking', coins: 100 }, { state: 'waiting' }])
    board = batchStep(board, { stage: 'batch-done', index: 0, count: 2, txid: 'a'.repeat(64) })
    board = batchStep(board, { stage: 'batch', index: 1, count: 2, inputCount: 37 })
    expect(board).toEqual([
      { state: 'done', coins: 100, end: 'sent' },
      { state: 'checking', coins: 37 }
    ])
  })

  it('tells a failed transaction and an empty one apart', () => {
    let board = newBatchBoard(2)
    board = batchStep(board, { stage: 'batch-done', index: 0, count: 2, error: 'broadcast failed' })
    board = batchStep(board, { stage: 'batch-done', index: 1, count: 2 })
    expect(board.map(r => r.end)).toEqual(['failed', 'empty'])
  })

  it('takes the core’s count when the plan’s was different', () => {
    const board = batchStep(newBatchBoard(1), { stage: 'batch', index: 1, count: 3, inputCount: 5 })
    expect(board.map(r => r.state)).toEqual(['waiting', 'checking', 'waiting'])
  })
})
