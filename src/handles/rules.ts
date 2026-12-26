// Handles for this app (decision 7, 9 Oct 2026): 1–32 characters in the
// registry's character set (a-z 0-9 . _ -, starting and ending with a letter
// or digit), under bitcoinsv.com. Generated handles are free; your own is
// paid monthly by length (the prototype's lib/handle-rules.ts tiers), two
// months free when paid for the year. Whether a name is free to take is the
// registry's answer, not a local list.
import { isGeneratedPattern } from './generator'
import { appT } from '../i18n'

export const MIN_LENGTH = 1
export const MAX_LENGTH = 32

/**
 * Monthly price by length in USD; 7 and up share the last tier. The US prices
 * set in the store consoles (App Store price points, the same on Google Play),
 * not what's shown: a custom handle is a store subscription (src/handles/
 * store.ts), and the checkout shows the store's price in the person's currency.
 */
const TIERS: { length: number; monthly: number }[] = [
  { length: 1, monthly: 36.9 },
  { length: 2, monthly: 20 },
  { length: 3, monthly: 6.9 },
  { length: 4, monthly: 3.69 },
  { length: 5, monthly: 2 },
  { length: 6, monthly: 0.69 },
  { length: 7, monthly: 0.29 }
]

export function priceFor(handle: string): { monthly: number; yearly: number } {
  const n = Math.max(MIN_LENGTH, handle.length)
  const tier = TIERS.find(t => t.length === n) ?? TIERS[TIERS.length - 1]
  // a year costs ten months: two free
  return { monthly: tier.monthly, yearly: Math.round(tier.monthly * 10 * 100) / 100 }
}

/** Names the service keeps: the brand, roles people might impersonate. */
const RESERVED = new Set([
  'admin',
  'administrator',
  'support',
  'help',
  'helpdesk',
  'security',
  'official',
  'team',
  'staff',
  'bitcoin',
  'bitcoinsv',
  'bsv',
  'bsva',
  'satoshi',
  'wallet',
  'payments',
  'pay',
  'billing',
  'root',
  'system',
  'moderator',
  'mod',
  'null',
  'undefined',
  'everyone',
  'here'
])

/** A basic filter; the registry applies its own. */
const BLOCKED = /(fuck|shit|cunt|nigg|fag|rape|nazi|hitler|porn|whore|slut|bitch|dick|cock|pussy)/

export type HandleCheck =
  | { ok: true; kind: 'generated' }
  | { ok: true; kind: 'custom'; monthly: number; yearly: number }
  | { ok: false; error: string }

/** What this device can say before asking the registry. */
export function checkHandle(raw: string, { generated }: { generated: string }): HandleCheck {
  const h = raw.toLowerCase()
  if (h === generated.toLowerCase()) return { ok: true, kind: 'generated' }
  if (h.length < MIN_LENGTH) return { ok: false, error: appT('home.handles.rules.typeHandle') }
  if (h.length > MAX_LENGTH) return { ok: false, error: appT('home.handles.rules.atMost', { max: MAX_LENGTH }) }
  if (!/^[a-z0-9._-]+$/.test(h)) return { ok: false, error: appT('home.handles.rules.characters') }
  if (!/^[a-z0-9]/.test(h) || !/[a-z0-9]$/.test(h)) return { ok: false, error: appT('home.handles.rules.edges') }
  if (/^[0-9._-]+$/.test(h)) return { ok: false, error: appT('home.handles.rules.needsLetter') }
  if (BLOCKED.test(h)) return { ok: false, error: appT('home.handles.rules.notAllowed') }
  if (RESERVED.has(h)) return { ok: false, error: appT('home.handles.rules.reserved') }
  // the free namespace stays free: nobody buys a generated-looking name
  if (isGeneratedPattern(h)) return { ok: false, error: appT('home.handles.rules.looksFree') }
  return { ok: true, kind: 'custom', ...priceFor(h) }
}

/**
 * A taken handle's nearby alternatives (the prototype's lib/handle-rules.ts):
 * the first of the<h>, <h>hq, real<h> that this device would accept. Only a
 * suggestion: tapping it fills the field, and the registry is asked again.
 */
export function suggestFor(taken: string, { generated }: { generated: string }): string | undefined {
  const h = taken.toLowerCase()
  return [`the${h}`, `${h}hq`, `real${h}`].find(s => {
    const c = checkHandle(s, { generated })
    return c.ok && c.kind === 'custom'
  })
}

/** Input as typed: lower-case, only the characters a handle can hold. */
export const cleanHandleInput = (text: string) => text.toLowerCase().replace(/[^a-z0-9._-]/g, '')
