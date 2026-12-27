import type { Item } from './store'
import { sameBarcode } from './passport'

export const lowStock = 3
export function stockList(items: Item[], search: string) {
  const text = search.trim()
  const matches = items.filter(
    i =>
      [i.name, i.category, i.barcode].join(' ').toLowerCase().includes(text.toLowerCase()) ||
      sameBarcode(i.barcode, text)
  )
  const all = matches.filter(i => !i.archived)
  return {
    Archived: matches.filter(i => i.archived),
    All: all,
    Low: all.filter(i => i.stock > 0 && i.stock <= lowStock),
    Out: all.filter(i => !i.stock)
  }
}
