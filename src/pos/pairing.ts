import {
  decodePos,
  encodePos,
  sign,
  serviceUrl,
  type Invite,
  type Signer,
  type Signed
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { check } from './store'

export type TillInvite = Invite & { store?: string }
export async function readInvite(text: string, chain: 'test' | 'main') {
  const { payload } = await decodePos(text)
  check(payload.kind === 'invite' && payload.chain === chain, 'Use a current invitation for this network.')
  const invite = payload as TillInvite
  return {
    ...invite,
    service: serviceUrl(invite.service),
    store: invite.store === undefined ? undefined : serviceUrl(invite.store)
  }
}

// Extend the verified gateway invitation with the shop's data service. Both
// addresses must be covered by the same merchant identity. The gateway still
// enforces its original single-use invite ID, expiry and cashier approval.
export async function pairCode(
  raw: Signed<Invite>,
  shop: { owner: string; gateway: string; api: string },
  chain: 'test' | 'main',
  wallet: Signer,
  origin: string
) {
  const invite = await readInvite(encodePos(raw), chain)
  check(
    invite.merchant === shop.owner && invite.service === serviceUrl(shop.gateway),
    'Invitation belongs to a different merchant service.'
  )
  const payload = { ...invite, store: serviceUrl(shop.api) }
  const code = encodePos(await sign(wallet, payload, origin))
  await readInvite(code, chain)
  return { code, expires: invite.expires }
}
