import { randomUUID } from 'node:crypto'
import { check } from '../src/pos/store'
async function read(feed: string, currency: string) {
  const url = new URL(feed)
  check(url.protocol === 'https:' && !url.username && !url.password, 'Invalid rate service')
  url.searchParams.set('ids', 'bitcoin-cash-sv')
  url.searchParams.set('vs_currencies', currency.toLowerCase())
  url.searchParams.set('include_last_updated_at', 'true')
  const res = await fetch(url, { signal: AbortSignal.timeout(4500), redirect: 'error' })
  check(res.ok, 'No live rate')
  const r = (await res.json())['bitcoin-cash-sv'],
    rate = Math.round(r[currency.toLowerCase()] * 100),
    expires = r.last_updated_at * 1000 + 120000,
    now = Date.now()
  check(Number.isSafeInteger(rate) && rate > 0 && expires > now && expires <= now + 120000, 'Expired or invalid rate')
  return { rate, expires, host: url.hostname }
}
export async function prices(currency: string) {
  const urls = [process.env.RATE_URL || 'https://api.coingecko.com/api/v3/simple/price']
  if (process.env.SECOND_RATE_URL) urls.push(process.env.SECOND_RATE_URL)
  const [first, second] = await Promise.all(urls.map(url => read(url, currency)))
  if (second)
    check(
      second.host !== first.host && Math.abs(second.rate - first.rate) * 100 <= 2 * Math.min(first.rate, second.rate),
      'Check rate providers. Prices differ or sources are identical.'
    )
  return {
    source: first.host + '/' + randomUUID(),
    rate: first.rate,
    expires: Math.min(first.expires, second?.expires ?? Infinity)
  }
}
