import { sql, eq } from 'drizzle-orm'
import { randomUUID } from 'node:crypto'
import { db, stores } from './db'
import type { Store } from '../src/pos/store'
import { collections, type Patch } from '../src/pos/sync'
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]
type RecordRow = { id: string; payload: { id: string; name?: string } | null; revision: string }
const groups = [...collections, 'staff'] as const
type Group = (typeof groups)[number]
function rows(s: Store, key: Group): { id: string }[] {
  if (key === 'staff') return Object.entries(s.staff).map(([id, name]) => ({ id, name }))
  return s[key] ?? []
}
export async function hydrate(tx: Tx, owner: string, meta: Store) {
  const removed = new Set<string>()
  const versions = new Map<string, number>()
  const s = { ...meta }
  if (meta.revision) {
    const records = await tx.execute<RecordRow & { kind: Group }>(
      sql
        .join(
          groups.map(
            key =>
              sql`SELECT ${key}::text AS kind,id,payload,revision,position FROM ${sql.identifier('shop_' + key)} WHERE owner=${owner}`
          ),
          sql` UNION ALL `
        )
        .append(sql` ORDER BY position DESC`)
    )
    for (const key of groups) {
      const list = records.filter(r => r.kind === key && r.payload).map(r => r.payload!)
      if (key === 'staff') s.staff = Object.fromEntries(list.map(x => [x.id, x.name!]))
      else Object.assign(s, { [key]: key === 'items' ? list.reverse() : list })
    }
    for (const row of records) {
      const key = row.kind + ':' + row.id
      versions.set(key, Number(row.revision))
      if (!row.payload) removed.add(key)
    }
  }
  async function write(next: Store) {
    const [epoch, prev] = meta.revision?.split('/') ?? [randomUUID(), '0']
    const revision = Number(prev) + 1
    next.revision = epoch + '/' + revision
    const head = { ...next }
    for (const key of groups) {
      const old = new Map((meta.revision ? rows(s, key) : []).map(r => [r.id, JSON.stringify(r)]))
      const list = rows(next, key)
      const changed = list.filter(r => {
        const before = old.get(r.id)
        old.delete(r.id)
        return before !== JSON.stringify(r)
      })
      if (key !== 'items') changed.reverse()
      const writes = [
        ...changed.map(r => ({ id: r.id, payload: r })),
        ...[...old.keys()].map(id => ({ id, payload: null }))
      ]
      if (writes.length) {
        await tx.execute(sql`INSERT INTO ${sql.identifier('shop_' + key)}(owner,id,revision,payload)
 SELECT ${owner},id,${revision},payload FROM jsonb_to_recordset(${JSON.stringify(writes)}::jsonb) AS changes(id text,payload jsonb)
 ON CONFLICT(owner,id) DO UPDATE SET revision=excluded.revision,payload=excluded.payload`)
        for (const r of writes) {
          const k = key + ':' + r.id
          versions.set(k, revision)
          if (!r.payload) removed.add(k)
          else removed.delete(k)
        }
      }
      Object.assign(head, { [key]: key === 'staff' ? {} : [] })
    }
    await tx.update(stores).set({ data: head }).where(eq(stores.owner, owner))
  }
  function reply(state: Store, since?: string): Patch | Store {
    const [epoch, n] = since?.split('/') || [],
      [current, v] = state.revision?.split('/') || []
    if (
      !since ||
      !current ||
      epoch !== current ||
      !Number.isSafeInteger(Number(n)) ||
      Number(n) < 1 ||
      Number(n) > Number(v)
    )
      return state
    const patch: Patch = { base: since, state: { ...state }, removed: {} }
    for (const key of collections) {
      const ids = new Set<string>()
      for (const [k, rev] of versions) if (k.startsWith(key + ':') && rev > Number(n)) ids.add(k.slice(key.length + 1))
      const updates = rows(state, key).filter(row => ids.delete(row.id))
      patch.removed[key] = [...ids].filter(id => removed.has(key + ':' + id))
      Object.assign(patch.state, { [key]: updates })
    }
    return patch
  }
  return { s, write, reply }
}
