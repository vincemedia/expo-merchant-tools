// What a code scanned from Add contact turns out to be.
//
// The app already has one place where a scanned code becomes a destination —
// src/pay/scanDestination.ts, which Scan & pay reads — and every code this
// wallet shows goes through it. A contact code is therefore not a new format:
// it is the same pay link, read with a different question in mind. "Who is
// this?" rather than "where does this pay?".
//
// Which is also why the refusals matter. A till's request, a nearby session
// and a sign-in code are all codes this wallet understands perfectly well;
// they are simply not people. Saying which one it was is the difference
// between "you scanned the wrong code" and "the camera is broken".
//
// Pure, so it is tested without a camera (__tests__/scanContact.test.ts).
import { classifyRecipientInput } from '@bsv/expo-wallet-toolbox/core/pay/rails'
import { appT } from '../i18n'
import { scanDestination } from '../pay/scanDestination'

export type ScannedContact =
  /** Someone, by key. `handle` rides along in the link when they have one. */
  | { kind: 'person'; identityKey: string; handle?: string }
  /** A handle with no key attached: the registry has to say who that is. */
  | { kind: 'handle'; handle: string }
  /** A code this wallet knows, that isn't a person. Says which. */
  | { kind: 'wrong'; message: string }

/**
 * The handle a contact code carries, as `?h=` on the pay link.
 *
 * It rides in the link's own query because the pay-link parser ignores
 * parameters it doesn't know (proven in __tests__/scanContact.test.ts): the
 * same code still pays, and Scan & pay never sees this.
 */
export const HANDLE_PARAM = 'h'

/** The `?h=` of a pay link, lower-cased and @-prefixed, or undefined. */
export function handleFromLink(link: string): string | undefined {
  const q = link.indexOf('?')
  if (q < 0) return undefined
  const raw = new URLSearchParams(link.slice(q + 1)).get(HANDLE_PARAM)
  const name = raw?.trim().replace(/^@/, '').toLowerCase()
  // the same shape the handle registry accepts, so a junk parameter is
  // dropped here rather than searched for
  return name && /^[a-z0-9][a-z0-9._-]{0,63}(@[a-z0-9-]+(\.[a-z0-9-]+)+)?$/.test(name) ? `@${name}` : undefined
}

/**
 * Who a scanned code names, or why it names nobody. `domains` are the website
 * domains whose links are this wallet's own, as Scan & pay passes them.
 */
export function contactFromScan(raw: string, domains: string[]): ScannedContact {
  const to = scanDestination(raw, domains)
  if (!to) return { kind: 'wrong', message: appT('addContact.wrongUnknown') }
  switch (to.kind) {
    case 'recipient': {
      const r = classifyRecipientInput(to.link)
      // An address is a place coins can be sent, not somebody: it carries no
      // identity key, and a contact is a key. Said plainly rather than left
      // to the generic refusal, because scanning one here is a fair mistake.
      if (r.kind === 'address') return { kind: 'wrong', message: appT('addContact.wrongAddress') }
      if (r.kind !== 'handle' || !r.identityKey) return { kind: 'wrong', message: appT('addContact.wrongUnknown') }
      return { kind: 'person', identityKey: r.identityKey, handle: handleFromLink(to.link) }
    }
    case 'handle':
      return { kind: 'handle', handle: to.handle }
    case 'till':
      return { kind: 'wrong', message: appT('addContact.wrongTill') }
    case 'nearby':
      return { kind: 'wrong', message: appT('addContact.wrongNearby') }
    case 'signIn':
      return { kind: 'wrong', message: appT('addContact.wrongSignIn') }
    // a pay link the core refused: its reason is better than ours
    case 'refused':
      return { kind: 'wrong', message: to.message }
  }
}

/**
 * This wallet's own contact code: the pay link it already shares, with the
 * handle attached so whoever scans it can name you before the registry
 * answers — or at all, when neither of you has a signal.
 *
 * `toWebLink` turns it into a website link where a domain is set up, so a
 * phone without this wallet lands on a page instead of nothing.
 */
export function myContactLink(identityKey: string, handle: string | null): string {
  const name = handle?.trim().replace(/^@/, '')
  return `peerpay:${identityKey.toLowerCase()}${name ? `?${HANDLE_PARAM}=${encodeURIComponent(name)}` : ''}`
}
