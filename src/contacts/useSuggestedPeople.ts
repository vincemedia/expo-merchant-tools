// Who to offer on Add contact: of the candidate keys (src/contacts/suggestedPeople.ts),
// the first few whose key the registry says holds a handle, in the order given.
// The cap counts people with a handle, not keys asked about, so a run of
// payments from keys with no handle never hides someone who has one. Each answer
// is kept by keyHandle for the app's run, and nothing is waited on: people
// appear as their answers arrive.
import { useEffect, useState } from 'react'
import { keyHandle } from './useKeyHandle'
import { useRegistryClient } from './useKeyGate'

export function useSuggestedPeople(keys: readonly string[], max = 5): { identityKey: string; handle: string }[] {
  const client = useRegistryClient()
  const [handles, setHandles] = useState<Record<string, string>>({})
  const signature = keys.join(',')
  useEffect(() => {
    if (!client) return
    let alive = true
    for (const k of keys) {
      void keyHandle(client, k).then(handle => {
        if (alive && handle) setHandles(prev => (prev[k] === handle ? prev : { ...prev, [k]: handle }))
      })
    }
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, signature])
  return keys
    .filter(k => handles[k])
    .slice(0, max)
    .map(k => ({ identityKey: k, handle: handles[k] }))
}
