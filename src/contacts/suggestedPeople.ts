// People to offer on Add contact: the identity keys this wallet has paid or
// been paid by who aren't saved yet, newest first, once each. Which of them
// have a handle is the registry's to say (src/contacts/useKeyHandle.ts); this
// only picks the keys worth asking about.
//
// Pure, so it can be tested without a wallet. Only the page of Activity already
// loaded is walked.
type Tx = { counterparty?: { kind: string; value: string } | null }

export function suggestedKeys(rows: readonly Tx[], isContact: (key: string) => boolean, max = 5): string[] {
  const out: string[] = []
  const seen = new Set<string>()
  for (const row of rows) {
    if (row.counterparty?.kind !== 'identityKey') continue
    const key = row.counterparty.value
    const lower = key.toLowerCase()
    if (seen.has(lower) || isContact(lower)) continue
    seen.add(lower)
    out.push(key)
    if (out.length >= max) break
  }
  return out
}
