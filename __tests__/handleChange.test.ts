// The toolbox's changeHandle (toolbox 0.26.0 and newer): the new handle's
// store subscription goes with its claim, never with the release of the old
// one, and a refused claim puts the old handle back.
import { changeHandle, registerHandle, resetRegistrationState } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import type { HandleRegistryClient, PutResult, StorePurchase } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'

jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert', () => ({
  buildProfileCertificate: jest.fn(async (a: { paymail: string; issuedAt: Date; released?: boolean; displayName?: string }) => ({
    subject: '02ab',
    fields: { paymail: a.paymail, issuedAt: a.issuedAt.toISOString(), ...(a.released ? { released: 'true' } : {}), displayName: a.displayName }
  }))
}))

const purchase: StorePurchase = { store: 'google-play', productId: 'org.bsvblockchain.wallet.handle.len4', transactionId: 'GPA.1', token: 'tok' }

type Cert = { subject: string; fields: Record<string, string> }

function setup(...answers: PutResult[]) {
  const sent: Array<{ paymail: string; released: boolean; purchase?: StorePurchase }> = []
  const bodies: Array<{ cert: Cert; purchase?: StorePurchase; fallback?: Cert }> = []
  const client = {
    domain: 'deggen.com',
    serverNow: () => new Date(),
    putCertificate: jest.fn(async (cert: Cert, p?: StorePurchase, fallback?: Cert) => {
      bodies.push({ cert, ...(p ? { purchase: p } : {}), ...(fallback ? { fallback } : {}) })
      sent.push({ paymail: cert.fields.paymail, released: cert.fields.released === 'true', ...(p ? { purchase: p } : {}) })
      return answers.shift() ?? { kind: 'created' }
    })
  } as unknown as HandleRegistryClient
  const kv: Record<string, string> = {}
  const storage = { getKeyValue: async (k: string) => kv[k], setKeyValue: async (k: string, v: string) => void (kv[k] = v) }
  return { deps: { client, signer: {} as never, storage }, sent, bodies, kv }
}

beforeEach(() => resetRegistrationState())

it('sends the purchase with the claim only', async () => {
  const { deps, sent } = setup({ kind: 'ok' }, { kind: 'created' })
  await expect(changeHandle(deps, { previousPaymail: 'sneakyotter07@deggen.com', handle: 'dave', displayName: 'dave', purchase })).resolves.toEqual({
    kind: 'changed',
    paymail: 'dave@deggen.com'
  })
  expect(sent).toEqual([
    { paymail: 'sneakyotter07@deggen.com', released: true },
    { paymail: 'dave@deggen.com', released: false, purchase }
  ])
})

it('sends no purchase for a free handle', async () => {
  const { deps, sent } = setup()
  await changeHandle(deps, { previousPaymail: 'dave@deggen.com', handle: 'sneakyotter07', displayName: 'Sneaky Otter' })
  expect(sent.map(s => s.purchase)).toEqual([undefined, undefined])
})

it('takes the old handle back when the new one is refused', async () => {
  const { deps, sent } = setup({ kind: 'ok' }, { kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'lapsed' }, { kind: 'ok' })
  await expect(changeHandle(deps, { previousPaymail: 'sneakyotter07@deggen.com', handle: 'dave', purchase })).resolves.toEqual({
    kind: 'rolled_back',
    paymail: 'sneakyotter07@deggen.com',
    attempted: 'dave@deggen.com'
  })
  expect(sent.map(s => [s.paymail, s.released, !!s.purchase])).toEqual([
    ['sneakyotter07@deggen.com', true, false],
    ['dave@deggen.com', false, true],
    ['sneakyotter07@deggen.com', false, false]
  ])
})

describe('a fallback handle', () => {
  const at = (c: Cert) => Date.parse(c.fields.issuedAt)

  it('is signed after the claim, for the same key, and sent with it on a registration', async () => {
    const { deps, bodies } = setup()
    await registerHandle(deps, { handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'ableotter07' })
    expect(bodies).toHaveLength(1)
    const { cert, fallback } = bodies[0]
    expect(fallback?.subject).toBe(cert.subject)
    expect(fallback?.fields.paymail).toBe('ableotter07@deggen.com')
    expect(at(fallback!)).toBeGreaterThan(at(cert))
  })

  it('is later than the release tombstone and the claim in a change', async () => {
    const { deps, bodies } = setup()
    await changeHandle(deps, { previousPaymail: 'ableotter07@deggen.com', handle: 'dave', purchase, fallbackHandle: 'ableotter07' })
    const [release, claim] = bodies
    expect(release.fallback).toBeUndefined()
    expect(claim.fallback?.fields.paymail).toBe('ableotter07@deggen.com')
    expect(at(claim.fallback!)).toBeGreaterThan(at(claim.cert))
    expect(at(claim.fallback!)).toBeGreaterThan(at(release.cert))
  })

  it('sends none when no fallback handle is given, or when nothing was bought', async () => {
    const a = setup()
    await registerHandle(a.deps, { handle: 'dave', purchase })
    expect(a.bodies[0].fallback).toBeUndefined()
    const b = setup()
    await registerHandle(b.deps, { handle: 'sneakyotter07', fallbackHandle: 'ableotter07' })
    expect(b.bodies[0].fallback).toBeUndefined()
  })

  it('is sent again, byte for byte, when an open journal is retried', async () => {
    const { deps, bodies } = setup({ kind: 'failed', message: 'offline' })
    await expect(registerHandle(deps, { handle: 'dave', purchase, fallbackHandle: 'ableotter07' })).resolves.toEqual({ kind: 'pending' })
    resetRegistrationState()
    await expect(registerHandle(deps, { handle: 'dave', purchase, fallbackHandle: 'ableotter07' })).resolves.toMatchObject({ kind: 'registered' })
    expect(bodies).toHaveLength(2)
    expect(JSON.stringify(bodies[1].cert)).toBe(JSON.stringify(bodies[0].cert))
    expect(JSON.stringify(bodies[1].fallback)).toBe(JSON.stringify(bodies[0].fallback))
  })

  it('ends a registration as a rejection when the registry says it is unavailable', async () => {
    const { deps, kv } = setup({ kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' })
    await expect(registerHandle(deps, { handle: 'dave', purchase, fallbackHandle: 'ableotter07' })).resolves.toEqual({
      kind: 'rejected',
      code: 'ERR_FALLBACK_UNAVAILABLE',
      description: 'taken'
    })
    expect(kv.profile_handle_pending).toBe('')
  })

  it('puts the old handle back and reports the same rejection in a change', async () => {
    const { deps, sent } = setup({ kind: 'ok' }, { kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' }, { kind: 'ok' })
    await expect(changeHandle(deps, { previousPaymail: 'sneakyotter07@deggen.com', handle: 'dave', purchase, fallbackHandle: 'ableotter07' })).resolves.toEqual({
      kind: 'rejected',
      code: 'ERR_FALLBACK_UNAVAILABLE',
      description: 'taken'
    })
    expect(sent.map(s => [s.paymail, s.released])).toEqual([
      ['sneakyotter07@deggen.com', true],
      ['dave@deggen.com', false],
      ['sneakyotter07@deggen.com', false]
    ])
  })

  it('refuses a fallback that is not a handle, before anything is written', async () => {
    const { deps, bodies, kv } = setup()
    await expect(registerHandle(deps, { handle: 'dave', purchase, fallbackHandle: 'no spaces!' })).resolves.toMatchObject({ kind: 'failed', code: 'invalid_handle' })
    expect(bodies).toHaveLength(0)
    expect(kv.profile_handle_pending).toBeUndefined()
  })
})
