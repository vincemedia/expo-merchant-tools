// What the Sync screens say about this wallet's Sync, from what they can read. Pure and
// free of React and the toolbox, so the order of the checks is tested on its own
// (__tests__/syncNoSeed.test.ts). src/sync/SyncSheet.tsx reads the inputs.
import { appT } from '../i18n'

export type SyncStatus =
  | { kind: 'unavailable' }
  | { kind: 'no-seed' }
  | { kind: 'off' }
  | { kind: 'syncing' }
  | { kind: 'offline' }
  | { kind: 'failed' }
  | { kind: 'synced'; at: number | null }
  | { kind: 'waiting' }

const ago = (ms: number) => {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000))
  if (s < 45) return appT('backup.sync.justNow')
  const m = Math.round(s / 60)
  if (m < 60) return appT('backup.sync.minAgo', { n: m })
  const h = Math.round(m / 60)
  if (h < 24) return appT('backup.sync.hourAgo', { n: h })
  return appT('backup.sync.dayAgo', { n: Math.round(h / 24) })
}

export function syncLine(s: SyncStatus): string {
  switch (s.kind) {
    case 'unavailable':
      return appT('backup.sync.line.unavailable')
    case 'no-seed':
      return appT('backup.sync.line.noSeed')
    case 'off':
      return appT('backup.sync.line.off')
    case 'syncing':
      return appT('backup.sync.line.syncing')
    case 'offline':
      return appT('backup.sync.line.offline')
    case 'failed':
      return appT('backup.sync.line.failed')
    case 'synced':
      return s.at ? appT('backup.sync.line.syncedAt', { ago: ago(s.at) }) : appT('backup.sync.line.synced')
    case 'waiting':
      return appT('backup.sync.line.waiting')
  }
}

/**
 * Whether the open wallet has a seed, so Sync can run for it at all; null while no
 * wallet is built. The core sets `profilesSupported` true only when it builds from a
 * recovery phrase, and false when it builds from a recovered key (a WIF or legacy
 * slices), which is the one build with no backup key. No secret is read for it.
 */
export function hasSeed(w: { walletBuilt: boolean; profilesSupported: boolean }): boolean | null {
  return w.walletBuilt ? w.profilesSupported : null
}

/**
 * This wallet's Sync from what the screens can read. Pure, so the order of the
 * checks is tested. A wallet with no seed comes before every push state: an old
 * upload flag or an "on" setting must not make it look synced or about to sync.
 */
export function syncStatusOf(s: {
  backupUrl: string
  seed: boolean | null
  on: boolean | null
  running: boolean
  online: boolean
  lastError: unknown
  lastSuccessAt: number | null | undefined
  uploaded: boolean
  walletBuilt: boolean
}): SyncStatus {
  if (!s.backupUrl) return { kind: 'unavailable' }
  if (s.seed === false) return { kind: 'no-seed' }
  if (s.on === false) return { kind: 'off' }
  if (s.running) return { kind: 'syncing' }
  if (!s.online) return { kind: 'offline' }
  if (s.lastError && !s.lastSuccessAt) return { kind: 'failed' }
  if (s.lastSuccessAt || s.uploaded) return { kind: 'synced', at: s.lastSuccessAt ?? null }
  return { kind: s.walletBuilt ? 'waiting' : 'off' }
}
