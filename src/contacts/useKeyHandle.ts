// The handle an identity key holds, from the handle registry's reverse lookup
// (the paymail endpoint that goes from key to handle). A payment from someone
// who isn't a contact shows only their key; this finds "rosa@bitcoinsv.com"
// for it, when they have one. The registry's certificate is checked, and the
// handle is pinned to the key as any other first lookup is.
//
// A key's answer is kept for the app's run, so the screen draws it at once the
// next time. A lookup that fails (offline, the registry down) is not kept: the
// next screen asks again. Nothing shows while it asks, or when it fails.
import { useEffect, useState } from 'react'
import type { KeyCheckDeps } from './keyCheck'
import { useRegistryClient } from './useKeyGate'

type Client = Pick<KeyCheckDeps['client'], 'lookupProfile'>

/** key → its handle (a paymail), or null when the registry says it holds none */
const known = new Map<string, string | null>()

/** For tests: forget every answer. */
export function forgetKeyHandles() {
  known.clear()
}

/** The handle for a key: a paymail, null for none, undefined when not known (yet). */
export async function keyHandle(client: Client, identityKey: string): Promise<string | null | undefined> {
  const key = identityKey.trim().toLowerCase()
  if (known.has(key)) return known.get(key)
  const found = await client.lookupProfile(key).catch(() => ({ kind: 'failed' as const }))
  if (found.kind === 'failed') return undefined
  const handle = found.kind === 'found' ? found.profile.paymail : null
  known.set(key, handle)
  return handle
}

/** The handle `identityKey` holds, or null (none, not known yet, no key, no registry). */
export function useKeyHandle(identityKey: string | undefined): string | null {
  const client = useRegistryClient()
  const key = identityKey?.trim().toLowerCase()
  const [found, setFound] = useState<{ key: string; handle: string | null } | null>(() =>
    key && known.has(key) ? { key, handle: known.get(key) ?? null } : null
  )
  useEffect(() => {
    if (!client || !key) return
    let alive = true
    void keyHandle(client, key).then(handle => {
      if (alive && handle !== undefined) setFound({ key, handle })
    })
    return () => {
      alive = false
    }
  }, [client, key])
  return found && found.key === key ? found.handle : null
}
