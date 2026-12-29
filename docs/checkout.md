# Connect your checkout

## Sell online

Your shop calculates prices and tax, owns stock and issues the receipt. The hosted service can accept a payment while every till is closed. Customers open the payment link in their own BRC-100 wallet and approve the amount. The merchant has no customer wallets to register.

**WooCommerce.** Run `npm run woo:pack` with Docker and `zip` installed. Upload `dist/merchant-tools-bsv.zip` in WordPress. Follow the [configuration and migration guide](woocommerce.md) to connect the store, enable the payment method and set up signed notifications. The guide includes the review of the upstream gateway.

**Custom shop.** Complete [hosted checkout setup](commerce.md) first. Serve the script from your checkout origin and put the button on the cart page.

```html
<script defer src="https://pay.example.com/pay-button.js"></script>
<pay-with-bsv endpoint="/checkout/bsv"></pay-with-bsv>
```

Implement `/checkout/bsv` on your **shop backend** with [beginCheckout](../examples/storefront.ts). The button sends no price. Load the signed-in customer’s cart, calculate its total and call the [Node client](getting-started.md#reuse-one-part-of-the-starter). For this EUR example, set `STORE_URL` to your checkout origin and `POS_API_TOKEN` to the location token for `web` on your shop backend.

```ts
import { createMerchant } from '@merchant-tools/payments'

const merchant = createMerchant({
  url: process.env.STORE_URL!,
  token: process.env.POS_API_TOKEN!,
  webhookSecret: process.env.WEBHOOK_SECRET
})

const { payment, url } = await merchant.createCheckout({
  locationId: 'web',
  externalOrderId: 'order-1042',
  amount: 1080, // €10.80 in minor units
  currency: 'EUR'
})
// Save payment.id against order-1042, then return { url } to the button.
```

**When to ship.** Keep the checkout URL private. A browser redirect only tells you the buyer returned. Authenticate the raw webhook using `merchant.handleWebhook` with a configured `webhookSecret`. In the accepted-event handler, [read the payment back and match it to the saved order](../examples/storefront.ts). Record payment and queue fulfilment atomically, once per payment ID.

| What happened | What to do |
| --- | --- |
| Creation timed out | Repeat `createCheckout` with the same location, order ID and terms. Changed terms return HTTP 409. |
| An unused quote expired | Repeat creation for that order. Give the buyer the new link. Renewing the invoice invalidates the previous link. |
| The customer approved but the order is pending | Call `merchant.refreshCheckout(payment.id)`. Keep the order on hold until verified. Do not collect again. |
| The same accepted event arrived twice | Acknowledge the duplicate without shipping or posting revenue again. |

### Merchant dashboard

Open `/dashboard.html` at your store origin and connect the owner’s BRC-100 wallet on the store network. [The dashboard](commerce.md#merchant-dashboard) shows seven UTC days of accepted payments and matched net proceeds. Search hosted, terminal and integrated payments by order, location or transaction ID. Standalone sales and cash remain in the till reports.

For [hosted returns](commerce.md#owner-approved-returns), the owner can sign a full or partial refund decision. Complete the reimbursement and credit note in the original system.

## Connect an existing POS

[Follow the setup guide](integrations.md#bring-up-one-location) · [OpenAPI v1](openapi.yaml) · [POS example](../examples/pos.ts) · [Webhook receiver](../examples/webhook.ts) · [Reconciliation job](../examples/reconcile.ts)

Choose **Integrated checkout** when a cashier should collect an order created in another register. [Set up one EUR location](integrations.md#bring-up-one-location), install the [Node client](getting-started.md#reuse-one-part-of-the-starter) and make the call from your POS backend. Set `STORE_URL` to the store origin and `POS_API_TOKEN` to the token for `amsterdam-01`. Keep credentials off the till and out of the browser.

```ts
import { createMerchant } from '@merchant-tools/payments'

const merchant = createMerchant({
  url: process.env.STORE_URL!,
  token: process.env.POS_API_TOKEN!,
  webhookSecret: process.env.WEBHOOK_SECRET
})

const payment = await merchant.createPayment({
  externalOrderId: 'ORDER-1042',
  amount: 1080,
  currency: 'EUR',
  locationId: 'amsterdam-01'
})
console.log(payment.id, payment.status)
```

The request starts as `requested`. The `amsterdam-01` till shows €10.80. Check the order number and tap **Request BSV**. The customer scans the private payment link and authorises payment in their BRC-100 wallet. If scanning fails, share the same link privately. The [two-way fallback](integrations.md#wallet-compatibility) requires a wallet that supports signed invoice QRs. Only the store's verified `accepted` state should trigger fulfilment.

- **Recover after a timeout.** Repeat the same request, call `merchant.getPayment(payment.id)`, or use `merchant.recover('amsterdam-01', 'ORDER-1042')`. Conflicting details for the same order return 409.
- **Receive results.** Register `merchant.on('payment.accepted', handler)` and pass the raw signed HTTP body to `merchant.handleWebhook`. The example receiver checks the stored order before posting once. Schedule `npm run pos:dispatch` on a trusted host. The database outbox records retries and supports [manual replay](integrations.md#webhooks).
- **Add locations.** Issue separate location credentials, assign approved till identities and filter reconciliation by location. Locations share the shop's products, stock, currency and staff. [Configuration and isolation](integrations.md#server-configuration) explain when to run separate deployments.
- **Keep external books clean.** External and terminal tenders appear in payment history and the reconciliation API. They skip stock changes, shop tax, receipt numbering and standalone revenue posting. Optional `productIds` preserve references to the original order.
