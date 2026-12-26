// Which of a Vault's keys have been checked on this phone, and what that allows. Pure: the screens read the
// proven keys from the toolbox (vaultStore.provenKeyRecords) and hand them in.
//
// "Checked" has one meaning: a live tap (PIN and touch) from that YubiKey on this phone. A chain record never
// checks a key. The rules, which the owner set as R1 and R2:
//  - R1: with the recovery phrase and ONE key a person can always take everything out. Nothing here ever blocks
//    a full withdrawal, and "Withdraw everything" is the way out of every refusal below.
//  - R2: nothing here lets a key into a new lock without a tap. A deposit needs every key checked. A re-lock or
//    a partial withdrawal may leave unchecked keys out, only after a clear warning and a yes.
import type { VaultKeyRecord, VaultLockPlanPreview, VaultMeta } from '@bsv/expo-wallet-toolbox'
import { appT } from '../i18n'

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const KEY_COPY = {
  get checked() {
    return appT('vault.key.checked')
  },
  get notChecked() {
    return appT('vault.key.notChecked')
  },
  get checkKey() {
    return appT('vault.key.checkKey')
  },
  get checkOneFirst() {
    return appT('vault.key.checkOneFirst')
  },
  uncheckedNotice: (names: string) => appT('vault.key.uncheckedNotice', { names }),
  get discardBody() {
    return appT('vault.key.discardBody')
  },
  get fullBody() {
    return appT('vault.key.fullBody')
  },
  get stagedStatus() {
    return appT('vault.key.stagedStatus')
  },
  get activateRelock() {
    return appT('vault.key.activateRelock')
  },
  get activateEmpty() {
    return appT('vault.key.activateEmpty')
  },
  get discardStaged() {
    return appT('vault.key.discardStaged')
  },
  get activatedToast() {
    return appT('vault.key.activatedToast')
  },
  get activateBody() {
    return appT('vault.key.activateBody')
  },
  get activateWait() {
    return appT('vault.key.activateWait')
  },
  get dropTitle() {
    return appT('vault.key.dropTitle')
  },
  dropBody: (names: string) => appT('vault.key.dropBody', { names }),
  get dropCheckFirst() {
    return appT('vault.key.dropCheckFirst')
  },
  get dropContinue() {
    return appT('common.continue')
  },
  get blockedBody() {
    return appT('vault.key.blockedBody')
  },
  depositBody: (names: string) => appT('vault.key.depositBody', { names }),
  get continueWithout() {
    return appT('vault.key.continueWithout')
  },
  get retry() {
    return appT('common.tryAgain')
  },
  get checkAnother() {
    return appT('vault.key.checkAnother')
  },
  get addKey() {
    return appT('vault.key.addKey')
  },
  get withdrawAll() {
    return appT('vault.key.withdrawAll')
  },
  get removeBalanceUnknown() {
    return appT('vault.key.removeBalanceUnknown')
  },
  get removeNeedsChecked() {
    return appT('vault.key.removeNeedsChecked')
  }
}

export interface KeyRow {
  serial: string
  nickname: string
  record: VaultKeyRecord
  /** A live tap on this phone checked it. A staged key counts: it passed its own challenge when it was added. */
  checked: boolean
  /** Saved but not in any lock yet. */
  staged: boolean
}

const same = (a: Pick<VaultKeyRecord, 'serial' | 'pubkey'>, b: Pick<VaultKeyRecord, 'serial' | 'pubkey'>) =>
  a.serial === b.serial && a.pubkey === b.pubkey

/** The key list as rows: the committed keys first, then the staged key. */
export function keyRows(meta: VaultMeta, proven: readonly VaultKeyRecord[]): KeyRow[] {
  const rows: KeyRow[] = meta.keys.map(record => ({
    serial: record.serial,
    nickname: record.nickname,
    record,
    checked: proven.some(p => same(p, record)),
    staged: false
  }))
  if (meta.staged) {
    rows.push({
      serial: meta.staged.serial,
      nickname: meta.staged.nickname,
      record: meta.staged,
      checked: true,
      staged: true
    })
  }
  return rows
}

/** Committed keys no tap on this phone has checked. */
export function uncheckedKeys(meta: VaultMeta, proven: readonly VaultKeyRecord[]): VaultKeyRecord[] {
  return meta.keys.filter(k => !proven.some(p => same(p, k)))
}

/** The keys a person can tap to spend: the checked ones. */
export function tapCandidates(meta: VaultMeta, proven: readonly VaultKeyRecord[]): VaultKeyRecord[] {
  return meta.keys.filter(k => proven.some(p => same(p, k)))
}

/** The key to pre-select: the last one used if it is a candidate, else the first. */
export function defaultTap(meta: VaultMeta, candidates: readonly VaultKeyRecord[]): VaultKeyRecord | undefined {
  return candidates.find(k => k.serial === meta.lastUsedSerial) ?? candidates[0]
}

/** R1: a full withdrawal needs one checked key and nothing else. With none checked, the answer is "check one". */
export function canWithdrawAll(meta: VaultMeta, proven: readonly VaultKeyRecord[]): boolean {
  return tapCandidates(meta, proven).length >= 1
}

export type DepositGate = { ok: true } | { ok: false; unchecked: VaultKeyRecord[]; message: string }

/** A deposit creates a new lock with every key in it, so every key must be checked first. */
export function depositGate(
  meta: VaultMeta,
  proven: readonly VaultKeyRecord[],
  label: (k: VaultKeyRecord) => string
): DepositGate {
  const unchecked = uncheckedKeys(meta, proven)
  if (unchecked.length === 0) return { ok: true }
  return { ok: false, unchecked, message: KEY_COPY.depositBody(unchecked.map(label).join(', ')) }
}

export type LockAdvice =
  { kind: 'none' } | { kind: 'drop'; serials: string[]; message: string } | { kind: 'blocked'; message: string }

/**
 * What to say before a partial withdrawal, from previewVaultWithdrawal's `lockPlan`.
 * - no new lock (a full withdrawal, or a remainder below the floor): nothing to say;
 * - fewer than two keys could be locked: hide the partial amount, "Withdraw everything" stays;
 * - unchecked keys would be left out: warn, and let the person continue or check them first.
 */
export function lockPlanAdvice(plan: VaultLockPlanPreview | undefined, label: (serial: string) => string): LockAdvice {
  if (!plan || !plan.needsRelock) return { kind: 'none' }
  if (plan.blocked) return { kind: 'blocked', message: KEY_COPY.blockedBody }
  if (plan.unprovenSerials.length > 0) {
    return {
      kind: 'drop',
      serials: [...plan.unprovenSerials],
      message: KEY_COPY.dropBody(plan.unprovenSerials.map(label).join(', '))
    }
  }
  return { kind: 'none' }
}

export type FailureAction = 'retry' | 'check-key' | 'continue-without' | 'check-another' | 'add-key' | 'withdraw-all'
export type SpendPurpose = 'deposit' | 'relock' | 'remainder'

/** The buttons that go with a toolbox refusal. The message itself is vaultErrorCopy(code). */
export function failureActions(code: string | undefined, purpose: SpendPurpose): FailureAction[] {
  switch (code) {
    case 'lookup-unknown':
      return ['retry']
    case 'keys-unproven':
      // a deposit never drops a key (R2): only a re-lock or a remainder may continue without them
      return purpose === 'deposit' ? ['check-key'] : ['check-key', 'continue-without']
    case 'not-enough-proven-keys':
      return ['check-another', 'add-key', 'withdraw-all']
    default:
      return []
  }
}

// One entry per button the toolbox's refusals bring; each reads its words when asked, never at import.
export const FAILURE_LABEL: Record<FailureAction, string> = {
  get retry() {
    return KEY_COPY.retry
  },
  get 'check-key'() {
    return KEY_COPY.checkKey
  },
  get 'continue-without'() {
    return KEY_COPY.continueWithout
  },
  get 'check-another'() {
    return KEY_COPY.checkAnother
  },
  get 'add-key'() {
    return KEY_COPY.addKey
  },
  get 'withdraw-all'() {
    return KEY_COPY.withdrawAll
  }
}

/** The serials a `keys-unproven` error names (`details.serials` is comma-joined). */
export function serialsFromError(error: { details?: Record<string, string | number> } | undefined): string[] {
  const raw = error?.details?.serials
  return typeof raw === 'string' ? raw.split(',').filter(Boolean) : []
}

export type StagedAdvice = { kind: 'none' } | { kind: 'wait' } | { kind: 'relock' } | { kind: 'confirm-empty' }

/** How a staged key is made active: a re-lock when the vault holds money, a bare confirmation when it holds none. */
export function stagedAdvice(meta: VaultMeta, balance: number | null): StagedAdvice {
  if (!meta.staged) return { kind: 'none' }
  if (balance === null) return { kind: 'wait' }
  return balance > 0 ? { kind: 'relock' } : { kind: 'confirm-empty' }
}
