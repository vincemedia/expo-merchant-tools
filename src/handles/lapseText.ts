// What a handle that is ending says to its owner: in the push the registry
// sends, in the toast when one arrives while the app is open, and on Home.
// The same sense in each place (docs/superpowers/specs/2026-11-11-paid-handle-lifecycle-design.md).
import { STORE_NAME } from './store'
import { dayOf } from './status'
import { appT } from '../i18n'

export type LapseStage = 'started' | 'reminder' | 'released'
export const LAPSE_STAGES: readonly LapseStage[] = ['started', 'reminder', 'released']

export interface LapseEvent {
  stage: LapseStage
  handle: string
  /** for `released`, the end of the hold */
  releaseAt: string
  fallback?: string
  reason?: 'billing' | 'canceled'
}

const text = (v: unknown): v is string => typeof v === 'string' && v !== ''

/** A handle_lapse push's data as an event; null for any other push, an unknown stage, or no handle. */
export function parseLapse(data: Record<string, unknown> | undefined | null): LapseEvent | null {
  if (data?.type !== 'handle_lapse') return null
  const { stage, handle, releaseAt, fallback, reason } = data
  if (!LAPSE_STAGES.includes(stage as LapseStage) || !text(handle)) return null
  return {
    stage: stage as LapseStage,
    handle,
    releaseAt: text(releaseAt) ? releaseAt : '',
    ...(text(fallback) ? { fallback } : {}),
    ...(reason === 'billing' || reason === 'canceled' ? { reason } : {})
  }
}

const on = (iso: string) => dayOf(iso) || appT('home.handles.lapse.soon')

/** The stage in words. */
export function lapseText(e: LapseEvent): string {
  const h = `@${e.handle}`
  switch (e.stage) {
    case 'started':
      return e.reason === 'canceled'
        ? appT('home.handles.lapse.renew', { handle: h, date: on(e.releaseAt), store: STORE_NAME })
        : appT('home.handles.lapse.payment', { handle: h, date: on(e.releaseAt), store: STORE_NAME })
    case 'reminder':
      return appT('home.handles.lapse.reminder', { handle: h, date: on(e.releaseAt) })
    case 'released':
      return e.fallback
        ? appT('home.handles.lapse.releasedFallback', { handle: h, fallback: e.fallback, date: on(e.releaseAt) })
        : appT('home.handles.lapse.released', { handle: h, date: on(e.releaseAt) })
  }
}
