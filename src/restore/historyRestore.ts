// Import's history restore: what the screens say about it, and the library's own
// persisted "restore on next build" flag that keeps a failed restore from being forgotten.
import { getProfilesState } from '@bsv/expo-wallet-toolbox'
import { updateProfile, type ProfileRecord } from '@bsv/expo-wallet-toolbox/core/profiles/profileStore'
import type { RestoreOutcome } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import { appT } from '../i18n'

/**
 * What the screens say about it. Getters, so the words are looked up when a
 * screen reads them and follow the language then, not the one at start-up.
 */
export const HISTORY_COPY = {
  get failedTitle() {
    return appT('backup.history.failedTitle')
  },
  get failedBody() {
    return appT('backup.history.failedBody')
  },
  get retry() {
    return appT('common.tryAgain')
  },
  get skip() {
    return appT('backup.history.skip')
  },
  get stillFailed() {
    return appT('backup.history.stillFailed')
  },
  get skipped() {
    return appT('backup.history.skipped')
  }
}

/** The done screen's history sentence for an outcome (never the restore-failed one: that has its own screen). */
export function describeHistory(r: RestoreOutcome | null): string {
  if (!r) return ''
  if (r.kind === 'restore-failed') return HISTORY_COPY.failedBody
  if (r.kind !== 'ok') return ''
  if (r.history === 'restored') {
    return r.verified ? appT('backup.history.restored') : appT('backup.history.restoredUnchecked')
  }
  // A wallet with no seed (legacy slices: the secret is a WIF) has no backup key from
  // toolbox 2.0.0 on, so the core never asked the server. Its 'no-backup' says nothing
  // about the server: say why there is no history, not that none was found.
  if (r.history === 'no-backup') {
    return r.secret.kind === 'mnemonic' ? appT('backup.history.noBackup') : appT('backup.history.noSeed')
  }
  if (r.history === 'skipped') return HISTORY_COPY.skipped
  return appT('backup.history.pending')
}

/** The active profile and its network, or null when it has no record. */
function active(): { index: number; chain: ProfileRecord['network']; pending: ProfileRecord['network'][] } | null {
  const s = getProfilesState()
  const record = s.profiles[s.active]
  if (!record) return null
  return { index: s.active, chain: record.network, pending: record.restorePending ?? [] }
}

/** Ask the next build of this profile and network to restore its history again. */
export async function armHistoryRestore(): Promise<void> {
  const a = active()
  if (!a || a.pending.includes(a.chain)) return
  await updateProfile(a.index, { restorePending: [...a.pending, a.chain] })
}

/** Take that request back (the user chose to go on without history). */
export async function disarmHistoryRestore(): Promise<void> {
  const a = active()
  if (!a || !a.pending.includes(a.chain)) return
  await updateProfile(a.index, { restorePending: a.pending.filter(c => c !== a.chain) })
}
