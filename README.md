# Merchant Tools

An Expo point of sale for iPhone, iPad and Android phones and tablets, built from the BitcoinSV Wallet codebase. One app handles merchant and cashier work. A self-hosted store shares orders, inventory and shifts. The existing BSV merchant gateway signs invoices and receipts. See the [design](docs/design/2026-12-27-merchant-tools-design.md), [decisions](docs/design/decisions.md), [QA record](TESTING.md) and [staff payout proposal](docs/design/staff-payouts.md).

**Pilot status** — The native apps and local service have been exercised with simulated tenders and signed protocol fixtures. Live settlement, a funded loyalty mint and transfer to an actual customer wallet still require a testnet rehearsal. This repository does not include merchant credentials or a hosted deployment. Each card currently needs its issuing till for updates.

## Run the euro café

Use Node 22.13 or later in the 22.x line, npm, Xcode with CocoaPods for iOS, or JDK 17 and the Android SDK for Android. Use an Expo development build. Expo Go lacks the wallet's native dependencies. Start from the repository root.

```sh
npm ci
npx expo prebuild
# Choose one platform and a dedicated target. Use an available Metro port.
npx expo run:ios --device "<simulator UDID>" --port 8197
npx expo run:android --device "<emulator serial>" --port 8197
```

Open **Open demo café**. Try two cappuccinos, a €0.50 discount, then **Review** and **Request BSV**. The simulation marks €6.50 paid. **Sales** opens receipts. **More** holds stock, programme design, reports, books, activity, shift close and settings. The demo uses a separate device-local shop, opens the first shift automatically and persists between launches. All demo tenders are simulations.

## Run the shared service locally

Use a separate PostgreSQL 16 database per environment. This example binds a disposable database to loopback. Change the port if occupied. Keep credentials out of mobile builds. Server scripts read the process environment. Expo also reads its public environment variables from local env files.

```sh
docker run --rm -d --name merchant-tools-db -p 127.0.0.1:55439:5432 \
  -e POSTGRES_DB=merchant -e POSTGRES_PASSWORD=local_only postgres:16-alpine
export DATABASE_URL=postgres://postgres:local_only@127.0.0.1:55439/merchant
export BSV_NETWORK=testnet
# Wait until PostgreSQL accepts connections.
docker exec merchant-tools-db pg_isready -U postgres -d merchant
npm run db:migrate
npm run build:service
TEST_DATABASE_URL="$DATABASE_URL" npm run test:pos
TEST_DATABASE_URL="$DATABASE_URL" npx tsx qa/bundle.ts
```

For a live till connection, set `MERCHANT_ID` to the gateway merchant's compressed **public** key, then run `npm run store`. The process listens on port 3019 by default. Put it behind HTTPS and route the whole origin to it. `POST /api/store` accepts signed commands. A GET returns 405. The holder page is at `/card.html`. Use a reachable trusted HTTPS origin for mobile, since localhost on a phone points to the phone. Stop the disposable database with `docker stop merchant-tools-db` after testing.

### Settings

| Name | Where | Meaning |
| --- | --- | --- |
| BSV_NETWORK | Mobile build and service | testnet by default, mainnet for the explicit pilot. Use separate deployments and databases. |
| DATABASE_URL | Service only | PostgreSQL connection. Use a pooled TLS URL for Vercel. |
| MERCHANT_ID | Service only | Public identity key of the authorised merchant, 66 hex characters. |
| RATE_URL | Service only | Optional HTTPS CoinGecko simple-price compatible endpoint. Must return bitcoin-cash-sv, the lower-case currency price and last_updated_at in seconds. |
| PORT | Self-host | HTTP port, default 3019. |
| EXPO_PUBLIC_STORE_URL | Mobile build | Optional default store origin. Staff can enter this during setup. |
| EXPO_PUBLIC_BSV_BROADCASTER_URL | Mobile build | Optional network-specific ARC origin for loyalty fees, submission and status. |
| TEST_DATABASE_URL | Test process only | Disposable migrated PostgreSQL instance. Tests insert sample stores. |

Use the [environment template](.env.example). Never set a signing key, recovery phrase, database URL or credential in an EXPO_PUBLIC variable.

## Deploy on Vercel

1. Provision PostgreSQL. From a trusted release environment run `DATABASE_URL="$DIRECT_DATABASE_URL" npm run db:migrate` against the intended database. The schema is idempotent. Verify backup and restore before enrolling tills.
2. Import this private repository with its root as the project directory. Choose **Other**, Node 22.x and `npm ci`. Keep the checked-in [Vercel settings](vercel.json). The build bundles the TypeScript service with esbuild, serves the static holder files from public and packages the Node handler at `/api/store`. Include development dependencies at build time.
3. Set DATABASE_URL, MERCHANT_ID, BSV_NETWORK and any rate override in the server environment. Use a nearby deployment region. Keep preview credentials and data isolated from production. The Drizzle client uses at most three connections per warm instance and disables prepared statements for transaction pooling.
4. Verify the GET refusal and holder page over HTTPS. Check that the signed store endpoint is reachable from a real till and has no authentication interstitial. Configure the mobile store URL, then use an existing gateway on the same network. The gateway is a separate long-running wallet service, outside the Vercel function.
5. The EAS development and preview profiles use testnet. The pilot profile selects mainnet. Link EAS to a new Merchant Tools project before cloud builds. Verify signing identities, on-device authentication and both sides of checkout before distributing a pilot build. Never point a test build at the live store.

## Operate a live shop

- **Merchant** — Restore the identity already registered with the merchant deployment on a trusted device. Verify the gateway URL and store origin, set shop name, currency and tax treatment, and save. Currency is locked after setup. Open a shift and add stock. For owner checkout, use **Team → Enable BSV on this owner till**.
- **Cashier** — Use **Pair cashier till** on a dedicated device with a separate identity. Back it up privately. Enter the store URL and scan an owner's fresh invitation. The owner checks the identity, refreshes Team and approves it. Unlock, enter an opening float and sell. Close with the counted cash at handover. Never enter the owner's recovery words on a cashier device.
- **Counter** — Start in Items or switch to Keypad. Add a tip, discount, hold or void an unpaid order. For a split, enter the cash portion and collect the remainder in BSV. The customer approves the invoice in their wallet. Scan the returned payment code. Release goods after the paid receipt. An ambiguous response must be resolved on the same till. Never collect twice.
- **Requests** — Record a full or partial refund from its receipt, or an owner withdrawal under Requests. The app records the reason, amount and actor. No outgoing customer, owner or staff payment is created. Treasury reports accepted receipts at sale rates. The merchant wallet remains the source of actual holdings.
- **Loyalty** — Select a stocked product in More → Loyalty, then save the programme. On each approved till, show its independent funding address. Fund only a small separate output from a merchant wallet and enter its transaction ID and index. Before replacing a funding output, account for any remaining change on the old output. Minting uses two satoshis plus a fee. Limits are 1,500 sat per action and 15,000 per UTC day. The app never draws automatically from the receiving wallet.
- **Customer** — Open the store's `/card.html` in a compatible BRC-100 wallet. Show the identity QR to receive the card. From a paid receipt the cashier scans that identity and chooses **Issue and stamp**. Accept the credential in Desktop Collectibles. For later sales show the card QR. The default earns one stamp per €5 on a receipt, excluding tips. At ten, select Redeem, sign the challenge on the holder page and show its proof. Only serve when the till confirms fulfilment. Transfer through compatible identity-based Collectibles delivery to preserve the satoshi and key instructions.

The holder page can be hosted as static files. It queries chain services independently of the store. A standard Desktop view displays the credential's artwork. The live stamp record is controlled by the original till. Preserve that device and its local data. Read the [custody and failure modes](docs/design/2026-12-27-merchant-tools-design.md) before funding.
