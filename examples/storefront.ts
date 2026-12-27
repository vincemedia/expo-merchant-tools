import { createMerchant, type Order, type Payment, type CheckoutOrder } from '../packages/payments'

// Call inside the shop's existing authenticated cart route. Use a stable order
// reference across retries, even when saving the checkout or replying fails.
export async function beginCheckout(
  req: Request,
  shopOrigin: string,
  readCart: () => Promise<CheckoutOrder>,
  save: (order: string, paymentId: string) => Promise<void>
) {
  if (req.method !== 'POST' || req.headers.get('origin') !== shopOrigin || req.headers.get('x-mt-checkout') !== '1')
    return new Response(null, { status: 403 })
  const merchant = createMerchant({ url: process.env.STORE_URL!, token: process.env.POS_API_TOKEN! })
  const order = await readCart()
  const { payment, url } = await merchant.createCheckout(order)
  await save(order.externalOrderId, payment.id)
  return Response.json({ url }, { headers: { 'Cache-Control': 'private, no-store' } })
}

// Call from merchant.on('payment.accepted', ...) after handleWebhook authenticates
// the raw request. Load expected from the saved order, never from the webhook.
export async function acceptHostedOrder(
  merchant: Pick<ReturnType<typeof createMerchant>, 'getPayment'>,
  event: Payment,
  expected: Order & { paymentId: string; network: Payment['network'] },
  markPaidOnce: (paymentId: string, txid: string) => Promise<void>
) {
  if (event.id !== expected.paymentId || event.status !== 'accepted' || event.mode !== 'hosted')
    throw Error('Unexpected checkout')
  const current = await merchant.getPayment(expected.paymentId)
  if (
    current.id !== expected.paymentId ||
    current.status !== 'accepted' ||
    current.mode !== 'hosted' ||
    current.locationId !== expected.locationId ||
    current.externalOrderId !== expected.externalOrderId ||
    current.currency !== expected.currency ||
    current.amount !== expected.amount ||
    current.network !== expected.network ||
    !current.receipt ||
    !current.txid ||
    current.txid !== event.txid
  )
    throw Error('Reconcile this checkout before releasing the order')
  // Atomically mark the order paid and enqueue fulfilment, unique by payment ID.
  await markPaidOnce(current.id, current.txid)
}
