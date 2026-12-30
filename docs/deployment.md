# Host the store

## Run without a database

The demo café, public loyalty card page, wallet connection guide and browser playground can run without a database. Leave `DATABASE_URL` unset. After `npm ci`, run `npm run build:service` and `npm run store`. Open [the playground](http://127.0.0.1:3019/playground.html) or [the wallet guide](http://127.0.0.1:3019/pay.html?network=testnet). Use HTTPS for a device wallet.

In this mode, the wallet directory remains available and the list of shop-tested wallets is empty. The shared store, live checkout, payment recovery and reconciliation endpoints return HTTP 503. They cannot accept payments or write simulated receipts. A merchant who needs those features can use their own PostgreSQL instance.

## Install a complete test shop

Choose this route for a new single-host pilot. The [operator wizard](../scripts/install.ts) starts a separate receiving gateway, wallet storage, the store API and two persistent PostgreSQL databases. If an operator already runs your gateway, [host only the store](#run-the-shared-service-locally).

Using a reviewed installer archive? Follow the [packaged installation](distribution.md) to skip npm, Go and compilation. Both routes require a trusted host and the same DNS, wallet and recovery precautions.

**Before you start**

- Use a dedicated machine with Docker Compose v2, Node.js 22, npm, Go with toolchain downloads enabled, curl, tar and OpenSSL with `-addext`. The [build script](../scripts/build-receiver.sh) verifies a pinned Go Wallet Toolbox archive and builds Linux binaries for the Docker engine. Use a local Docker engine with access to the deployment directory.
- Point two distinct public DNS names at the machine. Allow incoming TCP 80 and 443 for Caddy and outbound access for certificates, rates and BSV services. Leave database, wallet storage and raw gateway ports private.
- [Create a dedicated receiving wallet](#create-a-dedicated-receiving-wallet) or have the wallet operator provision a recoverable **testnet** merchant identity that the owner can unlock in the app. Supply its protected file containing a 32-byte hex key. The installer copies that key to the gateway host. Anyone with access to the key or Docker daemon can control the receiving wallet. Never paste a key or recovery phrase into a web form, app setting or command. If the owner wallet cannot share that identity with a gateway, arrange a compatible wallet before continuing.
- Pick a new directory outside the checkout with an existing private parent. Keep it on persistent storage. Do not mix test and production keys or deployments.

From the repository root, install dependencies and optionally test the stack with disposable credentials. The smoke test publishes no ports and removes its own volumes.

```sh
npm ci
npm run test:shop
npm run install:shop -- /srv/merchant-test /run/secrets/test-merchant.key
```

Open the temporary loopback URL printed in the terminal. On a remote host, forward its displayed port over SSH to the same local port and use the exact URL. Compare the public key with the owner's wallet, enter the shop name and both hostnames without `https://`, select **Testnet** and start installation. Leave the wizard open during startup.

The installer waits for the private services, checks the gateway identity and network, then checks the two public HTTPS origins. Compare both public identities and [continue in the owner dashboard](shop-setup.md). For a native till, download **owner-setup.png**, stop the wizard with Ctrl+C and [connect the owner till](first-payment.md#owner-setup-qr). This leaves the services running. The wizard does not fund wallets, create a shop in the app, approve staff, configure an external POS or prove that a wallet can complete a payment.

The single-host template pins wallet submission and independent store checks to the same `MT_BROADCASTER` HTTPS base. Installation compares both running containers and checks service health on a public installation. Set the same mobile broadcaster override for custom deployments. These checks cannot prove a funded payment.

For upgrades, back up and rehearse a restore first. Apply the store migration including `mt_presentations.proof`. Update the matched gateway and storage binaries, compose template and private configuration together. Older templates need `MT_BROADCASTER` in the deployment environment. Use the value for the shop network from [the default endpoints](../src/pos/broadcaster.ts). Rebuild and deploy the receiver and storage together for dated activity and verified outgoing fee amounts. Earlier activity responses have no wallet time or fee. Gateways predating signed activity cannot export wallet history.

**If startup fails**, inspect `docker compose --profile public ps` in the deployment directory. Check DNS, TLS, firewall rules and service health. Keep logs private. After correcting the cause, run `docker compose --profile public up -d --wait` there. From the repository, run `npm run check:shop -- /srv/merchant-test` to recheck the original services and generate a missing QR. If the stored QR differs, verify the owner and both addresses before archiving the old QR. Never start a second gateway against the same wallet to resolve a failure.

**Operate the pilot** with a single gateway writer. Use the [encrypted backup and maintenance commands](#back-up-and-restore-the-whole-shop) and test restoration in isolation. Caddy manages the public certificates separately. Use `docker compose --profile public stop` to pause the stack. Deleting volumes loses records. Add scoped [integration credentials](integrations.md) to the store service only when needed. Complete the [pilot checks](trust.md#before-taking-real-payments) before a separate mainnet rollout.

## Create a dedicated receiving wallet

Use a private owner computer with this checkout and dependencies installed. Close screen sharing, terminal recording and remote sessions. The owner phone and gateway will share control of a hot receiving wallet. Anyone who can read the key or control the Docker host can move its funds. Keep savings on an independent wallet. Cashiers only need their own identities.

```sh
umask 077
mkdir -m 700 "$HOME/merchant-test"
npm run wallet:create -- "$HOME/merchant-test/merchant.key"
```

Type `CREATE` in the local terminal. Write the words down offline and re-enter them when prompted. The command checks that they restore the same wallet before writing a new key file. It uses the mobile wallet’s first profile. Restore the words **only on the owner device**. Compare the public identity with the installer. You can scan the initial owner QR before restoring to catch a mismatch before saving the wallet. If using a previously provisioned dedicated wallet, confirm it supports the same identity on the phone and gateway. A customer payment address alone cannot configure a receiver.

Mount the protected key on the gateway through your own secret manager. Never enter words or private keys in the wizard, source code, environment, cashier app or a support request. Keep the receiving key backup and the full storage backup below. Recovery words restore control of the identity. Wallet storage also holds the information needed to find and use past payments.

**Before a separate mainnet installation**, repeat the process with a different dedicated wallet. Install the `age` CLI and make a passphrase-encrypted key backup on the trusted owner computer. Keep a copy and the passphrase separately. Use the actual protected paths on the host.

```sh
age -p -o /secure/merchant.key.age /run/secrets/live-merchant.key
npm run install:shop -- /srv/merchant-live /run/secrets/live-merchant.key /secure/merchant.key.age
```

Store a separate offline copy of the encrypted file before installation. The standard wizard enables mainnet only after decrypting that copy and checking the key matches. The prompt requires an interactive trusted terminal. This checks key recovery only. Complete the [funded pilot checks](release-criteria.md) separately. Custom gateways need their own controls.

## Back up and restore the whole shop

These commands target the included single-host Compose template. Install `age` and `age-keygen`. Run `npm run test:restore` first. It creates a disposable test stack with data in both databases, encrypts it, restores into a different project and checks a restarted receiver. It never uses your shop.

1. On a separate trusted recovery computer, run `age-keygen -o /secure/shop.agekey`. Protect the identity file offline and keep a second secure copy. Send only the public recipient beginning with `age1` to the deployment host.
2. Finish all payments, sync the tills and close checkout. Use a protected, encrypted host filesystem with room for both database dumps. The backup briefly stops writers. It saves the shop configuration, compiled application, receiving key, storage credentials, TLS material, both PostgreSQL databases, table counts and gateway state. The public proxy reissues certificates. Back up custom mounts, DNS, external integrations and device-local data such as [loyalty wallets](pilot-operations.md#replace-a-loyalty-till) separately.
3. Run the following in the checkout. Use an existing private off-host backup directory. Save each printed SHA-256 separately through a trusted channel. Keep several generations. Alert on command failures and monitor free space.

```sh
npm run shop -- backup /srv/merchant-test "$PUBLIC_AGE_RECIPIENT" /mnt/offsite
npm run shop -- health /srv/merchant-test
```

For daily automation, adapt these crontab entries to your checkout, account, full executable PATH and closed hours. Replace the sample public recipient. Send output to a protected operator log with failure alerts. The template does not install a scheduler on your machine.

```cron
15 2 * * * cd /opt/merchant-tools && npm run shop -- backup /srv/merchant-test age1REPLACE /mnt/offsite
45 3 * * * cd /opt/merchant-tools && npm run shop -- maintain /srv/merchant-test
```

`health` checks the internal certificate, signed gateway balance, public services, network and backup age. A snapshot older than 36 hours triggers a warning and nonzero exit. `maintain` also rotates the internal TLS pair inside 30 days of expiry and recreates the two affected services. If the restart check fails it attempts to restore the previous pair. Public TLS remains with Caddy. Review quotes and payment visibility in **Go-live checks** and on the latest receipt. If a job is interrupted, check running services and protect any temporary dumps before clearing a stale maintenance lock.

### Rehearse a restore

The current restore script disables dashboard-issued connections and clears the live review on the restored copy. A snapshot can predate a revocation. Before cutover, re-pair each intended connector, rotate operator-managed secrets and repeat the [release review](pilot-operations.md#release-gate). On a manual database restore, revoke restored credentials before reopening traffic.

Use a fresh private directory on an isolated Docker host of the same architecture with the same code revision. Verify the archive checksum against the separately trusted value before restoring. Anyone with the recipient can encrypt an archive. Never run a backup supplied by an untrusted party.

```sh
npm run shop -- restore /srv/rehearsal /mnt/offsite/SHOP.tar.gz.age /secure/shop.agekey "$TRUSTED_SHA256"
```

This creates a fresh Compose project, restores both databases in transactions, compares all public table counts, checks gateway state and leaves services stopped. Compare sales, stock, journal and wallet records against independent exports before cutover. To record the successful drill in **Money**, transfer only the generated report over a trusted channel. Run this on the original host before the next snapshot. The report must match the latest archive and source project.

```sh
npm run shop -- record-drill /srv/merchant-test /secure/restore-report.json
```

For disaster recovery, isolate the old host first. Never start overlapping receivers. Reconcile activity since the backup separately, including any interrupted sales. Point both hostnames to the replacement, run `docker compose --profile public up -d --wait` in the restored directory and run `npm run check:shop -- /srv/rehearsal` from the checkout. Compare the identity, balance and latest receipt before taking an order. Verify the operator schedule and take a fresh backup.

### Upgrade and roll back

Record the current and target Git commits, image digests and native builds. Rehearse on testnet. Close checkout and take a verified snapshot before changing the live host. From the target checkout run `npm ci`, `npm run selfhost -- --build-only` and `sh scripts/build-receiver.sh`. Stop services in the deployment directory. Stage the new `dist/selfhost` as `app` and `dist/receiver` as `bin`, retaining previous copies. Keep app files readable by the node container. Compare the Compose and proxy templates, preserving custom settings and the original project name, keys and volumes. Older installs need a private `health` directory and the read-only gateway mount in [compose.yaml](../deploy/compose.yaml).

Start services, run the checks above and [verify migration results](pilot-operations.md#upgrade-a-shop) before reopening. If a deployment fails before any writes or schema changes, stop and restore the previous artifacts and templates. After migrations, restore the verified snapshot in isolation with the previous version. Never overwrite more recent payments with an older snapshot.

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
| `HISTORICAL_RATE_URL` | Service only | Optional HTTPS daily BSV price adapter for [owner statements](accounting.md#historical-rates). This setting never changes checkout pricing. |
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
