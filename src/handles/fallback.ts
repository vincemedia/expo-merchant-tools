// The free handle a paid handle falls back to when its subscription lapses.
// A paid claim reserves one at the registry (the toolbox signs a second
// certificate for it); the wallet keeps its name here, per wallet, so a change
// from one paid handle to another reserves the same one again and the lapse
// screens can say it. Stored in the wallet's own key-value storage, like the
// handle and display name.
import { isGeneratedPattern } from './generator'

/** The wallet's own storage row for the fallback handle (bare, no domain). */
export const FALLBACK_KV_KEY = 'profile_fallback_handle'

const bare = (handle: string) => handle.split('@')[0].trim().toLowerCase()

/** The stored fallback handle, or null when this wallet has none (or storage can't say). */
export async function readFallbackHandle(kv: { getKeyValue(k: string): Promise<string | undefined> }): Promise<string | null> {
  const v = await kv.getKeyValue(FALLBACK_KV_KEY).catch(() => undefined)
  return v ? v : null
}

/** Keeps `handle` as this wallet's fallback; null clears it. */
export async function writeFallbackHandle(kv: { setKeyValue(k: string, v: string): Promise<void> }, handle: string | null): Promise<void> {
  await kv.setKeyValue(FALLBACK_KV_KEY, handle ? bare(handle) : '').catch(() => {})
}

/**
 * Which free handle a paid claim reserves. A wallet that holds a generated
 * handle falls back to that very handle (it is about to be released, and the
 * reserve keeps it for this key). Otherwise the stored fallback again, from an
 * earlier paid handle. Otherwise a new one: `generate()`.
 */
export function chooseFallback(current: string | null, stored: string | null, generate: () => string): string {
  const held = current ? bare(current) : null
  if (held && isGeneratedPattern(held)) return held
  return stored ? bare(stored) : bare(generate())
}
