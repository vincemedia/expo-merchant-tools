import { calendar } from '../src/pos/calendar'
import { dailyRates, historyQuery, parseRates } from '../src/pos/statements/rates'
import { randomUUID } from 'node:crypto'
import { check } from '../src/pos/store'

const woc = 'https://api.whatsonchain.com/v1/bsv/main/exchangerate'
const simple = 'https://api.coingecko.com/api/v3/simple/price'

class FeedUnavailable extends Error {}
async function read(feed: string, currency: string) {
  const url = new URL(feed)
  check(url.protocol === 'https:' && !url.username && !url.password, 'Invalid rate service')
  const usd = url.href === woc
  if (!usd) {
    url.searchParams.set('ids', 'bitcoin-cash-sv')
    url.searchParams.set('vs_currencies', currency.toLowerCase())
    url.searchParams.set('include_last_updated_at', 'true')
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(4500), redirect: 'error' }).catch(() => {
    throw new FeedUnavailable('No live rate')
  })
  if (!res.ok) throw new FeedUnavailable('No live rate')
  const data = await res.json()
  if (usd) check(currency === 'USD' && data?.currency === currency, 'Check rate currency')
  const row = usd ? data : data?.['bitcoin-cash-sv']
  const price = usd ? row.rate : row?.[currency.toLowerCase()]
  const timestamp = usd ? row.time : row?.last_updated_at
  const rate = Math.round(price * 100),
    expires = timestamp * 1000 + 120000,
    now = Date.now()
  check(
    typeof price === 'number' &&
      Number.isSafeInteger(timestamp) &&
      Number.isSafeInteger(rate) &&
      rate > 0 &&
      expires > now &&
      expires <= now + 120000,
    'Expired or invalid rate'
  )
  return { rate, observedAt: timestamp * 1000, expires, host: url.hostname }
}

export async function prices(currency: string) {
  const firstUrl = process.env.RATE_URL || (currency === 'USD' ? woc : simple)
  const backup = process.env.SECOND_RATE_URL
  const [first, second] = await Promise.all([
    read(firstUrl, currency).catch(error => {
      // Only a provider outage can trigger fallback. Never bypass a configured pair.
      if (process.env.RATE_URL || backup || firstUrl !== woc || !(error instanceof FeedUnavailable)) throw error
      return read(simple, currency)
    }),
    backup ? read(backup, currency) : undefined
  ])
  if (second)
    check(
      second.host !== first.host && Math.abs(second.rate - first.rate) * 100 <= 2 * Math.min(first.rate, second.rate),
      'Check rate providers. Prices differ or sources are identical.'
    )
  return {
    source: first.host + '/' + first.observedAt + '/' + randomUUID(),
    rate: first.rate,
    expires: Math.min(first.expires, second?.expires ?? Infinity)
  }
}

// An optional, operator-supplied daily price feed. Only dates, shop zone
// and currency leave the service, never an identity, invoice or transaction.
export async function historicalPrices(query: unknown) {
  const endpoint = process.env.HISTORICAL_RATE_URL
  if (!endpoint) return []
  const { currency, from, to, zone } = historyQuery.parse(query)
  const url = new URL(endpoint)
  check(url.protocol === 'https:' && !url.username && !url.password, 'Invalid historical rate service')
  for (const [key, value] of Object.entries({ currency, from, to, zone })) url.searchParams.set(key, value)
  const res = await fetch(url, { signal: AbortSignal.timeout(4500), redirect: 'error' })
  check(res.ok, 'No historical rates')
  const body = await res.text()
  check(body.length <= 3000000, 'Historical feed too large')
  const samples = parseRates(body)
  const local = calendar(zone)
  dailyRates(samples, zone)
  check(
    samples.every(x => {
      const day = local(Date.parse(x.at)).day
      return x.currency === currency && day >= from && day <= to
    }),
    'Check historical rate currency and dates'
  )
  return samples
}
