import { money, type Sale } from './store'
import type { CounterLayout } from './counterLayout'
import type { PageName } from './useTill'

type State = {
  user: string
  shift?: string
  currency: string
  sales: readonly Pick<Sale, 'user' | 'shift' | 'paid' | 'total'>[]
  mode: 'Demo' | 'Test' | ''
  layout: CounterLayout
  current?: PageName
  payment: boolean
  queued: boolean
  draft: boolean
  offline: boolean
}

function next(s: State, pending: boolean): [PageName, string, boolean] {
  if (s.payment) return ['Payment', 'Resume payment', true]
  if (s.current === 'Checkout') return ['Checkout', 'Resume checkout', false]
  if (s.current === 'Receipt') return ['Receipt', 'View receipt', false]
  if (s.queued) return ['Queue', s.offline ? 'Saved cash' : 'Sync cash', true]
  if (pending) return ['Payments', 'Check payment', true]
  if (!s.shift) return ['Shift', 'Start shift', false]
  if (s.draft) return ['Counter', 'Resume sale', false]
  if (s.layout.mode === 'Integrated checkout') return ['Counter', 'View orders', false]
  if (s.layout.mode === 'Payment terminal') return ['Counter', 'Take payment', false]
  return ['Counter', 'New sale', false]
}

// Keep the destination inside the app. Only the six display fields cross the native bridge.
export function shiftWidget(s: State) {
  let total = 0,
    count = 0,
    pending = false
  for (const sale of s.sales) {
    if (sale.user !== s.user) continue
    if (!sale.paid) pending = true
    else if (s.shift && sale.shift === s.shift && sale.total > 0) {
      count++
      total += sale.total
    }
  }
  const [page, action, urgent] = next(s, pending)
  const payments = count === 1 ? '1 payment' : count + ' payments'
  const amount = s.layout.widget === 'Count and total'
  const headline = !s.shift ? 'No open shift' : amount ? money(total, s.currency) : payments
  const detail = !s.shift ? 'Merchant Tools' : amount ? payments : s.offline ? 'Offline' : 'Shift open'
  return {
    page,
    summary: s.user && s.layout.widget !== 'Shortcut only' ? { mode: s.mode, headline, detail, action, urgent } : null
  }
}
