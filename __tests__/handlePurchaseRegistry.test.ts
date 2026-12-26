// A paid handle's claim carries its store subscription: the registry gets
// {certificate, purchase}. A refusal of that envelope is final: the bare
// certificate is never sent after it, since the registry verifies purchases.
import { createHandleRegistryClient, type StorePurchase } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import type { ProfileCertJson } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileCert'

const cert = { type: 'profile', subject: '02ab', fields: {} } as unknown as ProfileCertJson
const purchase: StorePurchase = { store: 'app-store', productId: 'org.bsvblockchain.wallet.handle.len4.yearly', transactionId: '2000', token: 'jws' }

function registry(...answers: Array<{ status: number; body?: unknown }>) {
  const sent: unknown[] = []
  const fetchImpl = jest.fn(async (_url: unknown, init?: RequestInit) => {
    sent.push(JSON.parse(String(init?.body)))
    const a = answers.shift() ?? { status: 500 }
    return new Response(a.body ? JSON.stringify(a.body) : null, { status: a.status })
  }) as unknown as typeof fetch
  const client = createHandleRegistryClient({ pinned: { domain: 'example.com', url: 'https://registry.example.com' }, fetchImpl })
  return { client, sent }
}

it('sends a bare certificate when nothing was bought', async () => {
  const { client, sent } = registry({ status: 201 })
  await expect(client.putCertificate(cert)).resolves.toEqual({ kind: 'created' })
  expect(sent).toEqual([cert])
})

it('sends the certificate with its purchase', async () => {
  const { client, sent } = registry({ status: 201 })
  await expect(client.putCertificate(cert, purchase)).resolves.toEqual({ kind: 'created' })
  expect(sent).toEqual([{ certificate: cert, purchase }])
})

it('does not send the bare certificate after the envelope is rejected as invalid', async () => {
  const { client, sent } = registry({ status: 400, body: { code: 'ERR_INVALID_CERTIFICATE', description: 'bad' } }, { status: 201 })
  await expect(client.putCertificate(cert, purchase)).resolves.toEqual({ kind: 'rejected', code: 'ERR_INVALID_CERTIFICATE', description: 'bad' })
  expect(sent).toEqual([{ certificate: cert, purchase }])
})

it('reports a purchase the registry refused', async () => {
  const { client, sent } = registry({ status: 402, body: { code: 'ERR_PURCHASE_INACTIVE', description: 'lapsed' } })
  await expect(client.putCertificate(cert, purchase)).resolves.toEqual({ kind: 'rejected', code: 'ERR_PURCHASE_INACTIVE', description: 'lapsed' })
  expect(sent).toHaveLength(1)
})

const fallback = { type: 'profile', subject: '02ab', fields: { paymail: 'ableotter07@example.com' } } as unknown as ProfileCertJson

it('sends the fallback certificate as a third member of a paid claim', async () => {
  const { client, sent } = registry({ status: 201 })
  await client.putCertificate(cert, purchase, fallback)
  expect(sent).toEqual([{ certificate: cert, purchase, fallback }])
})

it('omits the fallback member when none is given', async () => {
  const { client, sent } = registry({ status: 201 })
  await client.putCertificate(cert, purchase)
  expect(Object.keys(sent[0] as object)).toEqual(['certificate', 'purchase'])
})

it('sends no fallback with a claim that has no purchase', async () => {
  const { client, sent } = registry({ status: 201 })
  await client.putCertificate(cert, undefined, fallback)
  expect(sent).toEqual([cert])
})

it('reports an unavailable fallback as a rejection, with no second request', async () => {
  const { client, sent } = registry({ status: 409, body: { code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' } }, { status: 201 })
  await expect(client.putCertificate(cert, purchase, fallback)).resolves.toEqual({ kind: 'rejected', code: 'ERR_FALLBACK_UNAVAILABLE', description: 'taken' })
  expect(sent).toHaveLength(1)
})
