<div align="center">

<img src="docs/images/merchant-tools-badge.png" width="88" height="88" alt="">

# Merchant Tools

**Accept Bitcoin SV at the counter or online. Keep your existing register and accounting system.**

[Try a sale](https://merchant-tools-docs.vercel.app/checkout.html) · [Build a practice till](https://merchant-tools-docs.vercel.app/customise.html) · [Set up a shop](docs/shop-setup.md) · [Run locally](#quick-start) · [API v1](docs/openapi.yaml)

</div>

Merchant Tools is an open-source, self-hosted starter for merchants and developers. Connect your point of sale (POS) or website, or run the included Expo app as a complete till on iOS and Android phones and tablets. Your business controls the receiving wallet.

<a href="docs/images/merchant-tools.mp4"><img src="docs/images/merchant-tools.gif" width="100%" alt="Watch a café take €2.80 in cash and €8 in Bitcoin SV for three coffees on one receipt."></a>

**[Watch the café sale · 60 seconds](docs/images/merchant-tools.mp4)** · [English captions](docs/images/merchant-tools.vtt) · [Follow the cashier · 26 seconds](docs/images/cafe-shift.mp4) · [Set up a shop · 45 seconds](docs/images/shop-setup.mp4)

**Why use it?** Keep prices in dollars, pounds or euros. Your customer pays in BSV, the cashier sees a verified result, and your bookkeeper can match the payment to the same order number. Your existing system can keep managing inventory, tax and sales records.

**How does it work?** Enter an amount or send an order through the API. The buyer scans a QR or opens a private link and approves in their wallet. The store verifies the merchant’s signed receipt and independently checks the transaction on the BSV network. Your software can fetch the result or receive a signed webhook.

**Which wallets work?** Checkout is [compatible with BRC-100 wallets by design](docs/integrations.md#wallet-compatibility). Customers need a wallet that handles the payment link on the right network. Merchants never have to register or approve buyer wallets.

> **Testnet preview.** The public demos use simulated payments. A real shop needs a receiving gateway, PostgreSQL, backups and a funded buyer wallet. The merchant receives BSV. Fiat conversion is separate. [Live release checks remain open](docs/release-criteria.md).

> **Provided “AS IS” without warranty. Use at your own risk.** To the fullest extent permitted by law, contributors exclude liability for damages, including loss of funds, data or business income. The [warranty and liability notice](DISCLAIMER.md) explains the [applicable licences and exceptions](#licence).

## Try it your way

- **I run a shop.** [Try the café till](https://merchant-tools-docs.vercel.app/till.html) with no wallet or account. Take €2.80 in cash and €8 in BSV, then check both amounts on one practice receipt. [Use your own products](docs/customisation.md) when you’re ready.
- **I want to host it.** Follow the [seven-step setup guide](docs/shop-setup.md). The current source build includes the guided dashboard. [Older preview packages](docs/distribution.md) may offer the tools separately.
- **I build integrations.** [Run the local sandbox](#quick-start), [explore the API](https://merchant-tools-docs.vercel.app/playground.html) or [connect an existing register](#connect-an-existing-pos). Start with a simulated payment and retry the same order after a lost reply.

[Browse the docs](https://merchant-tools-docs.vercel.app/) · [Explore the dashboard demo](https://merchant-tools-docs.vercel.app/dashboard.html) · [Compare with Shopify](docs/shopify-benchmark.md) · [Review the trust model](#trust-model)

## Choose a starting point

| Your goal | Start here | Who records the sale? |
| --- | --- | --- |
| Accept BSV in WooCommerce | [Install the classic or Blocks plugin](docs/woocommerce.md) | WooCommerce |
| Add a payment button | [Connect a storefront](docs/checkout.md#sell-online) | Your shop |
| Send orders to a cashier | [Integrate a register](docs/integrations.md) | Your POS |
| Enter the total manually | [Use terminal mode](docs/merchant-guide.md#take-bsv-alongside-an-existing-register) | Your register |
| Build a branded mobile till | [Fork the Expo app](docs/build-your-own.md) | Merchant Tools |
| Connect proprietary software | [Follow an order into the ledger](docs/proprietary.md) | The system that owns the order |

## Set up your own shop

[Watch the silent setup walkthrough](docs/images/shop-setup.mp4) or [follow the steps with commands](docs/shop-setup.md). The video uses simulated data. For your first testnet payment, use a separate buyer wallet with test coins.

1. **Choose a host.** [Install the complete test shop](docs/deployment.md#install-a-complete-test-shop) or [connect an existing BSV gateway](docs/deployment.md#run-the-shared-service-locally). Keep the receiving key on a host you trust.
2. **Connect the owner wallet.** Open `/dashboard.html#setup` on your own domain. Match the gateway’s network and public identity. Never enter recovery words in the dashboard.
3. **Configure your business.** Review the name, currency and tax treatment before signing. An external register sends its own final amount.
4. **Take a test payment.** Verify the online cashier’s public key, then approve it. Create a 1.00 test request in your shop currency. If a reply goes missing, reopen **Setup** and check the same receipt before anyone pays again.
5. **Choose how to sell.** Use the browser terminal or approve a location for your register or online checkout. Save the credential on the connector server. Verify a successful request in **System**.
6. **Check recovery.** [Restore an encrypted backup in isolation](docs/deployment.md#back-up-and-restore-the-whole-shop). Match the wallet balance, test receipt and restored records.
7. **Review opening checks.** Testnet stays separate from live sales. A mainnet pilot needs its own deployment and [independent review](docs/pilot-operations.md#release-gate).

For a deposit, [send one private link and collect the remaining balance](docs/payment-links.md). For higher-value orders, [choose how the store verifies payments](docs/commerce.md#choose-the-verification-policy) and [review exceptions](docs/commerce.md#resolve-a-payment-exception).

## Take your first payment at the counter

1. **Connect the shop.** [Create a dedicated receiving wallet](docs/deployment.md#create-a-dedicated-receiving-wallet) on a trusted owner computer. If you already have a receiving gateway, [connect your store](docs/first-payment.md). Otherwise, an operator can [install the complete test shop](docs/deployment.md#install-a-complete-test-shop). Scan the owner QR in the app and check the addresses and wallet identity.
2. **Choose how to take payments.** The default **Accept BSV payments** keeps the register you have. Choose **Connect my existing system** for orders from your POS or **Run my entire shop** for products, stock and shifts.
3. **Rehearse on testnet.** Open **Go-live checks** and follow the steps for your chosen mode. Open the link in a separate buyer wallet, pay once and check the verified receipt. [Sharing a tested wallet version](docs/integrations.md#optional-wallet-test-results) is optional and never affects who can pay.
4. **Match the payment.** Return to **Go-live checks** for a signed receipt match. In **More → Money**, compare the receiving gateway balance with recorded sales and [check your backups](docs/deployment.md#back-up-and-restore-the-whole-shop). In terminal mode, **Today** shows the location’s totals, BSV received and any payments to review. [Export the shift and close the terminal](docs/merchant-guide.md#reconcile-the-terminal). Cashless shifts skip the drawer count.

Tap the shop heading to check the gateway, rate and broadcaster. **BSV ready** describes the till. Wait for the specific sale to show as paid before handing it over. The buyer can reopen the original private link and save a payment receipt. Owners can use **Money → Wallet statements and accountant ZIP** to compare the receiving wallet with till and online orders, inspect individual payments or share a period with their bookkeeper.

When entering an amount manually, include the register number. If that number and amount were already paid at the same location today, the till shows the earlier payment. [Check it before charging again](docs/merchant-guide.md#check-a-repeat-payment).

## Accept a payment

Use the [Node client](docs/getting-started.md#reuse-one-part-of-the-starter) on a trusted backend, or call the [HTTP API](docs/openapi.yaml) from any language. Configure a [store and gateway](docs/first-payment.md) first. Calculate the amount from your saved order. In **Setup → How you sell**, approve **Online checkout** for location `web`. Use the resulting credential as `POS_API_TOKEN` on your backend. For a register, approve **Existing register** at a separate location. Keep both tokens out of client code and Git.

Dashboard credentials last 90 days. Copy each one when it appears and revoke it in **Setup** if lost. A [webhook subscription](docs/integrations.md#webhooks) needs a separate signing secret.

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
  amount: 1080, // $10.80 in US cents
  currency: 'USD'
}
```

Use the currency configured for your shop. For a £7.50 order in a UK shop, send `amount: 750` and `currency: 'GBP'`. For a €12 order, send `amount: 1200` and `currency: 'EUR'`.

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

**Make it your own.** Set your shop logo in the app to personalise checkout. For a branded fork, edit the [receipt artwork](assets/merchant-tools.svg), run `npm run icons` and [rebuild the app](docs/build-your-own.md#customise-the-app). This generates the full-bleed iOS icon, Android adaptive and themed layers, web icon and artwork used in the [videos](video/README.md).

Already have a register? [Take BSV alongside it](docs/merchant-guide.md#take-bsv-alongside-an-existing-register). Scan the [owner setup QR](docs/first-payment.md#owner-setup-qr), choose **Payment terminal**, print a wallet guide and match payments by register receipt number. [Automatic quotes](docs/deployment.md) use WhatsOnChain for USD and CoinGecko for other shop currencies.

### Connect an accounting system

Try **More → Money → Wallet statements and accountant ZIP** in the demo café. Choose a period, preview it and select **Share accountant ZIP**. The [statement guide](docs/accounting.md#wallet-statements-and-accountant-zip) covers PDF, CSV and JSON exports, including single transactions. Original checkout values stay separate from historical estimates and actual conversion proceeds.

Use the [accounting package](packages/accounting/index.ts) to build your own reports. It accepts a daily price lookup, keeps amounts in integer units and separates externally recorded orders from the standalone ledger.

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

[Run the public pages without a database](docs/deployment.md#run-without-a-database) to try the wallet guide, loyalty card page and checkout playground. Only configure PostgreSQL when you need a shared store.

The shared service uses Drizzle and PostgreSQL for one merchant per deployment. With an existing gateway, [run just the store](docs/deployment.md#run-the-shared-service-locally). To try the store, Go gateway and wallet storage together, run `npm run test:shop` after installing the [operator prerequisites](docs/deployment.md#install-a-complete-test-shop). This starts a disposable private stack, checks the gateway identity and owner QR, then removes the stack.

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

The core and payments SDK use [Apache 2.0](LICENSE). The project derives from Bitcoin SV Wallet. See [NOTICE](NOTICE) and [PATENTS](PATENTS). The [WooCommerce plugin](integrations/woocommerce/merchant-tools-bsv/readme.txt) is distributed separately under [GPL-2.0-or-later](integrations/woocommerce/merchant-tools-bsv/COPYING).

**No warranty. Liability excluded to the fullest extent permitted by law.** You decide whether Merchant Tools is suitable for your business. You are responsible for protecting keys, verifying payments, testing recovery and meeting local requirements. See the [full disclaimer](DISCLAIMER.md), Apache 2.0 sections 7–9 and GPL version 2 sections 11–12. Mandatory legal rights and obligations expressly accepted in writing remain in effect.
