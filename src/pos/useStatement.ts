import { useEffect, useState } from 'react'
import type { Statement } from './receiving'
import type { Till } from './useTill'

// Never carry a response across owner, gateway, sale or refresh changes.
export function useStatement(t: Till, invoice: string | undefined, revision: number) {
  const c = t.config!
  const key = JSON.stringify([c.owner, c.user, c.api, c.gateway, invoice, t.offline, revision])
  const [result, set] = useState<{ key: string; value?: Statement }>()
  useEffect(() => {
    let active = true
    if (!t.offline && !t.demo && c.user === c.owner && c.gateway && t.api.statement) {
      void t.api.statement(c, invoice).then(
        value => {
          if (active) set({ key, value })
        },
        () => {
          if (active) set({ key })
        }
      )
    } else set({ key })
    return () => {
      active = false
    }
  }, [key])
  return result?.key === key ? result : undefined
}
