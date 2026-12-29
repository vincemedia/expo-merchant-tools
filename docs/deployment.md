# Host the store

## Run without a database

The demo café, public loyalty card page, wallet connection guide and browser playground can run without a database. Leave `DATABASE_URL` unset. After `npm ci`, run `npm run build:service` and `npm run store`. Open [the playground](http://127.0.0.1:3019/playground.html) or [the wallet guide](http://127.0.0.1:3019/pay.html?network=testnet). Use HTTPS for a device wallet.

In this mode, the wallet directory remains available and the list of shop-tested wallets is empty. The shared store, live checkout, payment recovery and reconciliation endpoints return HTTP 503. They cannot accept payments or write simulated receipts. A merchant who needs those features can use their own PostgreSQL instance.

## Install a complete test shop

Choose this route for a new single-host pilot. The [operator wizard](../scripts/install.ts) starts a separate receiving gateway, wallet storage, the store API and two persistent PostgreSQL databases. If an operator already runs your gateway, [host only the store](#run-the-shared-service-locally).

**Before you start**

- Use a dedicated machine with Docker Compose v2, Node.js 22, npm, Go with toolchain downloads enabled, curl, tar and OpenSSL with `-addext`. The [build script](../scripts/build-receiver.sh) verifies a pinned Go Wallet Toolbox archive and builds Linux binaries for the Docker engine. Use a local Docker engine with access to the deployment directory.
- Point two distinct public DNS names at the machine. Allow incoming TCP 80 and 443 for Caddy and outbound access for certificates, rates and BSV services. Leave database, wallet storage and raw gateway ports private.
- Have the wallet operator provision a recoverable **testnet** merchant identity that the owner can unlock in the app. Supply its protected file containing a 32-byte hex key. The installer copies that key to the gateway host. Anyone with access to the key or Docker daemon can control the receiving wallet. Never paste a key or recovery phrase into a web form, app setting or command. If the owner wallet cannot share that identity with a gateway, arrange a compatible wallet before continuing.
- Pick a new directory outside the checkout with an existing private parent. Keep it on persistent storage. Do not mix test and production keys or deployments.

From the repository root, install dependencies and optionally test the stack with disposable credentials. The smoke test publishes no ports and removes its own volumes.

```sh
npm ci
npm run test:shop
npm run install:shop -- /srv/merchant-test /run/secrets/test-merchant.key
```

Open the temporary loopback URL printed in the terminal. On a remote host, forward its displayed port over SSH to the same local port and use the exact URL. Compare the public key with the owner's wallet, enter the shop name and both hostnames without `https://`, select **Testnet** and start installation. Leave the wizard open during startup.

The installer waits for the private services, checks the gateway identity and network, then checks the two public HTTPS origins. Download **owner-setup.png**, stop the wizard with Ctrl+C and [connect the owner till](first-payment.md#owner-setup-qr). This leaves the services running. The wizard does not fund wallets, create a shop in the app, approve staff, configure an external POS or prove that a wallet can complete a payment.

**If startup fails**, inspect `docker compose --profile public ps` in the deployment directory. Check DNS, TLS, firewall rules and service health. Keep logs private. After correcting the cause, run `docker compose --profile public up -d --wait` there. From the repository, run `npm run check:shop -- /srv/merchant-test` to recheck the original services and generate a missing QR. If the stored QR differs, verify the owner and both addresses before archiving the old QR. Never start a second gateway against the same wallet to resolve a failure.

**Operate the pilot** with a single gateway writer. Make encrypted backups of the private directory including hidden files, both database volumes and the gateway state volume. Test restoration in isolation. Record the expiry of `storage.crt` and replace its private key and certificate together before the 365-day expiry, then recreate the internal proxy and gateway and rerun checks. Caddy manages the public certificates separately. Use `docker compose --profile public stop` to pause the stack. Deleting volumes loses records. Add scoped [integration credentials](integrations.md) to the store service only when needed. Complete the [pilot checks](trust.md#before-taking-real-payments) before a separate mainnet rollout.

## Run the shared service locally

Use one store deployment per merchant identity and network. The store manages orders and reports. The separate merchant gateway holds the receiving wallet. For a simulated gateway, use the [local lab](getting-started.md#try-an-online-order).

### Bring up a persistent store with Docker Compose

After `npm ci`, set `MERCHANT_ID` to the **public** identity for your testnet store, and `MERCHANT_GATEWAY_URL` to the trusted gateway origin for BSV checkout. Put a random hex password from `openssl rand -hex 32` in `STORE_DB_PASSWORD`. Save these in your local, untracked `.env` and keep the password stable across restarts. See [the environment template](../.env.example). Keep `BSV_NETWORK=testnet` for development.

```sh
npm run selfhost
curl -I http://127.0.0.1:3019/api/store
```

[Compose](../compose.yaml) provisions persistent PostgreSQL, runs the schema migration, starts the store with its checkout, dashboard, playground and loyalty pages, and waits for readiness. Expect HTTP 204 and `x-store-network: testnet`. Run `docker compose down` when finished. The database volume persists. To connect a phone, keep it running behind trusted HTTPS. Use a separate Compose project and database volume for each environment. Back up existing data before migrations.

### Run directly on Node

The [Node server](../server/start.ts) and [Vercel function](../api/store.js) use the same [HTTP handler](../server/handler.ts). You can run the store tests without a live gateway.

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

To connect a test till, set `MERCHANT_ID` in the same shell to your testnet gateway's compressed public identity key, then run `npm run store`. The app needs the HTTPS origins of both the store and the separately deployed gateway. The gateway runs separately and holds the receiving wallet. The [gateway fixture](../qa/gateway.ts) shows the expected protocol and [TESTING.md](../TESTING.md#repeat-the-automated-checks) explains how to run it with a reference checkout.

- Check `curl -I http://127.0.0.1:3019/api/store` from another terminal. Expect `204` and `x-store-network: testnet`. A `503` means readiness failed. Check the merchant key, database and migrations. An ordinary browser GET returns `405`.
- Put the service behind HTTPS that the test device can reach and trust. Route the full origin, including `/card.html` and its assets. Enter the base origin without `/api/store` during [owner setup](merchant-guide.md#2-set-up-the-owner).
- After testing, stop the Node process and run `docker stop merchant-tools-db`. This deletes the disposable database.

### Configuration

See [the environment template](../.env.example). Export server variables in the process running the scripts. Expo reads public settings at build time. Keep credentials, recovery phrases and private keys out of `EXPO_PUBLIC_*` variables.

| Name | Where | Meaning |
| --- | --- | --- |
| `BSV_NETWORK` | Mobile build and service | testnet by default, mainnet for the explicit pilot. Use separate deployments and databases. |
| `DATABASE_URL` | Service only | PostgreSQL connection. Use a pooled TLS URL for Vercel. |
| `MERCHANT_ID` | Service only | Public identity key of the authorised merchant, 66 hex characters. |
| `MERCHANT_GATEWAY_URL` | Service only | Required by hosted checkout. Pin the reference gateway’s HTTPS root for [owner recovery](pilot-operations.md#recover-a-shift). Without it, recording signed receipts still works but releasing an expired order on a replacement till is disabled. |
| `CHECKOUT_ORIGIN`, `CHECKOUT_RETURN_ORIGINS` | Hosted checkout | Public service origin and allowed shop origins. See [server setup](commerce.md). |
| `CHECKOUT_SECRET`, `CHECKOUT_CASHIER_KEY` | Hosted checkout | Independent link secret and an unfunded cashier signing key. Keep both in server secret storage. |
| `SETTLEMENT_ORIGIN`, `SETTLEMENT_TOKEN` | Sync job | Optional provider adapter and read-only credential. |
| `EXPO_PUBLIC_MERCHANT_GATEWAY_URL` | Mobile build | Optional default HTTPS gateway root for owner setup. Match the service setting. |
| `BSV_BROADCASTER_URL` | Service only | Optional HTTPS root of the BSV Broadcaster tracking gateway payments. Omit the trailing `/tx`. Defaults to the public instance for the chosen network. |
| `SECOND_RATE_URL` | Service only | Optional independent feed. Each feed must return a fresh price in the shop currency. The hosts must differ and prices must agree within 2%. Configuring this disables fallback. Invalid, stale or future quotes stop checkout. |
| `STORE_METRICS` | Service only | Set to 1 to log a request ID, HTTP status and processing time. |
| `EAS_PROJECT_ID` | Mobile build | Project UUID for the linked Merchant Tools project. |
| `RATE_URL` | Service only | Leave blank for automatic selection. USD uses [WhatsOnChain](https://api.whatsonchain.com/v1/bsv/main/exchangerate) with CoinGecko on transport or HTTP failure. Other currencies use CoinGecko directly. An explicit HTTPS simple-price feed must return bitcoin-cash-sv, the lower-case currency price and last_updated_at in seconds. The exact WhatsOnChain endpoint can also be pinned for USD. |
| `PORT` | Self-host | HTTP port, default 3019. |
| `EXPO_PUBLIC_STORE_URL` | Mobile build | Optional default store origin. Staff can enter this during setup. |
| `EXPO_PUBLIC_BSV_BROADCASTER_URL` | Mobile build | Optional HTTPS BSV Broadcaster root for loyalty fees, submission and status. |
| `TEST_DATABASE_URL` | Test process only | Disposable migrated PostgreSQL instance. Tests insert sample stores. |

### API credentials and scheduled jobs

Use [separate credentials for each role](integrations.md#server-configuration). On the store, `POS_LOCATION_KEYS` maps locations to tokens. Give each connector only its own token. The store’s `POS_API_TOKEN` grants access across locations, including dispatch and replay. Configure `TILL_LOCATIONS` to restrict operators to assigned locations. Locations share the shop’s inventory, currency and staff.

For online orders, [enrol a dedicated checkout cashier](commerce.md) and configure `WEBHOOK_URL` and `WEBHOOK_SECRET`. The store sends all locations to one HTTPS receiver. Route events by location if several systems need them.

| Job | Run it with | Purpose |
| --- | --- | --- |
| `npm run checkout:recover` | Store database, merchant, network, cashier and gateway settings | Check up to 20 due submissions and recover missed replies. |
| `npm run pos:dispatch` | `STORE_URL` and the store administrator token | Deliver queued webhooks and retry failed deliveries. |
| `npm run settlement:sync` | Store database, merchant, network and [provider credentials](commerce.md#match-settlement-proceeds) | Import available settlement records. |

Schedule recovery and dispatch separately on a trusted host, for example once a minute. Monitor pending payments and failed deliveries. A web build alone starts no scheduled jobs.

## Deploy on Vercel

For a public demo, follow step 2 alone and leave `DATABASE_URL` unset. For a live store, follow all steps below.

1. Provision PostgreSQL and run `DATABASE_URL="$DIRECT_DATABASE_URL" npm run db:migrate` from a trusted environment. For an existing shop, follow the [backup and migration procedure](pilot-operations.md#upgrade-a-shop).
2. [Import your fork](https://vercel.com/new) with the repository root as the project directory. Choose **Other**, Node 22.x and `npm ci`. Include development dependencies for the build. [vercel.json](../vercel.json) bundles the store handler and builds the customer and merchant pages.
3. Set a pooled TLS `DATABASE_URL`, `MERCHANT_ID`, `BSV_NETWORK` and any rate or broadcaster overrides. Isolate preview deployments from production. Run the receiving gateway separately as a long-lived service.
4. For online checkout, configure the [hosted checkout settings](commerce.md) and [scheduled jobs](deployment.md#api-credentials-and-scheduled-jobs). Open `/playground.html` to test the static bundle and `/dashboard.html` to verify owner access.
5. Check `HEAD /api/store`, [the wallet connection test](../public/pay.html), [the holder page](../public/card.html) and its [permission manifest](../public/manifest.json) over HTTPS. Confirm signed requests reach the service without a login redirect. Set the mobile store origin and pair a test till.
6. For a mobile fork, link your own EAS project. The [development and preview profiles](../eas.json) use testnet. The pilot profile selects mainnet. For a configured mainnet shop, run `npm run pilot:check` in the trusted release environment and follow the [release gate](pilot-operations.md#release-gate).
