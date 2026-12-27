import { apply, check, type Store, type Action } from './store'
export type CashEntry = {
  returned?: boolean
  rejected?: boolean
  id: string
  device: string
  at: number
  action: Extract<Action, { type: 'checkout' }>
}
export function stageCash(s: Store, owner: string, user: string, queue: CashEntry[], entry: CashEntry) {
  check(queue.length < 100, 'Sync this till before recording more cash.')
  const a = entry.action
  check(
    a.tender === 'Cash' && a.cash > 0 && !a.basket.tab && !a.basket.lines.some(l => l.passport),
    'Offline sales require cash and unreserved items.'
  )
  let state = s
  for (const cmd of [...queue, entry]) {
    if (cmd.returned) continue
    if (state.sales.some(x => x.id === cmd.id)) continue
    state = apply(state, owner, user, cmd, cmd.at)
  }
  return state.sales.find(x => x.id === entry.id)!
}

// A till can lose the response to a cash return just as it can lose a sale.
// Persist that choice first. Both operations use the original order ID.
export function cashCommand(entry: CashEntry) {
  const { id, device, action } = entry
  if (!entry.returned) return { id, device, action }
  check(action.offline, 'Check the saved order.')
  return {
    id,
    device,
    action: { type: 'returnOffline' as const, shift: action.offline.shift, total: action.offline.total }
  }
}
export function cashConflict(s: Store, entry: CashEntry) {
  const a = entry.action
  if (!s.shifts.some(x => x.id === a.offline?.shift && !x.closed))
    return 'The original shift is closed. Review the drawer with the owner.'
  const needed = new Map<string, number>()
  for (const line of a.basket.lines) {
    if (line.id === 'custom') continue
    const item = s.items.find(x => x.id === line.id)
    if (!item || item.archived || item.recall)
      return line.name + ' is no longer available. Ask the owner to check the catalogue.'
    const count = (needed.get(item.id) ?? 0) + line.qty
    needed.set(item.id, count)
    if (item.stock < count) return item.name + ' · ' + count + ' needed, ' + item.stock + ' in shared stock.'
    if (
      item.price + (line.options ?? []).reduce((sum, x) => sum + x.price, 0) !==
        line.price + (line.unitDiscount || 0) ||
      line.tax !== item.tax
    )
      return item.name + ' changed. Ask the owner to check its price and tax.'
  }
  return 'Check the original shift, tax and order with the owner.'
}
