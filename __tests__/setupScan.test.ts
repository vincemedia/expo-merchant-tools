import { SETUP_SCAN_COPY, setupView } from '../src/vault/setupScan'
import { scanView } from '../src/vault/scanView'
import type { ScanState } from '../src/vault/useVaultScan'

const done = (over: Record<string, unknown> = {}): ScanState => {
  const result = {
    found: 0,
    unreachable: 0,
    pendingConfirmation: 0,
    ignoredBelowMinimum: 0,
    ignoredNonVault: 0,
    problems: [],
    problemCount: 0,
    unknownIndexes: [],
    maxUsedIndex: 0,
    scanned: 20,
    status: 'complete',
    ...over
  } as never
  return { phase: 'done', result, view: scanView(result) }
}

describe('setupView', () => {
  test('with no scan the person chooses: scan, or set up behind a confirmation', () => {
    expect(setupView({ phase: 'idle' })).toMatchObject({
      mode: 'idle',
      message: SETUP_SCAN_COPY.slow,
      showSetup: true,
      confirmSetup: true,
      showScan: true,
      showScanAgain: false
    })
  })

  test('while a scan runs there is nothing to set up', () => {
    const v = setupView({ phase: 'scanning' })
    expect(v).toMatchObject({ mode: 'checking', showSetup: false, showScan: false })
    expect(v.message).toContain(SETUP_SCAN_COPY.checking)
    expect(v.message).toContain(SETUP_SCAN_COPY.slow)
  })

  test('a complete empty scan opens Set up', () => {
    expect(setupView(done())).toMatchObject({
      mode: 'ready',
      showSetup: true,
      confirmSetup: false,
      showScanAgain: false
    })
  })

  test('a vault on the chain closes Set up and offers the restore', () => {
    expect(setupView(done({ found: 2 }))).toMatchObject({ mode: 'found', showSetup: false, showRestore: true })
  })

  test('several vaults close Set up and send the person to the key restore', () => {
    const v = setupView(done({ conflict: true, setApart: [] }))
    expect(v).toMatchObject({ mode: 'conflict', showSetup: false, showRestore: true })
    expect(v.message).toContain('Restore with one of your keys')
  })

  test('a deposit waiting to confirm closes Set up and offers Scan again', () => {
    expect(setupView(done({ pendingConfirmation: 1 }))).toMatchObject({
      mode: 'pending',
      showSetup: false,
      showScanAgain: true
    })
  })

  test('an incomplete scan keeps Set up behind a confirmation, with the count and Scan again', () => {
    const v = setupView(done({ status: 'incomplete', problemCount: 4, problems: [{ index: 1, reason: 'x' }] }))
    expect(v).toMatchObject({ mode: 'unsure', showSetup: true, confirmSetup: true, showScanAgain: true })
    expect(v.message).toBe('Couldn’t check 4 places on the blockchain')
    expect(v.message).not.toMatch(/No vault/)
  })

  test('a failed lookup is the same: unsure, never "no vault"', () => {
    const v = setupView({ phase: 'failed', code: 'lookup-unknown', message: 'Couldn’t check the blockchain just now.' })
    expect(v).toMatchObject({ mode: 'unsure', showSetup: true, confirmSetup: true, showScanAgain: true })
    expect(v.message).toBe('Couldn’t check the blockchain just now.')
  })

  test('a vault set apart closes Set up, shows the finding and offers the restore', () => {
    const group = { id: 'g', vaultId: 'v', createdAt: 0, satoshis: 1000, outputs: 1, keys: [] }
    const v = setupView(done({ setApart: [group] }))
    expect(v).toMatchObject({ mode: 'apart', showSetup: false, showRestore: true })
    expect(v.message).toBe(
      '1 vault was found but not restored. They are set apart below. Nothing was restored from them.'
    )
  })

  test('deposits the keys cannot open keep Set up behind a confirmation, with the finding shown', () => {
    const v = setupView(done({ unreachable: 2 }))
    expect(v).toMatchObject({ mode: 'unreachable', showSetup: true, confirmSetup: true, showRestore: false })
    expect(v.message).toBe('2 deposits were found that your keys cannot open')
  })

  test('a vault found in an incomplete scan still closes Set up and says what could not be checked', () => {
    const v = setupView(
      done({ found: 1, status: 'incomplete', problemCount: 3, problems: [{ index: 1, reason: 'x' }] })
    )
    expect(v).toMatchObject({ mode: 'found', showSetup: false, showRestore: true })
    expect(v.message).toBe('Found 1 deposit. Couldn’t check 3 places on the blockchain')
  })

  test('only a complete empty scan is ready', () => {
    for (const over of [{ found: 1 }, { unreachable: 1 }, { pendingConfirmation: 1 }, { status: 'incomplete' }]) {
      expect(setupView(done(over)).mode).not.toBe('ready')
    }
    expect(setupView(done()).mode).toBe('ready')
  })
})

describe('setupView: a vault that needs a key', () => {
  const key = (n: number) => ({ serial: `1000${n}`, slot: 0x82, pubkey: `02${n}`, nickname: `Key ${n}`, enrolledAt: 0 })
  const grp = (id: string) => ({
    id,
    vaultId: id.split(':')[0],
    createdAt: Date.UTC(2026, 10, 14),
    revision: 2,
    keys: [key(1), key(2)],
    outputs: 3,
    satoshis: 5
  })

  test('a vault the phone does not hold closes Set up and offers the restore', () => {
    const g = grp('a:1')
    const v = setupView(done({ needsKey: true, groups: [g], setApart: [g] }))
    expect(v).toMatchObject({
      mode: 'needs-key',
      showSetup: false,
      confirmSetup: false,
      showRestore: true,
      showScanAgain: false
    })
    expect(v.message).toBe('Vault found. Tap one of its keys to restore it.')
  })

  test('needs-key after an incomplete scan also offers Scan again and never Set up', () => {
    const v = setupView(done({ needsKey: true, status: 'incomplete', problemCount: 1, groups: [grp('a:1')] }))
    expect(v.showSetup).toBe(false)
    expect(v.showScanAgain).toBe(true)
    expect(v.message).toContain('Couldn’t check 1 place on the blockchain')
  })

  test('several vaults are still the conflict mode', () => {
    const v = setupView(done({ needsKey: true, conflict: true, groups: [grp('a:1'), grp('b:2')] }))
    expect(v.mode).toBe('conflict')
  })
})
