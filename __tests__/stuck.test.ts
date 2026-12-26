// Which payments are waiting on the person (src/activity/stuck.ts), and the
// one sentence the home band says about them. The rule matters more than the
// surface: a wallet that cries wolf at its own offline queue teaches people
// to ignore the one time it is right.
import { IN_FLIGHT_GRACE_MS, stuckItems, stuckSummary } from '../src/activity/stuck'
import type { ActivityItem } from '../src/activity/items'

const NOW = Date.parse('2026-11-27T12:00:00Z')
const at = (msAgo: number) => new Date(NOW - msAgo).toISOString()

// only the fields the rule reads; the rest of a row is not in play here
const tx = (over: Partial<ActivityItem> = {}): ActivityItem =>
  ({
    id: over.id ?? 'a',
    title: 'Rosa',
    counterparty: null,
    statusText: '',
    pending: true,
    rawStatus: 'unproven',
    labels: [],
    incoming: false,
    createdAt: at(0),
    ...over
  }) as unknown as ActivityItem

const kinds = (items: ActivityItem[], online: boolean) => stuckItems(items, { online, now: NOW }).map(s => s.kind)

describe('what counts as stuck', () => {
  it('a payment built and never handed over always counts', () => {
    expect(kinds([tx({ offlineStatus: 'parked' })], true)).toEqual(['undelivered'])
    expect(kinds([tx({ offlineStatus: 'parked' })], false)).toEqual(['undelivered'])
  })

  it('a refusal and a held import count', () => {
    expect(kinds([tx({ offlineStatus: 'rejected' }), tx({ id: 'b', offlineStatus: 'import_hold' })], true)).toEqual([
      'refused',
      'held'
    ])
  })

  it('offline, a queued payment is exactly where it should be and says nothing', () => {
    const old = tx({ offlineStatus: 'queued', createdAt: at(IN_FLIGHT_GRACE_MS * 10) })
    expect(kinds([old], false)).toEqual([])
  })

  it('online, it only counts once it has had long enough', () => {
    expect(kinds([tx({ offlineStatus: 'posting', createdAt: at(1000) })], true)).toEqual([])
    expect(kinds([tx({ offlineStatus: 'posting', createdAt: at(IN_FLIGHT_GRACE_MS + 1000) })], true)).toEqual(['in_flight'])
  })

  it('a settled payment is not mentioned at all', () => {
    expect(kinds([tx({ offlineStatus: undefined, pending: false }), tx({ id: 'b', offlineStatus: 'sent' })], true)).toEqual([])
  })

  it('carries the row with it, so the sheet can name and open each one', () => {
    const [s] = stuckItems([tx({ id: 'x', offlineStatus: 'parked' })], { online: true, now: NOW })
    expect(s.item.id).toBe('x')
    expect(s.fix).toBe('Send it again')
  })
})

describe('the sentence on the band', () => {
  const summarise = (...ks: string[]) =>
    stuckSummary(stuckItems(ks.map((k, i) => tx({ id: String(i), offlineStatus: k })), { online: true, now: NOW }))

  it('says nothing when there is nothing', () => {
    expect(summarise()).toBeNull()
  })

  it('one of a kind gets that kind’s own words, and the money claim with it', () => {
    expect(summarise('parked')).toEqual({ title: 'A payment needs you', body: 'It never reached them. Nothing has been spent.' })
  })

  it('several of a kind stay specific', () => {
    expect(summarise('parked', 'parked')?.title).toBe('2 payments need you')
    expect(summarise('parked', 'parked')?.body).toContain('Nothing has been spent')
  })

  it('a mixture does not try to describe two problems in one sentence', () => {
    const s = summarise('parked', 'rejected')
    expect(s?.title).toBe('2 payments need you')
    expect(s?.body).toBe('They didn’t finish. Open them to see what each one needs.')
    // and it must not claim anything about the money, which is only true of one of them
    expect(s?.body).not.toMatch(/spent/)
  })
})
