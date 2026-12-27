import { requireOptionalNativeModule } from 'expo'
import { useEffect, useMemo, useRef } from 'react'
import { Linking } from 'react-native'
import { chain } from './gateway'
import { shiftWidget } from './shiftWidget'
import type { Till } from './useTill'

const widget = requireOptionalNativeModule<{ publish: (snapshot: string) => void }>('TillWidget')

export function useShiftWidget(t: Till) {
  const { s, user, shift, layout, demo, offline } = t
  const current = t.page === 'Checkout' || t.page === 'Receipt' ? t.page : undefined
  const payment = !!(t.ticket || t.job),
    queued = !!t.queue.length,
    draft = !!t.b.lines.length
  const { page, summary } = useMemo(
    () =>
      shiftWidget({
        user,
        current,
        shift: shift?.id,
        sales: s.sales,
        currency: s.config.currency,
        layout,
        offline,
        payment,
        queued,
        draft,
        mode: demo ? 'Demo' : chain === 'test' ? 'Test' : ''
      }),
    [user, current, shift, s, layout, offline, payment, queued, draft, demo]
  )

  const last = useRef<{ key: string; at: number } | null>(null)
  useEffect(() => {
    if (!widget) return
    const key = JSON.stringify(summary)
    const at = Date.now()
    // Normal till refreshes run every 30 seconds. Conserve WidgetKit's reload budget.
    if (key === last.current?.key && (!summary || at - last.current.at < 900000)) return
    try {
      widget.publish(summary ? JSON.stringify({ ...summary, asOf: at }) : '')
      last.current = { key, at }
    } catch {
      // A broken or unavailable widget must never interrupt a checkout.
    }
  }, [summary])

  // Cold launches use normal unlock and recovery. A warm tap always re-evaluates
  // the current till. It cannot discard a payment, dismiss a receipt or skip setup.
  useEffect(() => {
    if (!t.config || !summary || t.busy || t.presenting || payment || t.page === 'Checkout' || t.page === 'Receipt')
      return
    const sub = Linking.addEventListener('url', ({ url }) => {
      if (url === 'merchanttools:///?widget=shift' && t.page !== page) t.go(page)
    })
    return () => sub.remove()
  }, [t, summary, payment, page])
}
