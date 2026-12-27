import { pgTable, text, jsonb, integer, bigint } from 'drizzle-orm/pg-core'
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import type { Store } from '../src/pos/store'
export const stores = pgTable('stores', { owner: text().primaryKey(), data: jsonb().$type<Store>().notNull() })
export const invoices = pgTable('invoices', {
  invoice: text().primaryKey(),
  order: text('order_id').unique().notNull(),
  owner: text().notNull(),
  txid: text().unique()
})
export const nonces = pgTable('nonces', { nonce: text().primaryKey(), expires: bigint({ mode: 'number' }).notNull() })
export const quotes = pgTable('quotes', {
  id: text().primaryKey(),
  currency: text().notNull(),
  rate: integer().notNull(),
  expires: bigint({ mode: 'number' }).notNull()
})
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL missing')
export const client = postgres(process.env.DATABASE_URL, {
  prepare: false,
  max: 3,
  idle_timeout: 15,
  connect_timeout: 6
})
export const db = drizzle(client)
