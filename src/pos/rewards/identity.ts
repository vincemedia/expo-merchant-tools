import { Hash, PublicKey, Utils } from '@bsv/sdk'
import { parseIdentityKeyFromScan } from '@bsv/expo-wallet-toolbox/core/identity/contactLink'

// Accept the plain BRC-100 identity and the two toolbox contact links. Never
// navigate scanned links or extract identities from payment/pairing requests.
export function walletIdentity(raw: string) {
  const value = raw.trim()
  const valid = /^(?:bsv-(?:wallet|browser):\/\/contact\/add\?identityKey=)?0[23][a-fA-F0-9]{64}$/.test(value)
  const identity = valid && parseIdentityKeyFromScan(value)
  if (identity) {
    try {
      const pub = PublicKey.fromString(identity)
      if (pub.validate() && pub.toString() === identity) return identity
    } catch {
      /* Invalid curve point. */
    }
  }
  throw Error('Show your wallet’s public identity QR or loyalty card. Payment and pairing codes won’t work.')
}

export function identityTarget(network: string, owner: string, identity: string) {
  const scope = ['mt.loyalty.v1', network, owner, walletIdentity(identity)].join(':')
  return 'id:' + Utils.toHex(Hash.sha256(Utils.toArray(scope, 'utf8')))
}

export type Membership = { serial: string; origin: string; issuer: string; keyID: string }
