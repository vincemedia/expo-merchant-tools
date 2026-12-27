import { check, eligible, empty, type Basket, type Item, type Line } from './store'

export function editLine(
  b: Basket,
  index: number,
  next: Line | undefined,
  item?: Item,
  mode: 'replace' | 'split' | 'duplicate' = 'replace'
) {
  const old = b.lines[index]
  check(old, 'This basket changed.')
  const lines = [...b.lines]
  if (!next) lines.splice(index, 1)
  else {
    check(
      old.id === next.id && JSON.stringify(old.passport) === JSON.stringify(next.passport),
      'Check the product label.'
    )
    check(Number.isSafeInteger(next.qty) && next.qty >= 1 && next.qty <= 999, 'Enter 1 to 999 items.')
    check(!old.passport?.serial || (next.qty === 1 && mode === 'replace'), 'Scan each serial number.')
    if (old.id !== 'custom') {
      check(item && item.id === old.id, 'Check the catalogue.')
      eligible(item, next)
    }
    if (mode === 'split') {
      check(old.qty > 1 && next.qty === 1, 'Split one item at a time.')
      lines.splice(index, 1, { ...old, qty: old.qty - 1 }, next)
    } else if (mode === 'duplicate') lines.splice(index + 1, 0, next)
    else lines[index] = next
    const qty = lines.reduce((n, x) => n + (x.id === old.id ? x.qty : 0), 0)
    check(qty <= (item?.stock ?? Infinity), 'Not enough stock. Reduce the quantity.')
  }
  const gross = lines.reduce((n, x) => n + x.qty * x.price, 0)
  check(lines.length <= 200 && gross + b.tip <= 80000000, 'Basket limit reached')
  return lines.length ? { ...b, lines, discount: Math.min(gross, b.discount) } : empty()
}
