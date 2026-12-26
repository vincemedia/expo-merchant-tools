// What a chain scan tells the person, in plain words. The toolbox's scan result (VaultScanResult) is the input;
// the rules here are the ones the audit set:
//  - "nothing found" is said only for a COMPLETE scan with nothing in it (never when a lookup failed);
//  - an incomplete scan says how many places could not be checked and offers "Scan again";
//  - several vaults that fit this wallet (conflict) restore nothing until the person picks one with a key;
//  - tiny payments the scan ignored are mentioned, never counted as deposits.
import type { VaultRecoveryGroup, VaultScanResult } from '@bsv/expo-wallet-toolbox'
import { appT } from '../i18n'

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const SCAN_COPY = {
  get button() {
    return appT('vault.scan.button')
  },
  get scanning() {
    return appT('vault.scan.scanning')
  },
  get again() {
    return appT('vault.scan.again')
  },
  get noneTitle() {
    return appT('vault.scan.noneTitle')
  },
  get noneBody() {
    return appT('vault.scan.noneBody')
  },
  apartTitle: (count: number) => appT('vault.scan.apartTitle', { count }),
  get apartBody() {
    return appT('vault.scan.apartBody')
  },
  unreachableTitle: (count: number) => appT('vault.scan.unreachableTitle', { count }),
  get unreachableBody() {
    return appT('vault.scan.unreachableBody')
  },
  pendingTitle: (count: number) => appT('vault.scan.pendingTitle', { count }),
  get pendingBody() {
    return appT('vault.scan.pendingBody')
  },
  foundTitle: (count: number) => appT('vault.scan.foundTitle', { count }),
  get foundBody() {
    return appT('vault.scan.foundBody')
  },
  incompleteTitle: (count: number) => appT('vault.scan.incompleteTitle', { count }),
  get incompleteBody() {
    return appT('vault.scan.incompleteBody')
  },
  get groupsConflict() {
    return appT('vault.scan.groupsConflict')
  },
  get groupsApart() {
    return appT('vault.scan.groupsApart')
  },
  get conflictTitle() {
    return appT('vault.scan.conflictTitle')
  },
  get conflictBody() {
    return appT('vault.scan.conflictBody')
  },
  get needsKeyTitle() {
    return appT('vault.scan.needsKeyTitle')
  },
  get needsKeyBody() {
    return appT('vault.scan.needsKeyBody')
  },
  get groupsNeedKey() {
    return appT('vault.scan.groupsNeedKey')
  },
  unreachable: (count: number) => appT('vault.scan.unreachable', { count }),
  ignoredSmall: (count: number) => appT('vault.scan.ignoredSmall', { count })
}

export type ScanKind = 'conflict' | 'needs-key' | 'found' | 'pending' | 'incomplete' | 'apart' | 'unreachable' | 'none'

export interface GroupView {
  id: string
  vaultId: string
  /** "14 Nov 2026" */
  created: string
  satoshis: number
  /** "0.0012 BSV" */
  amount: string
  deposits: number
  /** key nicknames, in lock order */
  keyNames: string[]
}

export interface ScanView {
  kind: ScanKind
  title: string
  body: string
  /** True when any place could not be checked. Can go with `found` or `pending`. */
  incomplete: boolean
  /** The number to show next to "Couldn't check … places". 0 when the scan was complete. */
  places: number
  /** "Couldn't check N places…" as an extra line, when the scan was incomplete and the title says something else. */
  incompleteLine: string | null
  /** Extra lines under the body: earlier-setup deposits, ignored small payments. */
  notes: string[]
  /** Candidate vaults: the conflicting ones, or the ones set apart. */
  groups: GroupView[]
  /** The line above `groups`, or null when there are none. */
  groupsHeading: string | null
  /** A "Scan again" button belongs on screen. */
  canScanAgain: boolean
  /** The "restore from a transaction ID" field belongs on screen. */
  offerTxidRestore: boolean
  /** Marker addresses to look up in a block explorer, from the problems. */
  markerAddresses: string[]
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'] as const

/** "14 Nov 2026", in UTC so a phone's time zone never moves the day. */
export function dateText(ms: number): string {
  const d = new Date(ms)
  return appT('vault.scan.date', {
    day: d.getUTCDate(),
    month: appT(`vault.scan.months.${MONTHS[d.getUTCMonth()]}`),
    year: d.getUTCFullYear()
  })
}

export function bsvText(sats: number): string {
  const bsv = sats / 100_000_000
  return `${Number(bsv.toFixed(8))} BSV`
}

export function groupView(g: VaultRecoveryGroup): GroupView {
  return {
    id: g.id,
    vaultId: g.vaultId,
    created: dateText(g.createdAt),
    satoshis: g.satoshis,
    amount: bsvText(g.satoshis),
    deposits: g.outputs,
    keyNames: g.keys.map(k => k.nickname)
  }
}

export function scanView(result: VaultScanResult): ScanView {
  const places = result.status === 'complete' ? 0 : Math.max(result.problemCount, result.unknownIndexes.length, 1)
  const incomplete = result.status !== 'complete'
  const notes: string[] = []
  if (result.unreachable > 0) notes.push(SCAN_COPY.unreachable(result.unreachable))
  if (result.ignoredBelowMinimum > 0) notes.push(SCAN_COPY.ignoredSmall(result.ignoredBelowMinimum))
  const markerAddresses = [
    ...new Set(result.problems.map(p => p.markerAddress).filter((a): a is string => typeof a === 'string' && a !== ''))
  ]
  const base = {
    incomplete,
    places,
    incompleteLine: null as string | null,
    notes,
    canScanAgain: incomplete,
    offerTxidRestore: result.unknownIndexes.length > 0,
    markerAddresses
  }
  if (result.conflict) {
    const groups = (result.setApart?.length ? result.setApart : (result.groups ?? [])).map(groupView)
    return {
      ...base,
      incompleteLine: incomplete ? SCAN_COPY.incompleteTitle(places) : null,
      kind: 'conflict',
      title: SCAN_COPY.conflictTitle,
      body: SCAN_COPY.conflictBody,
      groups,
      groupsHeading: groups.length > 0 ? SCAN_COPY.groupsConflict : null,
      canScanAgain: incomplete
    }
  }
  if (result.needsKey) {
    // a vault was seen and nothing was restored: the next step is a tap, never "No vault found", never Set up
    const seen = (result.groups ?? []).map(groupView)
    return {
      ...base,
      notes: result.pendingConfirmation > 0 ? [...notes, SCAN_COPY.pendingTitle(result.pendingConfirmation)] : notes,
      incompleteLine: incomplete ? SCAN_COPY.incompleteTitle(places) : null,
      kind: 'needs-key',
      title: SCAN_COPY.needsKeyTitle,
      body: SCAN_COPY.needsKeyBody,
      groups: seen,
      groupsHeading: seen.length > 0 ? SCAN_COPY.groupsNeedKey : null
    }
  }
  const groups = (result.setApart ?? []).map(groupView)
  const groupsHeading = groups.length > 0 ? SCAN_COPY.groupsApart : null
  const line = incomplete ? SCAN_COPY.incompleteTitle(places) : null
  if (result.found > 0) {
    return {
      ...base,
      incompleteLine: line,
      kind: 'found',
      title: SCAN_COPY.foundTitle(result.found),
      body: SCAN_COPY.foundBody,
      groups,
      groupsHeading
    }
  }
  if (result.pendingConfirmation > 0) {
    return {
      ...base,
      incompleteLine: line,
      kind: 'pending',
      title: SCAN_COPY.pendingTitle(result.pendingConfirmation),
      body: SCAN_COPY.pendingBody,
      groups,
      groupsHeading,
      canScanAgain: true
    }
  }
  if (incomplete) {
    return {
      ...base,
      kind: 'incomplete',
      title: SCAN_COPY.incompleteTitle(places),
      body: SCAN_COPY.incompleteBody,
      groups,
      groupsHeading
    }
  }
  if (groups.length > 0) {
    return {
      ...base,
      kind: 'apart',
      title: SCAN_COPY.apartTitle(groups.length),
      body: SCAN_COPY.apartBody,
      groups,
      groupsHeading
    }
  }
  if (result.unreachable > 0) {
    return {
      ...base,
      // the title already says it, so the same line is not repeated as a note
      notes: notes.filter(n => n !== SCAN_COPY.unreachable(result.unreachable)),
      kind: 'unreachable',
      title: SCAN_COPY.unreachableTitle(result.unreachable),
      body: SCAN_COPY.unreachableBody,
      groups,
      groupsHeading
    }
  }
  return { ...base, kind: 'none', title: SCAN_COPY.noneTitle, body: SCAN_COPY.noneBody, groups, groupsHeading }
}

/** True only when "No vault found" may be said. */
export const mayClaimNoVault = (v: ScanView) => v.kind === 'none'
