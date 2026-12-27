<div align="center">

<img src="assets/merchant-tools.png" width="84" height="84" alt="">

# Merchant Tools

**An open-source starter for accepting Bitcoin SV (BSV) online and at the counter.**

[![Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-18794e?style=flat-square)](LICENSE)
[![Expo 57](https://img.shields.io/badge/Expo-57-161619?style=flat-square&logo=expo)](package.json)
[![iOS and Android](https://img.shields.io/badge/iOS_%26_Android-Phones_%26_tablets-865300?style=flat-square)](app.config.js)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql&logoColor=white)](server/schema.sql)

[Quick start](#quick-start) · [WooCommerce](docs/woocommerce.md) · [Hosted checkout](#sell-online) · [POS API](docs/openapi.yaml) · [Accounting](#connect-an-accounting-system) · [Deployment](#run-the-shared-service-locally) · [Merchant guide](docs/merchant-guide.md)

</div>

**Why** — When a connection drops during payment, the shop needs to know whether it can release the order. Merchant Tools lets staff recover the original receipt without charging the customer twice.

**What** — An Expo and React Native till for iOS and Android phones and tablets, a hosted checkout and a browser dashboard. They share a Node.js API backed by Drizzle and PostgreSQL. Fork the project or use just the payments client.

**Who it’s for** — Developers building a branded point of sale (POS) or adding BSV to a merchant’s existing register, online shop or accounting system.

**How** — Your system sends an order ID and amount. The customer approves the invoice in their wallet. The store verifies the merchant’s signed receipt and checks the transaction on the BSV network. Your backend can read the result or receive a signed webhook.

> [!IMPORTANT]
> **Pilot limits** — Live BSV payments require a separate merchant gateway and a compatible customer wallet. BSV is the only supported cryptocurrency. Standalone tills support cash alone without a gateway, or cash/BSV splits with one. Card payments are simulated. Refund approvals and withdrawal requests move no funds. [Review the payment policy](#trust-model) and [adapt taxes and reporting to your market](docs/accounting.md#adapting-a-fork-to-a-market).

## Choose a starting point

| I want to… | Start here | Who records the sale? |
| --- | --- | --- |
| Accept BSV in WooCommerce | [Install the classic or Blocks gateway](docs/woocommerce.md) | WooCommerce |
| Add a payment button to my shop | [Connect your cart](#sell-online) | Your storefront |
| Send an exact total to a cashier | [Connect an existing POS](#connect-an-existing-pos) | Your POS |
| Enter the total by hand | [Choose payment terminal mode](#choose-a-till-mode) | Your register |
| Build my own till | [Try the mobile café](#run-the-mobile-app) and [customise the app](#customise-the-app) | Merchant Tools |
| Reconcile receipts, tax and fees | [Match external payments or export a journal](#connect-an-accounting-system) | The system that owns the order |

[Watch the one-minute walkthrough](docs/images/merchant-tools.mp4) · [English captions](docs/images/merchant-tools.vtt) · [Phone and tablet screenshots](docs/merchant-guide.md#at-the-counter)

## Quick start

Use npm with Node.js 22.x, version 22.13 or later. The [lockfile](package-lock.json) and [local patches](patches) provide the wallet dependencies. No separate wallet repository is required.

```sh
git clone https://github.com/vincemedia/expo-merchant-tools.git
cd expo-merchant-tools
npm ci
```

### Try an online order

With Docker running, start the local shop. You can try it without a wallet, credentials or funds.

```sh
npm run dev:commerce
```

1. Open [the practice café](http://127.0.0.1:3377/). Choose **Create order** for €10.80, then **Simulate approval**. Look for `"status": "accepted"` in the response.
2. Open the [developer playground](http://127.0.0.1:3377/playground.html). Choose **Lost reply**, create a checkout and simulate approval. Recover the receipt, then replay the event. **Orders released** should stay at one.
3. Open the [merchant dashboard](http://127.0.0.1:3377/dashboard.html) and choose **Explore demo café**. Search orders, inspect a settlement and review a partial refund.

The shop runs PostgreSQL and a simulated gateway with disposable signing identities. It never broadcasts. The playground and dashboard demo each use independent browser data, so the shop order will not appear there. Stop the lab with Ctrl+C to remove its database. If port 3377 is busy, set `LAB_PORT` and use the printed address.

### Run the developer sandbox

| What to check | From the repository root |
| --- | --- |
| Price a basket without Docker or a device | [Calculate a sale](#calculate-a-sale-without-a-device) |
| Try a shift without a server or wallet | [Build the mobile app](#run-the-mobile-app) and choose **Open demo café** |
| Exercise hosted checkout, signed webhooks, refunds and settlement | `npm run dev:commerce -- --smoke` with Docker |
| Test till recovery, duplicate submissions and loyalty transfers | `npm run sandbox` with Docker |

Both automated labs remove their own PostgreSQL containers. Funding, exchange rates and network responses are simulated. To exercise a reference gateway checkout, [substitute its controller](docs/integrations.md#run-the-complete-local-exercise). Before going live, [rehearse on testnet](#commission-a-till-and-rehearse-recovery) with the intended wallet and gateway.

<details>
<summary>Run the €10.80 pricing example without Docker or a device</summary>

### Calculate a sale without a device

Run this from the repository root. It uses the same [pricing rules](src/pos/store.ts) as the till and store, with no simulator, database, wallet or network call.

```sh
npx tsx -e '
  import { defaults, empty, menu, totals } from "./src/pos/store"
  const lines = [{ ...menu[0], qty: 2 }, { ...menu[1], qty: 1 }]
  console.log(totals({ ...empty(), lines }, defaults))
'
```

Two cappuccinos and a flat white give `{ gross: 1080, tax: 89, total: 1080, subtotal: 991 }`. Prices are in euro cents and include 9% tax. Change `defaults` in the call to `{ ...defaults, included: false }` to see the same menu with tax added at checkout.

</details>

### Reuse one part of the starter

For a separate backend, run `npm run sdk:pack` in this repository. Copy the tarball from `dist/` to your backend project, then run `npm install ./merchant-tools-payments-0.1.0.tgz` there. This gives you a dependency-free Node 22 client with TypeScript declarations. The other workspaces are source packages for forks.

<details>
<summary>Browse the eight workspace packages</summary>

| Workspace | Entry point |
| --- | --- |
| `@merchant-tools/payments` | [Create, recover and reconcile payments and verify webhook signatures](packages/payments/index.ts) |
| `@merchant-tools/core` | [Money, orders, stock and catalogue import](packages/core/index.ts) |
| `@merchant-tools/bsv` | [Signed gateway operations, receipts and recovery](packages/bsv/index.ts) |
| `@merchant-tools/loyalty` | [Card issuance, historical verification and redemption proofs](packages/loyalty/index.ts) |
| `@merchant-tools/accounting` | [Journals, reports, exports and settlement matching](packages/accounting/index.ts) |
| `@merchant-tools/passports` | [GS1 identifiers and product passport links](packages/passports/index.ts) |
| `@merchant-tools/ui` | [Native controls, QR codes and customer display drivers](packages/ui/index.ts) |
| `@merchant-tools/server` | [Store handler, readiness and webhook delivery](packages/server/index.ts) |

</details>

## Sell online

Your shop calculates prices and tax, owns stock and issues the receipt. The hosted service can accept a payment while every till is closed.

**WooCommerce.** Run `npm run woo:pack` with Docker and `zip` installed. Upload `dist/merchant-tools-bsv.zip` in WordPress. Follow the [configuration and migration guide](docs/woocommerce.md) to connect the store, enable the payment method and set up signed notifications. The guide includes the review of the upstream gateway.

**Custom shop.** Complete [hosted checkout setup](docs/commerce.md) first. Serve the script from your checkout origin and put the button on the cart page.

```html
<script defer src="https://pay.example.com/pay-button.js"></script>
<pay-with-bsv endpoint="/checkout/bsv"></pay-with-bsv>
```

Implement `/checkout/bsv` on your **shop backend** with [beginCheckout](examples/storefront.ts). The button sends no price. Load the signed-in customer’s cart, calculate its total and call the [Node client](#reuse-one-part-of-the-starter). For this EUR example, set `STORE_URL` to your checkout origin and `POS_API_TOKEN` to the location token for `web` on your shop backend.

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

**When to ship.** Keep the checkout URL private. A browser redirect only tells you the buyer returned. Authenticate the raw webhook using `merchant.handleWebhook` with a configured `webhookSecret`. In the accepted-event handler, [read the payment back and match it to the saved order](examples/storefront.ts). Record payment and queue fulfilment atomically, once per payment ID.

| What happened | What to do |
| --- | --- |
| Creation timed out | Repeat `createCheckout` with the same location, order ID and terms. Changed terms return HTTP 409. |
| An unused quote expired | Repeat creation for that order. Give the buyer the new link. Renewing the invoice invalidates the previous link. |
| The customer approved but the order is pending | Call `merchant.refreshCheckout(payment.id)`. Keep the order on hold until verified. Do not collect again. |
| The same accepted event arrived twice | Acknowledge the duplicate without shipping or posting revenue again. |

### Merchant dashboard

Open `/dashboard.html` at your store origin and connect the owner’s BRC-100 wallet on the store network. [The dashboard](docs/commerce.md#merchant-dashboard) shows seven UTC days of accepted payments and matched net proceeds. Search hosted, terminal and integrated payments by order, location or transaction ID. Standalone sales and cash remain in the till reports.

For [hosted returns](docs/commerce.md#owner-approved-returns), the owner can sign a full or partial refund decision. Complete the reimbursement and credit note in the original system.

## Connect an existing POS

[Follow the setup guide](docs/integrations.md#bring-up-one-location) · [OpenAPI v1](docs/openapi.yaml) · [POS example](examples/pos.ts) · [Webhook receiver](examples/webhook.ts) · [Reconciliation job](examples/reconcile.ts)

Choose **Integrated checkout** when a cashier should collect an order created in another register. [Set up one EUR location](docs/integrations.md#bring-up-one-location), install the [Node client](#reuse-one-part-of-the-starter) and make the call from your POS backend. Set `STORE_URL` to the store origin and `POS_API_TOKEN` to the token for `amsterdam-01`. Keep credentials off the till and out of the browser.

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

The request starts as `requested`. The `amsterdam-01` till shows €10.80. Check the order number and tap **Request BSV**. The customer opens the private link and authorises payment in a compatible wallet. Choose **Use two-way wallet QR instead** for wallets that scan signed invoices. Only the store's verified `accepted` state should trigger fulfilment.

- **Recover after a timeout.** Repeat the same request, call `merchant.getPayment(payment.id)`, or use `merchant.recover('amsterdam-01', 'ORDER-1042')`. Conflicting details for the same order return 409.
- **Receive results.** Register `merchant.on('payment.accepted', handler)` and pass the raw signed HTTP body to `merchant.handleWebhook`. The example receiver checks the stored order before posting once. Schedule `npm run pos:dispatch` on a trusted host. The database outbox records retries and supports [manual replay](docs/integrations.md#webhooks).
- **Add locations.** Issue separate location credentials, assign approved till identities and filter reconciliation by location. Locations share the shop's products, stock, currency and staff. [Configuration and isolation](docs/integrations.md#server-configuration) explain when to run separate deployments.
- **Keep external books clean.** External and terminal tenders appear in payment history and the reconciliation API. They skip stock changes, shop tax, receipt numbering and standalone revenue posting. Optional `productIds` preserve references to the original order.

## Choose a till mode

| Mode | What staff do | Who owns the sale |
| --- | --- | --- |
| **Payment terminal** | Enter a final amount and collect BSV. | Your register owns products, tax, inventory, receipts and accounting. |
| **Integrated checkout** | Pick an order sent by your POS and collect the exact amount. | Your POS owns the sale. Merchant Tools returns verified payment evidence. |
| **Standalone POS** | Sell from a catalogue or keypad, handle cash, BSV and split tenders, manage shifts and issue receipts. | Merchant Tools tracks stock, taxes and the sales journal. |

Select the mode in setup, before opening a shift or under **More → Settings** with an empty basket. Try each mode in the demo café. Integrated demo checkout includes a practice order for 10.80. No live credentials are needed to explore.

<a href="docs/images/merchant-tools.mp4"><img src="docs/images/merchant-tools.gif" width="100%" alt="A cashier rings up three drinks, splits the bill between cash and BSV and awards two loyalty stamps."></a>

### Run the mobile app

Use Xcode and CocoaPods on macOS for iOS, or JDK 17 and the Android SDK for Android. The wallet uses native modules, so build a development app locally. Expo Go lacks these modules.

```sh
npx expo prebuild
# Choose one target. Replace the ID and use a free Metro port.
npx expo run:ios --device "<simulator UDID>" --port 8197
# or
npx expo run:android --device "<emulator serial>" --port 8197
```

Choose **Open demo café**. Add **Cappuccino** twice and **Flat white** once. At checkout choose **Split with cash**, enter **2.80** and choose **Request €8.00 in BSV → Finish practice payment**. Open **Reports → Export files** to inspect the sale. The [guided walkthrough](docs/merchant-guide.md#your-first-sale) shows each screen.

Use **Demo café → Set up my shop** when your services are ready. A new shop starts empty. Practice products, receipts and loyalty cards stay on the device in the demo.

<details>
<summary>Set up the My Shift widget on iOS and Android</summary>

### Add My Shift

Install a new native build, open the till once, then find **Merchant Tools → My Shift** in the widget picker. Choose **Medium** on iPhone or iPad, or start at **4 × 2** on Android. On the iOS Lock Screen choose the rectangle. Android Lock Screen availability and size depend on the device and launcher.

Tap to return to the till. An active payment, saved cash or an unfinished order takes priority over a new sale. A locked till still requires the usual unlock. The widget cannot take a payment, issue a refund or approve an order.

- In **Shift → My Shift widget**, choose **Shortcut only**, **Payment count** (default) or **Count and total**. The setting is local to this operator and till. Lock Screen layouts omit counts and money.
- The total covers paid sales on the current shift before refunds. Split sales count once. Free items and unpaid orders are excluded. Offline cash appears after sync. Look for **Demo** or **Test** when practising.
- The timestamp is the last local snapshot. Opening the app refreshes the data. Locking the till clears the shared snapshot. After two hours the widget falls back to **Open till** on its next refresh. The OS can delay updates and cache the last image. Choose **Shortcut only** for shared displays.

For a fork, the [summary and action rules](src/pos/shiftWidget.ts) feed the [native module and widget layouts](modules/till-widget). The [Expo plugin](plugins/withShiftWidget.js) creates the iOS extension at prebuild. Provision the app and its `.MyShift` extension with the same App Group, `group.<app bundle ID>.widgets`. If you change the URL scheme, update the widget URL in both native layouts, the [intent handler](app/+native-intent.tsx) and [till listener](src/pos/useShiftWidget.ts). Rebuild after native changes. The widget uses no backend credentials or background network polling.

</details>

## Customise the app

Start with shop settings when a change should vary by merchant. Owners can configure a logo, receipt footer, currency, tax treatment, product photos, prices, extras and rewards without editing source. [Shop setup](docs/merchant-guide.md#set-up-a-shop) covers the owner and cashier flows.

| Change | Files to start with |
| --- | --- |
| App name, icon, URL scheme and native identifiers | [Expo config](app.config.js) and [EAS profiles](eas.json). Use your own app IDs, signing credentials and EAS project. Regenerate native projects and rebuild after native configuration changes. |
| Colours, typography, controls and copy | [Theme](src/pos/theme.ts), [shared components](src/pos/ui.tsx), [merchant strings](src/i18n/merchant.ts) and the screen containing the text. |
| Hosted checkout and payment button | [Wallet handoff](holder/pay.ts), [checkout page](public/pay.html), [button](public/pay-button.js) and [hosted service](server/hosted.ts). |
| Dashboard and developer playground | [Dashboard](holder/dashboard.tsx), [playground](holder/playground.tsx) and [shared web styles](holder/commerce.css). Rebuild with `npm run build:holder`. |
| Demo products and their photos | Edit `menu` in [store.ts](src/pos/store.ts) and match each ID and name in [productPhoto.ts](src/pos/productPhoto.ts). Reset the demo to reload the seed. |
| Navigation, catalogue and payment flow | [App entry](app/index.tsx), [counter](src/pos/Counter.tsx), [payment](src/pos/Payment.tsx) and [till state](src/pos/useTill.ts). |
| Item choices, quantities and discounts | [Item editor](src/pos/LineEditor.tsx), [basket edits](src/pos/basketEdit.ts) and [pricing tests](qa/basket-edit.test.ts). |
| Second customer screen | [Customer display adapter](src/pos/customerDisplay.ts). Connect your own display driver to the same guest flow. |
| Pricing, discounts, permissions and stock | [Shared schemas and sale rules](src/pos/store.ts), [checkout helpers](src/pos/checkout.ts) and [domain tests](qa/store.test.ts). |
| Printed receipts, reporting and exports | [Receipt data](src/pos/receipts.ts), [printing](src/pos/print.ts), [period and tax calculations](src/pos/reports.ts) and [CSV generation](src/pos/Office.tsx). |
| Loyalty issuance and customer proof | [Till rewards](src/pos/rewards), [holder page](holder/card.ts) and [wallet integration](docs/wallet.md). Each issuing till needs a separately funded wallet for live card transactions. |

**Adding a field to a sale?** For example, to keep a purchase order number on reprints, add an optional validated field to the basket schema, set it in the order UI, and carry it into the receipt and export. Test an older sale without the field, an offline retry and a reprint. The store parses commands with Zod, so adding a property only in the UI can silently drop it.

### When Merchant Tools owns the basket

A line stores its charged unit price in minor currency units, including extras and any per-unit discount. `unitDiscount` records the reduction for reporting. Do not subtract it again. The separate basket discount is allocated across the reduced lines. Keep receipts and accounting totals in sync using the [shared sale rules](src/pos/store.ts).

For a second screen, register `connectCustomerDisplay(render)` from your display integration at startup. Your renderer receives review, BSV request and completion frames only while customer view is open. Clear the display on `null`, enforce the request expiry on the display itself and call the returned disconnect function during teardown. The starter ships the on-device guest flow and this adapter. You supply the hardware driver or a secure connection to another screen.

### Import the catalogue

For a first trial, export products from the existing POS as UTF-8 CSV and choose **More → Stock → Import CSV**. Keep the header and column order shown below. Prices are decimal amounts in the shop currency. Stock is a whole number. Keep barcodes as text to preserve leading zeroes.

```csv
name,category,price,stock,barcode
"Coffee, large",Drinks,4.50,20,7101
Oat cookie,Food,2.50,12,7102
```

The [importer](src/pos/catalogue.ts) adds 1–100 new products per file, up to 64 KB in the app. It rejects duplicate barcodes. For repeated sync, keep a per-shop mapping between the vendor's product ID and `Item.id`. Send an `item` command with the last known product in `expected` when editing. On a conflict, reload and reconcile the change so a price update cannot overwrite a sale on another till.

<details>
<summary>Example — update a product price from a vendor feed</summary>

For example, an owner can apply a price from a vendor feed through the existing [till](src/pos/useTill.ts). Resolve the vendor SKU to the local product ID first. Here `price` is a decimal string such as `"4.75"` in the shop currency.

```ts
import type { Till } from './src/pos/useTill'
import { parseAmount } from './src/pos/store'

export async function updatePrice(till: Till, itemId: string, price: string) {
  const current = till.s.items.find(item => item.id === itemId)
  if (!current || current.archived) throw new Error('Review product mapping')
  const amount = parseAmount(price)
  if (current.price === amount) return
  await till.submit({
    type: 'item',
    expected: current,
    item: { ...current, price: amount }
  })
}
```

This example runs inside the app using the signed-in owner's permissions. Keep vendor credentials on your server. For unattended imports, design a dedicated authorisation path with limited permissions and an audit trail.

</details>

<details>
<summary>Link external order IDs, reserve stock and recover an interrupted sale</summary>

### Extend standalone checkout

Decide which system creates the order, decrements stock and posts revenue. If your POS already records the sale, send it the payment result and let it post revenue once. If Merchant Tools owns checkout, send the completed sale with its line items.

1. **Link the order.** In your adapter, persist the external order ID alongside the shop identity and checkout command ID. The checkout ID becomes `sale.id`. A later BSV acceptance has its own command ID and refers back to the original sale.
2. **Build the basket.** Resolve product IDs against the current catalogue. Validate prices, options and tax with [the shared rules](src/pos/store.ts). Compare the total to the source order before collecting payment.
3. **Follow the payment state.** Cash completes on a successful store write. BSV checkout reserves stock while `paid` is false. An accepted payment completes the sale. Cancelling an unpaid reservation restores stock. Avoid a second stock deduction on acceptance.
4. **Recover safely.** Reuse the command ID when retrying the same operation, with a freshly signed request. Reconcile a timeout against the saved order before taking another payment. [Offline cash](src/pos/offline.ts) can queue locally. Export it only after the store accepts it.

The [till client](src/pos/transport.ts) signs requests to `POST /api/store`. It uses `mt.setup` for shop discovery and creation, `mt.store` for reads and commands, and `mt.quote` for exchange rates. The separate merchant gateway handles signed invoice and receipt operations at `/rpc`. Use the existing client and an authorised identity for these operations. The [service](server/service.ts) checks the signer, merchant, network, timestamp, nonce and permissions. [Store records](server/records.ts) and [revision merging](src/pos/sync.ts) keep tills in sync. Direct database writes bypass these checks.

</details>

## Connect an accounting system

[Export guide](docs/accounting.md) · [Integration boundaries](docs/accounting.md#choose-an-integration-boundary) · [Localisation checklist](docs/accounting.md#adapting-a-fork-to-a-market) · [Upgrading an existing shop](docs/accounting.md#upgrading-an-existing-shop)

### Match externally owned payments

When an external system owns the sale, [reconcile its payments](docs/integrations.md#reconcile-a-business-day) against the original orders. Keep its revenue posting. For fiat settlement, [connect a read-only provider](docs/commerce.md#match-settlement-proceeds) and run `npm run settlement:sync`. The [connector](packages/accounting/settlement.ts) verifies the signed receipt and compares gross proceeds, fees and net. A payment can be accepted before a settlement record is available. The job never converts or withdraws funds.

### Start with a journal export

As the owner, select a reporting period and open **Reports → Export files**. Import `merchant-journal.csv` into a staging ledger. Join its `order` column to `id` in `merchant-sales.csv` for currency, tender and exchange-rate details. Use `merchant-tax.csv` for the breakdown by rate. Use `merchant-lines.csv` to match products and credits. Practice files have a `merchant-practice-` prefix. See the [journal and tax formatters](src/pos/exports.ts) and [sales register](src/pos/Office.tsx).

For the €10.80 demo sale, the journal should balance like this. All values below are **euro cents**.

| Journal account | Debit | Credit |
| --- | ---: | ---: |
| Cash | 280 | |
| BSV | 800 | |
| Revenue | | 991 |
| Tax | | 89 |
| **Total** | **1080** | **1080** |

Map roles to the merchant’s codes and names under **Accounts → Account mapping**. The journal adds a separate `Tips` credit when applicable. A cash and BSV split sale has tender `BSV` with a cash component. For cash-only sales, `cash` includes the money handed over, so subtract change before posting.

<details>
<summary>Send balanced journal entries to your accounting API</summary>

### Automate delivery

For file-based integrations run the [read-only export command](docs/accounting.md#run-an-export) against a configured database. To connect a proprietary API, supply one function that posts a balanced group. Use a worker with access to the intended shop database and its public merchant ID.

```ts
import { readBooks } from './server/books'
import { postingGroups } from './src/pos/exports'

type Posting = ReturnType<typeof postingGroups>[number]

export async function syncPeriod(
  from: string,
  to: string,
  upsert: (key: string, entry: Posting) => Promise<void>
) {
  const snapshot = await readBooks(from, to)
  for (const entry of postingGroups(snapshot)) {
    await upsert(entry.key, entry)
  }
}
```

- **Dates and units.** Both dates are inclusive in the shop time zone. Fiat amounts are integer hundredths and tax rates are basis points. The accounting job reads a consistent snapshot from PostgreSQL.
- **Retries.** Use the same key at the destination for each retry. A credit gets its own key and links back to the original order. Keep the receiving API credentials on the server.
- **Corrections.** An approved request and a stock return leave the journal unchanged. Owners can record a separate credit for a confirmed reduction. This creates a credit note and reverses the corresponding revenue and tax without sending BSV.

Test a split payment, cash with change, a mixed-tax discount, a duplicate delivery and a credit in a later period. Compare the imported journal totals to **Accounts**. The [accounting guide](docs/accounting.md#reconcile-a-shift) walks through the numbers and the [Scrip comparison](docs/accounting.md#comparison-with-the-scrip-prototype) explains the design choices.

</details>

## Run the shared service locally

Use one store deployment per merchant identity and network. The store manages orders and reports. The separate merchant gateway holds the receiving wallet. For a simulated gateway, use the [local lab](#try-an-online-order).

### Bring up a persistent store with Docker Compose

After `npm ci`, set `MERCHANT_ID` to the **public** identity for your testnet store, and `MERCHANT_GATEWAY_URL` to the trusted gateway origin for BSV checkout. Put a random hex password from `openssl rand -hex 32` in `STORE_DB_PASSWORD`. Save these in your local, untracked `.env` and keep the password stable across restarts. See [the environment template](.env.example). Keep `BSV_NETWORK=testnet` for development.

```sh
npm run selfhost
curl -I http://127.0.0.1:3019/api/store
```

[Compose](compose.yaml) provisions persistent PostgreSQL, runs the schema migration, starts the store with its checkout, dashboard, playground and loyalty pages, and waits for readiness. Expect HTTP 204 and `x-store-network: testnet`. Run `docker compose down` when finished. The database volume persists. To connect a phone, keep it running behind trusted HTTPS. Use a separate Compose project and database volume for each environment. Back up existing data before migrations.

<details>
<summary>Run directly on Node with a disposable test database</summary>

### Run directly on Node

The [Node server](server/start.ts) and [Vercel function](api/store.js) use the same [HTTP handler](server/handler.ts). You can run the store tests without a live gateway.

From the repository root, start a disposable PostgreSQL 16 database with Docker. Use a free port and container name. Run the tests only against a disposable database.

```sh
docker run --rm -d --name merchant-tools-db -p 127.0.0.1:55439:5432 \
  -e POSTGRES_DB=merchant -e POSTGRES_PASSWORD=local_only postgres:16-alpine
export DATABASE_URL=postgres://postgres:local_only@127.0.0.1:55439/merchant
export BSV_NETWORK=testnet
until docker exec merchant-tools-db pg_isready -h 127.0.0.1 -U postgres -d merchant; do sleep 2; done
npm run db:migrate
npm run build:service
export TEST_DATABASE_URL="$DATABASE_URL"
npm run test:pos
npm run test:bundle
```

To connect a test till, set `MERCHANT_ID` in the same shell to your testnet gateway's compressed public identity key, then run `npm run store`. The app needs the HTTPS origins of both the store and the separately deployed gateway. The gateway runs separately and holds the receiving wallet. The [gateway fixture](qa/gateway.ts) shows the expected protocol and [TESTING.md](TESTING.md#repeat-the-automated-checks) explains how to run it with a reference checkout.

- Check `curl -I http://127.0.0.1:3019/api/store` from another terminal. Expect `204` and `x-store-network: testnet`. A `503` means readiness failed. Check the merchant key, database and migrations. An ordinary browser GET returns `405`.
- Put the service behind HTTPS that the test device can reach and trust. Route the full origin, including `/card.html` and its assets. Enter the base origin without `/api/store` during [owner setup](docs/merchant-guide.md#2-set-up-the-owner).
- After testing, stop the Node process and run `docker stop merchant-tools-db`. This deletes the disposable database.

</details>

### Configuration

<details>
<summary>Store, gateway, checkout and mobile environment variables</summary>

See [the environment template](.env.example). Export server variables in the process running the scripts. Expo reads public settings at build time. Keep credentials, recovery phrases and private keys out of `EXPO_PUBLIC_*` variables.

| Name | Where | Meaning |
| --- | --- | --- |
| `BSV_NETWORK` | Mobile build and service | testnet by default, mainnet for the explicit pilot. Use separate deployments and databases. |
| `DATABASE_URL` | Service only | PostgreSQL connection. Use a pooled TLS URL for Vercel. |
| `MERCHANT_ID` | Service only | Public identity key of the authorised merchant, 66 hex characters. |
| `MERCHANT_GATEWAY_URL` | Service only | Required by hosted checkout. Pin the reference gateway’s HTTPS root for [owner recovery](docs/pilot-operations.md#recover-a-shift). Without it, recording signed receipts still works but releasing an expired order on a replacement till is disabled. |
| `CHECKOUT_ORIGIN`, `CHECKOUT_RETURN_ORIGINS` | Hosted checkout | Public service origin and allowed shop origins. See [server setup](docs/commerce.md). |
| `CHECKOUT_SECRET`, `CHECKOUT_CASHIER_KEY` | Hosted checkout | Independent link secret and an unfunded cashier signing key. Keep both in server secret storage. |
| `SETTLEMENT_ORIGIN`, `SETTLEMENT_TOKEN` | Sync job | Optional provider adapter and read-only credential. |
| `EXPO_PUBLIC_MERCHANT_GATEWAY_URL` | Mobile build | Optional default HTTPS gateway root for owner setup. Match the service setting. |
| `BSV_BROADCASTER_URL` | Service only | Optional HTTPS root of the BSV Broadcaster tracking gateway payments. Omit the trailing `/tx`. Defaults to the public instance for the chosen network. |
| `SECOND_RATE_URL` | Service only | Optional independent feed with the same format as RATE_URL. A second host is required and prices must agree within 2%. |
| `STORE_METRICS` | Service only | Set to 1 to log a request ID, HTTP status and processing time. |
| `EAS_PROJECT_ID` | Mobile build | Project UUID for the linked Merchant Tools project. |
| `RATE_URL` | Service only | Optional HTTPS CoinGecko simple-price compatible endpoint. Must return bitcoin-cash-sv, the lower-case currency price and last_updated_at in seconds. |
| `PORT` | Self-host | HTTP port, default 3019. |
| `EXPO_PUBLIC_STORE_URL` | Mobile build | Optional default store origin. Staff can enter this during setup. |
| `EXPO_PUBLIC_BSV_BROADCASTER_URL` | Mobile build | Optional HTTPS BSV Broadcaster root for loyalty fees, submission and status. |
| `TEST_DATABASE_URL` | Test process only | Disposable migrated PostgreSQL instance. Tests insert sample stores. |

</details>

### API credentials and scheduled jobs

Use [separate credentials for each role](docs/integrations.md#server-configuration). On the store, `POS_LOCATION_KEYS` maps locations to tokens. Give each connector only its own token. The store’s `POS_API_TOKEN` grants access across locations, including dispatch and replay. Configure `TILL_LOCATIONS` to restrict operators to assigned locations. Locations share the shop’s inventory, currency and staff.

For online orders, [enrol a dedicated checkout cashier](docs/commerce.md) and configure `WEBHOOK_URL` and `WEBHOOK_SECRET`. The store sends all locations to one HTTPS receiver. Route events by location if several systems need them.

| Job | Run it with | Purpose |
| --- | --- | --- |
| `npm run checkout:recover` | Store database, merchant, network, cashier and gateway settings | Check up to 20 due submissions and recover missed replies. |
| `npm run pos:dispatch` | `STORE_URL` and the store administrator token | Deliver queued webhooks and retry failed deliveries. |
| `npm run settlement:sync` | Store database, merchant, network and [provider credentials](docs/commerce.md#match-settlement-proceeds) | Import available settlement records. |

Schedule recovery and dispatch separately on a trusted host, for example once a minute. Monitor pending payments and failed deliveries. A web build alone starts no scheduled jobs.

## Deploy on Vercel

1. Provision PostgreSQL and run `DATABASE_URL="$DIRECT_DATABASE_URL" npm run db:migrate` from a trusted environment. For an existing shop, follow the [backup and migration procedure](docs/pilot-operations.md#upgrade-a-shop).
2. [Import your fork](https://vercel.com/new) with the repository root as the project directory. Choose **Other**, Node 22.x and `npm ci`. Include development dependencies for the build. [vercel.json](vercel.json) bundles the store handler and builds the customer and merchant pages.
3. Set a pooled TLS `DATABASE_URL`, `MERCHANT_ID`, `BSV_NETWORK` and any rate or broadcaster overrides. Isolate preview deployments from production. Run the receiving gateway separately as a long-lived service.
4. For online checkout, configure the [hosted checkout settings](docs/commerce.md) and [scheduled jobs](#api-credentials-and-scheduled-jobs). Open `/playground.html` to test the static bundle and `/dashboard.html` to verify owner access.
5. Check `HEAD /api/store`, [the wallet connection test](public/pay.html), [the holder page](public/card.html) and its [permission manifest](public/manifest.json) over HTTPS. Confirm signed requests reach the service without a login redirect. Set the mobile store origin and pair a test till.
6. For a mobile fork, link your own EAS project. The [development and preview profiles](eas.json) use testnet. The pilot profile selects mainnet. For a configured mainnet shop, run `npm run pilot:check` in the trusted release environment and follow the [release gate](docs/pilot-operations.md#release-gate).

## Verify a change

Run `npm run typecheck` and `npm test` from the root. Without `TEST_DATABASE_URL`, database tests are skipped. To test the packaged endpoint, use the [disposable database instructions](#run-directly-on-node).

| If you changed | Check |
| --- | --- |
| Hosted checkout, dashboard or playground | `npm run test:commerce` for browser simulations and `npm run dev:commerce -- --smoke` for the local service |
| WooCommerce gateway | `npm run woo:pack` for PHP checks and the ZIP, then `bash scripts/woo-test.sh` for a real WooCommerce order with a simulated payment provider |
| Prices, inventory or tender handling | [Store](qa/store.test.ts), [retail](qa/retail.test.ts) and [PostgreSQL](qa/postgres.test.ts) tests |
| RPC, gateway or receipt verification | [Transport](qa/transport.test.ts), [bundled handler](qa/bundle.ts) and [gateway fixture](qa/gateway.ts) |
| App layout or checkout | [Component tests](__tests__) and the [Maestro split-sale flow](qa/split.yaml) on a phone and tablet |
| Wallet, loyalty or the holder page | [Wallet upgrade guide](docs/wallet.md), [loyalty](qa/loyalty.test.ts) and [holder tests](qa/holder.test.ts) |

The [QA record](TESTING.md) includes native build commands, gateway and Desktop fixtures, and the remaining physical-device checks. For contributions, describe the merchant workflow, include a regression test and document any migration or recovery steps.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Store responds with 405 in a browser | Expected for a GET to `/api/store`. Run `npm run test:bundle` with the disposable database. A login page or redirect will prevent the till from connecting. |
| Phone cannot reach the local service | Use an HTTPS origin the phone can reach and trust. Check that the store address omits `/api/store`. |
| Holder page loads but stays blank | Build the service and verify that `/card.js` and `/card.css` load from the same origin. Open the page inside a compatible wallet. |
| BSV checkout is unavailable | Check till approval, the merchant identity and network on each service, the availability of a fresh quote for the shop currency and the broadcaster tracking the merchant gateway. |
| Buyer returned to the shop but the order is unpaid | Look up the original payment ID. If pending, check recovery. If accepted, inspect [webhook deliveries](docs/integrations.md#webhooks) and the saved order mapping. |
| Dashboard shows no cash sales | Open **Reports** on the till. The dashboard covers hosted, integrated and terminal payments. |
| Stamps will not update | Verify the original issuing till, the funding output, the fee limit and chain service availability. Check any pending submission before retrying. |

## Trust model

**Who holds the funds?** Customers approve purchases in their wallets. The merchant gateway controls the receiving wallet. Hosted checkout gives the shared service a dedicated unfunded cashier identity to issue invoices and submit customer responses. It retains pending signed payment data for recovery. Protect the service, database, backups and publishing account. Never supply the merchant receiving key. Refund approvals and withdrawal requests send no money.

**When is BSV accepted?** The gateway verifies the BRC-29 output and transaction ancestry. The store checks the signed receipt against the reserved sale, then checks the exact transaction ID with BSV Broadcaster. It requires `SEEN_ON_NETWORK` or later and no reported competing transaction. A successful submission or `ACCEPTED_BY_NETWORK` alone leaves payment pending. This zero-confirmation policy trusts the gateway, broadcaster and network's first-seen behaviour. It does not cover miner collusion.

**Which services need to agree?** Use a gateway that broadcasts to the instance the store queries. Before funding a till or accepting a card transfer, verify the loyalty broadcaster can see those transactions too. A missing transaction on that instance leaves the operation pending. The app preserves the original transaction and never automatically collects a replacement payment.

**Why does the customer approve a free item?** Showing a card earns stamps. Spending them requires the current holder’s wallet to sign one message. The customer scans the till QR, checks the item, cost and matching code, then shows the cashier a new QR. The till confirms the deduction and records the free item. There’s no customer payment or loyalty server. See the [counter instructions](docs/merchant-guide.md#issue-stamp-and-redeem) and [wallet integration](docs/wallet.md#redemption-from-a-customer-wallet).

**What can served code do?** The holder page requests grouped access to the wallet's collectibles basket. It requests no spending allowance or blanket signing permission. JavaScript served from that origin can exercise any permissions the customer has granted, including earlier grants. Protect hosting and build access. Revoke wallet permissions if the site is compromised.

**What if a till is lost?** The native app signs loyalty transactions using a separate per-till key stored in SecureStore. The fee limits are enforced locally. A compromised device could spend the funded balance. Revoking a cashier stops store access but cannot reclaim a key or move its existing cards. See the [security review and remaining checks](docs/security-review.md).

## Payment links and loyalty

Read the [wallet compatibility matrix](docs/integrations.md#wallet-compatibility) before enabling a new wallet. Open `/pay.html` without an invoice to check connectivity and network. A real checkout still requires the buyer's explicit approval. The customer-facing screen can also feed a native NFC driver. The fork supplies the hardware integration.

For loyalty, choose a stocked reward and fund the separate, limited issuer wallet. The customer shows one public card QR to earn stamps. The issuing till can opt into automatic stamps for that sale. Another approved till can [request a signed update](docs/merchant-guide.md#use-a-card-at-a-different-till). The issuer or its recovered replacement must be available to approve it. A free item needs a fresh proof from the current holder. The public reader caches verified transaction history and checks the current holder and latest output on every refresh. Optional Apple and Google presentation links require your own pass provider.

## Commission a till and rehearse recovery

1. Open **More → Go-live checks** as the owner. Verify both services, the till identity and a current rate. Pair a cashier in **Team** if needed. A separate testnet build can prepare a one-unit checkout plus applicable tax. Use a funded testnet buyer wallet and verify the receipt. Mainnet never offers this test sale.
2. In the demo café, open **More → Payments → Practise payment recovery**. Walk through a lost connection, replay a receipt and try an abandoned split. The exercise has separate stock and receipts.
3. For an integration test, run `npm run test:recovery -- ../bsv-merchant --store` with a migrated disposable `TEST_DATABASE_URL`. See [how to substitute a gateway adapter](TESTING.md#payment-recovery-lab). The fixture uses generated test identities and a simulated broadcaster.
4. For a live interruption, follow [the recovery guide](docs/merchant-guide.md#recover-on-another-till). The [recovery logic](src/pos/recovery.ts) only records existing receipts. [The service](server/recovery.ts) independently checks the original invoice before the owner can release unused stock. See the [gateway contract](docs/pilot-operations.md#gateway-contract-for-recovery) before enabling this with another provider.

## Before taking real payments

Use the checks for the features you enable.

- [ ] For online sales, place a testnet order, interrupt the return to the shop, then replay its signed event. Verify one paid order and one fulfilment. Test expired links, cancellation and pending-payment recovery.
- [ ] For WooCommerce, test the checkout layouts you offer. Confirm the transaction ID on the paid order. Rehearse a late payment on a cancelled order with [the plugin guide](docs/woocommerce.md).
- [ ] Use separate testnet and mainnet databases, endpoints and builds. Back up the store and practise restoring it.
- [ ] Pair two physical devices. Verify cashier approval, revocation, device authentication and a drawer handover.
- [ ] Pay a testnet invoice with the intended buyer wallet. Check QR scanning, merchant acceptance, broadcast, mining and the receipt in both tills.
- [ ] Interrupt checkout before and after acceptance. Verify one stock movement, one receipt and one drawer adjustment for a split sale.
- [ ] Fund an isolated testnet loyalty wallet. Test minting, delivery, transfer and redemption. Confirm the former holder cannot redeem and that a reused proof fails.
- [ ] Review the [remaining device checks](TESTING.md#required-before-real-funds) and agree on a recovery procedure for lost tills before distributing a pilot build.

## Further reading

- [Merchant guide](docs/merchant-guide.md) for the demo, pairing, staff workflows, returns and loyalty.
- [Product passports](docs/design/passports-and-pos.md) for GS1 scanning, serial tracking and recalls.
- [Architecture and failure modes](docs/design/2026-12-27-merchant-tools-design.md) and [design decisions](docs/design/decisions.md) for changes to checkout or custody.
- [Pilot operations](docs/pilot-operations.md) for backups, incident response and till replacement.
- [Video source and production notes](video/README.md) for adapting the walkthrough.

## Licence

Merchant Tools is open source under the [Apache License 2.0](LICENSE). It builds on Bitcoin SV Wallet. See [NOTICE](NOTICE) for attribution and [PATENTS](PATENTS) for the accompanying patent statement.

The [WooCommerce plugin](integrations/woocommerce/merchant-tools-bsv) is distributed separately under [GPL-2.0-or-later](integrations/woocommerce/merchant-tools-bsv/COPYING). See its [upstream attribution](integrations/woocommerce/merchant-tools-bsv/readme.txt).

[Back to the top](#merchant-tools)
