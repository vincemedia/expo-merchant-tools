import { sql } from 'drizzle-orm'
import { client, db } from '../server/db'
import { checkoutClient, refreshHosted } from '../server/hosted'
import { readInvite } from '../src/pos/pairing'
import { serviceUrl } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
async function main() {
  const owner = process.env.MERCHANT_ID?.toLowerCase()
  if (!owner) throw Error('Configure MERCHANT_ID.')
  const chain = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
  if (process.argv[2] === 'enroll') {
    const url = serviceUrl(process.env.MERCHANT_GATEWAY_URL || '')
    const invite = await readInvite(process.env.CHECKOUT_INVITE || '', chain)
    const api = checkoutClient(),
      info = await api.info(url)
    if (info.user === owner || info.owner !== owner || invite.merchant !== owner || invite.service !== url)
      throw Error('Check gateway, invitation and separate cashier identity.')
    await api.gateway(url, 'enroll', { invite: invite.id, name: 'Online checkout' })
    console.log('Approve this cashier at the gateway', info.user)
    return
  }
  const pending = await db.execute<{ id: string }>(
    sql`SELECT id FROM mt_checkouts JOIN mt_payments ON payment_id=id WHERE owner=${owner} AND payload->>'network'=${chain} AND frame IS NOT NULL AND next_check<=${Date.now()} ORDER BY next_check LIMIT 20`
  )
  for (const { id } of pending) console.log(id, (await refreshHosted(owner, id)).status)
}
main()
  .catch(() => {
    console.error('Checkout task failed. Check gateway, credentials and database.')
    process.exitCode = 1
  })
  .finally(() => client.end())
