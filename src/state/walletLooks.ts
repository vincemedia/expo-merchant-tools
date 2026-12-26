// Each wallet on this phone keeps its own look. The app's avatar preferences
// (prefs.avatarBg, avatarPortrait, avatarUri) are always the open wallet's:
// on a switch, the one being left is saved under its profile index and the
// one opening is put back, so every screen keeps reading them as before. Its
// handle and name are remembered too, for the wallet switcher, which can only
// read the open wallet's own storage. So are its first steps (prefs.tourDone,
// setupHidden), as the prototype keeps them per wallet: a new wallet starts
// them afresh, with its own tour and Get set up. Backing up is the phrase's,
// not a wallet's (decision 3), so it isn't among them.
//
// The avatar (portrait and colour) is also kept in the wallet's own storage,
// under the toolbox's WALLET_LOOK_KEY, which Sync backs up with the wallet. So
// a wallet restored from its phrase gets its avatar back, not a random one.
// A photo of one's own is a file on this phone only, so it doesn't go there.
// The toolbox saves that row only with a push that also carries a wallet
// change (core/backup/appData.ts), so a new avatar reaches the backup with the
// next payment.
import { useEffect, useRef } from 'react'
import { useActiveProfileIndex, useWallet } from '@bsv/expo-wallet-toolbox'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { WALLET_LOOK_KEY } from '@bsv/expo-wallet-toolbox/core/backup/appData'
import { getPrefs, setPref, usePrefs, type WalletLook } from './prefs'

const lookOf = (): WalletLook => {
  const p = getPrefs()
  return { avatarBg: p.avatarBg, avatarPortrait: p.avatarPortrait, avatarUri: p.avatarUri, tourDone: p.tourDone, setupHidden: p.setupHidden }
}

/** Remember part of a wallet's look, by profile index. */
export const saveLook = (index: number, look: Partial<WalletLook>) => {
  const looks = getPrefs().looks
  setPref('looks', { ...looks, [index]: { ...looks[index], ...look } })
}

type StoredLook = { avatarPortrait: string | null; avatarBg: string | null }
type LookKV = { getKeyValue(k: string): Promise<string | undefined>; setKeyValue(k: string, v: string): Promise<void> }

/** The avatar a wallet's storage holds, or null for none (or a row that isn't one). */
export function parseStoredLook(raw: string | undefined): StoredLook | null {
  if (!raw) return null
  try {
    const v = JSON.parse(raw) as Partial<StoredLook> | null
    const portrait = typeof v?.avatarPortrait === 'string' ? v.avatarPortrait : null
    const bg = typeof v?.avatarBg === 'string' ? v.avatarBg : null
    return portrait || bg ? { avatarPortrait: portrait, avatarBg: bg } : null
  } catch {
    return null
  }
}

/**
 * On open: the look the wallet's storage holds (from Sync, after a restore, or
 * set here before), or null for none. Never throws; 'unread' when the storage
 * couldn't be read.
 */
export async function readStoredLook(kv: LookKV): Promise<{ look: StoredLook | null; raw: string | undefined } | 'unread'> {
  try {
    const raw = await kv.getKeyValue(WALLET_LOOK_KEY)
    return { look: parseStoredLook(raw), raw }
  } catch {
    return 'unread'
  }
}

/** A stored look becomes the app's avatar. */
export function applyStoredLook(look: StoredLook): void {
  const p = getPrefs()
  if (look.avatarPortrait && look.avatarPortrait !== p.avatarPortrait) setPref('avatarPortrait', look.avatarPortrait)
  if (look.avatarBg && look.avatarBg !== p.avatarBg) setPref('avatarBg', look.avatarBg)
}

/** Write the app's avatar to the wallet's storage, when it is set and differs. */
export async function writeStoredLook(kv: LookKV, current?: string): Promise<void> {
  const p = getPrefs()
  if (!p.avatarPortrait && !p.avatarBg) return
  const next = JSON.stringify({ avatarPortrait: p.avatarPortrait ?? null, avatarBg: p.avatarBg ?? null })
  if (next === current) return
  await kv.setKeyValue(WALLET_LOOK_KEY, next).catch(() => {})
}

/** Mounted once inside the wallet provider. */
export function WalletLooksSync() {
  const prefs = usePrefs()
  const active = useActiveProfileIndex()
  const { storage, switchingProfile } = useWallet()
  const last = useRef<number | null>(null)
  // the storage that was open when the switch began: still the old wallet's
  const leaving = useRef<unknown>(null)
  // the storage whose stored look was read: only then is the app's written back
  const lookRead = useRef<unknown>(null)

  // a switch: keep the old wallet's look, put the new one's back
  useEffect(() => {
    if (!prefs.loaded) return
    const prev = last.current
    last.current = active
    if (prev === null) {
      saveLook(active, lookOf())
      return
    }
    if (prev === active) return
    leaving.current = storage
    saveLook(prev, lookOf())
    const p = getPrefs()
    // a wallet being made has opened: its pending handle is for it from now on
    if (p.pendingHandleProfile === -1 && !p.looks[active]) setPref('pendingHandleProfile', active)
    const known = p.looks[active]
    const next = known ?? p.stagedLook
    if (p.stagedLook && !known) setPref('stagedLook', null)
    setPref('avatarBg', next?.avatarBg ?? null)
    setPref('avatarPortrait', next?.avatarPortrait ?? null)
    setPref('avatarUri', next?.avatarUri ?? null)
    // its first steps: a wallet new here starts them afresh; one remembered
    // from before they were kept per wallet goes on as the phone was
    setPref('tourDone', known ? (known.tourDone ?? p.tourDone) : false)
    setPref('setupHidden', known ? (known.setupHidden ?? p.setupHidden) : false)
    saveLook(active, { ...next, tourDone: getPrefs().tourDone, setupHidden: getPrefs().setupHidden })
  // eslint-disable-next-line react-hooks/exhaustive-deps -- storage is read at the moment of the switch
  }, [active, prefs.loaded])

  // the open wallet's look and first steps, kept up to date as they change
  useEffect(() => {
    if (prefs.loaded && last.current === active) saveLook(active, lookOf())
  }, [prefs.avatarBg, prefs.avatarPortrait, prefs.avatarUri, prefs.tourDone, prefs.setupHidden, prefs.loaded, active])

  // its avatar, from its own storage (Sync brings it back on a restore), once per open storage
  useEffect(() => {
    if (!storage || !prefs.loaded || storage === leaving.current || switchingProfile) return
    if (lookRead.current === storage) return
    let live = true
    void readStoredLook(storage).then(async read => {
      // a switch began while this read: it is the departing wallet's, so it stays out
      if (!live || read === 'unread' || storage === leaving.current) return
      // a stored look wins; without one, the avatar this wallet has here is stored
      if (read.look) applyStoredLook(read.look)
      else await writeStoredLook(storage, read.raw)
      lookRead.current = storage
    })
    return () => {
      live = false
    }
  }, [storage, prefs.loaded, switchingProfile])

  // and kept there as it changes; never before it was read, or a made-up
  // colour (app/index.tsx) would replace the one Sync brought back
  useEffect(() => {
    if (!storage || lookRead.current !== storage || storage === leaving.current || switchingProfile) return
    let live = true
    void storage
      .getKeyValue(WALLET_LOOK_KEY)
      .catch(() => undefined)
      .then(current => {
        if (live) return writeStoredLook(storage, current)
      })
    return () => {
      live = false
    }
  }, [storage, prefs.avatarBg, prefs.avatarPortrait, switchingProfile])

  // and its handle and name, from its own storage (once it's open: the index
  // moves before the switched-to wallet's storage does), again after a claim
  useEffect(() => {
    if (!storage || !prefs.loaded || storage === leaving.current || switchingProfile) return
    let live = true
    void Promise.all([storage.getKeyValue(HANDLE_KV_KEY).catch(() => undefined), storage.getKeyValue(DISPLAY_NAME_KV_KEY).catch(() => undefined)]).then(
      ([handle, displayName]) => {
        if (live && getPrefs().looks[active]?.handle !== (handle ?? null)) saveLook(active, { handle: handle ?? null, displayName: displayName ?? null })
      }
    )
    return () => {
      live = false
    }
  }, [storage, active, prefs.loaded, prefs.pendingHandle, switchingProfile])

  return null
}
