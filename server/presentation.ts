import { createHash } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from './db'
import { readCommand } from './request'
import { check, type Sale } from '../src/pos/store'
import { receive, type Ticket } from '../src/pos/transport'
import { encodePos } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
const token = z.string().regex(/^[a-f0-9]{64}$/)
function digest(raw: string) {
  return createHash('sha256').update(token.parse(raw)).digest('hex')
}
export async function register(tx: Tx, sale: Sale, invoice: Ticket['invoice'], key: string) {
  const expires = Math.min(invoice.payload.expires, sale.quote!.expires)
  await tx.execute(sql`DELETE FROM mt_presentations WHERE expires<${Date.now() - 30 * 86400000} AND response IS NULL`)
  await tx.execute(
    sql`INSERT INTO mt_presentations(invoice,capability,request,expires,amount,currency) VALUES (${sale.invoice},${digest(key)},${JSON.stringify(invoice)}::jsonb,${expires},${sale.total - sale.cash},${sale.config.currency})`
  )
}
export async function closePresentation(
  tx: Tx,
  invoice: string,
  confirmed: boolean,
  proof?: { merchant: string; at: number; sats: number; txid: string; reference: string; network: string }
) {
  const rows = await tx.execute(
    sql`UPDATE mt_presentations SET closed=true,request=NULL,response=NULL,proof=COALESCE(proof,${proof ? JSON.stringify(proof) : null}::jsonb) WHERE invoice=${invoice} AND (${confirmed} OR response IS NULL) RETURNING invoice`
  )
  if (!rows.length && !confirmed) {
    const [pending] = await tx.execute(
      sql`SELECT invoice FROM mt_presentations WHERE invoice=${invoice} AND response IS NOT NULL`
    )
    check(!pending, 'Check the customer response before cancelling.')
  }
}
export async function collect(tx: Tx, owner: string, user: string, invoice: string) {
  const [r] = await tx.execute(
    sql`SELECT response FROM mt_presentations p JOIN invoices i USING(invoice) WHERE i.owner=${owner} AND p.invoice=${invoice} AND p.request->'payload'->>'cashier'=${user} AND NOT p.closed`
  )
  return { frame: r?.response ?? null }
}
// The fragment is a short-lived bearer capability. Only the original cashier
// can collect a response. An upload is never a payment decision.
export async function present(req: IncomingMessage, res: ServerResponse) {
  try {
    if (req.method !== 'POST') throw Error()
    const { key, frame } = z
      .object({
        key: token,
        frame: z
          .string()
          .min(1)
          .max(130000)
          .regex(/^[a-zA-Z0-9+/]+=*$/)
          .optional()
      })
      .strict()
      .parse(await readCommand(req))
    const result = await db.transaction(async tx => {
      const [r] = await tx.execute<{
        request: Ticket['invoice']
        expires: string
        amount: number
        currency: string
        response: string | null
        proof: { network: string } | null
      }>(
        sql`SELECT p.proof,p.request,p.expires,p.amount,p.currency,p.response FROM mt_presentations p JOIN invoices i USING(invoice) WHERE i.owner=${process.env.MERCHANT_ID?.toLowerCase() || ''} AND p.capability=${digest(key)} FOR UPDATE OF p`
      )
      const network = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'
      if (r?.proof && r.proof.network === network && +r.expires + 30 * 86400000 > Date.now())
        return { status: 'accepted', submitted: true, amount: r.amount, currency: r.currency, receipt: r.proof }
      check(r?.request?.payload.chain === network, 'Invalid link')
      if (!frame && (r.response || +r.expires <= Date.now()))
        return {
          status: r.response ? 'pending' : 'expired',
          submitted: !!r.response,
          amount: r.amount,
          currency: r.currency
        }
      check(+r.expires > Date.now() || frame === r.response, 'Expired link')
      if (frame) {
        check(!r.response || r.response === frame, 'A response is already waiting.')
        receive({ invoice: r.request } as Ticket, Buffer.from(frame, 'base64'))
        await tx.execute(sql`UPDATE mt_presentations SET response=${frame} WHERE capability=${digest(key)}`)
        return { received: true }
      }
      return {
        code: encodePos(r.request),
        amount: r.amount,
        currency: r.currency,
        expires: +r.expires,
        submitted: !!r.response
      }
    })
    res.end(JSON.stringify(result))
  } catch {
    res.statusCode = 400
    res.end(JSON.stringify({ error: 'Ask the cashier to check this payment.' }))
  }
}
