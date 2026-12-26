// A wallet's avatar rides the Sync backup (the toolbox's appData, from 0.30.0),
// so a wallet restored from its phrase gets its own avatar back.
import {
  WALLET_LOOK_KEY,
  applyAppData,
  captureAppDataSnapshot,
  isEmptyAppData,
  mergeAppData
} from '@bsv/expo-wallet-toolbox/core/backup/appData'
import { getPrefs, setPref } from '../src/state/prefs'

jest.mock('@bsv/expo-wallet-toolbox', () => ({
  useActiveProfileIndex: () => 0,
  useWallet: () => ({})
}))

import { applyStoredLook, parseStoredLook, readStoredLook, writeStoredLook } from '../src/state/walletLooks'

/** what the sync effect does on open */
async function loadStoredLook(store: Parameters<typeof readStoredLook>[0]) {
  const read = await readStoredLook(store)
  if (read === 'unread') return false
  if (read.look) applyStoredLook(read.look)
  else await writeStoredLook(store, read.raw)
  return true
}

function kv(rows: Record<string, string> = {}) {
  return {
    rows,
    getKeyValue: jest.fn(async (k: string) => rows[k]),
    setKeyValue: jest.fn(async (k: string, v: string) => {
      rows[k] = v
    })
  }
}

const LOOK = JSON.stringify({ avatarPortrait: 'whale', avatarBg: 'sky' })

beforeEach(() => {
  setPref('avatarPortrait', null)
  setPref('avatarBg', null)
  setPref('avatarUri', null)
})

describe('the toolbox carries the look in its backup', () => {
  it('captures the row, and writes it back on a restore', async () => {
    const phone = kv({ [WALLET_LOOK_KEY]: LOOK })
    const snapshot = await captureAppDataSnapshot(phone)
    expect(snapshot.walletLook).toBe(LOOK)
    expect(isEmptyAppData(snapshot)).toBe(false)

    const fresh = kv()
    await applyAppData(fresh, snapshot)
    expect(fresh.rows[WALLET_LOOK_KEY]).toBe(LOOK)
  })

  it('carries nothing when no look is set', async () => {
    const snapshot = await captureAppDataSnapshot(kv({ [WALLET_LOOK_KEY]: '' }))
    expect(snapshot).not.toHaveProperty('walletLook')
    expect(isEmptyAppData(snapshot)).toBe(true)
  })

  it('keeps the first device’s look when two devices are merged', () => {
    const other = JSON.stringify({ avatarPortrait: 'frog', avatarBg: 'mint' })
    expect(mergeAppData({ walletLook: LOOK }, { walletLook: other }).walletLook).toBe(LOOK)
    expect(mergeAppData(undefined, { walletLook: other }).walletLook).toBe(other)
  })
})

describe('the app reads and writes the look', () => {
  it('a restored look becomes the avatar, over a made-up colour', async () => {
    setPref('avatarBg', 'peach')
    const restored = kv({ [WALLET_LOOK_KEY]: LOOK })
    expect(await loadStoredLook(restored)).toBe(true)
    expect(getPrefs().avatarPortrait).toBe('whale')
    expect(getPrefs().avatarBg).toBe('sky')
    expect(restored.setKeyValue).not.toHaveBeenCalled()
  })

  it('a wallet with no stored look gets the avatar it has here', async () => {
    setPref('avatarPortrait', 'bull')
    setPref('avatarBg', 'mint')
    const store = kv()
    await loadStoredLook(store)
    expect(JSON.parse(store.rows[WALLET_LOOK_KEY])).toEqual({ avatarPortrait: 'bull', avatarBg: 'mint' })
  })

  it('never writes a photo’s file path, and skips a write that changes nothing', async () => {
    setPref('avatarPortrait', 'bull')
    setPref('avatarBg', 'mint')
    setPref('avatarUri', 'file:///photo.jpg')
    const store = kv()
    await writeStoredLook(store)
    expect(store.rows[WALLET_LOOK_KEY]).not.toContain('photo')
    await writeStoredLook(store, store.rows[WALLET_LOOK_KEY])
    expect(store.setKeyValue).toHaveBeenCalledTimes(1)
  })

  it('reads a broken row as no look', () => {
    expect(parseStoredLook('{nope')).toBeNull()
    expect(parseStoredLook(JSON.stringify({ avatarPortrait: 3 }))).toBeNull()
    expect(parseStoredLook(undefined)).toBeNull()
  })

  it('says so when the storage can’t be read, and changes nothing', async () => {
    const broken = { getKeyValue: jest.fn(async () => Promise.reject(new Error('closed'))), setKeyValue: jest.fn(async () => {}) }
    expect(await loadStoredLook(broken)).toBe(false)
    expect(broken.setKeyValue).not.toHaveBeenCalled()
  })
})
