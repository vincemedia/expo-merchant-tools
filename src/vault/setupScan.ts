// The Vault page of a phone with no vault record can read the chain before "Set up your vault": an earlier vault
// of this wallet may be waiting on the blockchain (a new phone, a wiped one). The scan starts only on a tap: it
// can take minutes. Until then Set up stays open behind a confirmation that offers the scan. What a scan found
// decides what the page offers. It never says "no vault" for a scan that could not finish.
// A vault the scan sees but does not restore (needs a tap) closes Set up and offers the restore.
import type { ScanState } from './useVaultScan'
import { appT } from '../i18n'
import { SCAN_COPY } from './scanView'

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const SETUP_SCAN_COPY = {
  get checking() {
    return appT('vault.setupScan.checking')
  },
  get slow() {
    return appT('vault.setupScan.slow')
  },
  get checkingSlow() {
    return appT('vault.setupScan.checkingSlow')
  },
  get scanningSlow() {
    return appT('vault.setupScan.scanningSlow')
  },
  lastScan: (at: string) => appT('vault.setupScan.lastScan', { when: new Date(at).toLocaleString() }),
  get restore() {
    return appT('vault.setupScan.restore')
  },
  get setUpAnyway() {
    return appT('vault.setupScan.setUpAnyway')
  },
  get anywayTitle() {
    return appT('vault.setupScan.anywayTitle')
  },
  get anywayBody() {
    return appT('vault.setupScan.anywayBody')
  },
  get anywayGo() {
    return appT('vault.setupScan.anywayGo')
  },
  get anywayBack() {
    return appT('vault.setupScan.anywayBack')
  },
  get notScannedTitle() {
    return appT('vault.setupScan.notScannedTitle')
  },
  get notScannedBody() {
    return appT('vault.setupScan.notScannedBody')
  },
  get notScannedBack() {
    return appT('vault.setupScan.notScannedBack')
  },
  get oldScanTitle() {
    return appT('vault.setupScan.oldScanTitle')
  },
  oldScanBody: (at: string) => appT('vault.setupScan.oldScanBody', { when: new Date(at).toLocaleString() })
}

export type SetupMode =
  'idle' | 'checking' | 'ready' | 'conflict' | 'needs-key' | 'pending' | 'found' | 'apart' | 'unreachable' | 'unsure'

export interface SetupView {
  mode: SetupMode
  /** A line to show above the buttons, or null. */
  message: string | null
  /** "Set up your vault" is offered. */
  showSetup: boolean
  /** Setting up first asks "Set up without a full check?". */
  confirmSetup: boolean
  /** "Scan the blockchain for deposits" is offered: no scan ran yet. */
  showScan: boolean
  /** "Scan again" is offered. */
  showScanAgain: boolean
  /** "Restore your vault" is offered (the restore screen). */
  showRestore: boolean
}

const none = {
  message: null,
  showSetup: false,
  confirmSetup: false,
  showScan: false,
  showScanAgain: false,
  showRestore: false
}

export function setupView(state: ScanState): SetupView {
  switch (state.phase) {
    case 'idle':
      // no scan ran: the person decides whether to start one
      return {
        ...none,
        mode: 'idle',
        message: SETUP_SCAN_COPY.slow,
        showSetup: true,
        confirmSetup: true,
        showScan: true
      }
    case 'scanning':
      return { ...none, mode: 'checking', message: SETUP_SCAN_COPY.checkingSlow }
    case 'failed':
      // a lookup that failed says nothing about the chain
      return {
        ...none,
        mode: 'unsure',
        message: state.message,
        showSetup: true,
        confirmSetup: true,
        showScanAgain: true
      }
    case 'done': {
      const v = state.view
      if (v.kind === 'conflict')
        return { ...none, mode: 'conflict', message: SCAN_COPY.conflictBody, showRestore: true }
      // a vault is on the chain and this phone does not hold it: restore it with a tap; Set up stays closed
      if (v.kind === 'needs-key') {
        const message = v.incompleteLine
          ? appT('vault.scan.threeSentences', { first: v.title, second: v.body, third: v.incompleteLine })
          : appT('vault.scan.twoSentences', { first: v.title, second: v.body })
        return { ...none, mode: 'needs-key', message, showRestore: true, showScanAgain: v.canScanAgain }
      }
      if (v.kind === 'found') {
        const message = v.incompleteLine
          ? appT('vault.scan.twoSentences', { first: v.title, second: v.incompleteLine })
          : v.title
        return { ...none, mode: 'found', message, showRestore: true }
      }
      // vaults the scan set apart restored nothing: the person restores one with a key
      if (v.kind === 'apart')
        return {
          ...none,
          mode: 'apart',
          message: appT('vault.scan.twoSentences', { first: v.title, second: v.body }),
          showRestore: true
        }
      // deposits of an earlier setup: Set up stays possible, behind a confirmation that shows the finding
      if (v.kind === 'unreachable') {
        return { ...none, mode: 'unreachable', message: v.title, showSetup: true, confirmSetup: true }
      }
      if (v.kind === 'pending')
        return {
          ...none,
          mode: 'pending',
          message: appT('vault.scan.twoSentences', { first: v.title, second: v.body }),
          showScanAgain: true
        }
      if (v.kind === 'incomplete') {
        return { ...none, mode: 'unsure', message: v.title, showSetup: true, confirmSetup: true, showScanAgain: true }
      }
      // only a complete scan with nothing on the chain opens Set up without a question
      return { ...none, mode: 'ready', showSetup: true }
    }
  }
}
