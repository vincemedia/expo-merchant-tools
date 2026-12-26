// What a payment that didn't go through says: a nearby one (src/pay/
// NearbyPayScreens NearbyFailedScreen), and one sent over the network from the
// Review screen (app/send.tsx, through src/pay/useSendPayment.ts). It is the
// same wallet refusing the same money for the same reasons, so it is one set
// of words; only the causes that can't reach a given screen go unused there.
//
// A nearby failure carries the cause as a code (NearbyFailed.cause, from
// toolbox 0.29.0), set where the failure occurs: the screen passes it in and
// the words follow the code, whatever language or wording `detail` is in. A
// payment sent over the network has no code, only the raw error, so there the
// cause is still read from the sentence (failureCause).
//
// The core hands over one sentence for the cause, written for whoever is
// reading a log: an insufficient-funds refusal arrives as @bsv/sdk's own
// seventy-word sentence about inputs, outputs and the fee to unlock the
// outputs used to provide the additional satoshis. On a dead end what someone
// needs is three words for what happened and one line for what to do about
// it, so each cause the core can name gets its own, and anything it can't
// keeps the core's first sentence rather than a guess.
//
// One rule the words have to keep: "nothing left your wallet" is a claim about
// money, not reassurance. It is said only where the cause itself guarantees it
// — a payment that was refused before it was built, or one the core's own
// sentence says was never sent — and never for a payment that may be in hand
// somewhere (see `unsettled` on NearbyFailed: that one is a payment this phone
// has and hasn't saved).
import type { NearbyFailureCause } from '@bsv/expo-wallet-toolbox/ui'
import { bsvFigure } from '../activity/format'
import { appT } from '../i18n'

export interface FailureCopy {
  /** The headline: what happened, in a few words. */
  title: string
  /** One line: what it means for the money, or what to do next. */
  body: string
}

/** How the cause was recognised, so the screen can be tested by cause rather than by sentence. */
export type FailureCause =
  'funds' | 'network-permission' | 'wrong-network' | 'declined' | 'unsaved' | 'unverified' | 'too-large' | 'unknown'

/** Both apostrophes: the core writes curly ones, a raw SDK message straight ones. */
const has = (s: string, re: RegExp) => re.test(s.replace(/[’']/g, '’'))

/** The cause behind the core's sentence, as far as it can be told from it. */
export function failureCause(detail: string): FailureCause {
  const s = detail.trim()
  if (!s) return 'unknown'
  if (has(s, /insufficient funds|not enough satoshis|insufficient token balance/i)) return 'funds'
  if (has(s, /local network access is off/i)) return 'network-permission'
  if (has(s, /is for a wallet on /i)) return 'wrong-network'
  if (has(s, /didn’t accept|doesn’t match this request|already been paid|couldn’t verify this payment/i))
    return 'declined'
  if (has(s, /couldn’t save the payment|could not save/i)) return 'unsaved'
  // the wording this app ships, then the older sentences, so a peer on an
  // earlier build still lands on the same cause rather than on 'unknown'
  if (has(s, /needs internet to verify|against the blockchain|connect to the internet/i)) return 'unverified'
  if (has(s, /too large/i)) return 'too-large'
  return 'unknown'
}

/**
 * The toolbox's code for a nearby failure, as this file's cause. Only the
 * names differ. A payee that could not save the payment is `declined` here,
 * as the toolbox sets it: the payer's phone holds nothing, so it is not
 * `unsaved`, which is a payment this phone has and has not saved.
 */
export function nearbyCause(cause: NearbyFailureCause): FailureCause {
  switch (cause) {
    case 'insufficient-funds':
      return 'funds'
    case 'network-permission':
    case 'wrong-network':
    case 'declined':
    case 'unverified':
    case 'unsaved':
    case 'too-large':
      return cause
    default:
      return 'unknown'
  }
}

/** The core's sentence, cut to its first one and capped: the fallback body. */
export function firstSentence(detail: string, cap = 150): string {
  const s = detail.trim().replace(/\s+/g, ' ')
  if (!s) return appT('failure.unknown.body')
  const end = s.search(/[.!?](\s|$)/)
  const one = end > 0 ? s.slice(0, end + 1) : s
  if (one.length <= cap) return one
  const cut = one.slice(0, cap)
  return cut.slice(0, Math.max(0, cut.lastIndexOf(' '))).trimEnd() + '…'
}

/**
 * What the figures in @bsv/sdk's WERR_INSUFFICIENT_FUNDS say: "(N more
 * satoshis are needed, for a total of M)". The shortfall is the useful half —
 * it already includes the fee — so it's what gets written, when it's there.
 */
function shortfall(detail: string): number | null {
  const m = /([\d,]+)\s*more satoshis are needed/i.exec(detail)
  if (!m) return null
  const n = Number(m[1].replace(/,/g, ''))
  return Number.isFinite(n) && n > 0 ? n : null
}

/**
 * The cause, written for the person who was paying.
 *
 * `asset` is the token being sent, where it isn't BSV: a short balance is then
 * a short balance of that, and the satoshi figures in a BSV refusal don't
 * belong in it.
 *
 * `cause` is the cause where the caller knows it (a nearby failure's code,
 * through nearbyCause). Without it, the cause is read from `detail`.
 */
export function failureCopy(
  detail: string,
  { asset, cause: known }: { asset?: string; cause?: FailureCause } = {}
): FailureCopy {
  const cause = known ?? failureCause(detail)
  switch (cause) {
    case 'funds': {
      const unit = asset ?? 'BSV'
      const short = asset ? null : shortfall(detail)
      return {
        title: appT('failure.funds.title', { asset: unit }),
        body: short
          ? appT('failure.funds.shortfall', { amount: bsvFigure(short), asset: 'BSV' })
          : appT('failure.funds.balance', { asset: unit })
      }
    }
    case 'network-permission':
      return { title: appT('failure.networkPermission.title'), body: appT('failure.networkPermission.body') }
    case 'wrong-network':
      return { title: appT('failure.wrongNetwork.title'), body: firstSentence(detail) }
    case 'declined':
      return { title: appT('failure.declined.title'), body: firstSentence(detail) }
    case 'unsaved':
      return { title: appT('failure.unsaved.title'), body: appT('failure.unsaved.body') }
    // Their phone checks a payment against the chain before it accepts it, and
    // it can't do that with headers it hasn't caught up on. The request stays
    // live and unspent at their end, so the same code still works: this is the
    // one dead end whose remedy is on the OTHER phone, and the words say whose.
    case 'unverified':
      return { title: appT('failure.unverified.title'), body: appT('failure.unverified.body') }
    case 'too-large':
      return { title: appT('failure.tooLarge.title'), body: firstSentence(detail) }
    default:
      return { title: appT('failure.unknown.title'), body: firstSentence(detail) }
  }
}
