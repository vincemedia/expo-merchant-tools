# Run your first demo

[Try the browser demos](https://merchant-tools-docs.vercel.app/) · [First testnet receipt](first-payment.md) · [Choose an integration](architecture.md#where-to-integrate)

## Quick start

Use npm with Node.js 22.x, version 22.13 or later. The [lockfile](../package-lock.json) and [local patches](../patches) provide the wallet dependencies. No separate wallet repository is required.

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
| Price a basket without Docker or a device | [Calculate a sale](getting-started.md#calculate-a-sale-without-a-device) |
| Try a shift without a server or wallet | [Build the mobile app](build-your-own.md#run-the-mobile-app) and choose **Open demo café** |
| Exercise hosted checkout, signed webhooks, refunds and settlement | `npm run dev:commerce -- --smoke` with Docker |
| Test till recovery, duplicate submissions and loyalty transfers | `npm run sandbox` with Docker |

Both automated labs remove their own PostgreSQL containers. Funding, exchange rates and network responses are simulated. To exercise a reference gateway checkout, [substitute its controller](integrations.md#run-the-complete-local-exercise). Before going live, [rehearse on testnet](trust.md#commission-a-till-and-rehearse-recovery) with the intended wallet and gateway.

### Calculate a sale without a device

Run this from the repository root. It uses the same [pricing rules](../src/pos/store.ts) as the till and store, with no simulator, database, wallet or network call.

```sh
npx tsx -e '
  import { defaults, empty, menu, totals } from "./src/pos/store"
  const lines = [{ ...menu[0], qty: 2 }, { ...menu[1], qty: 1 }]
  console.log(totals({ ...empty(), lines }, defaults))
'
```

Two cappuccinos and a flat white give `{ gross: 1080, tax: 89, total: 1080, subtotal: 991 }`. Prices are in euro cents and include 9% tax. Change `defaults` in the call to `{ ...defaults, included: false }` to see the same menu with tax added at checkout.

### Reuse one part of the starter

For a separate backend, run `npm run sdk:pack` in this repository. Copy the tarball from `dist/` to your backend project, then run `npm install ./merchant-tools-payments-0.1.0.tgz` there. This gives you a dependency-free Node 22 client with TypeScript declarations. The other workspaces are source packages for forks.

| Workspace | Entry point |
| --- | --- |
| `@merchant-tools/payments` | [Create, recover and reconcile payments and verify webhook signatures](../packages/payments/index.ts) |
| `@merchant-tools/core` | [Money, orders, stock and catalogue import](../packages/core/index.ts) |
| `@merchant-tools/bsv` | [Signed gateway operations, receipts and recovery](../packages/bsv/index.ts) |
| `@merchant-tools/loyalty` | [Card issuance, historical verification and redemption proofs](../packages/loyalty/index.ts) |
| `@merchant-tools/accounting` | [Journals, reports, exports and settlement matching](../packages/accounting/index.ts) |
| `@merchant-tools/passports` | [GS1 identifiers and product passport links](../packages/passports/index.ts) |
| `@merchant-tools/ui` | [Native controls, QR codes and customer display drivers](../packages/ui/index.ts) |
| `@merchant-tools/server` | [Store handler, readiness and webhook delivery](../packages/server/index.ts) |
