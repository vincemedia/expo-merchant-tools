import { createHash, randomUUID } from 'node:crypto'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { fail, location } from './paymentRecords'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export const issue = z
  .object({
    action: z.literal('pair'),
    route: z.enum(['register', 'checkout']),
    location: location.refine(s => !['requests', 'browser', 'buttons', 'cart'].includes(s)),
    digest: z.string().regex(/^[a-f0-9]{64}$/)
  })
  .strict()

// Called under the setup row lock. Issue a new credential only on explicit approval.
export async function pair(tx: Tx, owner: string, network: string, input: z.infer<typeof issue>) {
  const now = Date.now()
  const [existing] = await tx.execute(sql`SELECT 1 FROM mt_pairings WHERE owner=${owner} AND network=${network}
    AND location=${input.location} AND route=${input.route} AND revoked IS NULL AND expires>${now}`)
  if (existing) fail(409, 'Revoke the existing connection first.')
  await tx.execute(sql`INSERT INTO mt_pairings(id,owner,network,location,route,digest,created,expires)
    VALUES(${randomUUID()},${owner},${network},${input.location},${input.route},${input.digest},${now},${now + 90 * 86400000})`)
}
type Pairing = { id: string; route: 'register' | 'checkout'; location: string; expires: number; used: number | null }
export async function connections(tx: Tx, owner: string, network: string) {
  return Array.from(
    await tx.execute<Pairing>(sql`SELECT id,route,location,expires::float8,used::float8 FROM mt_pairings
    WHERE owner=${owner} AND network=${network} AND revoked IS NULL AND expires>${Date.now()} ORDER BY created DESC`)
  )
}
// Capabilities are narrower than operator-provisioned grants. Fail closed for new API routes.
export async function pairedAccess(owner: string, network: string, token: string, path: string, method?: string) {
  if (!/^mt1_[a-f0-9]{64}$/.test(token)) return
  const digest = createHash('sha256').update(token).digest('hex')
  const [row] = await db.execute<
    Pick<Pairing, 'id' | 'route' | 'location'>
  >(sql`SELECT id,route,location FROM mt_pairings WHERE owner=${owner}
    AND network=${network} AND digest=${digest} AND revoked IS NULL AND expires>${Date.now()}`)
  if (!row) fail(401, 'Check API credentials.')
  const read = method === 'GET' && /^(payments(\/[^/]+)?|lookup)$/.test(path)
  const write =
    method === 'POST' &&
    (path === (row.route === 'register' ? 'payments' : 'checkouts') || /^payments\/[^/]+\/cancel$/.test(path))
  if (!read && !write) fail(403, 'Check integration permissions.')
  return row
}
export async function recordUse(id: string) {
  await db.execute(sql`UPDATE mt_pairings SET used=${Date.now()} WHERE id=${id} AND revoked IS NULL`)
}
