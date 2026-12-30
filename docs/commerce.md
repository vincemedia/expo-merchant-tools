# Online checkout

[Try checkout](https://merchant-tools-docs.vercel.app/checkout.html) · [Connect a cart](checkout.md) · [First testnet payment](first-payment.md)

The storefront owns the basket, taxes, stock and order. The shared store issues a BSV invoice via the merchant gateway and verifies a receipt without an open mobile app. The database and gateway must stay available. An uploaded response, return URL or browser message cannot authorise fulfilment.

New single-host preview installations already include the checkout origin, a random link secret and an unfunded cashier key. Preserve those values. Set return origins for any storefront. Existing installations and separate operators can configure the same settings manually.

1. Run the [store migration](../README.md#run-the-shared-service-locally). Configure a shop, gateway, rate provider and broadcaster on the same network. Set `BSV_NETWORK=testnet` first. Use a separate database per network.
2. On the store service set `CHECKOUT_ORIGIN` to its public HTTPS origin and `CHECKOUT_RETURN_ORIGINS` to a comma-separated list of exact HTTPS storefront origins. Set `CHECKOUT_SECRET` to an independent high-entropy secret of at least 32 characters. Keep links private. Rotating this secret invalidates links.
3. Provision a dedicated **unfunded** cashier signing identity in a secret manager. Supply its 64-character hexadecimal private key only to the backend and enrolment process as `CHECKOUT_CASHIER_KEY`. Never reuse a receiving wallet, owner or staff key. The dashboard can enrol and approve this identity using the steps below. For command-line enrolment, with a fresh gateway invitation in `CHECKOUT_INVITE`, run `npm run checkout:enroll` and approve the printed public identity in the merchant gateway. Remove the invitation. The identity can issue and submit invoices, never withdraw. The gateway holds the merchant funds.
4. Configure a separate location-scoped API token for your storefront and webhook delivery as in the [integration guide](integrations.md#server-configuration). The single-host template supervises both jobs automatically. On other hosts schedule `npm run checkout:recover` and `npm run pos:dispatch` independently, for example once a minute. Recovery checks up to 20 due submissions. Alert on persistent pending payments. Never replace an uncertain order.

## Set up without the mobile app

1. Visit `/dashboard.html` on your private store origin. Choose **Connect owner wallet**. Use the same network and public identity as the receiving gateway. Never enter a private key or recovery phrase on the site.
2. On first use, enter the shop name, currency, default tax rate and whether prices include tax. Review and approve the settings. Reconnecting to an existing shop loads it without replacing the settings. The website continues to calculate final order totals.
3. When `CHECKOUT_CASHIER_KEY` and `MERCHANT_GATEWAY_URL` are configured, choose **Online checkout → Check cashier**. Compare the full public key with the dedicated identity supplied by your operator through a separate trusted channel. Confirm the gateway address.
4. Choose **Enrol online cashier**. Check the identity again before **Approve this cashier**. Your wallet signs gateway and store requests. An expired invitation can be renewed. After a lost reply check the cashier status first. Choose **Revoke online access** to stop new invoices for that identity. Resolve pending payments before planned revocation. Select **Lock** when finished.
5. The single-host template reads the checkout variables, `POS_LOCATION_KEYS`, `WEBHOOK_URL` and `WEBHOOK_SECRET` from the deployment’s private `.env`. It sets the checkout origin from the store host. Recreate the store container after changing settings. Configure the recovery and webhook workers separately on a trusted host with the required credentials.

## Create an order

```ts
// Server only. Read prices and order identity from your shop database.
const { payment, url } = await merchant.createCheckout({
  locationId: 'web', externalOrderId: 'order-1042', amount: 1080, currency: 'EUR',
  successUrl: 'https://shop.example.com/orders/1042',
  cancelUrl: 'https://shop.example.com/orders/1042'
})
// Save payment.id before redirecting the buyer to url.
```

Retry identical terms with the same location and external ID. A changed order returns 409. An expired, unsubmitted quote can be refreshed by repeating creation. The previous link stops working when the invoice changes. A submitted order keeps its original transaction. Use `refreshCheckout(id)` for recovery and `cancel(id)` to close an unsubmitted checkout. The return link alone never cancels an order. Always check the signed event and re-read the payment on the server. Match its ID, order, network, location, amount, currency and accepted status before fulfilling once. Use [acceptHostedOrder](../examples/storefront.ts) in your payment.accepted handler. The [HTTP listener example](../examples/webhook.ts) shows how to pass the raw body and headers to handleWebhook. Its own order handler is for integrated tills. Retain external receipts and accounting entries in your existing system.

## Payment trust

Customers approve a BRC-29 output through their own BRC-100 wallet. The served page can exercise granted permissions, so protect the publishing account and origin. The store saves the submitted frame before contacting the gateway. A retry asks for the existing receipt first and can submit only the saved frame. Acceptance requires a signed receipt from the pinned merchant for the same invoice, satoshis and transaction, plus an independent BSV Broadcaster read of that transaction at SEEN_ON_NETWORK or later with no competing transaction. This zero-confirmation policy excludes miner collusion. Review the [wallet and recovery limits](integrations.md#wallet-compatibility) before piloting.

### Choose the verification policy

The store uses a signed receipt and checks the transaction independently for both till and hosted payments. Choose a policy in the store service environment. Leave the defaults in place to continue with one broadcaster. Restart the service and check **System → Payment verification**. A change to the verification configuration requires a fresh live review.

| `BSV_VERIFICATION` | Evidence required after receipt verification |
| --- | --- |
| `network` (default) | One network sighting at the existing acceptance threshold |
| `multiple` | An explicit `SEEN_MULTIPLE_NODES`, `MINED` or `IMMUTABLE` status |
| `dual` | Both configured broadcasters independently meet the network threshold for the same transaction |

These options measure network visibility. None requires waiting for a particular number of blocks. An issued hosted invoice retains its original requirements even if the shop relaxes its policy. Finish pending payments before removing a provider.

For redundancy, set `BSV_SECOND_BROADCASTER_URL` to another trusted HTTPS BSV Broadcaster root on a different host. Check that both instances track the gateway's transactions on the same network. Each receives the public transaction ID on each check. They must support `GET /tx/{txid}` and `GET /health`. Keep the primary set to the gateway's broadcaster (`MT_BROADCASTER` in the packaged installation or `BSV_BROADCASTER_URL` in a standalone store). The gateway remains responsible for submission. The backup only reads status. Loyalty operations keep their original broadcaster.

The store checks both sources in parallel. In network and multiple modes a timeout, network outage, HTTP 404, 429 or server error on the primary allows a positive backup result. A pending primary stays pending. A conflict, rejection or malformed response from either source holds the order. After a conflict or rejection with two sources, a hosted checkout requires both to agree on a later check, even if one goes offline. Dual mode requires both sources every time. Check the original order again after the issue clears.

### Resolve a payment exception

Open **Payments** and search by the order, invoice or submitted transaction ID.

- **Checking receipt** shows saved responses awaiting verification. Open **Payment history** and choose **Check original payment**. Never collect again to resolve a lost reply.
- **Payment exceptions** shows conflicts, invalid evidence, invoice or receipt mismatches, and late or incorrectly priced responses. Compare the original invoice with the merchant wallet. Add a private reconciliation note with the record reference. Notes cannot mark an order paid.
- **Expired quotes** shows unsubmitted quotes past their deadline. After checking for an earlier payment, reopen the private request or recreate the hosted checkout with the same order ID. The previous quote stops working.
- **Paid · delivery failed** means the store accepted payment. Retry the notification after checking the destination.

The BRC-29 checkout requires the exact signed amount. A rejected short or excess response is an attempt and does not prove funds moved. Never issue a refund or calculate a balance from it. Use [private requests with deposits](payment-links.md) for payments in parts. Sending BSV directly to a wallet address bypasses invoice verification and is outside this flow.

## Embed the storefront button

Serve the script from your checkout origin. Add this to the shop cart page.

```html
<script defer src="https://pay.example.com/pay-button.js"></script>
<pay-with-bsv endpoint="/checkout/bsv"></pay-with-bsv>
```

Wire the shop route to [beginCheckout](../examples/storefront.ts). Pass the configured shop origin, an authenticated cart loader and a function that persists the payment ID on the order. The button posts an empty JSON object with a custom header, disables duplicate clicks and only opens a checkout at the script's origin. Apply your existing CSRF protection and keep cross-origin requests disabled on the cart route.

## Local checkout lab

With Node 22, dependencies installed and Docker running, run `npm run dev:commerce`. Open the printed loopback address, create an order and simulate approval. Set LAB_PORT to change port 3377. Ctrl+C removes the disposable database. Run `npm run dev:commerce -- --smoke` for the automated round trip.

The lab runs a real PostgreSQL store, a local HTTP payment API and an in-process testnet gateway simulator. It generates disposable identities, pairs a cashier and validates the output, signed receipt, network gate and webhook. Rates, buyer funding, network visibility and delivery are simulated. No wallet is connected and no transaction is broadcast. The production server never imports the lab. If you have the separate TypeScript reference controller checkout, use `npm run sandbox -- ../bsv-merchant`.

## Wallet handoff

Open the private payment link and choose **Connect wallet** to unlock your BRC-100 wallet. The page checks the network before offering approval and again before signing. **Scan or copy this payment link** lets you open the same payment on another device or in your wallet browser. The QR is generated locally. Approve on one device only. Keep the link out of analytics, logs and support tickets. For an explicitly trusted app handler see the [wallet link settings](integrations.md#wallet-compatibility). No customer wallet keys or payment frames pass through a pairing relay.

## Match settlement proceeds

Run `npm run settlement:sync -- <from-ms> <until-ms>` on the backend after migration. The optional time range includes the start and excludes the end. Set SETTLEMENT_ORIGIN to your provider adapter's HTTPS origin (without a trailing slash), SETTLEMENT_TOKEN to a dedicated read-only credential, and MERCHANT_ID to the merchant public identity. The [adapter](../packages/accounting/provider.ts) verifies the payment receipt first via [reconcilePayment](../packages/accounting/settlement.ts). Then it requests `GET /v1/settlements/{test|main}/{paymentId}` with a bearer token. Return 404 while unmatched or 200 with a JSON object like this.

```json
{"paymentId":"b7702146-6bb9-4ebe-9f31-db10ae4257c9","txid":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa","sats":21600000,"currency":"EUR","gross":1080,"fee":12,"net":1068,"reference":"batch-12-line-7","at":1800000000000}
```

All amounts except sats are minor units. Use one complete settlement per payment. The database enforces unique references per provider and one match per payment. It retains the fee, net and difference from the original sale. Retry after fixing errors. No currency is sold or withdrawn. The [local lab](../qa/simulator/commerce.ts) includes a working fixture. Its smoke test checks that a second sync finds nothing to post.

## Owner-approved returns

For an accepted hosted order, call `merchant.requestRefund({paymentId, externalRefundId, amount, reason})` from the external system or run `npm run refund:review -- <payment-id> R1 250 "Returned item"`. Reuse the same refund reference for retries. Each pending or approved request reserves part of the original total. Declines free that amount. The owner signs the exact terms in the dashboard. Staff cannot sign for them.

Run `npm run refund:review -- <request-id>` to verify the receipt and owner signature against MERCHANT_ID before handing an approved record to a back office. Deduplicate on idempotencyKey. Keep the actual refund and credit note in the original system. Approval never transfers BSV, changes stock or marks a customer reimbursed. For standalone orders use the existing till returns workflow.

## Merchant dashboard

Open `/dashboard.html` at the store origin. Use **Explore demo café** to practise without credentials. It runs in memory and resets on exit. To read the shared store, connect a BRC-100 wallet on its network with the owner identity configured in MERCHANT_ID. Each report and decision is signed. Choose **Lock** before leaving the computer.

The seven UTC days show accepted payments in the shop currency by acceptance date. Matched net covers only payments with an imported settlement. Searching by order, location, transaction or payment ID filters the list independently of these totals. Open a row for settlement details. The dashboard covers API payments across hosted, terminal and integrated locations. Cash sales and standalone orders stay in the till reports.

The web UI adapts the supplied Commerceo overview, metric cards, weekly chart and order list to Merchant Tools. The pages share the existing React build and use local Nunito fonts. They require no separate admin service or proprietary template assets.

## Developer playground

Open `/playground.html` on a built store or in the local lab. No login is needed. Enter an example order, choose a currency and simulate a successful payment, lost gateway reply, network conflict or cancellation. Replay an accepted event to see why fulfilment must be idempotent. The TypeScript example updates with the order.

The playground runs locally in the browser. It uses the till’s satoshi rounding function and a fixed example rate. Events contain placeholders and cannot pass authentication. Run the lab to exercise real service calls and signature checks with disposable identities.

## Background processing

The single-host store starts two independent loops with `MT_WORKERS=1`. Each waits 15 seconds after completing its previous batch. Checkout recovery only examines saved submissions. Delivery runs when webhooks are configured. Database leases protect overlapping workers. For serverless hosting set a distinct random `MT_JOB_SECRET` (32 characters minimum) and schedule HTTPS POSTs to `/api/v1/jobs/recover` and `/api/v1/jobs/dispatch` using an Authorization bearer header. Recovery handles one due invoice per serverless call. Schedule enough calls for your load or run the persistent worker. Never put the secret in a URL. An HTTP success means the job ran. Check individual payment outcomes separately.

## Browser terminal

Open `/dashboard.html#terminal` on your own store. Use an owner wallet or a cashier already approved in the store. If restricting till locations, assign the cashier to `browser`. Online checkout must be enrolled. Enter a total and show the QR. Keep the tab open until it shows Paid. After reloading the same tab, connect the same wallet to recover its active order. Check the dashboard before replacing an order from a lost tab. Lock before handing over the device.

Use **Requests** to create a private link, allow optional deposits and share the QR. Each contribution gets its own verified checkout. Use **Refresh requests** to check balances. A selected deposit locks its amount for that pending checkout. Cancellation is limited to unused requests. Share the original request link for the remaining amount. This workflow collects payment only. Your existing system still owns the tax invoice and fulfilment.

## Report a refund completed elsewhere

Keep the original refund request ID. After an approved refund has actually been handled by the external provider, a connector with refund permission can call `shop.reportRefund({id, amount, currency, provider, reference})`. The amount is the full approved amount in minor units. Use a unique external receipt reference. The server verifies the original signed approval, rejects changes and returns the original record on identical retries. It never signs or sends funds. The dashboard labels the connector’s report separately. Reconcile against provider records before posting it as settled.
