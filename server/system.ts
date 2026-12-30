import { client } from './db'
import { access, destinations } from './connections'

// Explicit fields only. URLs can contain credentials. Never spread configuration into a response.
export async function system(owner: string, network: string) {
  const jobs = await client<
    { task: string; checked: string; succeeded: string | null; failures: number }[]
  >`SELECT task,checked,succeeded,failures FROM mt_jobs WHERE owner=${owner} AND network=${network}`
  const grants = await client<
    { name: string; used: string }[]
  >`SELECT name,used FROM mt_access WHERE owner=${owner} AND network=${network}`
  const backlog = await client<
    { target: string; waiting: number; failed: number }[]
  >`SELECT target,count(*)::int waiting,count(*) FILTER (WHERE d.error IS NOT NULL)::int failed FROM mt_deliveries d JOIN mt_events e ON d.event_id=e.id JOIN mt_payments p ON e.payment_id=p.id WHERE p.owner=${owner} AND p.payload->>'network'=${network} AND d.delivered IS NULL GROUP BY target`
  const [orders] = await client<
    { waiting: number; late: number }[]
  >`SELECT count(*)::int waiting,count(*) FILTER (WHERE next_check < ${Date.now() - 120000})::int late FROM mt_checkouts JOIN mt_payments ON payment_id=id WHERE owner=${owner} AND payload->>'network'=${network} AND frame IS NOT NULL`
  const hooks = destinations()
  return {
    network,
    orders,
    jobs: ['recover', ...(hooks.length || process.env.WEBHOOK_URL ? ['dispatch'] : [])].map(task => {
      const j = jobs.find(x => x.task === task)
      return {
        task,
        last: Number(j?.succeeded || 0),
        failures: j?.failures || 0,
        stale: !j || Number(j.succeeded) < Date.now() - 180000
      }
    }),
    legacy: !!process.env.WEBHOOK_URL,
    hooks: Array.from(new Set([...hooks.map(x => x.name), ...backlog.map(x => x.target)])).map(name => {
      const hook = hooks.find(x => x.name === name)
      const row = backlog.find(x => x.target === name)
      return {
        name,
        locations: hook?.locations,
        events: hook?.events,
        waiting: row?.waiting || 0,
        failed: row?.failed || 0
      }
    }),
    grants: access().map(({ name, location, permissions, expires }) => ({
      name,
      location,
      permissions,
      expires,
      last: Number(grants.find(g => g.name === name)?.used || 0)
    }))
  }
}
