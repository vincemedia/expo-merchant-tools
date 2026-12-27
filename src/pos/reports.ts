import { taxBands, type Sale, type Store } from './store'

export function validDay(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  )
}
function offset(day: string, n: number) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10)
}
export function calendar(zone?: string) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23'
  })
  return (at: number) => {
    const d = Object.fromEntries(format.formatToParts(at).map(x => [x.type, x.value]))
    return { day: [d.year, d.month, d.day].join('-'), hour: Number(d.hour) }
  }
}
export function periodSales(s: Store, period: string, from: string, to: string, now = Date.now()) {
  const local = calendar(s.config.zone),
    today = local(now).day
  const end = period === 'Custom' ? to : today
  const start =
    period === 'Custom'
      ? from
      : period === 'All sales'
        ? '0001-01-01'
        : period === 'This month'
          ? today.slice(0, 8) + '01'
          : offset(today, period === 'Last 7 days' ? -6 : period === 'Last 30 days' ? -29 : 0)
  const valid = validDay(start) && validDay(end) && start <= end
  const inRange = (at: number) => {
    const day = local(at).day
    return valid && day >= start && day <= end
  }
  const sales = s.sales.filter(x => x.paid && inRange(x.at))
  const prevStart =
    valid && period !== 'All sales' ? offset(start, -1 - (Date.parse(end) - Date.parse(start)) / 86400000) : undefined
  let previous = 0
  if (prevStart)
    for (const x of s.sales) {
      const d = local(x.at).day
      if (x.paid && d >= prevStart && d < start) previous += x.total
    }
  return { sales, valid, inRange, start, end, previous: prevStart ? previous : undefined }
}
export function taxSummary(sales: Sale[]) {
  const rates = new Map<number, { rate: number; tax: number; net: number }>()
  for (const sale of sales)
    for (const b of taxBands(sale, sale.config)) {
      const row = rates.get(b.rate) || { rate: b.rate, tax: 0, net: 0 }
      row.tax += b.tax
      row.net += b.net
      rates.set(b.rate, row)
    }
  return [...rates.values()]
}
export function insights(s: Store, range: ReturnType<typeof periodSales>) {
  const hours = Array<number>(24).fill(0),
    local = calendar(s.config.zone)
  const staff = new Map<string, { count: number; total: number }>()
  const units = new Map<string, number>()
  let count = 0,
    discount = 0,
    rewards = 0
  for (const x of range.sales) {
    hours[local(x.at).hour] += x.total
    const employee = staff.get(x.user) || { count: 0, total: 0 }
    employee.count++
    employee.total += x.total
    staff.set(x.user, employee)
    if (x.id.startsWith('reward-')) rewards++
    else discount += x.discount
    for (const l of x.lines) {
      count += l.qty
      units.set(l.id, (units.get(l.id) || 0) + l.qty)
    }
  }
  const products = s.items.map(item => ({ ...item, qty: units.get(item.id) || 0 })).sort((a, b) => b.qty - a.qty)
  const voids = s.audit.filter(x => range.inRange(x.at) && /^(void|cancel)\b/.test(x.detail)).length
  return { hours, products, staff, count, discount, rewards, voids }
}
