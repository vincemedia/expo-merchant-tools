// The key pin reports a mismatch instead of hiding it: resolveHandle answers
// found / changed / none / failed, acceptKey moves the pin, and search returns
// a complete address whose key changed with the pinned key, not dropped.
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { createHandleRegistryClient } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { buildProfileCertificate, type ProfileSigner } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import type { KeyPinStore } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/keyPinStore'

const DOMAIN = 'example.com'

async function person() {
  const wallet = new ProtoWallet(PrivateKey.fromRandom())
  const { publicKey } = await wallet.getPublicKey({ identityKey: true })
  return {
    key: publicKey,
    cert: (handle: string) => buildProfileCertificate({ signer: wallet as unknown as ProfileSigner, paymail: `${handle}@${DOMAIN}`, issuedAt: new Date(), displayName: handle })
  }
}

function setup(answer: () => Promise<Response>, pins: Record<string, string> = {}) {
  const pinStore: KeyPinStore = {
    get: async p => pins[p] ?? null,
    set: async (p, k) => void (pins[p] = k)
  }
  const fetchImpl = jest.fn(async () => answer()) as unknown as typeof fetch
  const client = createHandleRegistryClient({ pinned: { domain: DOMAIN, url: 'https://registry.example.com' }, fetchImpl, pinStore })
  return { client, pins }
}

const rows = (...certs: unknown[]) => async () => new Response(JSON.stringify(certs), { status: 200 })

describe('resolveHandle', () => {
  it('pins on first sight and answers found', async () => {
    const rosa = await person()
    const { client, pins } = setup(rows(await rosa.cert('rosa')))
    const result = await client.resolveHandle('rosa@example.com')
    expect(result.kind).toBe('found')
    expect(pins['rosa@example.com']).toBe(rosa.key)
  })

  it('answers found when the key matches the pin', async () => {
    const rosa = await person()
    const { client } = setup(rows(await rosa.cert('rosa')), { 'rosa@example.com': rosa.key })
    expect((await client.resolveHandle('rosa@example.com')).kind).toBe('found')
  })

  it('answers changed with the pinned key, and the pin does not move', async () => {
    const rosa = await person()
    const other = await person()
    const { client, pins } = setup(rows(await other.cert('rosa')), { 'rosa@example.com': rosa.key })
    const result = await client.resolveHandle('rosa@example.com')
    expect(result).toMatchObject({ kind: 'changed', pinnedKey: rosa.key })
    expect(result.kind === 'changed' && result.profile.identityKey).toBe(other.key)
    expect(pins['rosa@example.com']).toBe(rosa.key)
  })

  it('answers found after acceptKey moves the pin', async () => {
    const rosa = await person()
    const other = await person()
    const { client, pins } = setup(rows(await other.cert('rosa')), { 'rosa@example.com': rosa.key })
    await client.acceptKey('rosa@example.com', other.key)
    expect(pins['rosa@example.com']).toBe(other.key)
    expect((await client.resolveHandle('rosa@example.com')).kind).toBe('found')
  })

  it('answers none for a certificate that does not verify', async () => {
    const rosa = await person()
    const cert = await rosa.cert('rosa')
    const { client } = setup(rows({ ...cert, signature: '00'.repeat(70) }))
    expect(await client.resolveHandle('rosa@example.com')).toEqual({ kind: 'none' })
  })

  it('answers none for a row that names another handle, and for no rows', async () => {
    const rosa = await person()
    expect(await setup(rows(await rosa.cert('rosita'))).client.resolveHandle('rosa@example.com')).toEqual({ kind: 'none' })
    expect(await setup(rows()).client.resolveHandle('rosa@example.com')).toEqual({ kind: 'none' })
  })

  it('answers failed for a network error or a non-2xx answer', async () => {
    expect(await setup(async () => Promise.reject(new Error('offline'))).client.resolveHandle('rosa@example.com')).toEqual({ kind: 'failed' })
    expect(await setup(async () => new Response('x', { status: 503 })).client.resolveHandle('rosa@example.com')).toEqual({ kind: 'failed' })
  })
})

describe('search over a changed key', () => {
  it('still drops a mismatch row from a partial query', async () => {
    const rosa = await person()
    const other = await person()
    const { client } = setup(rows(await other.cert('rosa')), { 'rosa@example.com': rosa.key })
    expect(await client.search('ros')).toEqual([])
  })

  it('returns a complete address with changedFrom', async () => {
    const rosa = await person()
    const other = await person()
    const { client } = setup(rows(await other.cert('rosa')), { 'rosa@example.com': rosa.key })
    const found = await client.search('rosa@example.com')
    expect(found).toHaveLength(1)
    expect(found[0]).toMatchObject({ identityKey: other.key, changedFrom: rosa.key })
  })

  it('leaves changedFrom off a matching row', async () => {
    const rosa = await person()
    const { client } = setup(rows(await rosa.cert('rosa')), { 'rosa@example.com': rosa.key })
    const found = await client.search('rosa@example.com')
    expect(found[0].changedFrom).toBeUndefined()
  })
})
