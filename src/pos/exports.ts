import { journal } from './journal'
import { periodSales } from './reports'
import type { Store } from './store'

export type ExportContext = { owner: string; network: string; demo: boolean }
export const layouts = ['Journal', 'By account name', 'Signed amounts', 'Nominal codes'] as const
export type Layout = (typeof layouts)[number]
type Range = ReturnType<typeof periodSales>
export function accountingExport(s: Store, range: Range, ctx: ExportContext) {
  if (!range.valid) throw Error('Check the reporting dates.')
  const { start, end, inRange, sales } = range
  const book = journal(s, inRange)
  const events = (s.books ?? []).filter(e => inRange(e.at))
  const ids = new Set(events.flatMap(e => ('sale' in e ? [e.sale] : [])))
  const scope = [ctx.demo ? 'practice' : ctx.network, ctx.owner].join('/')
  const day = s.config.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  return {
    version: 1,
    ...ctx,
    scope,
    start,
    end,
    zone: day,
    currency: s.config.currency,
    closedThrough: s.closedThrough,
    ...book,
    entries: book.entries.map(e => ({ ...e, key: scope + '/' + e.key })),
    sales: sales.map(({ config: { logo, ...config }, ...sale }) => ({ ...sale, config })),
    linkedOrders: s.sales
      .filter(x => ids.has(x.id) && !inRange(x.postedAt ?? x.at))
      .map(({ config: { logo, ...config }, ...sale }) => ({ ...sale, config })),
    events,
    movements: s.movements?.filter(e => inRange(e.at)) ?? [],
    closedShifts: s.shifts.filter(x => x.closed && inRange(x.closed)),
    audit: s.audit
      .filter(e => inRange(e.at))
      .map(e => ({ ...e, detail: e.detail.startsWith('settings ') ? 'settings changed' : e.detail }))
  }
}
export type AccountingExport = ReturnType<typeof accountingExport>
export function journalRows(data: AccountingExport, format: Layout = 'Journal'): unknown[][] {
  const { entries, currency } = data
  const byId = orders(data)
  const label = (v: number) => (v ? (v / 100).toFixed(2) : '')
  if (format !== 'Journal' && entries.some(e => !e.code)) throw Error('Map the accounts used in this period first.')
  switch (format) {
    case 'By account name':
      return [
        ['*JournalNo', '*JournalDate', '*Currency', 'Memo', '*AccountName', 'Debits', 'Credits', 'Description'],
        ...entries.map(e => [e.key, e.day, currency, e.source, e.name, label(e.debit), label(e.credit), e.reference])
      ]
    case 'Signed amounts':
      return [
        ['Narration', 'Date', 'Description', 'AccountCode', 'TaxRate', 'Amount'],
        ...entries.map(e => [e.key, e.day, e.source, e.code, 'No Tax', (e.debit - e.credit) / 100])
      ]
    case 'Nominal codes':
      return [
        ['Type', 'Nominal A/C Ref', 'Date', 'Reference', 'Details', 'Net Amount', 'Tax Code', 'Tax Amount'],
        ...entries.map(e => [
          e.debit ? 'JD' : 'JC',
          e.code,
          e.day,
          e.key,
          e.source,
          label(e.debit || e.credit),
          '',
          '0.00'
        ])
      ]
    default:
      return [
        [
          'order',
          'invoice',
          'transaction',
          'time',
          'operator',
          'shift',
          'account',
          'debit minor',
          'credit minor',
          'currency',
          'date',
          'entry',
          'source',
          'document',
          'code',
          'name',
          'reference',
          'from',
          'to',
          'zone',
          'practice'
        ],
        ...entries.map(e => {
          const sale = e.order ? byId.get(e.order) : undefined
          return [
            e.order,
            sale?.invoice,
            sale?.txid,
            e.time,
            e.operator,
            e.shift,
            e.account,
            e.debit,
            e.credit,
            currency,
            e.day,
            e.key,
            e.source,
            e.document,
            e.code,
            e.name,
            e.reference,
            data.start,
            data.end,
            data.zone,
            data.demo
          ]
        })
      ]
  }
}
function orders(data: AccountingExport) {
  return new Map([...data.sales, ...data.linkedOrders].map(x => [x.id, x]))
}
export function lineRows(data: AccountingExport) {
  return [
    [
      'scope',
      'order',
      'document',
      'date',
      'line',
      'item',
      'name',
      'sold quantity',
      'unit minor',
      'tax code',
      'rate bps',
      'net minor',
      'tax minor',
      'total minor',
      'currency',
      'reference'
    ],
    ...data.details.map(x => [
      data.scope,
      x.order,
      x.document,
      x.day,
      x.line + 1,
      x.sku,
      x.name,
      x.quantity,
      x.unitPrice,
      x.code,
      x.rate,
      x.net,
      x.tax,
      x.net + x.tax,
      data.currency,
      x.reference
    ])
  ]
}
export function taxRows(data: AccountingExport) {
  return [
    [
      'period',
      'currency',
      'rate bps',
      'net minor',
      'tax minor',
      'code',
      'jurisdiction',
      'registration',
      'gross minor',
      'from',
      'to',
      'zone',
      'scope'
    ],
    ...data.bands.map(b => [
      data.start + ' / ' + data.end,
      data.currency,
      b.rate,
      b.net,
      b.tax,
      b.code,
      b.jurisdiction,
      b.registration,
      b.net + b.tax,
      data.start,
      data.end,
      data.zone,
      data.scope
    ])
  ]
}
// Let negative numeric amounts through while protecting text opened by spreadsheets.
export function encodeCSV(rows: unknown[][]) {
  return rows
    .map(row =>
      row
        .map(v => {
          const value = typeof v === 'string' ? v.replace(/^(\s*[=+@-])/, "'$1") : String(v ?? '')
          return '"' + value.replaceAll('"', '""') + '"'
        })
        .join(',')
    )
    .join('\r\n')
}

// A connector can upsert each group independently, even when two export windows overlap.
// Only pass journal lines to the destination. Billing details stay in the local archive.
export function postingGroups(data: AccountingExport) {
  const grouped = new Map<string, AccountingExport['entries']>()
  for (const entry of data.entries) {
    const group = grouped.get(entry.key) ?? []
    group.push(entry)
    grouped.set(entry.key, group)
  }
  return [...grouped]
    .map(([key, lines]) => {
      if (lines.reduce((sum, e) => sum + e.debit - e.credit, 0) !== 0) throw Error('Unbalanced journal entry')
      return { key, currency: data.currency, day: lines[0].day, lines }
    })
    .sort((a, b) => a.day.localeCompare(b.day))
}
