import { createHandleRegistryClient } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { registryQuery } from '../src/contacts/registryQuery'

describe('registryQuery (decision 8: a bare @name is on this build’s domain)', () => {
  it('qualifies a bare name or @name with the domain', () => {
    expect(registryQuery('@Rosa', 'bitcoinsv.com')).toBe('rosa@bitcoinsv.com')
    expect(registryQuery('rosa', 'bitcoinsv.com')).toBe('rosa@bitcoinsv.com')
  })
  it('keeps a full paymail, dropping a leading @', () => {
    expect(registryQuery('@rosa@handcash.io', 'bitcoinsv.com')).toBe('rosa@handcash.io')
    expect(registryQuery('rosa@handcash.io', 'bitcoinsv.com')).toBe('rosa@handcash.io')
  })
  it('asks nothing for empty input', () => {
    expect(registryQuery('  ', 'bitcoinsv.com')).toBeNull()
    expect(registryQuery('@', 'bitcoinsv.com')).toBeNull()
  })
  it('without a domain, passes the name through', () => {
    expect(registryQuery('@rosa', null)).toBe('rosa')
  })
})

describe('the toolbox lookup route for a one-character handle', () => {
  function asked() {
    const urls: string[] = []
    const fetchImpl = jest.fn(async (url: unknown) => {
      urls.push(String(url))
      return new Response('[]', { status: 200 })
    }) as unknown as typeof fetch
    const client = createHandleRegistryClient({ pinned: { domain: 'example.com', url: 'https://registry.example.com' }, fetchImpl })
    return { client, urls }
  }
  it('routes a complete one-character address to the lookup', async () => {
    const { client, urls } = asked()
    await client.search('r@example.com')
    expect(urls).toHaveLength(1)
    expect(urls[0]).toContain('/api/handle/r')
  })
  it('still refuses a bare one-character query as too short', async () => {
    const { client, urls } = asked()
    await expect(client.search('r')).resolves.toEqual([])
    expect(urls).toHaveLength(0)
  })
})
