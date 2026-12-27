import { apply, check, type Store, type Action } from './store'
export type CashEntry = { id: string; device: string; at: number; action: Extract<Action, { type: 'checkout' }> }
export function stageCash(s: Store, owner: string, user: string, queue: CashEntry[], entry: CashEntry) {
  check(queue.length < 100, 'Sync this till before recording more cash.')
  const a = entry.action
  check(
    a.tender === 'Cash' && a.cash > 0 && !a.basket.tab && !a.basket.lines.some(l => l.passport),
    'Offline sales require cash and unreserved items.'
  )
  let state = s
  for (const cmd of [...queue, entry]) {
    if (state.sales.some(x => x.id === cmd.id)) continue
    state = apply(state, owner, user, cmd, cmd.at)
  }
  return state.sales.find(x => x.id === entry.id)!
}
