import { client } from './db'
import { checkPilot, ready } from './readiness'
import { prices } from './rates'
async function main() {
  checkPilot()
  if (!(await ready()).configured) throw Error('Set up the store with the merchant first.')
  const [row] =
    await client`SELECT data->'config'->>'currency' as currency FROM stores WHERE owner=${process.env.MERCHANT_ID!.toLowerCase()}`
  await prices(row.currency)
  const res = await fetch(new URL('/api/store', process.env.EXPO_PUBLIC_STORE_URL), {
    method: 'HEAD',
    signal: AbortSignal.timeout(8000),
    redirect: 'error'
  })
  if (res.status !== 204 || res.headers.get('x-store-network') !== 'mainnet')
    throw Error('Mainnet store readiness failed.')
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
        /^(Set |Missing EAS|Expected an HTTPS|Use the same|Mainnet store|Check rate|No live|Expired or invalid)/.test(
          e.message
        )
        ? e.message
        : 'Check database, merchant key, rates and HTTPS configuration.'
    )
    process.exitCode = 1
  })
  .finally(() => client.end())
