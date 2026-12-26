// A wallet with no seed (opened from a WIF or legacy slices) has no backup key from toolbox
// 2.0.0 on, so the core never pushes it. The Sync screens must not say it is synced, about
// to sync, or able to be switched on.
import { hasSeed, syncLine, syncStatusOf } from '../src/sync/syncStatus'

const base = {
  backupUrl: 'https://backup.example',
  seed: true as boolean | null,
  on: true as boolean | null,
  running: false,
  online: true,
  lastError: undefined as unknown,
  lastSuccessAt: undefined as number | null | undefined,
  uploaded: false,
  walletBuilt: true
}

describe('hasSeed', () => {
  test('null until a wallet is built, then whether the core built it from a phrase', () => {
    expect(hasSeed({ walletBuilt: false, profilesSupported: false })).toBeNull()
    expect(hasSeed({ walletBuilt: false, profilesSupported: true })).toBeNull()
    expect(hasSeed({ walletBuilt: true, profilesSupported: true })).toBe(true)
    expect(hasSeed({ walletBuilt: true, profilesSupported: false })).toBe(false)
  })
})

describe('syncStatusOf', () => {
  test('a wallet with no seed is never synced, syncing or waiting', () => {
    const shapes = [
      {},
      { uploaded: true },
      { lastSuccessAt: 1_700_000_000_000 },
      { running: true },
      { lastError: new Error('x') },
      { online: false },
      { on: false },
      { on: null }
    ]
    for (const s of shapes) expect(syncStatusOf({ ...base, ...s, seed: false })).toEqual({ kind: 'no-seed' })
  })

  test('a build with no backup service still says unavailable first', () => {
    expect(syncStatusOf({ ...base, backupUrl: '', seed: false })).toEqual({ kind: 'unavailable' })
  })

  test('a wallet with a seed keeps the earlier order', () => {
    expect(syncStatusOf({ ...base, on: false })).toEqual({ kind: 'off' })
    expect(syncStatusOf({ ...base, running: true })).toEqual({ kind: 'syncing' })
    expect(syncStatusOf({ ...base, online: false })).toEqual({ kind: 'offline' })
    expect(syncStatusOf({ ...base, lastError: new Error('x') })).toEqual({ kind: 'failed' })
    expect(syncStatusOf({ ...base, uploaded: true })).toEqual({ kind: 'synced', at: null })
    expect(syncStatusOf({ ...base, lastSuccessAt: 5 })).toEqual({ kind: 'synced', at: 5 })
    expect(syncStatusOf(base)).toEqual({ kind: 'waiting' })
    expect(syncStatusOf({ ...base, walletBuilt: false, seed: null })).toEqual({ kind: 'off' })
  })

  test('the no-seed line says Sync is not available, and promises nothing', () => {
    const line = syncLine({ kind: 'no-seed' })
    expect(line).toBe('Not available: this wallet has no recovery phrase')
    expect(line).not.toMatch(/up to date|starting|syncing/i)
  })
})
