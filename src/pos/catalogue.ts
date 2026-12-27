import { check, parseAmount, type Item } from './store'
import { catalogueCode, sameBarcode } from './passport'
export function catalogueCSV(text: string, existing: Item[], newId: () => string) {
  const rows: string[][] = []
  let row: string[] = [],
    field = '',
    quoted = false
  const raw = text.replace(/^\uFEFF/, '').trim() + '\n'
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i]
    if (c === '"') {
      if (quoted && raw[i + 1] === '"') {
        field += '"'
        i++
      } else {
        check(quoted || !field, 'Unexpected quote in CSV')
        quoted = !quoted
      }
    } else if (!quoted && (c === ',' || c === '\n')) {
      row.push(field.trim())
      field = ''
      if (c === '\n') {
        rows.push(row)
        row = []
      }
    } else if (c !== '\r') field += c
  }
  check(
    !quoted && rows.shift()?.join(',').toLowerCase() === 'name,category,price,stock,barcode',
    'Use columns name,category,price,stock,barcode'
  )
  check(rows.length > 0 && rows.length <= 100, 'Import 1 to 100 products at a time')
  const items: Item[] = []
  for (const cells of rows) {
    const [name, category, value, count, code] = cells
    check(
      cells.length === 5 && name && name.length <= 80 && category && category.length <= 80 && /^\d{1,8}$/.test(count),
      'Check row ' + (items.length + 2)
    )
    const price = parseAmount(value),
      barcode = catalogueCode(code)
    check(
      price > 0 && barcode.length <= 64 && ![...items, ...existing].some(i => sameBarcode(i.barcode, barcode)),
      'Check the price and barcode for ' + name
    )
    items.push({ name, category, price, stock: Number(count), barcode, id: newId() })
  }
  return items
}
export function suggestions(
  items: Item[],
  history: { paid: boolean; lines: { id: string; qty: number }[] }[],
  mode: string
) {
  const counts = new Map<string, number>()
  for (const sale of history)
    if (sale.paid) for (const l of sale.lines) counts.set(l.id, (counts.get(l.id) || 0) + l.qty)
  if (mode === 'Recent')
    return Array.from(counts.keys())
      .map(id => items.find(i => i.id === id))
      .filter((i): i is Item => !!i)
      .slice(0, 12)
  if (mode === 'Popular')
    return items
      .filter(i => counts.has(i.id))
      .sort((a, b) => counts.get(b.id)! - counts.get(a.id)!)
      .slice(0, 12)
  return [...items].sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity))
}

export type ExtraDraft = { name: string; price: string }
export function withExtra(item: Item, draft: ExtraDraft) {
  const name = draft.name.trim(),
    price = draft.price.trim(),
    options = item.options || []
  if (!name && !price) return item
  check(name && price, 'Fill in the extra name and price, or clear both fields.')
  check(options.length < 12, 'A product can have up to 12 extras.')
  check(
    name.length <= 80 && !options.some(o => o.name.toLowerCase() === name.toLowerCase()),
    'Choose a unique, shorter name.'
  )
  return { ...item, options: [...options, { name, price: parseAmount(price) }] }
}
