// Where a scanned code goes (Scan & pay, app/pay.tsx): the one place a code
// read by the camera becomes a recipient, a nearby payment, a till's request
// or a website's sign-in. Everything the app shows as a code, or takes as a
// link, reads here: a pay link (peerpay:, with or without //), an identity
// key, an address or bitcoin: link, a website pay link (the "accepted here"
// sticker), a handle, a nearby-payment code and a till's code.
// Pure, so it is tested without a camera (__tests__/scanDestination.test.ts).
import { POS_PREFIX } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { classifyRecipientInput, classifyScan } from '@bsv/expo-wallet-toolbox/core/pay/rails'
import type { Session } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { readWebLink } from '../links/webLinks'
import { isSignInCode } from '../signin/code'

export type ScanDestination =
  /** Pay, with them as the recipient: `link` is what Pay's ?link= reads */
  | { kind: 'recipient'; link: string }
  /** Pay, with the search on this handle: the registry says who it is */
  | { kind: 'handle'; handle: string }
  /** a phone's nearby-payment code */
  | { kind: 'nearby'; session: Session }
  /** a till's payment request, still to be decoded and checked */
  | { kind: 'till'; code: string }
  /** a website's sign-in code */
  | { kind: 'signIn'; code: string }
  /** a pay link that was read and refused: why, in the core's words */
  | { kind: 'refused'; message: string }

// "@rosa", or a handle with its domain ("rosa@bitcoinsv.com", "@rosa@bitcoinsv.com")
const NAME = '[a-z0-9][a-z0-9._-]{0,63}'
const BARE_HANDLE = new RegExp(`^@${NAME}$`, 'i')
const FULL_HANDLE = new RegExp(`^@?${NAME}@[a-z0-9-]+(\\.[a-z0-9-]+)+$`, 'i')

/**
 * A pay link, key or address as Pay reads it (app/send.tsx reads its ?link=
 * the same way): the recipient, or why a pay link was refused (the existing
 * app says why too, rather than leave the camera silent), or nothing.
 */
const recipient = (link: string): ScanDestination | null => {
  const r = classifyRecipientInput(link)
  if (r.kind === 'address' || r.kind === 'handle') return { kind: 'recipient', link }
  return r.kind === 'invalid_link' ? { kind: 'refused', message: r.message } : null
}

/**
 * Where a scanned code goes, or null when it is not one the wallet can use.
 * `domains` are the website domains whose links are this wallet's own.
 */
export function scanDestination(raw: string, domains: string[]): ScanDestination | null {
  const text = raw.trim()
  if (!text) return null
  if (text.startsWith(POS_PREFIX)) return { kind: 'till', code: text }
  if (isSignInCode(text)) return { kind: 'signIn', code: text }

  // a website link is a pay link, or a handle, with another front
  if (/^https?:\/\//i.test(text)) {
    for (const domain of domains) {
      const web = domain ? readWebLink(text, domain) : null
      if (web?.kind === 'pay') return recipient(web.link)
      if (web?.kind === 'handle') return { kind: 'handle', handle: web.handle }
    }
    return null
  }

  const target = classifyScan(text)
  if (target?.kind === 'nearby') return { kind: 'nearby', session: target.session }
  if (target || /^peerpay:/i.test(text)) return recipient(text)
  if (BARE_HANDLE.test(text) || FULL_HANDLE.test(text)) return { kind: 'handle', handle: text.toLowerCase() }
  return null
}
