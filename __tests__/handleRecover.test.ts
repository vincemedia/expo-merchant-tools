// A wallet that claimed its handle under an earlier paymail domain
// (src/handles/recover.ts). The registry keeps one row per bare handle for
// every domain, so it refuses this key a second handle (ERR_KEY_HAS_HANDLE),
// but the toolbox drops the old-domain certificate and the registry in
// production serves no /handleStatus. The wallet then showed no handle and
// could not get one. The reverse lookup finds the handle, and the wallet
// certifies it again under the domain this build uses when it is a generated
// (free) handle; a custom handle is paid for on this domain.
import { PrivateKey, ProtoWallet } from '@bsv/sdk'
import { buildProfileCertificate, type ProfileSigner } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { PENDING_JOURNAL_KEY, resetRegistrationState } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import type { HandleRegistryClient, PutResult } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { lookupOwnHandle, recoverHandle, resetRecoveredForTests } from '../src/handles/recover'
import { resetRegisteredForTests } from '../src/handles/status'

const OLD = 'deggen.com'
const NEW = 'bitcoinsv.com'
const URL_ = 'https://registry.example'
/** a generated handle: free on every domain */
const GEN = 'mutualjackal37'

const wallet = new ProtoWallet(PrivateKey.fromRandom())
const signer = wallet as unknown as ProfileSigner
let key = ''

const certFor = (paymail: string, displayName?: string) =>
  buildProfileCertificate({ signer, paymail, issuedAt: new Date('2026-09-19T20:28:20.737Z'), displayName })

function answer(status: number, body?: unknown) {
  return jest.fn(async (_url: string) => ({ ok: status >= 200 && status < 300, status, json: async () => body }) as unknown as Response)
}

function setup(answers: PutResult[] = [{ kind: 'ok' }]) {
  const sent: string[] = []
  const client = {
    domain: NEW,
    serverNow: () => new Date(),
    putCertificate: jest.fn(async (cert: { fields: Record<string, string> }) => {
      sent.push(cert.fields.paymail)
      return answers.shift() ?? { kind: 'ok' }
    })
  } as unknown as HandleRegistryClient
  const kv: Record<string, string> = {}
  const storage = { getKeyValue: async (k: string) => kv[k], setKeyValue: async (k: string, v: string) => void (kv[k] = v) }
  return { deps: { client, signer, storage }, kv, sent }
}

beforeAll(async () => {
  key = (await wallet.getPublicKey({ identityKey: true })).publicKey
})
beforeEach(() => {
  resetRegistrationState()
  resetRecoveredForTests()
  resetRegisteredForTests()
})

describe('lookupOwnHandle', () => {
  it('finds a handle certified under another domain', async () => {
    const fetchImpl = answer(200, await certFor(`deggen@${OLD}`, 'Deggen'))
    await expect(lookupOwnHandle(fetchImpl as never, URL_, key)).resolves.toEqual({ kind: 'found', handle: 'deggen', domain: OLD, displayName: 'Deggen' })
    expect(fetchImpl).toHaveBeenCalledWith(`${URL_}/api/identityKey/${key}`, expect.anything())
  })
  it('none on a 404, failed on any other refusal', async () => {
    await expect(lookupOwnHandle(answer(404) as never, URL_, key)).resolves.toEqual({ kind: 'none' })
    await expect(lookupOwnHandle(answer(500) as never, URL_, key)).resolves.toEqual({ kind: 'failed' })
  })
  it('does not trust a certificate for another key', async () => {
    const other = new ProtoWallet(PrivateKey.fromRandom()) as unknown as ProfileSigner
    const cert = await buildProfileCertificate({ signer: other, paymail: `deggen@${OLD}`, issuedAt: new Date() })
    await expect(lookupOwnHandle(answer(200, cert) as never, URL_, key)).resolves.toEqual({ kind: 'failed' })
  })
})

describe('recoverHandle', () => {
  const ctx = (fetchImpl: unknown, over: Partial<Parameters<typeof recoverHandle>[1]> = {}) => ({
    fetchImpl: fetchImpl as never,
    registryUrl: URL_,
    domain: NEW,
    key,
    startedWith: undefined,
    claimPending: false,
    onHandle: jest.fn(),
    register: jest.fn(async () => {}),
    ...over
  })

  it('certifies an old-domain generated handle again under this domain, and stores it', async () => {
    const { deps, kv, sent } = setup()
    const c = ctx(answer(200, await certFor(`${GEN}@${OLD}`, 'Mutual Jackal')))
    await expect(recoverHandle(deps, c)).resolves.toBe('recertified')
    expect(sent).toEqual([`${GEN}@${NEW}`])
    expect(kv[HANDLE_KV_KEY]).toBe(`${GEN}@${NEW}`)
    expect(kv[DISPLAY_NAME_KV_KEY]).toBe('Mutual Jackal')
    expect(c.onHandle).toHaveBeenCalledWith(`${GEN}@${NEW}`)
  })

  it('does not certify an old-domain custom handle for free: it is stored, to show and change', async () => {
    const { deps, kv, sent } = setup()
    const c = ctx(answer(200, await certFor(`deggen@${OLD}`, 'Deggen')))
    await expect(recoverHandle(deps, c)).resolves.toBe('corrected')
    expect(sent).toEqual([])
    expect(kv[HANDLE_KV_KEY]).toBe(`deggen@${NEW}`)
    expect(c.onHandle).toHaveBeenCalledWith(`deggen@${NEW}`)
  })

  it('replaces a stored old-domain paymail', async () => {
    const { deps, kv } = setup()
    kv[HANDLE_KV_KEY] = `${GEN}@${OLD}`
    await expect(recoverHandle(deps, ctx(answer(200, await certFor(`${GEN}@${OLD}`)), { startedWith: `${GEN}@${OLD}` }))).resolves.toBe('recertified')
    expect(kv[HANDLE_KV_KEY]).toBe(`${GEN}@${NEW}`)
  })

  it('still shows the handle when the new certificate is refused', async () => {
    const { deps, kv } = setup([{ kind: 'rejected', code: 'ERR_INTERNAL', description: 'x' } as PutResult])
    await expect(recoverHandle(deps, ctx(answer(200, await certFor(`${GEN}@${OLD}`))))).resolves.toBe('corrected')
    expect(kv[HANDLE_KV_KEY]).toBe(`${GEN}@${NEW}`)
  })

  it('only stores a handle already certified under this domain', async () => {
    const { deps, kv, sent } = setup()
    await expect(recoverHandle(deps, ctx(answer(200, await certFor(`deggen@${NEW}`))))).resolves.toBe('corrected')
    expect(sent).toEqual([])
    expect(kv[HANDLE_KV_KEY]).toBe(`deggen@${NEW}`)
    await expect(recoverHandle(deps, ctx(answer(200, await certFor(`deggen@${NEW}`)), { startedWith: `deggen@${NEW}` }))).resolves.toBe('same')
  })

  it('gives a wallet with no handle a generated one, as a new wallet gets', async () => {
    const { deps, kv, sent } = setup()
    const c = ctx(answer(404))
    await expect(recoverHandle(deps, c)).resolves.toBe('registered')
    expect(c.register).toHaveBeenCalledTimes(1)
    expect(c.onHandle).not.toHaveBeenCalled()
    expect(sent).toEqual([])
    // once per wallet per run of the app
    const again = ctx(answer(404))
    await expect(recoverHandle(deps, again)).resolves.toBe('same')
    expect(again.register).not.toHaveBeenCalled()
    expect(kv[HANDLE_KV_KEY]).toBeUndefined()
  })

  it('clears a stored handle the registry no longer holds (a deleted row), then registers a generated one', async () => {
    const { deps, kv } = setup()
    kv[HANDLE_KV_KEY] = `deggen@${OLD}`
    const c = ctx(answer(404), { startedWith: `deggen@${OLD}` })
    await expect(recoverHandle(deps, c)).resolves.toBe('registered')
    expect(kv[HANDLE_KV_KEY]).toBe('')
    expect(c.onHandle).toHaveBeenCalledWith(null)
    expect(c.register).toHaveBeenCalledTimes(1)
  })

  it('changes nothing when the lookup fails', async () => {
    const { deps, kv, sent } = setup()
    kv[HANDLE_KV_KEY] = `deggen@${NEW}`
    const c = ctx(answer(503), { startedWith: `deggen@${NEW}` })
    await expect(recoverHandle(deps, c)).resolves.toBe('skipped')
    expect(c.register).not.toHaveBeenCalled()
    expect(sent).toEqual([])
    expect(kv[HANDLE_KV_KEY]).toBe(`deggen@${NEW}`)
  })

  it('keeps a stored handle and registers nothing while a claim is in flight, even on a 404', async () => {
    const a = setup()
    a.kv[HANDLE_KV_KEY] = `dave@${NEW}`
    a.kv[PENDING_JOURNAL_KEY] = '{}'
    await expect(recoverHandle(a.deps, ctx(answer(404), { startedWith: `dave@${NEW}` }))).resolves.toBe('skipped')
    const b = setup()
    b.kv[HANDLE_KV_KEY] = `dave@${NEW}`
    const pending = ctx(answer(404), { startedWith: `dave@${NEW}`, claimPending: true })
    await expect(recoverHandle(b.deps, pending)).resolves.toBe('skipped')
    expect(pending.register).not.toHaveBeenCalled()
    expect([a.kv[HANDLE_KV_KEY], b.kv[HANDLE_KV_KEY]]).toEqual([`dave@${NEW}`, `dave@${NEW}`])
  })

  it('leaves a claim in flight alone', async () => {
    const cert = await certFor(`${GEN}@${OLD}`)
    const a = setup()
    a.kv[HANDLE_KV_KEY] = `other@${NEW}`
    await expect(recoverHandle(a.deps, ctx(answer(200, cert), { startedWith: undefined }))).resolves.toBe('skipped')
    const b = setup()
    b.kv[PENDING_JOURNAL_KEY] = '{}'
    await expect(recoverHandle(b.deps, ctx(answer(200, cert)))).resolves.toBe('skipped')
    const c = setup()
    await expect(recoverHandle(c.deps, ctx(answer(200, cert), { claimPending: true }))).resolves.toBe('skipped')
    expect([...a.sent, ...b.sent, ...c.sent]).toEqual([])
  })
})
