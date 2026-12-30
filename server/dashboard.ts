import { sql } from 'drizzle-orm'
import { z } from 'zod'
import type { db } from './db'
import type { Payment, Refund } from '../packages/payments'
import type { Settlement } from '../packages/accounting/settlement'
import { check } from '../src/pos/store'

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
export type DashboardPayment = Pick<
  Payment,
  | 'id'
  | 'externalOrderId'
  | 'locationId'
  | 'amount'
  | 'currency'
  | 'status'
  | 'mode'
  | 'updatedAt'
  | 'txid'
  | 'sats'
  | 'source'
  | 'rate'
  | 'invoice'
  | 'saleId'
  | 'registerReference'
> & {
  lines?: string[]
  settlement?: Settlement
  reason?: string
  submittedTxid?: string
  checked?: number
  failed?: boolean
}
export type Dashboard = {
  name: string
  currency: string
  network: 'test' | 'main'
  at: number
  days: { day: number; gross: number; count: number; net: number }[]
  payments: DashboardPayment[]
  refunds: Refund[]
  more: boolean
  moreRefunds: boolean
}
export async function overview(tx: Tx, owner: string, chain: Dashboard['network'], query: unknown): Promise<Dashboard> {
  const { page, refundPage, search, status, attention, queue, from, until } = z
    .object({
      page: z.number().int().min(0).max(100000).default(0),
      refundPage: z.number().int().min(0).max(100000).default(0),
      search: z.string().trim().max(120).default(''),
      queue: z.enum(['late', 'unmatched', 'delivery', 'exceptions', 'checking', 'expired']).optional(),
      from: z.number().int().nonnegative().safe().optional(),
      until: z.number().int().positive().safe().optional(),
      attention: z.boolean().optional(),
      status: z.enum(['accepted', 'requested', 'pending', 'cancelled']).optional()
    })
    .strict()
    .parse(query || {})
  if (from !== undefined && until !== undefined) check(from < until, 'Check date range')
  const [shop] = await tx.execute<{ currency: string; name: string }>(
    sql`SELECT data->'config'->>'currency' as currency,data->'config'->>'name' AS name FROM stores WHERE owner=${owner}`
  )
  check(shop, 'Set up a shop first.')
  const at = Date.now(),
    day = Math.floor(at / 86400000)
  const filter = sql`p.owner=${owner} AND p.payload->>'network'=${chain}`
  const sums = await tx.execute<{ day: number; gross: string; count: string; net: string }>(sql`
 SELECT (p.payload->>'updatedAt')::bigint / 86400000 AS day,sum((p.payload->>'amount')::bigint) AS gross,
 count(*) AS count,coalesce(sum((s.entry->'settlement'->>'net')::bigint),0) AS net FROM mt_payments p
 LEFT JOIN mt_settlements s ON s.payment_id=p.id WHERE ${filter} AND p.payload->>'status'='accepted' AND p.payload->>'currency'=${shop.currency}
 AND (p.payload->>'updatedAt')::bigint>=${(day - 6) * 86400000} GROUP BY 1`)
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = day - 6 + i,
      r = sums.find(x => Number(x.day) === d)
    return { day: d, gross: Number(r?.gross || 0), count: Number(r?.count || 0), net: Number(r?.net || 0) }
  })
  const failed = sql`(EXISTS(SELECT 1 FROM mt_events e WHERE e.payment_id=p.id AND e.delivered IS NULL AND e.error IS NOT NULL) OR EXISTS(SELECT 1 FROM mt_deliveries d JOIN mt_events e ON e.id=d.event_id WHERE e.payment_id=p.id AND d.error IS NOT NULL))`
  const pending = sql`p.payload->>'status'='pending'`
  const exception = sql`c.reason IN ('short_response','excess_response','late_response','conflict','rejected','invoice_mismatch','receipt_mismatch','invalid')`
  const orders = await tx.execute<{
    payload: Payment
    lines: string[]
    reason: string
    expected_txid: string | null
    checked: string
    failed: boolean
    settlement: Settlement | null
  }>(sql`SELECT p.payload,
 CASE WHEN p.location='menu' AND p.external_id LIKE 'cart-%' THEN
 ARRAY(SELECT count(*)::text || ' × ' || (m.terms->>'reference') FROM jsonb_array_elements_text(p.payload->'productIds') li
 JOIN mt_requests m ON m.id::text=li.value AND m.owner=p.owner AND m.network=p.payload->>'network' AND m.terms->>'listed'='true' GROUP BY m.id)
 ELSE ARRAY(SELECT b.terms->>'reference' FROM mt_contributions a JOIN mt_requests b ON a.request_id=b.id WHERE a.payment_id=p.id AND b.owner=p.owner AND b.network=p.payload->>'network') END lines,
 s.entry->'settlement' AS settlement,c.checked,c.expected_txid,
 CASE WHEN ${pending} AND ${exception} THEN c.reason WHEN ${pending} AND c.frame IS NULL AND c.expires<=${at} THEN 'expired' ELSE c.reason END reason, ${failed} failed FROM mt_payments p LEFT JOIN mt_checkouts c ON c.payment_id=p.id
 LEFT JOIN mt_settlements s ON s.payment_id=p.id WHERE ${filter}
 ${attention ? sql`AND ((p.payload->>'status'='pending' AND ((p.payload->>'updatedAt')::bigint<${at - 300000} OR c.reason IS NOT NULL OR c.expires<=${at})) OR ${failed})` : sql.raw('')}
 ${queue === 'exceptions' ? sql`AND ${pending} AND ${exception}` : sql.raw('')}
 ${queue === 'checking' ? sql`AND ${pending} AND c.frame IS NOT NULL AND NOT coalesce(${exception},false)` : sql.raw('')}
 ${queue === 'expired' ? sql`AND ${pending} AND c.frame IS NULL AND c.expires<=${at}` : sql.raw('')}
 ${queue === 'delivery' ? sql`AND p.payload->>'status'='accepted' AND ${failed}` : sql.raw('')}
 ${queue === 'late' ? sql`AND p.payload->>'status'='pending' AND (p.payload->>'updatedAt')::bigint<${at - 300000}` : sql.raw('')}
 ${queue === 'unmatched' ? sql`AND p.payload->>'status'='accepted' AND s.payment_id IS NULL` : sql.raw('')}
 ${from !== undefined ? sql`AND (p.payload->>'updatedAt')::bigint>=${from}` : sql.raw('')}
 ${until !== undefined ? sql`AND (p.payload->>'updatedAt')::bigint<${until}` : sql.raw('')}
 ${search ? sql`AND strpos(lower(concat_ws(' ',p.external_id,p.location,p.id,c.expected_txid,p.payload->>'txid',p.payload->>'invoice',p.payload->>'registerReference',p.payload->>'productIds',s.reference,(SELECT string_agg(n.note,' ') FROM mt_notes n WHERE n.payment_id=p.id))),lower(${search}::text))>0` : sql.raw('')}
 ${status ? sql`AND p.payload->>'status'=${status}` : sql.raw('')}
 ORDER BY (p.payload->>'updatedAt')::bigint DESC,p.id LIMIT 21 OFFSET ${page * 20}`)
  const refunds = await tx.execute<{
    payload: Refund
  }>(sql`SELECT r.payload FROM mt_refunds r JOIN mt_payments p ON p.id=r.payment_id WHERE ${filter}
 ORDER BY (r.payload->>'status'='requested') DESC,(r.payload->>'createdAt')::bigint DESC,r.id LIMIT 21 OFFSET ${refundPage * 20}`)
  return {
    ...shop,
    network: chain,
    at,
    days,
    more: orders.length > 20,
    moreRefunds: refunds.length > 20,
    refunds: refunds.slice(0, 20).map(r => r.payload),
    payments: orders
      .slice(0, 20)
      .map(
        ({
          payload: {
            id,
            externalOrderId,
            locationId,
            amount,
            currency,
            status,
            mode,
            updatedAt,
            txid,
            sats,
            source,
            rate,
            invoice,
            saleId,
            registerReference
          },
          lines,
          settlement,
          reason,
          checked,
          expected_txid,
          failed
        }) => ({
          id,
          externalOrderId,
          locationId,
          amount,
          currency,
          status,
          mode,
          updatedAt,
          txid,
          sats,
          source,
          rate,
          invoice,
          saleId,
          registerReference,
          ...(lines?.length ? { lines } : {}),
          ...(reason ? { reason } : {}),
          ...(expected_txid && status === 'pending' ? { submittedTxid: expected_txid } : {}),
          ...(checked ? { checked: +checked } : {}),
          ...(failed ? { failed } : {}),
          ...(settlement && { settlement })
        })
      )
  }
}
