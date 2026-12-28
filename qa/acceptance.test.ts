import test from 'node:test'
import assert from 'node:assert/strict'
import { prices } from '../server/rates'
import { rankedWallets } from '../server/walletDirectory'
import { ownerCode, readOwnerCode } from '../src/pos/ownerSetup'
import { receivingBalance, summary, valuation } from '../src/pos/receiving'
import { fresh, type Sale } from '../src/pos/store'

test('automatic quotes preserve currency, freshness and the actual source', async t => {
  const env = { ...process.env }
  try {
    delete process.env.RATE_URL
    delete process.env.SECOND_RATE_URL
    const time = Math.floor(Date.now() / 1000)
    let result = { rate: 16.819, currency: 'USD', time }
    let outage = false
    t.mock.method(globalThis, 'fetch', async (url: URL) =>
      url.hostname === 'api.whatsonchain.com'
        ? outage
          ? new Response('', { status: 429 })
          : Response.json(result)
        : Response.json({ 'bitcoin-cash-sv': { eur: 14, usd: 17, last_updated_at: time } })
    )
    assert.equal((await prices('USD')).rate, 1682)
    assert.equal((await prices('EUR')).rate, 1400)
    result.currency = 'GBP'
    await assert.rejects(prices('USD'), /currency/)
    result = { ...result, currency: 'USD', time: time - 121 }
    await assert.rejects(prices('USD'), /Expired/)
    outage = true
    assert.match((await prices('USD')).source, /coingecko/)
    process.env.SECOND_RATE_URL = 'https://rates.example'
    await assert.rejects(prices('USD'), /live rate/)
  } finally {
    process.env = env
  }
})
test('wallet directory ranks live wallets only, sorts ties, deduplicates and fails closed on page changes', () => {
  const listing = { name: 'A', slug: 'a', category: 'wallet', status: 'live', ratingAvg: 5, ratingCount: 2 }
  const tree = {
    initialApps: [
      listing,
      listing,
      { ...listing, slug: 'b', ratingCount: 10 },
      { ...listing, slug: 'c', ratingAvg: 4 },
      { ...listing, slug: 'd', ratingAvg: 3 },
      { ...listing, slug: 'e', category: 'exchange' },
      { ...listing, slug: '../x' },
      { ...listing, slug: 'f', ratingCount: 0 }
    ]
  }
  const html = '<script>self.__next_f.push(' + JSON.stringify([1, '1e:' + JSON.stringify(tree)]) + ')</script>'
  assert.deepEqual(
    rankedWallets(html).map(x => x.slug),
    ['b', 'a', 'c']
  )
  assert.deepEqual(rankedWallets('unavailable'), [])
})

test('owner provisioning pins a public identity and two HTTPS origins to one network', () => {
  const data = {
    owner: '0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798',
    api: 'https://shop.example',
    gateway: 'https://gateway.example',
    network: 'test' as const
  }
  const code = ownerCode(data)
  assert.deepEqual(readOwnerCode(code, 'test'), data)
  assert.throws(() => readOwnerCode(code, 'main'))
  assert.throws(() => readOwnerCode(code.replace('https://shop', 'https://user:pass@shop'), 'test'))
  assert.throws(() => ownerCode({ ...data, api: data.api + '/api/store' }))
  assert.throws(() => readOwnerCode('mt-owner-v1:' + JSON.stringify({ ...data, seed: 'not allowed' }), 'test'))
})
test('balance is available only to the matching owner and accepts a genuine zero', async () => {
  const config = { owner: 'm', user: 'm', api: 'store', gateway: 'gateway', name: 'shop' }
  let reads = 0
  const read = async () => {
    reads++
    return 0
  }
  await assert.rejects(receivingBalance({ ...config, user: 'cashier' }, async () => config, read))
  await assert.rejects(receivingBalance(config, async () => ({ ...config, owner: 'other' }), read))
  assert.equal(reads, 0)
  assert.equal((await receivingBalance(config, async () => config, read)).sats, 0)
  await assert.rejects(
    receivingBalance(
      config,
      async () => config,
      async () => -1
    )
  )
})
test('receipt summary counts terminal payments once, omits pending, uses shop day and expires valuations', () => {
  const s = fresh()
  const at = Date.UTC(2026, 1, 1, 12)
  const sale = { id: 'a', at, paid: true, tender: 'BSV', sats: 500, total: 10, cash: 0 } as Sale
  s.sales = [
    sale,
    { ...sale, id: 'b', payment: { locationId: 'shop' } },
    { ...sale, id: 'c', at: at - 86400000 },
    { ...sale, id: 'd', paid: false }
  ]
  assert.deepEqual(summary(s, at), { today: 1000, expected: 1500, terminal: 500 })
  const q = { rate: 1555, expires: at + 1, source: 'test' }
  assert.equal(valuation(50000000, q, at), 778)
  assert.equal(valuation(50000000, q, at + 1), undefined)
})
