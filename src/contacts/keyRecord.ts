// The key this phone has on record for a handle, read with no network: the
// toolbox pin store and the saved contacts. Review compares the chosen key
// with every one of them, so a slow or blocked lookup can never turn a changed
// key into "ok".
import type { KeyPinStore } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore'

export type RecordCheck = { kind: 'ok' } | { kind: 'changed'; recordedKey: string } | { kind: 'unverified' } // the record could not be read: do not pay

type ContactLike = { identityKey: string; cachedHandle?: string | null }

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase()

/** The first saved contact for this handle that holds a key other than the chosen one. */
export function contactForHandle<T extends ContactLike>(
  contacts: ReadonlyArray<T> | null,
  paymail: string,
  chosenKey: string
): T | undefined {
  if (!contacts) return undefined
  const p = paymail.trim().toLowerCase()
  return contacts.find(
    c => !!c.cachedHandle && c.cachedHandle.trim().toLowerCase() === p && !same(c.identityKey, chosenKey)
  )
}

export async function checkAgainstRecord(
  deps: { pins: Pick<KeyPinStore, 'get'>; contacts: ReadonlyArray<ContactLike> | null },
  input: { paymail: string; chosenKey: string; changedFrom?: string }
): Promise<RecordCheck> {
  const { chosenKey, changedFrom } = input
  if (changedFrom && !same(changedFrom, chosenKey)) return { kind: 'changed', recordedKey: changedFrom }
  if (deps.contacts === null) return { kind: 'unverified' }
  const given = input.paymail.trim()
  const lower = given.toLowerCase()
  const recorded: string[] = []
  try {
    // the client pins by the certificate's paymail text; acceptKey pins lower-case
    for (const name of [given, lower]) {
      const pin = await deps.pins.get(name)
      if (pin) recorded.push(pin)
    }
  } catch {
    return { kind: 'unverified' }
  }
  const contact = contactForHandle(deps.contacts, input.paymail, chosenKey)
  if (contact) recorded.push(contact.identityKey)
  const differs = recorded.find(k => !same(k, chosenKey))
  return differs ? { kind: 'changed', recordedKey: differs } : { kind: 'ok' }
}
