# Connect an existing register

[See how an order reaches your ledger](proprietary.md) · [Prepare a testnet gateway](first-payment.md) · [Test an interruption](recovery-lab.md)

Use [OpenAPI v1](openapi.yaml), the [Node SDK](../packages/payments/index.ts) or the [example POS](../examples/pos.ts). Keep every API token, database connection and webhook secret on a trusted server. The mobile app uses its wallet identity and signed store requests.

## Run the complete local exercise

With Node 22, npm and Docker running, run `npm ci` and `npm run sandbox`. The [launcher](../scripts/sandbox.mjs) creates a disposable PostgreSQL container on a random loopback port, applies the schema and removes its own container on completion. It ignores production database and merchant settings. No mainnet account, keys, funded test coins or sibling checkout are needed.

The [lab](../qa/gateway.ts) connects an example POS over HTTP, exercises two signed device identities, a simulated buyer and a testnet gateway, and deliberately loses replies. Look for the duplicate-till and webhook retry messages, followed by the standalone split-payment recovery and loyalty tests. The default [simulator](../qa/simulator/service/controller.ts) verifies signatures and produces signed invoices and receipts. Its funding, rates, network visibility, delivery and browser signing responses are fixtures. The lab tests protocol behaviour. It cannot prove a particular wallet's permissions, miner acceptance, finality or physical scanner performance.

If you already have the separate TypeScript reference controller, run `npm run sandbox -- ../bsv-merchant`. For a live testnet rehearsal, [deploy the store](../README.md#deploy-on-vercel) against your own testnet gateway, use a funded testnet customer wallet and complete [the pilot checks](../README.md#commission-a-till-and-rehearse-recovery).

## Bring up one location

1. Configure one store and one receiving gateway on the same network. Use a separate database for every environment. Migrate before updating the app. A successful `HEAD /api/store` checks the database schema and configuration. It does not create a shop.
2. In the owner app, choose **Set up my shop** and connect the owner wallet. Choose **Integrated checkout**, set the location to `amsterdam-01`, enter the service origins and save a EUR shop. Enable BSV, open a shift and check the counter. Pair a cashier through Team if needed. A terminal needs no product import.
3. Generate independent, random credentials with `openssl rand -hex 32`. Configure the server settings below. Supply the corresponding token as `POS_API_TOKEN` to the external connector and set `STORE_URL` to the HTTPS origin without a path. Run `npm run pos:create -- ORDER-1042 1080 EUR amsterdam-01`. The command prints a payment ID.
4. Match the order number and €10.80 on the till, tap **Request BSV** and have the customer approve the invoice. Wait for **Payment verified**. Query the same payment or consume its accepted event. Confirm the location, order ID, network, amount and currency against your own order before marking it paid.
5. Retry the original command. The ID and accepted result stay the same. Change the amount and expect HTTP 409. Never generate another order ID to resolve an uncertain payment.

### Server configuration

| Variable | Use |
| --- | --- |
| `POS_API_TOKEN` | Optional administrator credential with access to every location, dispatch and replay. At least 32 characters. Keep this out of tills and location connectors. |
| `POS_LOCATION_KEYS` | Optional JSON map from location ID to unique bearer token. Example shape `{"amsterdam-01":"<random-token>"}`. Each token must have at least 32 characters. |
| `TILL_LOCATIONS` | JSON map from an approved till’s public identity to its allowed locations. Example shape `{"<public-key>":["amsterdam-01"]}`. Omission lets approved operators use any location. With the map enabled, unlisted operators have no terminal or inbox access. Include owners who sell. |
| `WEBHOOK_URL` | One trusted HTTPS receiver shared across the merchant’s locations. Redirects fail. Never let a shopper supply the destination. |
| `WEBHOOK_SECRET` | Separate random secret of at least 32 characters, also on the receiver. |
| `MERCHANT_ID` | Receiving gateway public identity, also pinned by the reconciliation example. |

Set the integration credentials separately from the Expo build. A scoped connector can read only its location's payment API data. The shop still shares a currency, catalogue, stock pool, accounting rules, staff and loyalty programme. Location scoping applies to payment routing and reports. Use separate deployments for independent businesses, legally separate books or separate inventory. An assignment follows the authenticated till wallet. A display name or a locally entered device ID is insufficient for access control.

## Lifecycle and failure recovery

| Status | What happened | Safe next action |
| --- | --- | --- |
| `requested` | A POS order was saved. No invoice has been reserved. | Wait for a matching till, or cancel the request. |
| `pending` | One till reserved an invoice. | Keep that invoice open. Check the original till or use payment recovery. |
| `accepted` | Store verified the signed merchant receipt and checked the broadcaster. | Post the tender once in the existing POS. Keep the receipt and transaction ID. |
| `cancelled` | The request was withdrawn or the unpaid till order closed. | Keep the order mapping for audit. Start a new attempt only after confirming the original cannot settle. |

The immutable key is the merchant, location and external order ID. Amounts use the shop's two-decimal minor units. Optional `productIds` preserve the vendor references and ordering. The existing POS owns pricing, tax, receipts, stock and financial posting. Terminal payments start at pending and have a generated reference. Standalone sales use the shop journal and the existing [export job](accounting.md#run-an-export).

Use `getPayment(id)` for known IDs or `recover(locationId, externalOrderId)` after a lost reply. The versioned API cannot approve an invoice or cancel one already claimed by a till. [Owner recovery](merchant-guide.md#recover-on-another-till) checks the original gateway. A customer response uploaded to a link blocks ordinary cancellation. If it never reached the gateway and the invoice expired, only verified owner release can close it.

## Webhooks

Start the [reference receiver](../examples/webhook.ts) with `npm run pos:listen` in a test environment, setting `STORE_URL`, `POS_API_TOKEN`, `WEBHOOK_SECRET`, `POS_DATABASE_URL` and `POS_NETWORK=test`. It creates an example order table in that separate POS database and requests the sample order. Terminate HTTPS at a trusted reverse proxy and route `/events` to loopback port 3020. Use a new external ID for a different order.

Run `npm run pos:dispatch` with the store origin and an administrator credential on a trusted scheduler, for example once per minute. Serverless deployments also need this scheduler. Each invocation leases up to eight due deliveries for 60 seconds. The worker allows six seconds per request, retries failed deliveries with exponential backoff up to one hour and stops after ten attempts. Schedule more frequently if needed. Polling the payment API works without a receiver. Plan retention for event rows if you run without webhooks.

Verify the HMAC over the timestamp, a dot and the exact UTF-8 request body before parsing. The SDK rejects timestamps outside five minutes. Handle duplicates and out-of-order arrivals. Record the event ID transactionally or apply a conditional update using the payment ID as shown in the example. Return a 2xx after persisting. Use `deliveries(paymentId)` for history, then `replay(eventId)` and `dispatch()` to resend. Replay retains the same event ID. A status of zero in history indicates transport failure.

## Reconcile a business day

Manual terminal payments can include a `registerReference` in payment events and reconciliation output. The original `externalOrderId` remains system-generated for terminal payments. Integrated checkout continues to use the identifier from the upstream register.

Set `MERCHANT_ID` to the expected public key. Convert your local accounting boundaries into UTC milliseconds and run `npm run --silent pos:reconcile -- START_MS END_MS [statement.json]`. Start is inclusive and end is exclusive. The [connector](../examples/reconcile.ts) paginates results, verifies each receipt and writes one JSON record per accepted payment to standard output. Stage output and import only on a zero exit code. Use a fixed end time and overlap successive runs, deduplicating by payment ID. The SDK's `reconcile({locationId,from,until})` returns accepted totals for all matching records on each page. Do not sum those totals across pages.

An optional JSON array of provider records can match conversion proceeds and fees. Each record requires `paymentId`, `txid`, a unique provider `reference`, the shop `currency`, exact `sats`, `gross`, `fee`, `net` in minor units and an `at` timestamp. The sample supports one complete conversion per payment. It rejects duplicate or unmatched records, foreign currencies and inconsistent totals. Record variance separately from revenue. Adapt [the provider contracts](../packages/accounting/settlement.ts) for batched settlement, partial conversions, exchange rates, treasury observations or refund review. No adapter here executes withdrawals, refunds, conversions or staff payments.

## Wallet compatibility

**Merchant Tools is compatible with [BRC-100 wallets](https://bsv.brc.dev/wallet/0100) by design.** Customers open a private HTTPS payment link from a till QR or online checkout. Customers never need to register their wallet with the shop. Only staff and tills need merchant approval. Buyers approve each payment in their wallet.

The [payment page](../holder/pay.ts) reads the signed invoice. The [checkout code](../holder/customer.ts) uses the wallet interface to check the network, derive the BRC-29 output, request deferred signing and obtain a signed Atomic BEEF transaction with `noSend`. The merchant gateway handles submission. The wallet needs to be reachable from the page, grant the requested permissions and have enough BSV on the same network for the amount and fees.

The counter sign opens `/pay.html?network=mainnet` or `/pay.html?network=testnet` without an invoice. **Check wallet** reads the unlocked wallet’s network and provider version. This version can identify a shared SDK. It stays in the browser. The connection check does not sign a payment or certify a wallet build.

| Customer environment | Supported route | Check before a pilot |
| --- | --- | --- |
| BRC-100 wallet browser | Open the private payment link and approve once. The connection check at `/pay.html` is optional. | Deferred signing, BRC-29 derivation, Atomic BEEF, noSend and abort support require a funded testnet rehearsal. |
| Wallet with the matching Merchant POS protocol | Before approval, choose **Trouble opening the link? → Use two-way wallet QR instead** and scan the signed invoice | Wallet needs `bsvpos1:` support and compatible response QR framing. |
| BSV Desktop Collectibles | Receive, transfer and inspect a 1Sat card, approve a redemption on `/card.html` | Test the customer wallet build, identity, network, custom instructions and proof permissions. |
| Ordinary camera or web browser | Opens an HTTPS payment link or public balance checker | Opening a link alone grants no spending or redemption capability. |

The single-scan link carries a short-lived secret in its fragment. Keep it private. The server stores its digest and one sealed response. Never treat a link, screenshot, successful upload or customer confirmation as payment. A signed invoice covers the BSV amount. Compare the shop and fiat amount on both screens. Retry a lost upload from the same browser session using the saved response. The pilot caps the encoded response at 130,000 characters. If the link opens in an ordinary browser, copy the same link into the wallet browser. Only use the two-way fallback with wallets that implement that protocol, before signing. Keep the till visible. An uncertain signature or submission needs the original wallet and gateway checked before trying again.

For an existing wallet URL scheme, set `<meta name="mt-wallet-link" content="yourwallet://pay">` on [the payment page](../public/pay.html). This adds a customer-initiated link carrying the private invoice URL as a `url` query parameter. Configure only a handler you trust and verify the HTTPS origin inside the wallet. Prefer platform-verified universal links where possible.

Wallet vendors can register HTTPS app links for the merchant's verified domain and handle `/pay.html#…` inside the wallet browser. The [NFC adapter](../src/pos/customerDisplay.ts) hands the same expiring URL to an optional native NDEF driver while customer view is open. Device association, native entitlements, the NFC driver and hardware testing are deployment work.

### Optional wallet test results

Checkout works with an empty list. The payment page never checks a wallet against the published results. To share examples of successful payments in the public guide, follow these steps.

1. Complete [a first payment](first-payment.md#4-collect-and-verify-one-payment) yourself. Check the buyer app name and version on the buyer's device.
2. On the owner till open **Go-live checks → Share wallet test results · optional**. Confirm that the displayed receipt is yours, then enter the build and select **Payment link** or **Two-way QR**. Mark loyalty only after testing both earning and redeeming points.
3. Review the public guide. The store requires a paid BSV invoice and transaction ID. The owner attests to the wallet name, version, route and loyalty result. Remove a stale claim from the same panel and repeat the exercise after an upgrade.

`GET /api/v1/wallet-tests` returns the wallet, version, route, network, date and loyalty flag for the deployed network. It omits the linked receipt ID and customer details. Never put customer information into public fields. The list starts empty. A community rating, a successful wallet connection and automated tests with a simulated wallet are insufficient reasons to publish a result.

The separate `GET /api/v1/wallets` route ranks live [BSV Radar wallet listings](https://bsvradar.com/apps?category=wallet) by average rating, breaking ties by review count and then name. The public search API is limited to ten matches, so [the adapter](../server/walletDirectory.ts) reads the directory page data and caches results for an hour. If the page format changes, the guide still links to the directory. Wallet discovery never receives an invoice or customer identifier. The guide links to [BuyBSV](https://www.buybsv.com/) for purchase options outside testnet. Buying and exchange services are external.

### Loyalty passes

For optional presentation passes, add `<meta name="mt-apple" content="https://passes.example/apple">` or `mt-google` to [the holder page](../public/card.html). The chosen provider receives the public `card` reference when the customer follows the link. It must verify the chain state and handle platform signing, pass issuance, updates and revocation. A pass cannot approve a reward. The browser caches public loyalty transactions in local storage and revalidates the linkage and latest tip. Clearing site data rebuilds the history. A first read on a new device still scales with history length.

## Scoped connections

Set these JSON arrays as private store environment variables. Replace each placeholder with a different random secret (at least 32 characters) and choose a future expiry. Restart the service after changes. Keep legacy tokens and webhook configuration empty on new installations. Existing credentials retain their previous privileges.

```json
[
  {"name":"books","location":"web","permissions":["read"],"expires":"2027-12-01T00:00:00Z","token":"REPLACE_IN_SECRET_MANAGER"}
]
```

`MT_GRANTS` supports read (lookup and reconciliation), create (including refresh), cancel, refund (request and lookup) and events (delivery history). Add a second name and secret for overlapping rotation. Remove the old entry to revoke it. Only the separate administrator can dispatch or replay through the API. Avoid sharing a location among unrelated clients.

```json
[
  {"name":"shop","url":"https://shop.example.com/paid","secret":"REPLACE_SHOP_SECRET","locations":["web"],"events":["payment.accepted"]},
  {"name":"books","url":"https://books.example.com/events","secret":"REPLACE_BOOKS_SECRET","locations":["web","browser","requests"],"events":["payment.accepted","payment.cancelled"]}
]
```

`MT_WEBHOOKS` accepts operator-controlled HTTPS endpoints. Restrict outbound traffic to approved receivers. Events are snapshotted at creation. Each subscription has an independent delivery ID, ten attempts and its own signing secret. Never recycle destination names for a different business. URL changes disable existing queued deliveries to that destination. Drain old subscriptions before removing them. The legacy WEBHOOK_URL receives all events if set. Never configure a receiver twice. In the signed dashboard, open a payment and choose **Payment history** to inspect and retry a failed delivery. Deduplicate on event ID even on replay.

## Resume a connector after downtime

On PostgreSQL 16, migration installs an ordered change feed from that point onward. Use a separate `events` grant per location. Call `shop.changes(cursor)` or GET `/api/v1/changes?after=0`. Store the returned cursor as a string after committing the page. Read again while `more` is true. Deduplicate on deployment, network and position. Location filters can leave gaps. Give each network, merchant and grant a fresh inbox.

Each v1 entry contains a type, position, time, location and resource ID. Payment and settlement entries point to the payment. Refund entries point to the request for a refund. Request creation and cancellation point to the payment request. A change signals that you should read the authoritative record with the appropriate permission. Never submit an order or post revenue from a notification alone. Older v1 webhooks retain their original format.

[Python inbox example](../examples/changes.py) uses the standard library. Set SHOP_ORIGIN, EVENTS_TOKEN and an absolute INBOX_PATH outside your checkout, then run `python3 examples/changes.py`. Schedule repeated runs on the connector host. Keep one writer per inbox. The example stores metadata only. Use separate read access to retrieve payment details.

## Prepare a connector role

Run `node scripts/connect.mjs bookkeeper ledger web 2028-01-01 -` with your own connection name, location and future expiry. Review first, then append a new absolute file path in a private directory. Add its grant to MT_GRANTS in your secret manager. Restart the service and verify access. Remove the entry and restart to revoke it. These are presets for API integrations. Human staff use their wallet identities.

- **support** can inspect payments, including receipt evidence.
- **bookkeeper** can read payments and changes.
- **manager** also creates orders, cancels and submits refund records. A signed owner decision is still required.
- **woo** follows the [WooCommerce connection guide](woocommerce.md#prepare-a-connection).

All grants are limited to one location. Avoid personal information in order identifiers. API grants cannot approve a cashier, change owner settings, sign a refund or transfer funds.
