// The key check, one test per row of the spec's table, and the contact update.
import type { ContactRow } from '@bsv/expo-wallet-toolbox/core/contacts/contactsStore'
import type { HandleProfile, ResolveResult } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { KEY_CHECK_TIMEOUT_MS, checkHandleKey, payOwnerAtNewHandle, useNewKey, type KeyCheckDeps } from '../src/contacts/keyCheck'

const PAYMAIL = 'rosa@bitcoinsv.com'
const OLD = '02' + 'a'.repeat(64)
const NEW = '03' + 'b'.repeat(64)

const profile = (identityKey: string, paymail = PAYMAIL) => ({ identityKey, paymail, handle: paymail.split('@')[0], domain: 'bitcoinsv.com' }) as unknown as HandleProfile
const contactRow = (over: Partial<ContactRow> = {}): ContactRow => ({
  contactId: 1,
  userId: 7,
  identityKey: OLD,
  name: 'Rosa',
  cachedHandle: PAYMAIL,
  source: 'search',
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
  favourite: false,
  ...over
})

function setup(resolve: () => Promise<ResolveResult>, lookup: Awaited<ReturnType<KeyCheckDeps['client']['lookupProfile']>> = { kind: 'none' }) {
  const rows = new Map<string, ContactRow>()
  const store = {
    getContact: jest.fn(async (_u: number, key: string) => rows.get(key)),
    createContact: jest.fn(async (a: { identityKey: string; name: string; cachedHandle?: string; source: ContactRow['source'] }) => {
      const row = contactRow({ ...a, contactId: rows.size + 2 })
      rows.set(a.identityKey, row)
      return row
    }),
    setFavourite: jest.fn(async (_u: number, key: string, on: boolean) => void (rows.set(key, { ...rows.get(key)!, favourite: on }))),
    removeContact: jest.fn(async (_u: number, key: string) => void rows.set(key, { ...rows.get(key)!, removedAt: 'now' })),
    restoreContact: jest.fn(async (_u: number, key: string) => void rows.set(key, { ...rows.get(key)!, removedAt: undefined })),
    refreshContactCache: jest.fn(async () => {})
  }
  const client = { resolveHandle: jest.fn(resolve), acceptKey: jest.fn(async () => {}), lookupProfile: jest.fn(async () => lookup) }
  return { deps: { client, store, userId: 7 } as unknown as KeyCheckDeps, client, store, rows }
}

describe('checkHandleKey', () => {
  it('same key: ok', async () => {
    const { deps } = setup(async () => ({ kind: 'found', profile: profile(OLD) }))
    await expect(checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toEqual({ kind: 'ok' })
  })

  it('lookup failed: ok', async () => {
    const { deps } = setup(async () => ({ kind: 'failed' }))
    await expect(checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toEqual({ kind: 'ok' })
  })

  it('no answer inside 3000 ms: ok', async () => {
    jest.useFakeTimers()
    try {
      const { deps } = setup(() => new Promise(() => {}))
      const pending = checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })
      await jest.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS)
      await expect(pending).resolves.toEqual({ kind: 'ok' })
      expect(KEY_CHECK_TIMEOUT_MS).toBe(3000)
    } finally {
      jest.useRealTimers()
    }
  })

  it('a handle that resolves to nobody: reverse lookup of the stored key; found -> relabel and cachedHandle updated', async () => {
    const { deps, client, store } = setup(async () => ({ kind: 'none' }), { kind: 'found', profile: profile(OLD, 'ableotter07@bitcoinsv.com') } as never)
    await expect(checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toEqual({ kind: 'relabel', handle: 'ableotter07@bitcoinsv.com' })
    expect(client.lookupProfile).toHaveBeenCalledWith(OLD, 'bitcoinsv.com')
    expect(store.refreshContactCache).toHaveBeenCalledWith(7, OLD, { cachedHandle: 'ableotter07@bitcoinsv.com' })
  })

  it('a handle that resolves to nobody, and the stored key holds none: ok, label unchanged', async () => {
    const { deps, store } = setup(async () => ({ kind: 'none' }), { kind: 'none' })
    await expect(checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toEqual({ kind: 'ok' })
    expect(store.refreshContactCache).not.toHaveBeenCalled()
  })

  it('a handle that resolves to nobody, no contact: ok with no lookup', async () => {
    const { deps, client } = setup(async () => ({ kind: 'none' }))
    await expect(checkHandleKey(deps, { paymail: PAYMAIL })).resolves.toEqual({ kind: 'ok' })
    expect(client.lookupProfile).not.toHaveBeenCalled()
  })

  it('a different key with a contact: changed, with the owner’s handle from the reverse lookup', async () => {
    const { deps } = setup(async () => ({ kind: 'changed', profile: profile(NEW), pinnedKey: OLD }), { kind: 'found', profile: profile(OLD, 'ableotter07@bitcoinsv.com') } as never)
    const result = await checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })
    expect(result).toMatchObject({ kind: 'changed', newKey: NEW, ownersHandle: 'ableotter07@bitcoinsv.com', hasContact: true })
  })

  it('a different key: ownersHandle is null when the reverse lookup fails or finds nothing', async () => {
    const changed = async (): Promise<ResolveResult> => ({ kind: 'changed', profile: profile(NEW), pinnedKey: OLD })
    for (const lookup of [{ kind: 'failed' }, { kind: 'none' }] as const) {
      const { deps } = setup(changed, lookup)
      expect(await checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).toMatchObject({ kind: 'changed', ownersHandle: null })
    }
  })

  it('the contact’s stored key is the reference, even when the device pin equals the new key', async () => {
    const { deps } = setup(async () => ({ kind: 'found', profile: profile(NEW) }))
    expect(await checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).toMatchObject({ kind: 'changed', newKey: NEW })
  })

  it('a typed handle with no contact uses the pin: changed with hasContact false', async () => {
    const { deps, client } = setup(async () => ({ kind: 'changed', profile: profile(NEW), pinnedKey: OLD }))
    expect(await checkHandleKey(deps, { paymail: PAYMAIL })).toMatchObject({ kind: 'changed', newKey: NEW, ownersHandle: null, hasContact: false })
    expect(client.lookupProfile).not.toHaveBeenCalled()
  })

  it('a typed handle with no contact and a matching pin: ok', async () => {
    const { deps } = setup(async () => ({ kind: 'found', profile: profile(NEW) }))
    expect(await checkHandleKey(deps, { paymail: PAYMAIL })).toEqual({ kind: 'ok' })
  })

  it('a thrown error is ok', async () => {
    const { deps } = setup(async () => Promise.reject(new Error('boom')))
    expect(await checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).toEqual({ kind: 'ok' })
  })
})

describe('the reverse lookup of the stored key has a limit of its own', () => {
  const changed = (): Promise<ResolveResult> => Promise.resolve({ kind: 'changed', profile: profile(NEW), pinnedKey: OLD })
  const hung = () => new Promise<never>(() => {})
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  it('a hung lookup after "changed" ends as changed with no owner handle, inside the 3 seconds', async () => {
    const { deps, client } = setup(changed)
    client.lookupProfile.mockImplementation(hung)
    let done: unknown
    const pending = checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() }).then(r => (done = r))
    await jest.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS - 1)
    expect(done).toMatchObject({ kind: 'changed', newKey: NEW, ownersHandle: null, hasContact: true })
    await pending
  })

  it('a "changed" that arrives late (2.8 s) with a hung lookup is still changed at 3 s, not ok', async () => {
    const { deps, client } = setup(() => new Promise(resolve => setTimeout(() => resolve({ kind: 'changed', profile: profile(NEW), pinnedKey: OLD }), 2800)))
    client.lookupProfile.mockImplementation(hung)
    const pending = checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })
    await jest.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS)
    await expect(pending).resolves.toMatchObject({ kind: 'changed', newKey: NEW, ownersHandle: null })
  })

  it('a reverse lookup that answers in time still gives the owner’s handle (form A)', async () => {
    const { deps, client } = setup(changed)
    client.lookupProfile.mockImplementation(() => new Promise(resolve => setTimeout(() => resolve({ kind: 'found', profile: profile(OLD, 'ableotter07@bitcoinsv.com') }), 1500)))
    const pending = checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })
    await jest.advanceTimersByTimeAsync(1500)
    await expect(pending).resolves.toMatchObject({ kind: 'changed', ownersHandle: 'ableotter07@bitcoinsv.com' })
  })

  it('a reverse lookup that throws gives form B', async () => {
    const { deps, client } = setup(changed)
    client.lookupProfile.mockRejectedValue(new Error('offline'))
    await expect(checkHandleKey(deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toMatchObject({ kind: 'changed', ownersHandle: null })
  })

  it('a hung resolveHandle itself is still ok at 3 s, and a failed one at once', async () => {
    const stuck = setup(hung)
    const pending = checkHandleKey(stuck.deps, { paymail: PAYMAIL, contact: contactRow() })
    await jest.advanceTimersByTimeAsync(KEY_CHECK_TIMEOUT_MS)
    await expect(pending).resolves.toEqual({ kind: 'ok' })
    const failed = setup(async () => ({ kind: 'failed' }))
    await expect(checkHandleKey(failed.deps, { paymail: PAYMAIL, contact: contactRow() })).resolves.toEqual({ kind: 'ok' })
  })
})

describe('useNewKey', () => {
  it('accepts the key, creates a row for it with the same name, handle and favourite, and soft-removes the old row', async () => {
    const { deps, client, store, rows } = setup(async () => ({ kind: 'failed' }))
    const old = contactRow({ favourite: true })
    rows.set(OLD, old)
    const row = await useNewKey(deps, { paymail: PAYMAIL, newKey: NEW, contact: old })
    expect(client.acceptKey).toHaveBeenCalledWith(PAYMAIL, NEW)
    expect(store.createContact).toHaveBeenCalledWith(expect.objectContaining({ userId: 7, identityKey: NEW, name: 'Rosa', cachedHandle: PAYMAIL }))
    expect(store.setFavourite).toHaveBeenCalledWith(7, NEW, true)
    expect(store.removeContact).toHaveBeenCalledWith(7, OLD)
    expect(row).toMatchObject({ identityKey: NEW, name: 'Rosa', favourite: true })
  })

  it('keeps an existing row for the new key and soft-removes the old one', async () => {
    const { deps, store, rows } = setup(async () => ({ kind: 'failed' }))
    const old = contactRow()
    const existing = contactRow({ identityKey: NEW, name: 'Rosa B', contactId: 9 })
    rows.set(OLD, old)
    rows.set(NEW, existing)
    const row = await useNewKey(deps, { paymail: PAYMAIL, newKey: NEW, contact: old })
    expect(store.createContact).not.toHaveBeenCalled()
    expect(store.removeContact).toHaveBeenCalledWith(7, OLD)
    expect(row).toMatchObject({ identityKey: NEW, name: 'Rosa B' })
  })

  it('puts back an existing row for the new key that had been removed', async () => {
    const { deps, store, rows } = setup(async () => ({ kind: 'failed' }))
    rows.set(OLD, contactRow())
    rows.set(NEW, contactRow({ identityKey: NEW, removedAt: 'then' }))
    const row = await useNewKey(deps, { paymail: PAYMAIL, newKey: NEW, contact: contactRow() })
    expect(store.restoreContact).toHaveBeenCalledWith(7, NEW)
    expect(row?.removedAt).toBeUndefined()
  })

  it('with no contact only the pin moves', async () => {
    const { deps, client, store } = setup(async () => ({ kind: 'failed' }))
    await expect(useNewKey(deps, { paymail: PAYMAIL, newKey: NEW })).resolves.toBeNull()
    expect(client.acceptKey).toHaveBeenCalledWith(PAYMAIL, NEW)
    expect(store.createContact).not.toHaveBeenCalled()
    expect(store.removeContact).not.toHaveBeenCalled()
  })
})

describe('payOwnerAtNewHandle', () => {
  it('changes only cachedHandle', async () => {
    const { deps, store, client } = setup(async () => ({ kind: 'failed' }))
    await payOwnerAtNewHandle(deps, contactRow(), 'ableotter07@bitcoinsv.com')
    expect(store.refreshContactCache).toHaveBeenCalledWith(7, OLD, { cachedHandle: 'ableotter07@bitcoinsv.com' })
    expect(store.createContact).not.toHaveBeenCalled()
    expect(store.removeContact).not.toHaveBeenCalled()
    expect(client.acceptKey).not.toHaveBeenCalled()
  })
})
