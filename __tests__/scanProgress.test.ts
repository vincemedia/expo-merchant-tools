import { progressLine, trackScan, type ScanProgress } from '../src/vault/scanProgress'

const base = {
  transactionsForLockingScript: async () => [] as string[],
  transactionForTxid: async () => null,
  outputStatus: async () => 'unknown' as const
}

describe('trackScan', () => {
  test('an empty wallet goes from 0 to 100% over the gap', async () => {
    const seen: ScanProgress[] = []
    const lookup = trackScan({ ...base, markerHistory: async () => ({ status: 'none' as const }) }, 20, p =>
      seen.push(p)
    )
    for (let k = 1; k <= 20; k++) await lookup.markerHistory?.('s')
    expect(seen[0]).toEqual({ checked: 1, fraction: 1 / 20 })
    expect(seen[19]).toEqual({ checked: 20, fraction: 1 })
  })

  test('a place with history moves the end out, and the fraction never goes back', async () => {
    const answers = ['none', 'none', 'found', 'none'] as const
    let i = 0
    const seen: ScanProgress[] = []
    const lookup = trackScan(
      {
        ...base,
        markerHistory: async () => (answers[i++] === 'found' ? { status: 'found', txids: ['t'] } : { status: 'none' })
      },
      4,
      p => seen.push(p)
    )
    for (const _ of answers) await lookup.markerHistory?.('s')
    // 1/4, 2/4, then 3 checked with 4 to go (3/7) is held at 2/4, then 4/7
    expect(seen.map(p => p.fraction)).toEqual([0.25, 0.5, 0.5, 4 / 7])
  })

  test('a lookup that could not tell counts as checked, not as empty', async () => {
    const seen: ScanProgress[] = []
    const lookup = trackScan(
      {
        ...base,
        markerHistory: async () => ({ status: 'unknown' as const, reason: 'rate-limited' as const, txids: [] })
      },
      4,
      p => seen.push(p)
    )
    await lookup.markerHistory?.('s')
    expect(seen).toEqual([{ checked: 1, fraction: 1 / 5 }])
  })

  test('counts the legacy lookup when there is no markerHistory', async () => {
    const seen: ScanProgress[] = []
    const lookup = trackScan(base, 2, p => seen.push(p))
    await lookup.transactionsForLockingScript('s')
    expect(seen).toEqual([{ checked: 1, fraction: 0.5 }])
  })
})

test('progressLine', () => {
  expect(progressLine({ checked: 1, fraction: 0.05 })).toBe('Checked 1 place · 5%')
  expect(progressLine({ checked: 12, fraction: 0.409 })).toBe('Checked 12 places · 40%')
})

test('a place with transactions moves the bar once per transaction read', async () => {
  const seen: number[] = []
  const lookup = trackScan(
    {
      ...base,
      markerHistory: async () => ({ status: 'found' as const, txids: ['a', 'b', 'c', 'd'] })
    },
    4,
    p => seen.push(p.fraction)
  )
  await lookup.markerHistory?.('s')
  for (const txid of ['a', 'b', 'c', 'd']) await lookup.transactionForTxid(txid)
  // 1 place checked, 4 to go: the place itself is 1/5 of the way, in four steps
  expect(seen).toEqual([0, 0.25 / 5, 0.5 / 5, 0.75 / 5, 1 / 5])
  // a read past the place's own transactions does not move the bar
  await lookup.transactionForTxid('e')
  expect(seen).toHaveLength(5)
})
