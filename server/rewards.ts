import { matchingReward, stampAward } from '../src/pos/rewards/program'
import { sql } from 'drizzle-orm'
import { verify } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { z } from 'zod'
import { check, type Store } from '../src/pos/store'
import { details, type Handoff } from '../src/pos/rewards/handoff'
import type { db } from './db'
const request = z.object({
  sale: z.string().max(80).optional(),
  target: z.string().max(80),
  device: z.string().max(80),
  handoff: z.custom<Handoff>().optional(),
  find: z.literal(true).optional(),
  membership: z
    .strictObject({
      serial: z.string().regex(/^[a-f0-9]{32}$/),
      origin: z.string().regex(/^[a-f0-9]{64}$/),
      issuer: z.string().regex(/^0[23][a-f0-9]{64}$/),
      keyID: z.string().regex(/^[a-zA-Z0-9+/]{22}==$/)
    })
    .optional()
})
export type Grant = z.infer<typeof request>
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export async function grant(tx: Tx, s: Store, owner: string, user: string, chain: string, raw: unknown) {
  const r = request.parse(raw)
  let cashier = user,
    device = r.device
  check(
    s.shifts.some(x => x.user === user && !x.closed),
    'Open a shift first'
  )
  if (r.find || r.membership) {
    check(/^id:[0-9a-f]{64}$/.test(r.target) && !r.handoff, 'Invalid membership lookup.')
    if (r.find) {
      const [row] = await tx.execute(
        sql`SELECT membership FROM mt_stamp_grants WHERE owner=${owner} AND target=${r.target} AND membership IS NOT NULL`
      )
      return { approved: true, membership: row?.membership ?? null }
    }
    check(r.membership?.issuer === user, 'Use the issuing wallet.')
  }
  if (r.handoff) {
    const h = r.handoff
    await verify(h)
    const { p, claim } = details(h)
    cashier = h.identityKey
    device = p.device
    check(
      (cashier === owner || s.staff[cashier]) &&
        s.shifts.some(x => x.user === cashier && !x.closed) &&
        p.owner === owner &&
        p.network === chain &&
        p.sale === r.sale &&
        p.serial === r.target,
      'Check the other till’s permission and shift.'
    )
    if (claim) {
      const tier = matchingReward(s, claim)
      check(
        s.items.some(x => x.id === tier.reward && !x.archived && !x.recall && !x.serialRequired && x.stock > 0),
        'Check the reward product.'
      )
      return { approved: true }
    }
  }
  const sale = s.sales.find(x => x.id === r.sale)
  check(
    sale?.paid &&
      !sale.payment &&
      sale.user === cashier &&
      (!sale.device || sale.device === device) &&
      sale.total - sale.tip >= s.program.step,
    'Check the original paid receipt.'
  )
  const signer = user + '.' + r.device
  if (r.membership) {
    // The store row is locked by service(). Only an identical saved mint can retry.
    const rows = await tx.execute(sql`INSERT INTO mt_stamp_grants(owner,sale,signer,target,membership)
      VALUES (${owner},${sale.id},${signer},${r.target},${JSON.stringify(r.membership)}::jsonb)
      ON CONFLICT DO NOTHING RETURNING sale`)
    if (!rows.length) {
      const [prior] = await tx.execute(sql`SELECT sale FROM mt_stamp_grants WHERE owner=${owner} AND sale=${sale.id}
        AND signer=${signer} AND target=${r.target} AND membership=${JSON.stringify(r.membership)}::jsonb`)
      if (!prior) return { approved: true, registered: false }
    }
    return { approved: true, registered: true }
  }
  const rows = await tx.execute(
    sql`INSERT INTO mt_stamp_grants(owner,sale,signer,target) VALUES (${owner},${sale.id},${signer},${r.target}) ON CONFLICT(owner,sale) DO UPDATE SET target=excluded.target WHERE mt_stamp_grants.target=excluded.target AND mt_stamp_grants.signer=excluded.signer RETURNING sale`
  )
  check(rows.length === 1, 'This order already earned points on another card or till.')
  return {
    approved: true,
    purchase: sale.total - sale.tip,
    earned: stampAward(s.program, sale)
  }
}
