// Which received payments ask the handle registry who sent them
// (src/contacts/useKeyHandle.ts): a sender who isn't a contact, and a saved
// contact with no handle kept (one saved before handles, or saved without
// one). A contact whose handle is kept shows that one, with no lookup.
//
// What is found is shown only. It isn't written to the contact: the kept
// handle is what the changed-key warning compares against (keyCheck.ts), so
// only a lookup made for that check sets it.

type Tx = { incoming?: boolean; counterparty?: { kind: string; value: string } | null }
type ContactLike = { cachedHandle?: string | null }

/** The sender's identity key to look up, or undefined when there is nothing to ask. */
export function senderLookupKey(tx: Tx | undefined, contactFor: (key: string) => ContactLike | undefined): string | undefined {
  if (!tx?.incoming || tx.counterparty?.kind !== 'identityKey') return undefined
  const key = tx.counterparty.value
  return contactFor(key.toLowerCase())?.cachedHandle ? undefined : key
}

/**
 * The other side's identity key to look up for Add to contacts, whichever way
 * the money went: the person you paid is as unrecognised as the person who paid
 * you. Undefined for an address or no payment, and when the contact already
 * keeps a handle.
 */
export function counterpartyLookupKey(tx: Pick<Tx, 'counterparty'> | undefined, contactFor: (key: string) => ContactLike | undefined): string | undefined {
  if (tx?.counterparty?.kind !== 'identityKey') return undefined
  const key = tx.counterparty.value
  return contactFor(key.toLowerCase())?.cachedHandle ? undefined : key
}
