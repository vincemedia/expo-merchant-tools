import { syncSettlements } from '../server/settlements'
import { client } from '../server/db'
async function main() {
  const owner = process.env.MERCHANT_ID?.toLowerCase()
  const [from = 0, until = Date.now()] = process.argv.slice(2).map(Number)
  if (
    !owner ||
    !['testnet', 'mainnet'].includes(process.env.BSV_NETWORK || 'testnet') ||
    ![from, until].every(Number.isSafeInteger) ||
    from < 0 ||
    until <= from
  )
    throw Error('Check owner, network and interval')
  console.log(await syncSettlements(owner, process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test', until, from))
}
main()
  .catch(() => {
    console.error('Settlement sync failed. Check the provider statement and credentials.')
    process.exitCode = 1
  })
  .finally(() => client.end())
