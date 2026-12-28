<div align="center">

<img src="assets/merchant-tools.png" width="72" height="72" alt="">

# Merchant Tools

**Add Bitcoin SV payments to the checkout you already have.**

[Try checkout](https://merchant-tools-docs.vercel.app/checkout.html) · [Try the till](https://merchant-tools-docs.vercel.app/till.html) · [Explore the dashboard](https://merchant-tools-docs.vercel.app/dashboard.html) · [Developer playground](https://merchant-tools-docs.vercel.app/playground.html)

[Search the docs](https://merchant-tools-docs.vercel.app/) · [API v1](docs/openapi.yaml) · [Quick start](#quick-start) · [Pilot limits](#trust-model)

</div>

**Run a shop?** [Build your own practice till](https://merchant-tools-docs.vercel.app/customise.html) without writing code. Describe your products to AI or choose a sample, check a practice receipt and [bring your draft into the app](docs/customisation.md). No account or wallet needed for practice.

**Why** — A customer pays €10.80 just as the connection drops. Can the cashier hand over the order? Merchant Tools lets you check the original payment and recover its receipt before anyone tries to pay again.

**What** — An open-source payments API, hosted checkout and mobile point of sale (POS) for iOS and Android phones and tablets. Fork the app or connect your existing software.

**Who it’s for** — Developers, agencies and merchants who want to keep control of their checkout, infrastructure and accounting integrations.

**How** — Send an order ID and amount. The customer approves the invoice in their wallet. The store verifies a signed merchant receipt and checks the transaction on the BSV network. Read the result or receive a signed webhook, then record the payment once.

> **Pilot limits** — Live Bitcoin SV (BSV) requires a [separate receiving gateway](docs/first-payment.md) and a [compatible customer wallet](docs/integrations.md#wallet-compatibility). The public demos run locally in your browser with sample data. They never request a wallet or move funds.

<a href="docs/images/merchant-tools.mp4"><img src="docs/images/merchant-tools.gif" width="100%" alt="A cashier adds three drinks, splits the sale between cash and BSV and awards loyalty points."></a>

[Watch the one-minute walkthrough](docs/images/merchant-tools.mp4) · [Captions](docs/images/merchant-tools.vtt) · [Phone and tablet screenshots](docs/merchant-guide.md#at-the-counter)

[Compare with Shopify](docs/shopify-benchmark.md) · [Measure readiness for a merchant pilot](docs/release-criteria.md)

## Choose a starting point

| Your goal | Start here | Who records the sale? |
| --- | --- | --- |
| Accept BSV in WooCommerce | [Install the classic or Blocks plugin](docs/woocommerce.md) | WooCommerce |
| Add a payment button | [Connect a storefront](docs/checkout.md#sell-online) | Your shop |
| Send orders to a cashier | [Integrate a register](docs/integrations.md) | Your POS |
| Enter the total manually | [Use terminal mode](docs/build-your-own.md#choose-a-till-mode) | Your register |
| Build a branded mobile till | [Fork the Expo app](docs/build-your-own.md) | Merchant Tools |
| Connect proprietary software | [Follow an order into the ledger](docs/proprietary.md) | The system that owns the order |

## Accept a payment

Use the [Node client](docs/getting-started.md#reuse-one-part-of-the-starter) on a trusted backend, or call the [HTTP API](docs/openapi.yaml) from any language. Configure a [store and gateway](docs/first-payment.md) first. Use a location token on the connector and calculate the amount from your saved order.

```ts
import { createMerchant } from '@merchant-tools/payments'

const merchant = createMerchant({
  url: process.env.STORE_URL!,
  token: process.env.POS_API_TOKEN!,
  webhookSecret: process.env.WEBHOOK_SECRET
})

const order = {
  locationId: 'web',
  externalOrderId: 'order-1042',
  amount: 1080, // €10.80 in euro cents
  currency: 'EUR'
}
```

### Sell online

```ts
const { payment, url } = await merchant.createCheckout(order)
```

Save `payment.id` against the order before sending the customer to the private checkout URL. [Embed the button](docs/commerce.md#embed-the-storefront-button) and [verify the result against your cart](examples/storefront.ts). A return to your site alone cannot authorise shipping.

### Connect an existing POS

For a different sale, send the amount to a paired till.

```ts
const counter = createMerchant({
  url: process.env.STORE_URL!, token: process.env.COUNTER_TOKEN!
})
const request = await counter.createPayment({
  ...order, locationId: 'counter', externalOrderId: 'order-1043'
})
```

Set `COUNTER_TOKEN` to the token scoped to `counter`. The cashier selects the order and requests payment. [Set up a location](docs/integrations.md#bring-up-one-location) and [handle the accepted event](examples/webhook.ts). Keep stock, pricing, tax and revenue posting in your POS.

## Quick start

No wallet or test coins required. Use Node.js 22.x (22.13+), npm and Docker.

```sh
git clone https://github.com/vincemedia/expo-merchant-tools.git
cd expo-merchant-tools
npm ci
npm run dev:commerce
```

Open [the local shop](http://127.0.0.1:3377/), choose **Create order** and **Simulate approval**, then look for `accepted`. This exercises the store, PostgreSQL and a simulated gateway using disposable identities. Stop with Ctrl+C to remove the lab database.

### Run the developer sandbox

Run `npm run sandbox` for automated recovery tests. Run `npm run dev:commerce -- --smoke` for hosted payments, signed events, refund decisions and settlement matching. [See the expected results](docs/recovery-lab.md).

| What goes wrong | Safe next step | Try it |
| --- | --- | --- |
| A reply goes missing | Recover the original payment and keep the order on hold until verified. | [Lost reply](https://merchant-tools-docs.vercel.app/playground.html) |
| Two tills claim one order | Check which till holds the reservation. | [Duplicate till test](qa/gateway.ts) |
| An accepted event arrives twice | Post the tender once using the payment ID. | [Receiver example](examples/webhook.ts) |
| Network evidence conflicts | Pause fulfilment and investigate. | [Verification policy](docs/trust.md) |

## Operate a shop

### Run the mobile app

[Build the native development app](docs/build-your-own.md#run-the-mobile-app) and choose **Open demo café**. Practise a shift with no server. When ready, choose **Set up my shop** to start with an empty catalogue. [Merchant guide](docs/merchant-guide.md)

Already have a register? [Take BSV alongside it](docs/merchant-guide.md#take-bsv-alongside-an-existing-register). Scan the [owner setup QR](docs/first-payment.md#owner-setup-qr), choose **Payment terminal**, print a wallet guide and match payments by register receipt number. [Automatic quotes](docs/deployment.md) use WhatsOnChain for USD and CoinGecko for other shop currencies.

### Connect an accounting system

[Match payments and settlement records](docs/integrations.md#reconcile-a-business-day) when another system owns the order. For standalone sales, [export a balanced journal](docs/accounting.md) and adapt tax rules to your market.

### Automate delivery

[Post journal entries through your own API](docs/connectors.md#automate-delivery). Use stable keys so a retry cannot duplicate revenue.

## Extend the starter

- [Customise branding, products, staff workflows and customer displays](docs/build-your-own.md#customise-the-app).
- Customers can show their [wallet identity QR](docs/wallet.md#wallet-identity-at-the-counter) to join, earn and check points. Spending points requires wallet approval.
- [Try the loyalty counter](docs/merchant-guide.md#explore-the-loyalty-counter) with transferable 1Sat cards, a choice of rewards, one-use product vouchers, private profiles and newsletter preferences.
- [Understand loyalty data and wallet approval](docs/wallet.md#loyalty-data-and-integration-boundaries) or [scan product passports](docs/design/passports-and-pos.md).
- [Explore the architecture and payment lifecycle](docs/architecture.md) or [reuse a source package](docs/getting-started.md#reuse-one-part-of-the-starter).

## Run the shared service locally

Use [Docker Compose or Node.js with PostgreSQL](docs/deployment.md). The shared service uses Drizzle and stores one merchant’s data per deployment. The receiving wallet runs separately.

### Deploy on Vercel

[Deploy the API and web pages](docs/deployment.md#deploy-on-vercel), provision the database and [schedule recovery and webhook delivery](docs/deployment.md#api-credentials-and-scheduled-jobs).

## Trust model

The gateway controls the receiving wallet. The store requires a signed receipt and independently checks the exact transaction for network visibility and conflicts. This is a zero-confirmation policy with [explicit trust assumptions](docs/trust.md#trust-model).

Standalone tills support cash alone or split with BSV. BSV is the only supported cryptocurrency. Card payments are simulated. Refund approvals and withdrawal requests send no funds. Fiat conversion and local fiscal compliance require your own integrations. [Capabilities and limitations](docs/capabilities.md)

### Commission a till and rehearse recovery

[Take a first testnet payment](docs/first-payment.md), then [interrupt a checkout and recover it](docs/trust.md#commission-a-till-and-rehearse-recovery).

### Before taking real payments

Review the [pilot checklist](docs/trust.md#before-taking-real-payments), [test record](TESTING.md), [security review](docs/security-review.md) and [operations guide](docs/pilot-operations.md).

[Build and publish the docs site](site/README.md) · [Contributing and QA](docs/verification.md)

## Licence

The core is [Apache 2.0](LICENSE), derived from Bitcoin SV Wallet. See [NOTICE](NOTICE) and [PATENTS](PATENTS). The [WooCommerce plugin](integrations/woocommerce/merchant-tools-bsv/readme.txt) is separately distributed under [GPL-2.0-or-later](integrations/woocommerce/merchant-tools-bsv/COPYING).
