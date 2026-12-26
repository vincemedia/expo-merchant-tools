// Who paid you last, for the Contacts empty state. An address book with
// nothing in it, on a wallet that has been paid, already knows somebody: the
// sender of the last payment in. Rather than "Add a contact" and a search for
// a handle they may not know, the empty state offers that person by name.
//
// Two answers, because the two empty states ask different things. Favourites
// with nobody starred is not short of contacts, so it wants the last sender
// who is already saved (star them, and the tab fills). An address book with
// nobody in it wants the last sender who isn't saved yet.
//
// Pure, so it can be tested without a wallet. Rows come in the order Activity
// shows them, newest first, and only the page already loaded is walked: the
// empty state must not wait on a fetch of its own (decision: first page only).
type Tx = { incoming?: boolean; counterparty?: { kind: string; value: string } | null }
type ContactLike = { identityKey: string; name: string; favourite?: boolean; cachedHandle?: string | null }

export interface LastCounterparty<C> {
  /** the newest sender with no contact of their own: offer to add them */
  unsaved?: string
  /** the newest sender who is a contact but isn't starred: offer to star them */
  unstarred?: C
}

/**
 * The newest sender worth offering, from the rows loaded so far.
 *
 * Senders paying to an address rather than an identity key are skipped: there
 * is no key to save them under.
 */
export function lastReceivedFrom<C extends ContactLike>(rows: readonly Tx[], contactFor: (key: string) => C | undefined): LastCounterparty<C> {
  const found: LastCounterparty<C> = {}
  for (const row of rows) {
    if (!row.incoming || row.counterparty?.kind !== 'identityKey') continue
    const key = row.counterparty.value
    const contact = contactFor(key.toLowerCase())
    if (!contact) {
      if (!found.unsaved) found.unsaved = key
    } else if (!contact.favourite && !found.unstarred) found.unstarred = contact
    if (found.unsaved && found.unstarred) break
  }
  return found
}
