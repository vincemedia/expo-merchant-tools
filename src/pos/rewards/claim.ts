import { Hash, Utils } from '@bsv/sdk'

export const claimLifetime = 180_000
type Details = {
  network: 'main' | 'test'
  serial: string
  tip: string
  goal: number
  reward: string
  expires: number
  nonce: string
  // Only for the original unspent credential. Never include a customer key in the link.
  credential?: { origin: string; issuer: string; keyID: string }
}
export type Claim = Details & { fragment: string; challenge: string }
export type RequestCode = Claim | { challenge: string; expires: number; fragment: string; serial?: undefined }

const invalid = 'Use the full reward link from the cashier.'
const expired = 'This code expired. Ask the cashier for a new one.'
const encode = (value: string) =>
  Utils.toBase64(Utils.toArray(value, 'utf8')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
function validName(value: string) {
  return value.trim().length > 0 && value.length <= 80 && !/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(value)
}
export function createClaim(d: Details): Claim {
  if (!validName(d.reward)) throw Error('Remove special formatting from the reward name before continuing.')
  // The fragment stays on the device. Bind the signed nonce to what the customer reviews.
  const fragment = [
    d.goal === 0 ? 'p1' : 'r1',
    d.network,
    d.serial,
    d.tip,
    d.goal,
    d.expires,
    d.nonce,
    encode(d.reward),
    ...(d.credential ? [d.credential.origin, d.credential.issuer, encode(d.credential.keyID)] : [])
  ].join('.')
  const challenge = Utils.toHex(Hash.sha256(Utils.toArray('merchant tools reward ' + fragment, 'utf8'))).slice(0, 32)
  return { ...d, fragment, challenge }
}
export function readClaim(input: string, origin: string, now = Date.now()): RequestCode {
  let raw = input.trim()
  if (raw.length > 1600) throw Error(invalid)
  if (raw.startsWith('https://') || raw.startsWith('http://')) {
    let url: URL
    try {
      url = new URL(raw)
    } catch {
      throw Error(invalid)
    }
    if (url.origin !== origin || url.pathname !== '/card.html' || url.username || url.password || url.search)
      throw Error('This link is for a different site. Open the link shown by this shop.')
    raw = url.hash
  }
  const fragment = raw.replace(/^#/, '')
  // Older tills only supply a nonce. Only the original till knows its actual expiry.
  if (/^[a-f0-9]{32}$/.test(fragment)) return { fragment, challenge: fragment, expires: now + claimLifetime }
  const [version, network, serial, tip, cost, deadline, nonce, label, ...rest] = fragment.split('.')
  if (
    (version !== 'r1' && version !== 'p1') ||
    (network !== 'main' && network !== 'test') ||
    !/^([a-f0-9]{32})$/.test(serial) ||
    !/^[a-f0-9]{64}$/.test(tip) ||
    !/^\d{1,5}$/.test(cost) ||
    !/^\d{13}$/.test(deadline) ||
    !/^[a-f0-9]{32}$/.test(nonce) ||
    !label ||
    !/^[A-Za-z0-9_-]{1,440}$/.test(label) ||
    (rest.length !== 0 &&
      (rest.length !== 3 ||
        !/^[0-9a-f]{64}$/.test(rest[0]) ||
        !/^0[23][a-f0-9]{64}$/.test(rest[1]) ||
        !/^[A-Za-z0-9_-]{32}$/.test(rest[2])))
  )
    throw Error(invalid)
  const goal = Number(cost),
    expires = Number(deadline)
  let reward: string
  try {
    reward = Utils.toUTF8(
      Utils.toArray(
        label
          .replace(/-/g, '+')
          .replace(/_/g, '/')
          .padEnd(Math.ceil(label.length / 4) * 4, '='),
        'base64'
      )
    )
  } catch {
    throw Error(invalid)
  }
  if ((version === 'p1' ? goal !== 0 || reward !== 'Private profile' : goal < 2 || goal > 99999) || !validName(reward))
    throw Error(invalid)
  const credential = rest.length
    ? {
        origin: rest[0],
        issuer: rest[1],
        keyID: Utils.toUTF8(Utils.toArray(rest[2].replace(/-/g, '+').replace(/_/g, '/'), 'base64'))
      }
    : undefined
  if (credential && !/^[a-zA-Z0-9+/]{22}==$/.test(credential.keyID)) throw Error(invalid)
  const claim = createClaim({
    network,
    serial,
    tip,
    reward,
    goal,
    expires,
    nonce,
    ...(credential ? { credential } : {})
  })
  if (claim.fragment !== fragment) throw Error(invalid)
  if (expires <= now) throw Error(expired)
  if (expires > now + claimLifetime + 15000) throw Error('Check the time on both devices and scan again.')
  return claim
}
export function matchingCode(c: RequestCode) {
  return c.challenge.slice(-6).toUpperCase()
}
export function timeLeft(expires: number, now = Date.now()) {
  const seconds = Math.max(0, Math.ceil((expires - now) / 1000))
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
export function checkClaim(
  c: RequestCode,
  network: string,
  serial: string,
  state: { txid: string; goal: number; points: number },
  now = Date.now()
) {
  if (c.expires <= now) throw Error(expired)
  if (c.serial !== undefined) {
    if (c.network !== network || c.serial !== serial) throw Error('This request is for another card or wallet network.')
    if (c.tip !== state.txid) throw Error('The point balance changed. Ask the cashier for a new code.')
  }
  if (state.points < (c.serial === undefined ? state.goal : c.goal))
    throw Error('You need more points for this reward.')
}
