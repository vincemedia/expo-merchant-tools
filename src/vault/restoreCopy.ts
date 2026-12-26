// Words for restoring a vault on this phone (app/vault/restore.tsx). Each is read when asked, never at import,
// so a constant here is not fixed in the start-up language.
import { appT } from '../i18n'

export const RESTORE_COPY = {
  get title() {
    return appT('vault.restore.title')
  },
  get intro() {
    return appT('vault.restore.intro')
  },
  get withKey() {
    return appT('vault.restore.withKey')
  },
  get withKeyBody() {
    return appT('vault.restore.withKeyBody')
  },
  get withKeyTxids() {
    return appT('vault.restore.withKeyTxids')
  },
  get withKeyTxidsBody() {
    return appT('vault.restore.withKeyTxidsBody')
  },
  get pinLabel() {
    return appT('vault.restore.pinLabel')
  },
  get continue() {
    return appT('common.continue')
  },
  get useThisOne() {
    return appT('vault.restore.useThisOne')
  },
  restored: (count: number) => appT('vault.restore.restored', { count }),
  get keyChecked() {
    return appT('vault.restore.keyChecked')
  },
  get forgetTitle() {
    return appT('vault.restore.forgetTitle')
  },
  get forgetBody() {
    return appT('vault.restore.forgetBody')
  },
  get forgetConfirm() {
    return appT('vault.restore.forgetConfirm')
  },
  get forgetDone() {
    return appT('vault.restore.forgetDone')
  },
  get cancel() {
    return appT('common.cancel')
  }
}

// What the person must do while a key restore runs. `phase` is the toolbox's AdoptPhase or 'scanning'.
export const RESTORE_PHASE_COPY = {
  get scanning() {
    return appT('vault.restore.phaseScanning')
  },
  get connecting() {
    return appT('vault.restore.phaseConnecting')
  },
  get checkingPin() {
    return appT('vault.restore.phaseCheckingPin')
  },
  get touch() {
    return appT('vault.restore.phaseTouch')
  }
}

export function restorePhaseText(phase: string | null): string | null {
  switch (phase) {
    case 'scanning':
      return RESTORE_PHASE_COPY.scanning
    case 'connecting':
      return RESTORE_PHASE_COPY.connecting
    case 'pin-check':
      return RESTORE_PHASE_COPY.checkingPin
    case 'challenging':
      return RESTORE_PHASE_COPY.touch
    default:
      return null
  }
}
