export function validDay(date: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().slice(0, 10) === date
  )
}
export function offset(day: string, n: number) {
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
