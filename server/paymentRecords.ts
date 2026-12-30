import { subscribe } from './connections'
import { randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import type { db } from './db'
import type { Payment, PaymentEvent } from '../packages/payments'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export const location = z.string().regex(/^[A-Za-z0-9-]{1,80}$/)
export const ref = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}$/)
export const order = z
  .object({
    locationId: location,
    externalOrderId: ref,
    amount: z.number().int().min(1).max(100000000),
    currency: z.string().regex(/^[A-Z]{3}$/),
    productIds: z.array(ref).max(200).optional()
  })
  .strict()
export async function record(tx: Tx, owner: string, p: Payment, create = false) {
  const e: PaymentEvent = { version: 1, id: randomUUID(), type: `payment.${p.status}`, payment: p }
  if (create)
    await tx.execute(
      sql`INSERT INTO mt_payments(id,owner,location,external_id,payload) VALUES (${p.id},${owner},${p.locationId},${p.externalOrderId},${JSON.stringify(p)}::jsonb)`
    )
  else
    await tx.execute(
      sql`UPDATE mt_payments SET payload=${JSON.stringify(p)}::jsonb WHERE owner=${owner} AND id=${p.id}`
    )
  await tx.execute(sql`INSERT INTO mt_events(id,payment_id,event) VALUES (${e.id},${p.id},${JSON.stringify(e)}::jsonb)`)
  await subscribe(tx, e)
  return p
}
export class Failure extends Error {
  constructor(
    public code: number,
    msg: string
  ) {
    super(msg)
  }
}
export function fail(code: number, msg: string): never {
  throw new Failure(code, msg)
}
