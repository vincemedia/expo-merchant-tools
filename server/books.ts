import { eq } from 'drizzle-orm'
import { key } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { db, stores } from './db'
import { hydrate } from './records'
import { accountingExport } from '../src/pos/exports'
import { periodSales, validDay } from '../src/pos/reports'

// Trusted jobs only. Never accept a merchant identity from a public HTTP query.
export async function readBooks(from: string, to: string) {
  const owner = key(process.env.MERCHANT_ID ?? '')
  const network = process.env.BSV_NETWORK ?? 'testnet'
  if (!['testnet', 'mainnet'].includes(network)) throw Error('Check BSV_NETWORK.')
  if (!validDay(from) || !validDay(to) || from > to) throw Error('Check the reporting dates.')
  return db.transaction(
    async tx => {
      const [shop] = await tx.select().from(stores).where(eq(stores.owner, owner))
      if (!shop) throw Error('Set up the merchant first.')
      const { s } = await hydrate(tx, owner, shop.data)
      if (!s.config.zone) throw Error('Save the shop time zone before running a scheduled export.')
      return accountingExport(s, periodSales(s, 'Custom', from, to), {
        owner,
        network: network === 'mainnet' ? 'main' : 'test',
        demo: false
      })
    },
    { isolationLevel: 'repeatable read', accessMode: 'read only' }
  )
}
