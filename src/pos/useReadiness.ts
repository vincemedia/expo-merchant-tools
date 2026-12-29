import { useEffect, useState } from 'react'
import { AppState } from 'react-native'
import type { Till } from './useTill'
import { copy } from '../i18n/merchant'

export function useReadiness(t: Till, pending: number) {
  const c = t.config
  const key = JSON.stringify([c?.owner, c?.user, c?.gateway, c?.api, t.bsvReady, t.demo, t.offline])
  const [result, set] = useState<{ key: string; until: number; reason?: string }>()
  const [revision, retry] = useState(0)
  useEffect(() => {
    if (!c || t.demo || t.offline || !t.bsvReady || !t.api?.probe) return
    let active = true,
      checking = false
    let timer: ReturnType<typeof setTimeout>
    async function run() {
      clearTimeout(timer)
      if (!active || checking || AppState.currentState === 'background') return
      checking = true
      let reason = copy('probeGateway'),
        delay = 30000
      try {
        const info = await t.api.info(c!.gateway)
        if (info.user !== c!.user || info.owner !== c!.owner || info.cashier?.state !== 'active') throw Error()
        reason = copy('probeRate')
        const q = await t.api.probe(c!)
        const remaining = q.expires - Date.now()
        if (!Number.isSafeInteger(q.rate) || q.rate <= 0 || !q.source || !(remaining > 30000 && remaining <= 120000))
          throw Error()
        reason = copy('probeBroadcast')
        if (!q.healthy) throw Error()
        delay = Math.min(60000, remaining - 25000)
        if (active) set({ key, until: q.expires - 30000 })
      } catch {
        if (active) set({ key, until: 0, reason })
      } finally {
        checking = false
        if (active) timer = setTimeout(run, delay)
      }
    }
    void run()
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') void run()
    })
    return () => {
      active = false
      clearTimeout(timer)
      sub.remove()
    }
  }, [key, revision])
  const current = result?.key === key ? result : undefined
  const reason = t.offline ? copy('terminalOffline') : !t.bsvReady ? copy('checkTerminal') : current?.reason
  const label = t.demo
    ? copy('demoBadge')
    : reason
      ? copy('bsvUnavailable')
      : pending || t.queue.length || t.conflict
        ? copy('needsReview')
        : current && current.until > Date.now()
          ? copy('bsvAvailable')
          : copy('checkingRate')
  return {
    label,
    reason,
    refresh: () => {
      set(undefined)
      retry(n => n + 1)
    }
  }
}
