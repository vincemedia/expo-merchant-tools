import { rewardChoices, check, type Action, type Store } from '../store'

// Retrying a handover must use the same receipt ID even after the app restarts.
export function rewardOrder(s: Store, fulfil: { txid: string; reward: string }) {
  const item = s.items.find(i => i.id === fulfil.reward)
  check(item, 'Check product')
  const action: Action = {
    type: 'checkout',
    basket: {
      lines: [{ id: item.id, name: item.name, tax: item.tax, price: item.price, qty: 1, options: rewardChoices(item) }],
      discount: item.price,
      tip: 0
    },
    tender: 'Cash',
    cash: 0
  }
  return { action, id: 'reward-' + fulfil.txid, name: item.name }
}
