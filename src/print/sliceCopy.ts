import type { ShareCompatibilityIssue } from '@bsv/expo-wallet-toolbox/core/recovery/shareParsing'
import { appT } from '../i18n'

/**
 * Words for the print-again warning and for slices that do not belong together.
 * Each is read when it is used, not when the module loads, so it follows the
 * language the person has chosen.
 */
export const SLICE_COPY = {
  get printAgainTitle() {
    return appT('print.slice.printAgainTitle')
  },
  get printAgainBody() {
    return appT('print.slice.printAgainBody')
  },
  get printAgainCancel() {
    return appT('common.cancel')
  },
  get printAgainGo() {
    return appT('print.slice.printAgainGo')
  },
  get scanHint() {
    return appT('print.slice.scanHint')
  },
  get walletHere() {
    return appT('print.slice.walletHere')
  },
  get mixedSet() {
    return appT('print.slice.mixedSet')
  }
}

/** The toast for a scanned slice that cannot join the ones already scanned. */
export const SLICE_ISSUE_COPY: Record<ShareCompatibilityIssue, string> = {
  get duplicate() {
    return appT('print.slice.duplicate')
  },
  get 'print-mismatch'() {
    return appT('print.slice.printMismatch')
  },
  get 'threshold-mismatch'() {
    return appT('print.slice.differentWallet')
  },
  get 'integrity-mismatch'() {
    return appT('print.slice.differentWallet')
  }
}

export const sliceIssueCopy = (issue: ShareCompatibilityIssue): string => SLICE_ISSUE_COPY[issue]
