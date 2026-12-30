import { accountingExport, journalRows, taxRows, lineRows, type ExportContext } from '../exports'
import { calendar } from '../calendar'
import { observedAt, reconcileWallet, tillReceipts, type Recorded } from '../receiving'
import { periodSales } from '../reports'
import { check, type Store } from '../store'
import type { Refund } from '../../../packages/payments'
import { convert, dates, type HistoricalRates, type Period, type Preferences } from './rates'

export const filters = ['All activity', 'Incoming', 'Outgoing', 'Sales', 'Other deposits', 'Needs review'] as const
export type Filter = (typeof filters)[number]
export type Snapshot = {
  rows: ReturnType<typeof reconcileWallet>
  balance?: { sats: number; at: number }
  refunds: Refund[]
  scope: 'Gateway' | 'Till only' | 'Practice'
}
export function localSnapshot(s: Store, demo: boolean): Snapshot {
  const receipts = tillReceipts(s, demo)
  return {
    scope: demo ? 'Practice' : 'Till only',
    refunds: [],
    rows: reconcileWallet(
      demo ? receipts.map(r => ({ txid: r.txid, sats: r.sats, at: r.at, status: 'completed', outgoing: false })) : [],
      receipts
    )
  }
}
export function iso(at?: number) {
  return at === undefined ? '' : new Date(at).toISOString()
}
export function bsv(sats: number) {
  return (sats / 1e8).toFixed(8)
}
type Input = ExportContext & {
  period: Period
  from?: string
  to?: string
  prefs: Preferences
  rates: HistoricalRates
  now: number
}
type Adjustment = {
  id: string
  at: number
  kind: string
  reference: string
  amount: number
  currency: string
  status: string
  txid?: string
  sale?: string
}
type Conversion = {
  txid?: string
  sale?: string
  at: number
  channel: string
  reference: string
  sats: number
  basis: number
  currency: string
  gross: number
  fee: number
  net: number
  gain: number
}
function related(s: Store, snapshot: Snapshot) {
  const sales = new Map(s.sales.map(x => [x.id, x]))
  const adjustments: Adjustment[] = [],
    conversions: Conversion[] = []
  for (const r of s.requests)
    if (r.sale)
      adjustments.push({
        id: r.id,
        at: r.at,
        kind: 'Refund request',
        reference: r.sale,
        sale: r.sale,
        amount: r.amount,
        currency: sales.get(r.sale)?.config.currency ?? s.config.currency,
        status: r.status || 'Requested',
        txid: sales.get(r.sale)?.txid
      })
  for (const r of snapshot.refunds)
    adjustments.push({
      id: r.id,
      at: r.createdAt,
      kind: 'External refund request',
      reference: r.externalRefundId,
      amount: r.amount,
      currency: r.currency,
      status: r.status,
      txid: r.txid
    })
  for (const e of s.books ?? []) {
    if (e.type === 'credit')
      adjustments.push({
        id: e.id,
        at: e.at,
        kind: 'Credit note',
        reference: e.number || e.reference,
        sale: e.sale,
        amount: e.amount,
        currency: s.config.currency,
        status: e.method,
        txid: sales.get(e.sale)?.txid
      })
    if (e.type === 'disposal')
      conversions.push({
        sale: e.sale,
        txid: sales.get(e.sale)?.txid,
        at: e.at,
        channel: 'standalone',
        reference: e.reference,
        currency: s.config.currency,
        basis: e.basis,
        sats: e.sats,
        gross: e.proceeds,
        fee: e.fee,
        net: e.proceeds - e.fee,
        gain: e.proceeds - e.fee - e.basis
      })
  }
  for (const { receipt: r } of snapshot.rows) {
    const e = r?.settlement
    if (!e || !r) continue
    check(
      r.amount !== undefined &&
        r.paymentId === e.paymentId &&
        r.channel !== 'standalone' &&
        e.txid === r.txid &&
        r.sats === e.sats &&
        r.currency === e.currency &&
        e.gross - e.fee === e.net &&
        e.at >= r.at,
      'Check the conversion record.'
    )
    conversions.push({
      txid: r.txid,
      at: e.at,
      channel: r.channel!,
      reference: e.reference,
      currency: e.currency,
      basis: r.amount,
      sats: e.sats,
      gross: e.gross,
      fee: e.fee,
      net: e.net,
      gain: e.net - r.amount
    })
  }
  return { adjustments, conversions }
}
function group<T extends { txid?: string }>(items: T[]) {
  const byId = new Map<string, T[]>()
  for (const x of items)
    if (x.txid) {
      const list = byId.get(x.txid) ?? []
      list.push(x)
      byId.set(x.txid, list)
    }
  return byId
}
export function report(s: Store, snapshot: Snapshot, options: Input) {
  const { prefs, rates, owner, network, demo, period, now } = options
  const local = calendar(s.config.zone),
    today = local(now).day
  const [start, end] = dates(today, period, prefs, options.from, options.to)
  const range = periodSales(s, period === 'All time' ? 'All sales' : 'Custom', start, end, now)
  const inPeriod = (item: { at: number }) => range.inRange(item.at)
  const data = accountingExport(s, range, { owner, network, demo })
  const { adjustments, conversions } = related(s, snapshot)
  const invoices = new Map(s.books?.flatMap(e => (e.type === 'invoice' ? [[e.sale, e.number] as const] : [])))
  const credits = group(adjustments),
    settled = group(conversions)
  const base = {
    name: s.config.name,
    owner,
    network,
    demo,
    zone: data.zone,
    start,
    end,
    period,
    prefs,
    generated: iso(now),
    scope: snapshot.scope
  }
  let before = 0,
    through = 0,
    total = 0
  let complete = !!snapshot.balance
  const undated: string[] = []
  const rows = snapshot.rows
    .flatMap(({ wallet: w, receipt, txid, issue }) => {
      const at = w?.at ?? receipt?.at
      const day = at ? local(at).day : undefined
      const movement = w ? (w.outgoing ? -1 : 1) * Math.abs(w.sats) : undefined
      const booked = !!w && ['completed', 'unproven'].includes(w.status)
      if (w) {
        if (!booked || !w.at || w.at > (snapshot.balance?.at ?? now)) complete = false
        total += movement!
        if (day && day < start) before += movement!
        if (day && day <= end) through += movement!
      }
      if (!day) undated.push(txid)
      if (day ? day < start || day > end : period !== 'All time') return []
      const matched = issue === 'Matched' || (snapshot.scope === 'Till only' && !!receipt)
      const original = matched && receipt?.amount !== undefined && receipt.currency === prefs.currency
      const rate = !original && day ? rates(day, prefs.currency) : undefined
      const value = original
        ? receipt!.amount
        : rate && movement !== undefined
          ? convert(movement, rate.rateMinor)
          : undefined
      const method = original ? 'Original payment' : value !== undefined ? 'Daily estimate' : 'Unavailable'
      const { settlement: _, ...payment } = receipt ?? {}
      return [
        {
          txid,
          at,
          day,
          taxInvoice: invoices.get(receipt?.saleId ?? ''),
          walletAt: w?.at,
          paidAt: receipt?.at,
          issue: snapshot.scope === 'Till only' ? 'Wallet not checked' : issue,
          status: w?.status,
          direction: w ? (w.outgoing ? 'Out' : 'In') : 'Unverified',
          movement,
          booked,
          fee: w?.fee,
          receipt: receipt ? (payment as Omit<Recorded, 'settlement'>) : undefined,
          quoteAt: observedAt(receipt?.source),
          value,
          method,
          rate: original ? receipt?.rate : rate?.rateMinor,
          source: original ? receipt?.source : rate?.source,
          rateAt: original ? iso(observedAt(receipt?.source)) : rate?.at,
          adjustments: credits.get(txid) ?? [],
          conversions: settled.get(txid) ?? []
        }
      ]
    })
    .sort((a, b) => (b.at ?? 0) - (a.at ?? 0) || a.txid.localeCompare(b.txid))
  complete =
    complete &&
    total === snapshot.balance?.sats &&
    before >= 0 &&
    through >= 0 &&
    [before, through, total].every(Number.isSafeInteger)
  const closingRate = complete ? rates(end, prefs.currency) : undefined
  const balances = {
    observed: snapshot.balance,
    opening: complete ? before : undefined,
    closing: complete ? through : undefined,
    closingRate,
    closingEstimate: closingRate ? convert(through, closingRate.rateMinor) : undefined,
    reason: complete
      ? undefined
      : snapshot.scope !== 'Gateway'
        ? 'No signed gateway balance'
        : 'Cannot tie dated, booked movements to the signed balance'
  }
  const sales = data.sales.map(x => ({
    id: x.id,
    receipt: x.receiptNo,
    at: x.postedAt ?? x.at,
    tender: x.tender,
    total: x.total,
    cash: x.cash,
    currency: x.config.currency,
    txid: x.txid
  }))
  const external = snapshot.rows.flatMap(({ receipt: r }) =>
    r && r.channel !== 'standalone' && inPeriod(r)
      ? [
          {
            id: r.order || r.reference,
            receipt: r.reference,
            at: r.at,
            tender: 'BSV',
            total: r.amount,
            cash: 0,
            currency: r.currency,
            txid: r.txid,
            channel: r.channel
          }
        ]
      : []
  )
  return {
    base,
    balances,
    rows,
    undated,
    adjustments: adjustments.filter(inPeriod),
    conversions: conversions.filter(inPeriod),
    sales: [...sales.map(x => ({ ...x, channel: 'standalone' })), ...external],
    books: {
      currency: data.currency,
      gross: data.gross,
      credits: data.refunds,
      total: data.total,
      net: data.net,
      tax: data.tax,
      tips: data.tips,
      journal: journalRows(data),
      taxSummary: taxRows(data),
      lines: lineRows(data)
    }
  }
}
export type Report = ReturnType<typeof report>
export type Movement = Report['rows'][number]
export function select(r: Report, filter: Filter) {
  return r.rows.filter(x => {
    switch (filter) {
      case 'Incoming':
        return x.direction === 'In'
      case 'Outgoing':
        return x.direction === 'Out'
      case 'Sales':
        return !!x.receipt
      case 'Other deposits':
        return !x.receipt && x.direction === 'In'
      case 'Needs review':
        return x.issue !== 'Matched' || x.value === undefined || !x.walletAt
      default:
        return true
    }
  })
}
export function totals(rows: Movement[]) {
  let incoming = 0,
    outgoing = 0,
    fees = 0,
    knownFees = 0,
    missing = 0,
    estimates = 0,
    original = 0
  for (const x of rows) {
    if (x.booked && x.movement !== undefined) {
      if (x.movement > 0) incoming += x.movement
      else outgoing -= x.movement
    }
    if (x.fee !== undefined) {
      fees += x.fee
      knownFees++
    }
    if (x.value === undefined) missing++
    else if (x.method === 'Daily estimate') estimates += x.value
    else original += x.value
  }
  return { incoming, outgoing, fees, knownFees, missing, estimates, original }
}
