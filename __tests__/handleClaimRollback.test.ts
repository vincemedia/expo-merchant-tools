// A paid claim through the real registration module (only the registry client
// is faked): the rollback of a refused paid-to-paid change, and the fallback
// handle a claim settles with, on every path that can settle it.
import { claimHandle, settleResult } from '../src/handles/claim'
import { FALLBACK_KV_KEY } from '../src/handles/fallback'
import { registerHandle, resetRegistrationState, resumePending } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/registration'
import type { HandleRegistryClient, PutResult, StorePurchase } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'

jest.mock('@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert', () => ({
  buildProfileCertificate: jest.fn(async (a: { paymail: string; issuedAt: Date; released?: boolean; displayName?: string }) => ({
    subject: '02ab',
    fields: { paymail: a.paymail, issuedAt: a.issuedAt.toISOString(), ...(a.released ? { released: 'true' } : {}), displayName: a.displayName }
  }))
}))

const HANDLE = 'profile_registered_handle'
const purchase: StorePurchase = { store: 'google-play', productId: 'org.bsvblockchain.wallet.handle.len4', transactionId: 'GPA.1', token: 'tok' }
const gone: PutResult = { kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' }

type Cert = { subject: string; fields: Record<string, string> }

function setup(kv: Record<string, string>, ...answers: PutResult[]) {
  const sent: Array<{ paymail: string; released: boolean; purchase?: StorePurchase; fallback?: string }> = []
  const client = {
    domain: 'deggen.com',
    serverNow: () => new Date(),
    putCertificate: jest.fn(async (cert: Cert, p?: StorePurchase, fallback?: Cert) => {
      sent.push({
        paymail: cert.fields.paymail,
        released: cert.fields.released === 'true',
        ...(p ? { purchase: p } : {}),
        ...(fallback ? { fallback: fallback.fields.paymail } : {})
      })
      return answers.shift() ?? { kind: 'created' }
    })
  } as unknown as HandleRegistryClient
  const storage = { getKeyValue: async (k: string) => kv[k], setKeyValue: async (k: string, v: string) => void (kv[k] = v) }
  return { deps: { client, signer: {} as never, storage }, sent }
}

beforeEach(() => resetRegistrationState())

describe('a paid-to-paid change the registry refuses', () => {
  const paid = { current: 'rosa@deggen.com', handle: 'dave', displayName: 'dave', purchase }

  it('puts the old handle back, then tries again with a new fallback when the refusal was ERR_FALLBACK_UNAVAILABLE', async () => {
    const kv: Record<string, string> = { [HANDLE]: 'rosa@deggen.com', [FALLBACK_KV_KEY]: 'ableotter07' }
    // release, claim refused, bare re-claim of the old handle accepted, release, claim accepted
    const { deps, sent } = setup(kv, { kind: 'ok' }, gone, { kind: 'ok' }, { kind: 'ok' }, { kind: 'created' })
    const out = await claimHandle(deps, paid)
    expect(out).toEqual({ kind: 'claimed', paymail: 'dave@deggen.com', changed: true })
    expect(sent.map(s => [s.paymail, s.released, !!s.purchase])).toEqual([
      ['rosa@deggen.com', true, false],
      ['dave@deggen.com', false, true],
      ['rosa@deggen.com', false, false],
      ['rosa@deggen.com', true, false],
      ['dave@deggen.com', false, true]
    ])
    const fallbacks = sent.filter(s => s.fallback).map(s => s.fallback)
    expect(fallbacks[0]).toBe('ableotter07@deggen.com')
    expect(fallbacks[1]).not.toBe(fallbacks[0])
    expect(kv[FALLBACK_KV_KEY]).toBe(fallbacks[1]!.split('@')[0])
    expect(kv[HANDLE]).toBe('dave@deggen.com')
  })

  it('says plainly that the old handle was not restored when the rollback is refused too, and does not try again', async () => {
    const kv: Record<string, string> = { [HANDLE]: 'rosa@deggen.com', [FALLBACK_KV_KEY]: 'ableotter07' }
    const { deps, sent } = setup(kv, { kind: 'ok' }, gone, { kind: 'rejected', code: 'ERR_PURCHASE_REQUIRED', description: 'needs a subscription' })
    const out = await claimHandle(deps, paid)
    expect(out.kind).not.toBe('refused')
    expect(out).toMatchObject({ kind: 'failed', notRestored: 'rosa' })
    expect((out as { message: string }).message).toMatch(/@rosa/)
    expect((out as { message: string }).message).toMatch(/not (put )?back|wasn.t restored|not restored/i)
    // released, claim, rollback: nothing more is sent
    expect(sent).toHaveLength(3)
    // the wallet no longer holds the old handle, and the fallback stays as it was
    expect(kv[HANDLE]).toBe('')
    expect(kv[FALLBACK_KV_KEY]).toBe('ableotter07')
  })

  it('says it for any refused claim, not only a fallback collision', async () => {
    const kv: Record<string, string> = { [HANDLE]: 'rosa@deggen.com' }
    const { deps } = setup(
      kv,
      { kind: 'ok' },
      { kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'lapsed' },
      { kind: 'rejected', code: 'ERR_PURCHASE_REQUIRED', description: 'needs a subscription' }
    )
    await expect(claimHandle(deps, paid)).resolves.toMatchObject({ kind: 'failed', notRestored: 'rosa' })
  })

  it('says it when a rollback finished on a later start is refused', async () => {
    const kv: Record<string, string> = { [HANDLE]: 'rosa@deggen.com' }
    // release, claim refused, rollback unanswered: the one-step rollback journal stays
    const first = setup(
      kv,
      { kind: 'ok' },
      { kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'lapsed' },
      { kind: 'failed', message: 'offline' }
    )
    await expect(claimHandle(first.deps, paid)).resolves.toMatchObject({ kind: 'pending' })
    resetRegistrationState()
    const later = setup(kv, { kind: 'rejected', code: 'ERR_PURCHASE_REQUIRED', description: 'needs a subscription' })
    const resumed = await resumePending(later.deps)
    expect(resumed).toMatchObject({ kind: 'rejected', notRestored: 'rosa@deggen.com' })
  })
})

describe('the fallback handle, stored whenever a paid claim with one settles', () => {
  const failedOnce = { kind: 'failed', message: 'offline' } as const

  it('stores the journal’s fallback when a later claim finishes the open journal', async () => {
    const kv: Record<string, string> = {}
    const first = setup(kv, failedOnce)
    await expect(registerHandle(first.deps, { handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'ableotter07' })).resolves.toEqual({ kind: 'pending' })
    resetRegistrationState()
    // Home sends the claim again; this call would have chosen another fallback
    const later = setup(kv)
    const out = await claimHandle(later.deps, { current: null, handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'quietfox31' })
    expect(out).toMatchObject({ kind: 'claimed', paymail: 'dave@deggen.com' })
    expect(kv[FALLBACK_KV_KEY]).toBe('ableotter07')
  })

  it('stores it when resumePending finishes the claim on opening Profile', async () => {
    const kv: Record<string, string> = {}
    const first = setup(kv, failedOnce)
    await registerHandle(first.deps, { handle: 'dave', displayName: 'dave', purchase, fallbackHandle: 'ableotter07' })
    resetRegistrationState()
    const later = setup(kv)
    const resumed = await resumePending(later.deps)
    expect(resumed).toMatchObject({ kind: 'registered', paymail: 'dave@deggen.com' })
    await expect(settleResult(later.deps.storage, resumed)).resolves.toMatchObject({ kind: 'claimed' })
    expect(kv[FALLBACK_KV_KEY]).toBe('ableotter07')
  })

  it('keeps a stored fallback when the settled step is only a profile update', async () => {
    const kv: Record<string, string> = { [FALLBACK_KV_KEY]: 'ableotter07' }
    const { deps } = setup(kv)
    await settleResult(deps.storage, { kind: 'updated', paymail: 'dave@deggen.com' })
    expect(kv[FALLBACK_KV_KEY]).toBe('ableotter07')
  })
})
