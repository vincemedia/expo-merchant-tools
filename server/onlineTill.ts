import {
  encodePos,
  serviceUrl,
  verify,
  type Rpc,
  type Signed,
  type Invite
} from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { readInvite } from '../src/pos/pairing'
import { check } from '../src/pos/store'
import { checkoutClient } from './hosted'

// The browser signs the gateway command directly. The store can only relay it
// to the configured merchant and enrol its own dedicated checkout identity.
export async function onlineTill(owner: string, chain: 'test' | 'main', request?: Signed<Rpc>) {
  const gateway = serviceUrl(process.env.MERCHANT_GATEWAY_URL || '')
  check(gateway.startsWith('https://'), 'Check the gateway origin')
  const api = checkoutClient()
  const info = await api.info(gateway)
  check(info.owner === owner && info.user !== owner, 'Check the cashier and receiving wallet')
  if (request) {
    const cmd = await verify(request, owner)
    const { method, body } = cmd
    check(
      cmd.version === 1 &&
        Number.isSafeInteger(cmd.time) &&
        Math.abs(Date.now() - cmd.time) < 60000 &&
        /^[a-f0-9]{32}$/.test(cmd.nonce) &&
        body &&
        ((method === 'invite' && Object.keys(body).length === 0 && info.cashier?.state !== 'active') ||
          ((method === 'approve' || method === 'revoke') &&
            Object.keys(body).length === 1 &&
            body.cashier === info.user)),
      'Check the online cashier request'
    )
    const response = await fetch(gateway + '/rpc', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(request),
      redirect: 'error',
      signal: AbortSignal.timeout(9000)
    })
    check(response.ok, 'Check the gateway connection')
    const reply = await response.json()
    check(reply.result && !reply.error, 'Check the online cashier status')
    if (method === 'invite') {
      const v = await readInvite(encodePos(reply.result as Signed<Invite>), chain)
      check(v.merchant === owner && v.service === gateway, 'Check the merchant invitation')
      await api.gateway(gateway, 'enroll', { invite: v.id, name: 'Online checkout' })
    }
    return onlineTill(owner, chain)
  }
  return { id: info.user, state: info.cashier?.state ?? 'new', gateway }
}
