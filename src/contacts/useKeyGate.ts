// The key check between choosing a recipient and Send's review step. The chosen
// key is first compared with every key recorded on this phone for the handle
// (no network). A mismatch is "changed" whatever the network does, and a record
// that cannot be read is "unverified". The network check starts when the
// recipient is chosen, so most of the wait is over by the time Review is
// pressed. It only finds a relabel or the owner's handle for a key that already
// matches the record: its 3-second timeout (KEY_CHECK_TIMEOUT_MS, then "ok")
// applies to that pass only and cannot clear a mismatch with the record.
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { getHandleRegistryConfig, useWallet } from '@bsv/expo-wallet-toolbox'
import { createHandleRegistryClient } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { createKeyPinStore } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore'
import type { KeyCheck, KeyCheckDeps } from './keyCheck'
import { checkAgainstRecord, contactForHandle } from './keyRecord'
import { useContacts } from './useContacts'

const OK: KeyCheck = { kind: 'ok' }

/** The registry client of the open network, or null when it has none. */
export function useRegistryClient(): KeyCheckDeps['client'] | null {
  const { selectedNetwork } = useWallet()
  const registry = getHandleRegistryConfig(selectedNetwork)
  return useMemo(
    () => (registry?.domain && registry?.url ? createHandleRegistryClient({ pinned: { domain: registry.domain, url: registry.url } }) : null),
    [registry?.domain, registry?.url]
  )
}

/**
 * `paymail`: the handle the recipient was chosen by (null for an address, a
 * link or a bare key: nothing to check). `review()` is the check's answer;
 * `forget()` drops it, so the next `review()` asks again (after Cancel).
 */
export function useKeyGate(client: KeyCheckDeps['client'] | null, paymail: string | null, identityKey: string | null, changedFrom?: string) {
  const contacts = useContacts()
  const ready = contacts.list !== null
  const latest = useRef(contacts)
  latest.current = contacts
  const pending = useRef<Promise<KeyCheck> | null>(null)

  const start = useCallback((): Promise<KeyCheck> => {
    if (!client || !paymail || !identityKey) return Promise.resolve(OK)
    const contact = latest.current.byKey.get(identityKey.toLowerCase())
    const p = latest.current.checkKey(client, { paymail, contact }).catch(() => OK)
    pending.current = p
    return p
  }, [client, paymail, identityKey])

  useEffect(() => {
    pending.current = null
    void start()
  }, [start, ready])

  const pins = useMemo(() => createKeyPinStore(), [])
  const review = useCallback(async (): Promise<KeyCheck> => {
    if (!paymail || !identityKey) return OK
    const local = await checkAgainstRecord({ pins, contacts: latest.current.list }, { paymail, chosenKey: identityKey, changedFrom })
    if (local.kind === 'unverified') return { kind: 'unverified' }
    // the chosen key is the new one: "Use the new key" moves the pin to it. The network answer is not needed.
    if (local.kind === 'changed')
      return {
        kind: 'changed',
        newKey: identityKey,
        ownersHandle: null,
        hasContact: !!contactForHandle(latest.current.list, paymail, identityKey)
      }
    return pending.current ?? start()
  }, [pins, paymail, identityKey, changedFrom, start])
  const forget = useCallback(() => {
    pending.current = null
  }, [])
  return { review, forget }
}
