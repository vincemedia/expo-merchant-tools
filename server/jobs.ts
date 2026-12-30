import { sql } from 'drizzle-orm'
import { db } from './db'
import { refreshHosted } from './hosted'
import { matches } from './connections'
import { dispatch } from './payments'
import type { IncomingMessage, ServerResponse } from 'node:http'
const network = process.env.BSV_NETWORK === 'mainnet' ? 'main' : 'test'

export async function recover(owner: string, limit = 20) {
  const rows = await db.execute<{ id: string }>(sql`SELECT id FROM mt_checkouts JOIN mt_payments ON payment_id=id
 WHERE owner=${owner} AND payload->>'network'=${network} AND frame IS NOT NULL AND next_check<=${Date.now()} ORDER BY next_check LIMIT ${limit}`)
  for (const row of rows) await refreshHosted(owner, row.id)
  return { processed: rows.length }
}
export async function runJob(task: 'recover' | 'dispatch', limit = 20) {
  const owner = process.env.MERCHANT_ID?.toLowerCase()
  if (!owner) throw Error('Missing shop')
  let ok = false
  try {
    const result = task === 'recover' ? await recover(owner, limit) : await dispatch(owner)
    ok = true
    return result
  } finally {
    const now = Date.now()
    await db.execute(sql`INSERT INTO mt_jobs(owner,network,task,checked,succeeded,failures)
 VALUES(${owner},${network},${task},${now},${ok ? now : null},${ok ? 0 : 1})
 ON CONFLICT(owner,network,task) DO UPDATE SET checked=excluded.checked,succeeded=coalesce(excluded.succeeded,mt_jobs.succeeded),
 failures=CASE WHEN excluded.failures=0 THEN 0 ELSE mt_jobs.failures+1 END`)
  }
}
export async function scheduled(req: IncomingMessage, res: ServerResponse, path: string) {
  const token = req.headers.authorization?.match(/^Bearer (.+)$/)?.[1] || ''
  if (req.method !== 'POST' || !matches(token, process.env.MT_JOB_SECRET)) {
    res.statusCode = 403
    return res.end('{}')
  }
  try {
    return res.end(JSON.stringify(await runJob(path.endsWith('/recover') ? 'recover' : 'dispatch', 1)))
  } catch {
    res.statusCode = 503
    return res.end('{"error":"Job failed"}')
  }
}
export function supervise() {
  for (const task of ['recover', 'dispatch'] as const) {
    async function tick() {
      try {
        if (task === 'recover' || process.env.WEBHOOK_URL || process.env.MT_WEBHOOKS) await runJob(task)
      } catch {
        console.error('Merchant worker failed', task)
      } finally {
        setTimeout(tick, 15000).unref()
      }
    }
    void tick()
  }
}
