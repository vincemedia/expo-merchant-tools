// Payments that are waiting on the person rather than on the network.
//
// This wallet can take and make payments with no internet, which is the whole
// point of it — but the states that come with that promise have, until now,
// only ever been a grey word on a row in a list sorted by date. A payment
// built and handed over as a code but never released reads "Undelivered"
// somewhere in the middle of last Tuesday, and the three things that fix it
// (src/activity/paymentHelp.ts: send it again, show the code again, check it
// against the network) live behind a menu inside its own detail screen. You
// have to already know something is wrong before the app will help you.
//
// This is the list that answers "is anything stuck?", and nothing more: it
// reads rows src/activity/useActivity.ts already produced, and every repair
// stays where it is already written and tested. Pure, so the rule about what
// counts as stuck can be argued with in one place.
import { appT } from '../i18n'
import type { ActivityItem } from './items'

/** How long a payment may be on its way to the network before it is worth mentioning. */
export const IN_FLIGHT_GRACE_MS = 10 * 60 * 1000

export type StuckKind = 'undelivered' | 'refused' | 'in_flight' | 'held'

export interface Stuck {
  item: ActivityItem
  kind: StuckKind
  /** what has happened, in a few words */
  what: string
  /** the way out, named as the thing the detail screen offers */
  fix: string
}

const WORDS: Record<StuckKind, { what: string; fix: string }> = {
  // the money has not moved and the payee has nothing: the one that most
  // deserves a nudge, and the one with a real repair behind it
  undelivered: { what: 'stuck.what.undelivered', fix: 'stuck.fix.resend' },
  refused: { what: 'stuck.what.refused', fix: 'stuck.fix.check' },
  in_flight: { what: 'stuck.what.inFlight', fix: 'stuck.fix.check' },
  held: { what: 'stuck.what.held', fix: 'stuck.fix.check' }
}

function kindOf(item: ActivityItem, online: boolean, now: number): StuckKind | null {
  switch (item.offlineStatus) {
    case 'parked':
      return 'undelivered'
    case 'rejected':
      return 'refused'
    case 'import_hold':
      return 'held'
    case 'queued':
    case 'posting': {
      // Offline, these are exactly where they should be and the wallet will
      // send them itself the moment there is a connection; saying so would be
      // crying wolf at the app working. Online and still sitting there after
      // the grace period, something is actually wrong.
      if (!online) return null
      const at = item.createdAt ? Date.parse(item.createdAt) : NaN
      if (Number.isNaN(at)) return null
      return now - at > IN_FLIGHT_GRACE_MS ? 'in_flight' : null
    }
    default:
      return null
  }
}

/**
 * The payments that need the person, newest first.
 *
 * `online` decides whether a payment on its way counts: see `kindOf`. `now` is
 * injectable so the grace period can be tested without waiting out ten
 * minutes of real time.
 */
export function stuckItems(
  items: ActivityItem[],
  { online, now = Date.now() }: { online: boolean; now?: number }
): Stuck[] {
  const out: Stuck[] = []
  for (const item of items) {
    const kind = kindOf(item, online, now)
    if (kind) out.push({ item, kind, what: appT(WORDS[kind].what), fix: appT(WORDS[kind].fix) })
  }
  return out
}

/**
 * The banner's own line: what is wrong, in one sentence, for however many.
 *
 * One of a kind gets that kind's own words; a mixture gets the count and
 * nothing more, because a sentence that tries to cover two different problems
 * ends up describing neither.
 */
export function stuckSummary(stuck: Stuck[]): { title: string; body: string } | null {
  if (stuck.length === 0) return null
  const kinds = new Set(stuck.map(s => s.kind))
  const n = stuck.length
  const title = n === 1 ? appT('stuck.title.one') : appT('stuck.title.many', { count: n })
  if (kinds.size > 1) return { title, body: appT('stuck.body.mixed') }
  const KEY: Record<StuckKind, string> = {
    undelivered: 'undelivered',
    refused: 'refused',
    in_flight: 'inFlight',
    held: 'held'
  }
  const [kind] = kinds
  return { title, body: appT(`stuck.body.${KEY[kind]}${n === 1 ? 'One' : 'Many'}`) }
}
