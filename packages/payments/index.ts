import { createHmac, timingSafeEqual } from 'node:crypto'
export type Order = {
  locationId: string
  externalOrderId: string
  amount: number
  currency: string
  productIds?: string[]
}
export type Payment = Order & {
  registerReference?: string
  id: string
  status: 'requested' | 'pending' | 'accepted' | 'cancelled'
  createdAt: number
  updatedAt: number
  saleId?: string
  invoice?: string
  txid?: string
  sats?: number
  rate?: number
  source?: string
  receipt?: unknown
  network: 'main' | 'test'
  mode: 'integrated' | 'terminal' | 'hosted'
}
export type CheckoutOrder = Order & { successUrl?: string; cancelUrl?: string }
export type Checkout = { payment: Payment; url: string; expires: number }
export type RefundRequest = { paymentId: string; externalRefundId: string; amount: number; reason: string }
export type Refund = RefundRequest & {
  id: string
  status: 'requested' | 'declined' | 'approved'
  currency: string
  txid: string
  locationId: string
  externalOrderId: string
  createdAt: number
  decidedAt?: number
  external?: { provider: string; reference: string; reportedAt: number }
}
export type Change = {
  version: 1
  position: string
  locationId: string
  type:
    | EventName
    | 'request.created'
    | 'request.extended'
    | 'request.cancelled'
    | 'settlement.matched'
    | 'refund.requested'
    | 'refund.approved'
    | 'refund.declined'
    | 'refund.external'
  id: string
  at: number
}
export type EventName = `payment.${Payment['status']}`
export type PaymentEvent = { version: 1; id: string; type: EventName; payment: Payment }
export type Delivery = {
  event: PaymentEvent
  attempts: number
  delivered: string | null
  error: string | null
  history: { at: number; status: number }[]
}
export type Report = {
  payments: Payment[]
  next?: string
  totals: { locationId: string; currency: string; count: number; amount: string; sats: string }[]
}
export function signature(secret: string, time: string, body: string) {
  if (Buffer.byteLength(secret) < 32) throw Error('Use a webhook secret of at least 32 bytes')
  return createHmac('sha256', secret)
    .update(time + '.' + body)
    .digest('hex')
}
export function createMerchant({ url, token, webhookSecret }: { url: string; token: string; webhookSecret?: string }) {
  const base = new URL(url)
  if (
    (base.protocol !== 'https:' &&
      !(base.protocol === 'http:' && ['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname))) ||
    base.username ||
    base.password ||
    token.length < 32
  )
    throw Error('Check store URL and API credentials')
  const listeners = new Map<EventName, (p: Payment, eventId: string) => Promise<void>>()
  async function request<T>(path: string, body?: object): Promise<T> {
    const res = await fetch(new URL('/api/v1/' + path, base), {
      method: body ? 'POST' : 'GET',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    })
    const result = await res.json()
    if (!res.ok) throw Object.assign(Error(result.error || 'Payment API unavailable'), { status: res.status })
    return result as T
  }
  const id = encodeURIComponent
  return {
    changes: (after = '0') =>
      request<{ changes: Change[]; cursor: string; more: boolean }>('changes?after=' + id(after)),
    requestRefund: (refund: RefundRequest) => request<Refund>('refunds', refund),
    reportRefund: (record: { id: string; amount: number; currency: string; provider: string; reference: string }) =>
      request<Refund>('refunds/external', record),
    getRefund: (key: string) => request<Refund & { decision: unknown }>('refunds/' + id(key)),
    createCheckout: (order: CheckoutOrder) => request<Checkout>('checkouts', order),
    refreshCheckout: (id: string) => request<Payment>('checkouts/refresh', { id }),
    createPayment: (order: Order) => request<Payment>('payments', order),
    getPayment: (key: string) => request<Payment>('payments/' + id(key)),
    recover: (locationId: string, externalOrderId: string) =>
      request<Payment>('lookup?' + new URLSearchParams({ locationId, externalOrderId })),
    cancel: (key: string) => request<Payment>('payments/' + id(key) + '/cancel', {}),
    reconcile: (filter: { locationId?: string; after?: string; from?: string; until?: string } = {}) =>
      request<Report>('payments?' + new URLSearchParams(filter)),
    deliveries: (paymentId: string) => request<Delivery[]>('events?paymentId=' + id(paymentId)),
    replay: (eventId: string) => request<{ queued: boolean }>('events/' + id(eventId) + '/replay', {}),
    dispatch: () => request<{ processed: number }>('dispatch', {}),
    on: (name: EventName, fn: (p: Payment, eventId: string) => Promise<void>) => listeners.set(name, fn),
    async handleWebhook(body: string, time: string, mac: string) {
      if (
        !webhookSecret ||
        !/^\d{10}$/.test(time) ||
        Math.abs(Date.now() / 1000 - Number(time)) > 300 ||
        !/^[a-f0-9]{64}$/.test(mac) ||
        !timingSafeEqual(Buffer.from(mac), Buffer.from(signature(webhookSecret, time, body)))
      )
        throw Error('Invalid event signature')
      const event: PaymentEvent = JSON.parse(body)
      if (event.version !== 1 || !event.id || event.type !== 'payment.' + event.payment.status || !event.payment.id)
        throw Error('Unknown payment event')
      await listeners.get(event.type)?.(event.payment, event.id)
      return event.id
    }
  }
}
