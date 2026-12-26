// Is the key behind a handle still the key this payer saved? The contact's
// stored key is the reference (so the check also works on a new phone); a typed
// handle with no contact uses the key this device pinned. A lookup that fails
// or is slow never blocks a payment and never warns: the payment goes to the
// stored key. Handles here are paymails ("rosa@bitcoinsv.com"), as a contact's
// cachedHandle is.
import type { HandleProfile, HandleRegistryClient } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import type { ContactRow, ContactsStore } from '@bsv/expo-wallet-toolbox/core/contacts/contactsStore'
import { domainOf } from './handles'

export type KeyCheck =
  | { kind: 'ok' }
  | { kind: 'relabel'; handle: string } // stored key now goes by another handle; label updated
  | { kind: 'changed'; newKey: string; newProfile?: HandleProfile; ownersHandle: string | null; hasContact: boolean }
  | { kind: 'unverified' } // the key recorded on this phone could not be read

/** The Send button waits this long for the check; after it the result counts as failed. */
export const KEY_CHECK_TIMEOUT_MS = 3000

export type KeyCheckDeps = {
  client: Pick<HandleRegistryClient, 'resolveHandle' | 'acceptKey' | 'lookupProfile'>
  store: Pick<ContactsStore, 'getContact' | 'createContact' | 'setFavourite' | 'removeContact' | 'restoreContact' | 'refreshContactCache'>
  userId: number
}

/** The reverse lookup is cut short this long before the check's own limit, so form B still shows inside it. */
const LOOKUP_MARGIN_MS = 250
/** ...but it always gets at least this long. */
const LOOKUP_MIN_MS = 500

const OK: KeyCheck = { kind: 'ok' }
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** The handle a key holds now, or null when it holds none or the lookup failed. */
async function handleOf(deps: KeyCheckDeps, identityKey: string, paymail: string): Promise<string | null> {
  const found = await deps.client.lookupProfile(identityKey, domainOf(paymail) ?? undefined)
  return found.kind === 'found' ? found.profile.paymail : null
}

/**
 * `settled.changed` is set as soon as the handle is known to sit on another
 * key, before the reverse lookup: whatever happens after that, a known changed
 * key is never reported as ok (form B, with no owner handle, when the lookup
 * has not answered).
 */
async function check(deps: KeyCheckDeps, paymail: string, startedAt: number, settled: { changed?: KeyCheck }, contact?: ContactRow): Promise<KeyCheck> {
  const result = await deps.client.resolveHandle(paymail)
  if (result.kind === 'failed') return OK

  if (result.kind === 'none') {
    if (!contact) return OK
    const handle = await handleOf(deps, contact.identityKey, paymail)
    if (!handle || (contact.cachedHandle && same(handle, contact.cachedHandle))) return OK
    await deps.store.refreshContactCache(deps.userId, contact.identityKey, { cachedHandle: handle })
    return { kind: 'relabel', handle }
  }

  const profile = result.profile
  if (contact) {
    if (same(profile.identityKey, contact.identityKey)) return OK
  } else if (result.kind === 'found') {
    return OK
  }
  const formB: KeyCheck = { kind: 'changed', newKey: profile.identityKey, newProfile: profile, ownersHandle: null, hasContact: !!contact }
  settled.changed = formB
  if (!contact) return formB
  // the reverse lookup: what is left of the check's time, less a margin, and at least LOOKUP_MIN_MS
  const limit = Math.max(KEY_CHECK_TIMEOUT_MS - (Date.now() - startedAt) - LOOKUP_MARGIN_MS, LOOKUP_MIN_MS)
  let timer: ReturnType<typeof setTimeout> | undefined
  const cutOff = new Promise<null>(resolve => {
    timer = setTimeout(() => resolve(null), limit)
  })
  try {
    const ownersHandle = await Promise.race([handleOf(deps, contact.identityKey, paymail).catch(() => null), cutOff])
    return ownersHandle ? { ...formB, ownersHandle } : formB
  } finally {
    if (timer) clearTimeout(timer)
  }
}

export async function checkHandleKey(deps: KeyCheckDeps, input: { paymail: string; contact?: ContactRow }): Promise<KeyCheck> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const settled: { changed?: KeyCheck } = {}
  // a check that has not answered counts as failed (ok), unless it already knows the key changed
  const late = new Promise<KeyCheck>(resolve => {
    timer = setTimeout(() => resolve(settled.changed ?? OK), KEY_CHECK_TIMEOUT_MS)
  })
  try {
    return await Promise.race([check(deps, input.paymail, Date.now(), settled, input.contact).catch(() => settled.changed ?? OK), late])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

/** "Pay <name> at @<handle>": the stored key stays; only the label moves. */
export async function payOwnerAtNewHandle(deps: KeyCheckDeps, contact: ContactRow, handle: string): Promise<void> {
  await deps.store.refreshContactCache(deps.userId, contact.identityKey, { cachedHandle: handle })
}

/**
 * "Use the new key and update contact": the pin accepts the new key, and the
 * contact becomes a row for it (same name, handle and favourite flag) while the
 * old row is soft-removed. A contact that already exists for the new key is
 * kept as it is. Without a contact there is only the pin to move.
 */
export async function useNewKey(
  deps: KeyCheckDeps,
  input: { paymail: string; newKey: string; contact?: ContactRow }
): Promise<ContactRow | null> {
  const { client, store, userId } = deps
  await client.acceptKey(input.paymail, input.newKey)
  const old = input.contact
  if (!old) return null
  if (same(old.identityKey, input.newKey)) return old

  const existing = await store.getContact(userId, input.newKey)
  if (existing?.removedAt) await store.restoreContact(userId, input.newKey)
  if (!existing) {
    await store.createContact({
      userId,
      identityKey: input.newKey,
      name: old.name,
      cachedHandle: old.cachedHandle ?? input.paymail,
      source: old.source
    })
    if (old.favourite) await store.setFavourite(userId, input.newKey, true)
  }
  await store.removeContact(userId, old.identityKey)
  return (await store.getContact(userId, input.newKey)) ?? null
}
