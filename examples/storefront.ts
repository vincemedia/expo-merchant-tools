import { createMerchant, type CheckoutOrder } from '../packages/payments'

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
