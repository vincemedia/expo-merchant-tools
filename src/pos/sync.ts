import { check, type Store } from './store'
export const collections = ['items', 'sales', 'audit', 'requests', 'tabs', 'movements', 'shifts', 'books'] as const
export type Collection = (typeof collections)[number]
export type Patch = { base: string; state: Store; removed: Partial<Record<Collection, string[]>> }
export function mergeStore(old: Store | undefined, response: Store | Patch | { unchanged: true }): Store {
  if ('unchanged' in response) {
    check(old, 'Missing local snapshot')
    return old
  }
  if (!('base' in response)) return response
  check(old?.revision === response.base && old, 'Store changed. Refresh this till.')
  const next = { ...response.state }
  for (const key of collections) {
    const oldRows = new Map<string, { id: string }>()
    for (const row of old[key] ?? []) oldRows.set(row.id, row)
    for (const id of response.removed[key] || []) oldRows.delete(id)
    const added: { id: string }[] = []
    for (const row of next[key] ?? []) {
      if (oldRows.has(row.id)) oldRows.set(row.id, row)
      else added.push(row)
    }
    Object.assign(next, { [key]: key === 'items' ? [...oldRows.values(), ...added] : [...added, ...oldRows.values()] })
  }
  return next
}
