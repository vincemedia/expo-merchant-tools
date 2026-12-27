import { parseAmount } from './store'

// Keep recommendations in minor units. A round amount is often handed over as notes.
export function cashSuggestions(total: number) {
  if (total <= 0) return []
  const notes = [500, 1000, 2000, 5000, 10000]
  const higher = notes.map(value => (Math.floor(total / value) + 1) * value)
  return [...new Set(higher)].filter(v => v <= 100_000_000).slice(0, 2)
}
export function tenderAmounts(total: number, text: string) {
  const cash = text.trim() ? parseAmount(text) : 0
  return { cash, due: Math.max(total - cash, 0), change: Math.max(cash - total, 0) }
}

// Shortcuts set a fixed amount, so editing the order later cannot silently
// raise an approved discount or tip.
export function adjustmentAmount(gross: number, discount: number, kind: 'Discount' | 'Tip', percent: number) {
  const basis = kind === 'Discount' ? gross : gross - discount
  return Math.round((basis * percent) / 100)
}

// A blank field never acknowledges cash. For a split, both portions must
// be positive so the payment request always matches the chosen method.
export function validTender(total: number, cash: number, cashOnly: boolean, split: boolean) {
  if (cashOnly) return cash >= total
  return cash < total && (split ? cash > 0 : cash === 0)
}
