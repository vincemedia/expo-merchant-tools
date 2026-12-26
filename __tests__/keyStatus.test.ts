import type { VaultKeyRecord, VaultLockPlanPreview, VaultMeta } from '@bsv/expo-wallet-toolbox'
import {
  FAILURE_LABEL,
  KEY_COPY,
  canWithdrawAll,
  defaultTap,
  depositGate,
  failureActions,
  keyRows,
  lockPlanAdvice,
  serialsFromError,
  stagedAdvice,
  tapCandidates,
  uncheckedKeys
} from '../src/vault/keyStatus'

const key = (n: number): VaultKeyRecord => ({
  serial: `1000${n}`,
  slot: 0x82,
  pubkey: `02${n}`,
  nickname: `Key ${n}`,
  enrolledAt: 0
})
const meta = (count: number, extra: Partial<VaultMeta> = {}): VaultMeta =>
  ({
    v: 6,
    vaultId: 'v',
    revision: 1,
    createdAt: 0,
    keys: Array.from({ length: count }, (_, i) => key(i + 1)),
    ...extra
  }) as VaultMeta
const label = (k: VaultKeyRecord | string) => (typeof k === 'string' ? `K${k.slice(-1)}` : k.nickname)

describe('keyRows', () => {
  test('marks each key checked or not, by serial and public key', () => {
    const rows = keyRows(meta(3), [key(1)])
    expect(rows.map(r => [r.serial, r.checked, r.staged])).toEqual([
      ['10001', true, false],
      ['10002', false, false],
      ['10003', false, false]
    ])
  })

  test('a proof for the same serial with another public key does not check the key', () => {
    const planted = { ...key(1), pubkey: '02ff' }
    expect(keyRows(meta(2), [planted])[0].checked).toBe(false)
  })

  test('puts a staged key last, flagged', () => {
    const rows = keyRows(meta(2, { staged: key(9) }), [key(1), key(2)])
    expect(rows.at(-1)).toMatchObject({ serial: '10009', staged: true, checked: true })
    expect(rows).toHaveLength(3)
  })
})

describe('unchecked and tap candidates', () => {
  test('split the list in two', () => {
    expect(uncheckedKeys(meta(3), [key(2)]).map(k => k.serial)).toEqual(['10001', '10003'])
    expect(tapCandidates(meta(3), [key(2)]).map(k => k.serial)).toEqual(['10002'])
  })

  test('defaultTap prefers the last used key, else the first', () => {
    const m = meta(3, { lastUsedSerial: '10003' })
    expect(defaultTap(m, [key(1), key(3)])?.serial).toBe('10003')
    expect(defaultTap(m, [key(1), key(2)])?.serial).toBe('10001')
    expect(defaultTap(m, [])).toBeUndefined()
  })
})

describe('R1: one checked key is enough to take everything out', () => {
  test('canWithdrawAll with one checked key of three', () => {
    expect(canWithdrawAll(meta(3), [key(2)])).toBe(true)
  })
  test('with none checked the person is asked to check one (the screens offer Check key)', () => {
    expect(canWithdrawAll(meta(3), [])).toBe(false)
  })
})

describe('depositGate', () => {
  test('is open when every key is checked', () => {
    expect(depositGate(meta(2), [key(1), key(2)], label)).toEqual({ ok: true })
  })

  test('names the unchecked keys and stays shut', () => {
    const gate = depositGate(meta(3), [key(1)], label)
    expect(gate.ok).toBe(false)
    if (!gate.ok) {
      expect(gate.unchecked.map(k => k.serial)).toEqual(['10002', '10003'])
      expect(gate.message).toBe('Check these keys before you move money in: Key 2, Key 3.')
    }
  })

  test('a staged key does not hold a deposit back', () => {
    expect(depositGate(meta(2, { staged: key(9) }), [key(1), key(2)], label)).toEqual({ ok: true })
  })
})

describe('lockPlanAdvice', () => {
  const plan = (over: Partial<VaultLockPlanPreview>): VaultLockPlanPreview => ({
    needsRelock: true,
    provenSerials: ['10001', '10002'],
    unprovenSerials: [],
    ...over
  })

  test('nothing to say without a plan or without a new lock', () => {
    expect(lockPlanAdvice(undefined, label)).toEqual({ kind: 'none' })
    expect(lockPlanAdvice(plan({ needsRelock: false, unprovenSerials: ['10003'] }), label)).toEqual({ kind: 'none' })
  })

  test('nothing to say when every key is checked', () => {
    expect(lockPlanAdvice(plan({}), label)).toEqual({ kind: 'none' })
  })

  test('warns, naming the keys that would be left out', () => {
    const advice = lockPlanAdvice(plan({ unprovenSerials: ['10003', '10004'] }), s => `Key ${s.slice(-1)}`)
    expect(advice).toEqual({
      kind: 'drop',
      serials: ['10003', '10004'],
      message:
        'These keys haven’t been checked on this phone: Key 3, Key 4. The money left in the vault will no longer open with them.'
    })
  })

  test('blocked wins over a drop: a lock of fewer than two keys is never offered', () => {
    const advice = lockPlanAdvice(
      plan({ provenSerials: ['10001'], unprovenSerials: ['10002', '10003'], blocked: 'not-enough-proven-keys' }),
      label
    )
    expect(advice).toEqual({
      kind: 'blocked',
      message: 'A new lock needs two checked keys. Withdraw everything, or add a new key.'
    })
  })
})

describe('failureActions', () => {
  test('lookup-unknown offers only a retry', () => {
    expect(failureActions('lookup-unknown', 'deposit')).toEqual(['retry'])
    expect(failureActions('lookup-unknown', 'relock')).toEqual(['retry'])
  })

  test('R2: a deposit never offers to continue without keys', () => {
    expect(failureActions('keys-unproven', 'deposit')).toEqual(['check-key'])
  })

  test('a re-lock or remainder may continue without them, after Check key', () => {
    expect(failureActions('keys-unproven', 'relock')).toEqual(['check-key', 'continue-without'])
    expect(failureActions('keys-unproven', 'remainder')).toEqual(['check-key', 'continue-without'])
  })

  test('not-enough-proven-keys always leaves Withdraw everything (R1)', () => {
    for (const purpose of ['deposit', 'relock', 'remainder'] as const) {
      expect(failureActions('not-enough-proven-keys', purpose)).toEqual(['check-another', 'add-key', 'withdraw-all'])
    }
  })

  test('other codes have no buttons of their own', () => {
    expect(failureActions('pin-invalid', 'relock')).toEqual([])
    expect(failureActions(undefined, 'deposit')).toEqual([])
  })

  test('every action has a label', () => {
    expect(FAILURE_LABEL['continue-without']).toBe('Continue without them')
    expect(Object.keys(FAILURE_LABEL).sort()).toEqual([
      'add-key',
      'check-another',
      'check-key',
      'continue-without',
      'retry',
      'withdraw-all'
    ])
  })
})

describe('serialsFromError', () => {
  test('reads details.serials', () => {
    expect(serialsFromError({ details: { serials: '10001,10003' } })).toEqual(['10001', '10003'])
    expect(serialsFromError({ details: {} })).toEqual([])
    expect(serialsFromError(undefined)).toEqual([])
  })
})

describe('stagedAdvice', () => {
  test('none without a staged key', () => {
    expect(stagedAdvice(meta(2), 5)).toEqual({ kind: 'none' })
  })
  test('waits while the balance is unknown', () => {
    expect(stagedAdvice(meta(2, { staged: key(9) }), null)).toEqual({ kind: 'wait' })
  })
  test('a funded vault needs a re-lock, an empty one a bare confirmation', () => {
    expect(stagedAdvice(meta(2, { staged: key(9) }), 1)).toEqual({ kind: 'relock' })
    expect(stagedAdvice(meta(2, { staged: key(9) }), 0)).toEqual({ kind: 'confirm-empty' })
  })
  test('the copy says the key opens the vault only after this step', () => {
    expect(KEY_COPY.activateBody).toBe('The new key can open this vault only after this step.')
  })
})

describe('words for the screens', () => {
  test('the unchecked-keys notice names the keys', () => {
    expect(KEY_COPY.checkOneFirst).toBe('Check one of your keys first. Only a checked key can sign.')
    expect(KEY_COPY.uncheckedNotice('Key 2, Key 3')).toBe(
      'These keys haven’t been checked on this phone: Key 2, Key 3. Check each one before you move money in, or remove it.'
    )
  })

  test('adding a key says what is true: saved, not active, until a step is taken', () => {
    expect(KEY_COPY.stagedStatus).toBe('Not active yet')
    expect(KEY_COPY.activateRelock).toBe('Activate (needs a re-lock)')
    expect(KEY_COPY.activateEmpty).toBe('Confirm with one of your keys')
    expect(KEY_COPY.activatedToast).toBe('The new key is active.')
    expect(KEY_COPY.discardBody).toBe('The key stays on the YubiKey. You can add it again.')
    expect(KEY_COPY.fullBody).toBe(
      'The vault locks to at most five keys. Remove a key you no longer use. The new key is activated at the same time.'
    )
  })
})
