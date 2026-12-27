import type { Basket, Settings } from './store'
export function taxBands(b: Basket, c: Settings) {
  const sums = new Map<number, number>()
  for (const l of b.lines) {
    const rate = b.payment ? 0 : (l.tax ?? c.tax)
    sums.set(rate, (sums.get(rate) || 0) + l.price * l.qty)
  }
  const gross = [...sums.values()].reduce((a, v) => a + v, 0)
  if (gross > 100000000 || b.discount > gross) throw Error('Check the basket value and discount')
  // Cumulative proportional allocation puts every discount cent in exactly one band.
  let running = 0,
    allocated = 0
  return [...sums]
    .sort(([a], [b]) => a - b)
    .map(([rate, sum]) => {
      running += sum
      const through = gross
        ? Number((2n * BigInt(b.discount) * BigInt(running) + BigInt(gross)) / (2n * BigInt(gross)))
        : 0
      const taxable = sum - (through - allocated)
      allocated = through
      const tax = Math.round((taxable * rate) / (10000 + (c.included ? rate : 0)))
      return { rate, net: taxable - (c.included ? tax : 0), tax, gross: sum }
    })
}
export function tipTax(b: Basket, c: Settings) {
  return c.tipRate ? Math.round((b.tip * c.tipRate) / (10000 + c.tipRate)) : 0
}
export function totals(b: Basket, c: Settings) {
  const bands = taxBands(b, c)
  const tax = bands.reduce((a, v) => a + v.tax, 0),
    gross = bands.reduce((a, v) => a + v.gross, 0)
  const total = gross - b.discount + (c.included ? 0 : tax) + b.tip
  if (total > 100000000) throw Error('Amount over limit')
  return { gross, tax: tax + tipTax(b, c), total, subtotal: total - tax - b.tip }
}
