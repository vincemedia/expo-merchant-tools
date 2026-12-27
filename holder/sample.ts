import type { Dashboard, DashboardPayment } from '../server/dashboard'
import type { Refund } from '../packages/payments'
import type { Filter } from './owner'
export function demoOwner() {
  const at = Date.now(),
    today = Math.floor(at / 86400000)
  const payments: DashboardPayment[] = Array.from({ length: 42 }, (_, i) => {
    const amount = [1080, 350, 1940, 870, 1220, 680, 490][(i * 3) % 7]
    const paid = i % 9 !== 1 && i % 13 !== 3
    const updatedAt = at - i * 3600000 * 4
    const id = 'demo-' + (1042 - i)
    return {
      id,
      externalOrderId: 'ORDER-' + (1042 - i),
      locationId: i % 3 ? 'web' : 'cafe',
      mode: i % 3 ? 'hosted' : 'terminal',
      currency: 'EUR',
      amount,
      updatedAt,
      status: paid ? 'accepted' : i % 9 === 1 ? 'pending' : 'cancelled',
      ...(paid && { txid: 'sample-' + id, sats: amount * 20000 }),
      ...(paid &&
        i % 4 !== 0 && {
          settlement: {
            txid: 'sample-' + id,
            paymentId: id,
            gross: amount,
            net: amount - 12,
            fee: 12,
            reference: 'demo-' + i,
            currency: 'EUR',
            at: updatedAt,
            sats: amount * 20000
          }
        })
    }
  })
  const seed = payments[2]
  const refunds: Refund[] = [
    {
      id: 'sample-return',
      paymentId: seed.id,
      externalOrderId: seed.externalOrderId,
      externalRefundId: 'R1',
      locationId: seed.locationId,
      status: 'requested',
      amount: 250,
      currency: 'EUR',
      txid: seed.txid!,
      reason: 'One item returned',
      createdAt: at
    }
  ]
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = today - 6 + i,
      rows = payments.filter(p => Math.floor(p.updatedAt / 86400000) === day && p.status === 'accepted')
    return {
      day,
      gross: rows.reduce((n, r) => n + r.amount, 0),
      count: rows.length,
      net: rows.reduce((n, r) => n + (r.settlement?.net || 0), 0)
    }
  })
  return {
    async report(q: Filter): Promise<Dashboard> {
      const rows = payments.filter(
        p =>
          (!q.status || p.status === q.status) &&
          [p.externalOrderId, p.locationId, p.id, p.txid].join(' ').toLowerCase().includes(q.search.toLowerCase())
      )
      return {
        at,
        network: 'test',
        currency: 'EUR',
        name: 'Practice café',
        payments: rows.slice(q.page * 20, q.page * 20 + 20),
        more: rows.length > (q.page + 1) * 20,
        days,
        refunds: [...refunds],
        moreRefunds: false
      }
    },
    async decide(refund: Refund, status: 'approved' | 'declined') {
      const result = { ...refund, status }
      refunds[0] = result
      return result
    }
  }
}
