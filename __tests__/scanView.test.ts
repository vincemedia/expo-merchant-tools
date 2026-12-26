import type { VaultRecoveryGroup, VaultScanResult } from '@bsv/expo-wallet-toolbox'
import { SCAN_COPY, bsvText, dateText, mayClaimNoVault, scanView } from '../src/vault/scanView'

const result = (over: Partial<VaultScanResult> = {}): VaultScanResult => ({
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
})

const key = (n: number) => ({ serial: `1000${n}`, slot: 0x82, pubkey: `02${n}`, nickname: `Key ${n}`, enrolledAt: 0 })
const group = (id: string, sats: number): VaultRecoveryGroup => ({
  id,
  vaultId: id.split(':')[0],
  createdAt: Date.UTC(2026, 10, 14, 23, 30),
  revision: 2,
  keys: [key(1), key(2)],
  outputs: 3,
  satoshis: sats
})

describe('scanView: "No vault found" is said only for a complete, empty scan', () => {
  test('complete and empty says none', () => {
    const v = scanView(result())
    expect(v.kind).toBe('none')
    expect(v.title).toBe('No vault found')
    expect(mayClaimNoVault(v)).toBe(true)
    expect(v.canScanAgain).toBe(false)
  })

  test('an incomplete scan never says none, and shows the count and Scan again', () => {
    const v = scanView(result({ status: 'incomplete', problemCount: 3, problems: [{ index: 4, reason: 'x' }] }))
    expect(v.kind).toBe('incomplete')
    expect(v.title).toBe('Couldn’t check 3 places on the blockchain')
    expect(v.title).not.toMatch(/No vault/)
    expect(mayClaimNoVault(v)).toBe(false)
    expect(v.canScanAgain).toBe(true)
    expect(v.places).toBe(3)
  })

  test('one unknown index with no problems still counts as one place', () => {
    const v = scanView(result({ status: 'incomplete', unknownIndexes: [7] }))
    expect(v.title).toBe('Couldn’t check 1 place on the blockchain')
    expect(v.offerTxidRestore).toBe(true)
  })

  test('a conflict is never none', () => {
    const v = scanView(result({ conflict: true, setApart: [group('a:1', 5), group('b:2', 6)] }))
    expect(mayClaimNoVault(v)).toBe(false)
  })

  test('pending deposits are not none', () => {
    const v = scanView(result({ pendingConfirmation: 2 }))
    expect(v.kind).toBe('pending')
    expect(v.title).toBe('2 deposits are waiting to confirm')
    expect(v.canScanAgain).toBe(true)
  })
})

describe('scanView: found', () => {
  test('says how many, in the singular and the plural', () => {
    expect(scanView(result({ found: 1 })).title).toBe('Found 1 deposit')
    expect(scanView(result({ found: 4 })).title).toBe('Found 4 deposits')
  })

  test('found and incomplete shows both', () => {
    const v = scanView(result({ found: 2, status: 'incomplete', problemCount: 1 }))
    expect(v.kind).toBe('found')
    expect(v.incomplete).toBe(true)
    expect(v.incompleteLine).toBe('Couldn’t check 1 place on the blockchain')
    expect(v.canScanAgain).toBe(true)
  })

  test('a complete find has no incomplete line', () => {
    expect(scanView(result({ found: 2 })).incompleteLine).toBeNull()
  })
})

describe('scanView: conflict', () => {
  test('lists the set-apart groups with amount, key names and date, and restores nothing', () => {
    const v = scanView(result({ conflict: true, setApart: [group('a:1', 150_000), group('b:2', 20_000_000)] }))
    expect(v.kind).toBe('conflict')
    expect(v.title).toBe('More than one vault fits this wallet')
    expect(v.groupsHeading).toBe('Vaults that fit this wallet')
    expect(v.groups.map(g => g.id)).toEqual(['a:1', 'b:2'])
    expect(v.groups[0]).toMatchObject({
      amount: '0.0015 BSV',
      keyNames: ['Key 1', 'Key 2'],
      created: '14 Nov 2026',
      deposits: 3
    })
    expect(v.groups[1].amount).toBe('0.2 BSV')
  })

  test('falls back to groups when setApart is empty', () => {
    const v = scanView(result({ conflict: true, groups: [group('a:1', 5)] }))
    expect(v.groups).toHaveLength(1)
  })
})

describe('scanView: set-apart vaults without a conflict', () => {
  test('are listed under their own heading', () => {
    const v = scanView(result({ found: 1, setApart: [group('x:9', 10)] }))
    expect(v.kind).toBe('found')
    expect(v.groups.map(g => g.id)).toEqual(['x:9'])
    expect(v.groupsHeading).toBe('Set apart. These were not restored.')
  })

  test('no groups, no heading', () => {
    expect(scanView(result({ found: 1 })).groupsHeading).toBeNull()
  })
})

describe('scanView: a complete scan with something in it is never none', () => {
  test('complete with unreachable deposits', () => {
    const v = scanView(result({ unreachable: 2 }))
    expect(v.kind).toBe('unreachable')
    expect(v.title).toBe('2 deposits were found that your keys cannot open')
    expect(mayClaimNoVault(v)).toBe(false)
    expect(v.canScanAgain).toBe(false)
  })

  test('complete with a set-apart vault and found 0', () => {
    const v = scanView(result({ setApart: [group('x:9', 10)] }))
    expect(v.kind).toBe('apart')
    expect(v.title).toBe('1 vault was found but not restored')
    expect(v.groupsHeading).toBe(SCAN_COPY.groupsApart)
    expect(mayClaimNoVault(v)).toBe(false)
  })
})

describe('scanView: notes and addresses', () => {
  test('mentions earlier-setup deposits and ignored small payments', () => {
    const v = scanView(result({ found: 1, unreachable: 2, ignoredBelowMinimum: 1 }))
    expect(v.notes).toEqual([SCAN_COPY.unreachable(2), SCAN_COPY.ignoredSmall(1)])
    expect(v.notes[1]).toBe('1 very small payment to your vault address was ignored.')
  })

  test('collects distinct marker addresses from the problems', () => {
    const v = scanView(
      result({
        status: 'incomplete',
        problemCount: 3,
        problems: [
          { index: 1, reason: 'r', markerAddress: '1AAA' },
          { index: 1, reason: 'r2', markerAddress: '1AAA' },
          { index: 2, reason: 'r3' }
        ]
      })
    )
    expect(v.markerAddresses).toEqual(['1AAA'])
  })
})

describe('formatting', () => {
  test('dateText uses UTC', () => {
    expect(dateText(Date.UTC(2026, 0, 1, 0, 0))).toBe('1 Jan 2026')
  })
  test('bsvText drops trailing zeros', () => {
    expect(bsvText(100_000)).toBe('0.001 BSV')
    expect(bsvText(123_456_789)).toBe('1.23456789 BSV')
  })
})

describe('scanView: a vault that needs a key', () => {
  test('needsKey says "Vault found" and asks for a tap', () => {
    const v = scanView(result({ needsKey: true, groups: [group('a:1', 150_000)], setApart: [group('a:1', 150_000)] }))
    expect(v.kind).toBe('needs-key')
    expect(v.title).toBe('Vault found')
    expect(v.body).toBe('Tap one of its keys to restore it.')
    expect(v.groups).toHaveLength(1)
    expect(v.groups[0].amount).toBe('0.0015 BSV')
    expect(v.groups[0].keyNames).toEqual(['Key 1', 'Key 2'])
    expect(v.groupsHeading).toBe(SCAN_COPY.groupsNeedKey)
    expect(mayClaimNoVault(v)).toBe(false)
    expect(v.canScanAgain).toBe(false)
  })

  test('needsKey never reads as none even for a pending-only vault', () => {
    const v = scanView(result({ needsKey: true, pendingConfirmation: 2, groups: [{ ...group('a:1', 0), outputs: 0 }] }))
    expect(v.kind).toBe('needs-key')
    expect(v.notes).toContain(SCAN_COPY.pendingTitle(2))
  })

  test('needsKey with an incomplete scan keeps the count and Scan again', () => {
    const v = scanView(
      result({
        needsKey: true,
        status: 'incomplete',
        unknownIndexes: [3],
        problemCount: 1,
        problems: [{ index: 3, reason: 'x', markerAddress: '1BoatSLRHtKNngkdXEeobR76b53LETtpyT' }],
        groups: [group('a:1', 5)]
      })
    )
    expect(v.kind).toBe('needs-key')
    expect(v.canScanAgain).toBe(true)
    expect(v.incompleteLine).toBe(SCAN_COPY.incompleteTitle(1))
    expect(v.offerTxidRestore).toBe(true)
    expect(v.markerAddresses).toContain('1BoatSLRHtKNngkdXEeobR76b53LETtpyT')
  })

  test('needsKey with two groups is the conflict view', () => {
    const v = scanView(
      result({
        needsKey: true,
        conflict: true,
        groups: [group('a:1', 5), group('b:2', 6)],
        setApart: [group('a:1', 5), group('b:2', 6)]
      })
    )
    expect(v.kind).toBe('conflict')
    expect(v.groups).toHaveLength(2)
  })

  test('a result without needsKey is unchanged', () => {
    expect(scanView(result()).kind).toBe('none')
  })
})

describe('scanView: the exact result the real library returns for a scan with no tap', () => {
  // Copied from the library's own expectReportOnly (hardening.tapOnly.test.ts, library 46155cfa): found 0, needsKey,
  // no conflict, complete, groups equal to setApart, unreachable 0. Only the group's key fields are filled in here.
  const real = (): VaultScanResult => {
    const seen = [{ ...group('a:1', 300_000), outputs: 1 }]
    return {
      found: 0,
      pendingConfirmation: 0,
      unreachable: 0,
      ignoredBelowMinimum: 0,
      ignoredNonVault: 0,
      problems: [],
      problemCount: 0,
      unknownIndexes: [],
      maxUsedIndex: 1,
      scanned: 21,
      status: 'complete',
      groups: seen,
      conflict: false,
      setApart: seen,
      needsKey: true
    }
  }

  test('it reads as "Vault found", never none, and shows the one vault', () => {
    const v = scanView(real())
    expect(v).toMatchObject({ kind: 'needs-key', title: 'Vault found', canScanAgain: false, incomplete: false })
    expect(mayClaimNoVault(v)).toBe(false)
    expect(v.groups).toHaveLength(1)
    expect(v.groups[0]).toMatchObject({ amount: '0.003 BSV', deposits: 1 })
  })

  test('the unconfirmed-only variant (groups[0] has 0 outputs and 0 sats) is still "Vault found"', () => {
    const r = real()
    r.pendingConfirmation = 1
    r.groups = [{ ...group('a:1', 0), outputs: 0 }]
    r.setApart = r.groups
    const v = scanView(r)
    expect(v.kind).toBe('needs-key')
    expect(v.notes).toContain(SCAN_COPY.pendingTitle(1))
    expect(mayClaimNoVault(v)).toBe(false)
  })

  test('two lineages (conflict and needsKey both true) is the conflict view, not a restore', () => {
    const r = real()
    r.groups = [group('a:1', 5), group('b:2', 6)]
    r.setApart = r.groups
    r.conflict = true
    expect(scanView(r).kind).toBe('conflict')
  })

  test('an empty complete chain (needsKey false) still says none', () => {
    const v = scanView({ ...real(), groups: [], setApart: [], needsKey: false })
    expect(v.kind).toBe('none')
  })
})
