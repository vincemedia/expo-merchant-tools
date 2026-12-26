// A key slice as a link, for the QR code printed on each slice.
//
// A printed slice's QR code used to hold the bare slice text. The iPhone camera
// does not know that text, so it offered to search the web for it, which sent
// one of the three slices to a search engine. The QR code now holds a link on
// the app's own scheme, `bsv-wallet://s/<slice>`: the camera opens BSV Wallet.
// A phone without the app should find nothing to open it with; that is not yet
// checked on an iPhone or on Android cameras. Decision of 2026-12-01
// (product owner): a slice scan opens the app's recovery page, never a browser,
// and the old bare slices keep working, because people hold pages printed
// before this.
//
// The link is as short as it can be: a slice is 105 to 107 characters, and with
// the 15-character prefix the QR code stays at version 7 (122 bytes at level M).
// The slice in it is the whole printed slice, Print ID and all, so the restore
// still checks that the slices are from one print. The slice is never put in a
// route: the link handler (app/+native-intent.ts) keeps it here, in memory, and
// the import sheet takes it once.
//
// Pure, with no React Native and no @bsv/sdk: app/+native-intent.ts runs before
// the app's UI loads.
import { parseShare } from '@bsv/expo-wallet-toolbox/core/recovery/shareParsing'

export const SLICE_LINK_PREFIX = 'bsv-wallet://s/'

/** The link a slice's QR code holds. */
export const sliceLink = (slice: string): string => SLICE_LINK_PREFIX + encodeURIComponent(slice.trim())

/** Whether text is a slice link (well formed or not): such a link never goes to the router. */
export function isSliceLink(text: string | null | undefined): boolean {
  return (text ?? '').trim().toLowerCase().startsWith(SLICE_LINK_PREFIX)
}

/** The slice in a slice link, or null when it is not one or holds no valid slice. */
export function sliceFromLink(text: string | null | undefined): string | null {
  const t = (text ?? '').trim()
  if (!isSliceLink(t)) return null
  let slice: string
  try {
    slice = decodeURIComponent(t.slice(SLICE_LINK_PREFIX.length))
  } catch {
    return null
  }
  return parseShare(slice) ? slice.trim() : null
}

/** A slice from what was scanned or pasted: a slice link, or a bare slice as printed before links. */
export function sliceFromText(text: string | null | undefined): string | null {
  const t = (text ?? '').trim()
  if (isSliceLink(t)) return sliceFromLink(t)
  return parseShare(t) ? t : null
}

/** Every slice in pasted text (one or more, apart by spaces or lines), or null unless every part is one. */
export function slicesFromText(text: string | null | undefined): string[] | null {
  const parts = (text ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return null
  const slices = parts.map(sliceFromText)
  return slices.every((s): s is string => s !== null) ? slices : null
}

// The slice a link brought in, until the import sheet (or, with a wallet on the
// phone, Home's refusal) takes it. One at a time: a second link replaces it.
let pending: string | null = null
const listeners = new Set<() => void>()
// the router can hand the same link over more than once: the same slice again,
// this soon, is the same scan, not a second one
let last: { slice: string; at: number } | null = null
const SAME_SCAN_MS = 3000

export function setPendingSlice(slice: string, now = Date.now()): void {
  if (last && last.slice === slice && now - last.at < SAME_SCAN_MS) return
  last = { slice, at: now }
  pending = slice
  listeners.forEach(l => l())
}

/** The slice a link brought in, and it is gone from here: one taker only. */
export function takePendingSlice(): string | null {
  const s = pending
  if (s === null) return null
  pending = null
  listeners.forEach(l => l())
  return s
}

export const hasPendingSlice = (): boolean => pending !== null

export function subscribePendingSlice(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** For tests: nothing pending, nothing remembered. */
export function resetPendingSlice(): void {
  pending = null
  last = null
}
