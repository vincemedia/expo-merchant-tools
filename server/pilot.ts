import { sql } from 'drizzle-orm'
import { launch } from './launch'
import { reviewScope } from './liveReview'
import { onlineTill } from './onlineTill'
import { db, client } from './db'
import { checkPilot, ready } from './readiness'
import { prices } from './rates'
async function main() {
  const args = process.argv.slice(2)
  const webOnly = args[0] === '--web'
  if (webOnly) args.shift()
  if (args.length && (args.length !== 2 || args[0] !== '--record-review' || !/^[a-zA-Z0-9._-]{1,80}$/.test(args[1])))
    throw Error('Invalid review reference')
  checkPilot(webOnly)
  const owner = process.env.MERCHANT_ID!.toLowerCase()
  const origin = webOnly ? process.env.CHECKOUT_ORIGIN : process.env.EXPO_PUBLIC_STORE_URL
  if (!(await ready()).configured) throw Error('Set up the store with the merchant first.')
  const [row] =
    await client`SELECT data->'config'->>'currency' as currency FROM stores WHERE owner=${process.env.MERCHANT_ID!.toLowerCase()}`
  await prices(row.currency)
  const res = await fetch(new URL('/api/store', origin), {
    method: 'HEAD',
    signal: AbortSignal.timeout(8000),
    redirect: 'error'
  })
  if (res.status !== 204 || res.headers.get('x-store-network') !== 'mainnet')
    throw Error('Mainnet store readiness failed.')
  if (args.length) {
    if (new URL(origin!).origin !== process.env.CHECKOUT_ORIGIN) throw Error('Check store origin')
    const deployed = await fetch(new URL('/api/v1/terminal', origin), {
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000)
    })
    if (!deployed.ok || (await deployed.json()).owner !== owner) throw Error('Check deployed merchant')
    const till = await onlineTill(owner, 'main')
    if (till.state !== 'active') throw Error('Approve the online cashier in Setup.')
    await db.transaction(async tx => {
      const state = await launch(tx, owner, 'main', { action: 'status' })
      if (
        !state.route ||
        (state.route !== 'terminal' && !state.connections.some(c => c.route === state.route && c.used))
      )
        throw Error('Choose a sales route and verify the connection in Setup.')
      await tx.execute(
        sql`UPDATE mt_launch SET review_ref=${args[1]},review_scope=${reviewScope(owner, state, till.id)} WHERE owner=${owner} AND network='main'`
      )
    })
    console.log('Recorded the operator’s independent review reference. Recheck recovery in Setup.')
  }
  console.log(
    'Store, currency feed and deployment checks passed. Check gateway identity in person before taking a payment.'
  )
}
main()
  .catch(e => {
    // Do not leak credentials from connection errors or URLs.
    console.error(
      'Pilot check failed.',
      e instanceof Error &&
        /^(Set |Missing EAS|Expected an HTTPS|Use the same|Mainnet store|Check deployed merchant|Check store origin|Approve the online|Choose a sales|Invalid review|Check rate|No live|Expired or invalid)/.test(
          e.message
        )
        ? e.message
        : 'Check database, merchant key, rates and HTTPS configuration.'
    )
    process.exitCode = 1
  })
  .finally(() => client.end())
