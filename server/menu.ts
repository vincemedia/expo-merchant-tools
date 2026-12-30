import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { createCheckout, origin, stamp } from './hosted'
import { fail, order } from './paymentRecords'

export const menuLink = (owner: string) =>
  origin(process.env.CHECKOUT_ORIGIN || '') + '/dashboard.html#menu.' + stamp(owner, 'menu', 'public')
const uuid = z.string().uuid()
const cart = z
  .object({
    attempt: uuid,
    amount: order.shape.amount,
    items: z
      .array(z.object({ id: uuid, qty: z.number().int().min(1).max(10) }).strict())
      .min(1)
      .max(20)
  })
  .strict()
export type Cart = z.infer<typeof cart>
export type MenuItem = { id: string; reference: string; memo: string; amount: number }
export type Menu = { name: string; currency: string; items: MenuItem[] }
export async function storefront(raw: unknown) {
  const { key, order: purchase } = z
    .object({ key: z.string().max(80), order: cart.optional() })
    .strict()
    .parse(raw)
  const owner = process.env.MERCHANT_ID?.toLowerCase(),
    network = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
  if (!owner || menuLink(owner).split('#')[1] !== key) fail(404, 'Check menu')
  return db.transaction(async tx => {
    const [shop] = await tx.execute<{ name: string; currency: string }>(
      sql`SELECT data->'config'->>'name' AS name,data->'config'->>'currency' AS currency FROM stores WHERE owner=${owner}`
    )
    if (!shop) fail(404, 'Check shop')
    const rows = await tx.execute<MenuItem & { due: string }>(
      sql`SELECT id,terms->>'reference' AS reference,terms->>'memo' AS memo,(terms->>'amount')::int AS amount,due FROM mt_requests WHERE owner=${owner} AND network=${network} AND terms->>'currency'=${shop.currency} AND terms->>'mode'='fixed' AND terms->>'listed'='true' AND NOT cancelled AND due>${Date.now()} ORDER BY id LIMIT 100 FOR UPDATE`
    )
    if (!purchase) return { ...shop, items: rows.map(({ due, ...item }) => item) }
    const ids: string[] = []
    let amount = 0,
      deadline = Infinity
    for (const { id, qty } of purchase.items) {
      const item = rows.find(x => x.id === id)
      if (!item || ids.includes(id)) fail(409, 'Menu changed')
      ids.push(...Array<string>(qty).fill(id))
      amount += item.amount * qty
      deadline = Math.min(deadline, +item.due)
    }
    if (purchase.amount !== amount) fail(409, 'Price changed')
    const externalOrderId = 'cart-' + stamp(owner, 'cart', purchase.attempt)
    const [count] = await tx.execute<{ n: number }>(
      sql`SELECT count(*)::int n FROM mt_payments WHERE owner=${owner} AND location='menu' AND (payload->>'createdAt')::bigint>${Date.now() - 60000} AND external_id<>${externalOrderId}`
    )
    if (count.n >= 30) fail(429, 'Try later')
    const result = await createCheckout(
      owner,
      { locationId: 'menu', externalOrderId, amount, currency: shop.currency, productIds: ids.sort() },
      x => x,
      tx,
      deadline
    )
    return { url: result.url }
  })
}
