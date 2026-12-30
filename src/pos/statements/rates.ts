import { z } from 'zod'
import { calendar, offset, validDay } from '../calendar'
import { check } from '../store'

export const periods = [
  'Today',
  'Yesterday',
  'This week',
  'This month',
  'Last month',
  'This quarter',
  'This financial year',
  'Previous financial year',
  'All time',
  'Custom'
] as const
export type Period = (typeof periods)[number]
export const currencies = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD'] as const
export const settings = z
  .object({
    currency: z.enum(currencies),
    fiscalMonth: z.number().int().min(1).max(12),
    fiscalDay: z.number().int().min(1).max(31)
  })
  .refine(s => validDay(begin(2025, s.fiscalMonth, s.fiscalDay)), 'Use a financial year start that exists every year.')
export type Preferences = z.infer<typeof settings>
function begin(year: number, month: number, day = 1) {
  return [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')
}
export function dates(today: string, p: Period, prefs: Preferences, from = '', to = '') {
  const [y, m] = today.split('-').map(Number)
  const year = y - Number(today < begin(y, prefs.fiscalMonth, prefs.fiscalDay))
  const fiscal = (n: number) => begin(year + n, prefs.fiscalMonth, prefs.fiscalDay)
  const month = begin(y, m)
  switch (p) {
    case 'Today':
      return [today, today]
    case 'Yesterday':
      return [offset(today, -1), offset(today, -1)]
    case 'This week':
      return [offset(today, -(new Date(today).getUTCDay() + 6) % 7), today]
    case 'This month':
      return [month, today]
    case 'Last month':
      return [offset(month, -1).slice(0, 8) + '01', offset(month, -1)]
    case 'This quarter':
      return [begin(y, m - ((m - 1) % 3)), today]
    case 'This financial year':
      return [fiscal(0), today]
    case 'Previous financial year':
      return [fiscal(-1), offset(fiscal(0), -1)]
    case 'All time':
      return ['0001-01-01', today]
    case 'Custom':
      check(
        validDay(from) && validDay(to) && from >= '1900-01-01' && from <= to && to <= today,
        'Use YYYY-MM-DD. Check the order and end on or before today.'
      )
      return [from, to]
  }
}
const sample = z
  .object({
    at: z.string().datetime({ offset: true }),
    currency: z.enum(currencies),
    rateMinor: z.number().int().positive().safe(),
    source: z.string().trim().min(1).max(100)
  })
  .strict()
export type Sample = z.infer<typeof sample>
export function parseRates(text: string): Sample[] {
  try {
    return z
      .array(sample)
      .max(20000)
      .parse(JSON.parse(text.trim() || '[]'))
  } catch {
    throw Error('Check the rate list. Each entry needs at, currency, rateMinor and source.')
  }
}
export type HistoricalRates = (shopDay: string, currency: string) => Sample | undefined
export function dailyRates(samples: Sample[], zone?: string, now = Date.now()): HistoricalRates {
  const local = calendar(zone),
    map = new Map<string, Sample>()
  for (const sample of samples) {
    const at = Date.parse(sample.at)
    check(at > 0 && at <= now, 'Use past dates for rate observations.')
    const key = local(at).day + sample.currency
    check(!map.has(key), 'Supply one observation per shop day and currency.')
    map.set(key, sample)
  }
  return (day, currency) => map.get(day + currency)
}
export function convert(sats: number, rate: number) {
  const value = Number((BigInt(Math.abs(sats)) * BigInt(rate) + 50000000n) / 100000000n) * Math.sign(sats)
  check(Number.isSafeInteger(value), 'Fiat value too large.')
  return value
}

export const historyQuery = z
  .object({
    from: z.string().refine(validDay),
    to: z.string().refine(validDay),
    currency: z.enum(currencies),
    zone: z.string().min(1).max(80)
  })
  .strict()
  .refine(x => x.from <= x.to)
export type RateQuery = z.infer<typeof historyQuery>
