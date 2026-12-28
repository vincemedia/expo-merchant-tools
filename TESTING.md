# Merchant Tools verification

27 December 2026 · [Setup](README.md#run-the-shared-service-locally) · [Wallet dependencies](docs/wallet.md) · [Pilot operations](docs/pilot-operations.md)

The local suite uses testnet identities, disposable PostgreSQL data and the demo café. The gateway fixture signs real protocol messages with temporary keys. The café simulates payment and card delivery. No test here spends money or qualifies a live deployment.

## Photo catalogue and practice mode

The café includes 12 photos generated in Magnific and packaged as JPEGs totalling 451,044 bytes. Both production exports contained byte-for-byte copies of all 12 photos. Only the demo resolves the original product IDs and names to bundled photos. An uploaded photo takes precedence. The shared store continues to accept the same JPEG data format.

- On an iPhone 16 and Pixel 7, a simulated BSV sale for €7.30 was still visible in Today after opening owner setup and returning to the café. On both phones, an unfinished €3.50 basket also survived the cashier setup round trip.
- On an iPad Air 11-inch (M2), the side-by-side counter recorded €10.10 in cash for two drinks and a croissant. The receipt opened the practice guide and its report matched the sale.
- On iPhone, the reset confirmation was moved out of a scrolling section where the footer could cover it. The repeated test cleared the café, checked the owner sign-in disclosure, switched grid sizes, completed the €10.80 split sale, added two loyalty points and verified €15.80 after a second sale.
- In the iPhone simulator, a photo chosen and cropped in the system picker replaced the bundled photo in both Stock and the standard grid. Camera capture still needs a physical device.
- The [offline test](__tests__/merchantDemo.test.tsx) preserves a paired till's connection, basket, loyalty data and grid preference through a practice reset. It checks that an open invoice blocks reset and that sign-in and payment services are never called during the sale.

### Design references

[Square’s guided demo](https://squareup.com/us/en/point-of-sale/software/try-it-out) informed the task shortcuts. [Lightspeed Training Mode](https://x-series-support.lightspeedhq.com/hc/en-us/articles/25534085973275-Using-Training-Mode) informed the visible practice indicator and separation from shop reports. Merchant Tools keeps a local session until the user resets it. [Shopify’s test transaction guide](https://help.shopify.com/en/manual/sell-in-person/getting-started/setup-payment-method/test-transaction) highlights the difference between practising and checking real payment hardware. A successful café checkout validates the interaction only. Test the actual gateway separately.

## Standalone build

The reference is commit `9eec378`. Measurements use the same local build environment, Expo production export and arm64 Android debug variant. Sizes are bytes.

| Artifact | Reference | Clean build | Reduction |
| --- | ---: | ---: | ---: |
| iOS Hermes bytecode | 25,046,344 | 22,422,056 | 10.5% |
| Android Hermes bytecode | 25,374,155 | 22,635,221 | 10.8% |
| Exported assets across both platforms | 7,407,812 | 3,330,972 | 55.0% |
| Android arm64 debug APK | 129,687,181 | 110,522,802 | 14.8% |

Each bytecode measurement counts the platform's .hbc file. Assets count the export's assets directory once. The debug APK includes developer tools. Store downloads, signed release archives, database size and installed app size will differ.

| Maintenance surface | Reference | Clean build |
| --- | ---: | ---: |
| Direct runtime packages | 119 | 68 |
| Lockfile packages excluding the project | 1,314 | 1,088 |
| Package patches | 9 | 1 |
| Consumer routes | 43 | 0 |
| Tracked files under src | 379 | 43 |
| Tracked files under assets | 126 | 2 |

### What passed at each stage

1. **App identity and tooling.** Expo config, TypeScript, 40 domain and service tests and 24 targeted identity and network tests.
2. **Routes and assets.** TypeScript, 40 domain and service tests and 55 app tests after removing the consumer screens.
3. **Native footprint.** TypeScript, 40 domain and service tests, 35 app tests and the bundled HTTP handler. This stage removed tests for the deleted native wallet integrations. The [isolation tests](__tests__/isolation.test.js) guard app IDs, backup, excluded modules and permissions.
4. **Dependencies.** A clean install from tracked files passed all 75 tests, type checking, the bundled API, gateway and Desktop checks. Both production and full npm audits reported zero findings at verification time. The sole remaining [compatibility patch](docs/wallet.md#changing-a-dependency) supplies an export referenced by the published Expo toolbox.
5. **Generated projects.** Xcode built MerchantTools for the iOS simulator and Gradle assembled the Android arm64 debug APK from regenerated projects. The Android packaged manifest no longer contains legacy external storage or wake lock permissions. The simulator app declares camera, photo picker, Face ID and local network usage. Neither build requests microphone, Bluetooth, NFC or location access.

### Device observations

Both phones exercised all 17 phone flows. The iPad Air 11-inch (M3, iPadOS 26.5) and Pixel Tablet (Android 16, API 36) each passed the tablet flow. These are local results from several runs. After test runner interruptions, affected steps were repeated or resumed from verified screen state. Device screenshots were captured separately for receipt decoding.

- Light-mode iPad and dark-mode Pixel Tablet both kept the catalogue and basket side by side, completed the €7.30 cash sale and returned to an empty basket.
- The iPhone 16 simulator (iOS 26.5) and Pixel 7 emulator (Android 16, API 36) each recovered its own pending €50 demo invoice after process termination. Redemption used ten points. Subsequent requests left sales at €61.50.
- For each phone, the receipt QR decoded to exactly one local paid €15 sale with serial 792B7797E3D8. The earlier mismatch was rejected. The Sales search by serial reached the payment details on both platforms.
- A keyboard issue surfaced on iOS while editing an extra. The form now measures its visible area above the fixed footer. The repeated test entered Oat and €0.50 in separate fields and showed €4.40 on the customer screen and receipt with a 10% tip.
- The native crypto backend on all four targets passed an AES-GCM round trip with ephemeral data and rejected a modified authentication tag. This checks the installed library on Hermes. Wallet recovery on physical hardware is still required.

## Repeat the automated checks

Use Node 22.13 or later in the 22.x line. From a clean checkout run `npm ci`. Follow the [local database instructions](README.md#run-the-shared-service-locally) to migrate a **disposable** PostgreSQL 16 database before exporting its URL below. The database tests skip without TEST_DATABASE_URL and the bundled HTTP test requires it.

```sh
export BSV_NETWORK=testnet
export TEST_DATABASE_URL="$DATABASE_URL"
npm run typecheck
npm test
npm run build:service
npm run test:bundle
npm audit
npx expo install --check
npx expo export --platform ios --platform android --output-dir qa/results/mobile --max-workers 2
wc -c qa/results/mobile/_expo/static/js/{ios,android}/*.hbc
find qa/results/mobile/assets -type f -exec wc -c {} + | tail -1
```

The optional interoperability checks use source checkouts with their dependencies installed. Adjust the two paths to match your local projects.

```sh
NODE_PATH="$PWD/node_modules" npx tsx qa/gateway.ts ../bsv-merchant
npx tsx qa/desktop.ts ../bsv-desktop-collectibles
```

The [checkout tests](__tests__/merchantCheckout.test.tsx) cover a full BSV request, a changed tip during split review, quote expiry, overpayment, demo card, offline cash and free orders. On a device, try **Back** from a split with an amount entered. **Review split** should reopen that amount. No invoice should exist until you request the remaining balance.

The [claim tests](qa/claim.test.ts) exercise a real SDK message signature against a serialized membership output. The [holder flow](qa/holder-flow.test.ts) exercises the page with wallet and chain fixtures and decodes an encoded till QR with a simulated camera. The [till test](__tests__/merchantRewardClaim.test.tsx) covers expiry, refresh and cancellation. These run with `npm test`.

For a live test, open the hosted card page inside a compatible wallet. Check both the camera and pasted-link paths. Compare the item, cost and six characters. Approve once and scan the returned QR. Check the original till shows **Serve one free…**, stock falls by one and the refreshed card shows the remaining points. Repeat with cancellation, an expired code and a transferred card.

The gateway check covers signed pairing, QR invoice creation, BRC-29 output and recovery after a lost response. The Desktop check feeds the issued artwork to the Collectibles parser.

## Native builds and replay

Use dedicated simulators or emulators with unique names. Record each device identifier, check the AVD name and choose a free Metro port. Keep every install, test, relaunch and shutdown scoped to that device. The prebuild command replaces generated native directories, so use a fresh checkout. Set IPHONE_UDID to your test simulator and PORT to your Metro port.

```sh
npm run prebuild
(cd ios && pod install)
(cd ios && xcodebuild -workspace MerchantTools.xcworkspace -scheme MerchantTools \
  -configuration Debug -destination "id=$IPHONE_UDID" \
  -derivedDataPath "$PWD/../qa/results/native" RCT_METRO_PORT="$PORT")
(cd android && ./gradlew :app:assembleDebug -PreactNativeArchitectures=arm64-v8a \
  -PreactNativeDevServerPort="$PORT")
wc -c android/app/build/outputs/apk/debug/app-debug.apk
npx expo start --dev-client --localhost --port "$PORT"
```

Install the development build on the selected device. On Android use `adb -s "$SERIAL" reverse "tcp:$PORT" "tcp:$PORT"`. Open the development client on that port and dismiss any introduction. Keep the floating developer button clear of the counter. Run one file at a time with `maestro --device "$DEVICE" test qa/first-shift.yaml`, substituting each filename below.

### Device matrix

Start each row at setup with fresh demo data. Reuse the same café throughout a row. On test devices, use **More → Settings → Reset demo → Delete practice data** between rows. If you have an active invoice or unresolved order, finish that exercise first.

| Maestro files in order | What to check |
| --- | --- |
| [Accounts](qa/books.yaml) | Use a fresh demo. Split €10.80, issue a customer invoice, approve a €3.80 refund request and record the external credit. Check €7.00 after credits and €0.58 tax. |
| [Try the café](qa/demo.yaml) | On an unpaired phone, complete guided BSV checkout, verify the owner handoff, check the report and return from cashier setup with an intact basket. |
| [First shift](qa/first-shift.yaml) → [handover](qa/handover.yaml) | Cashier setup and recovery form, guide, €10.80 split, two points, cash change, €7.80 drawer, variance reason, close and reopen |
| [Returns](qa/returns.yaml) → [archive](qa/archive.yaml) | Open the café first. Review a €3.80 request, restock once, check the original receipt, hide and restore a product. These can follow handover. |
| [Retail](qa/retail.yaml) → [kitchen](qa/kitchen.yaml) | Configure an oat extra, add a takeaway note, check the customer tip and €4.40 receipt, enable tickets, complete a guided sale and collect the order |
| [Checkout](qa/checkout.yaml) → [operations](qa/operations.yaml) → [pending](qa/pending.yaml) → restart → [recovery](qa/recovery.yaml) → [requests](qa/requests.yaml) | Discount, cash, held and cancelled orders, stock, dark mode, drawer close, interrupted €50 quote, ten points, free cappuccino, refund and withdrawal records, €61.50 sales |
| [Split](qa/split.yaml) → **Back → Counter** → [loyalty design](qa/loyalty-design.yaml) | Check the item list, keep €2.80 cash through Back and Customer view, request €8.00 in BSV, then change the card colour and select a flat white as the free item |
| [Counter and stock](qa/counter-polish.yaml) | Clear a discount, apply a tip, restock, repeat at a changed price and protect an existing basket |
| [Passport](qa/passport.yaml) → [receipt search](qa/receipt-search.yaml) | Reject a mismatched serial, accept the matching item, check the €15 QR receipt and find the sale by serial |
| [Empty states](qa/empty-states.yaml) | Follow the actions for an empty basket, held orders, reports, sales, requests, filters and stock |
| [Counter shortcuts](qa/counter-shortcuts.yaml) | On a phone, undo the last removal, split €3.50 evenly, clear a receipt filter and find Requests by typing `refund` |
| [Tablet checkout](qa/tablet-checkout.yaml) | Check Back, a €5.40 cash split, a 10% tip that changes the remainder to €6.48, exact cash, appearance and navigation from held orders on a tablet |
| [Tablet](qa/tablet.yaml) | Switch catalogue and keypad, add and remove items in the adjacent basket and complete a €7.30 cash sale |

At **restart**, terminate only com.vincemedia.merchanttools on the chosen phone. Reopen the same installation with the same data and finish recovery within the quote window. Never erase the app between pending and recovery. If a quote has expired, review its status and cancel only when unpaid before trying again.

## Accounting regression checks

The [accounting fixtures](qa/books.test.ts) exercise rounding, role mapping, close guards, BSV lot allocation, credit-only periods, safe CSV values and document rendering. [PostgreSQL tests](qa/postgres.test.ts) race two credits, check cashier isolation on full and incremental reads and verify a read-only accounting snapshot. [Screen tests](__tests__/merchantBooks.test.tsx) cover approval, issue controls and export choices.

The accounting build passed 48 domain and service tests with disposable PostgreSQL 16, 49 app tests, TypeScript, the bundled HTTP check and both mobile exports. The [Accounts flow](qa/books.yaml) passed on an isolated iPhone 17 simulator running iOS 26.5 with the development client. It checked the invoice and credit numbers and the [resulting totals](docs/images/accounts-credit.png). File generation and the refusal to overwrite an existing export were checked on a disposable shop. Repeat on the devices and with the accounting import template intended for your deployment.

## Payment recovery lab

The recovery round passed 67 domain and service tests with disposable PostgreSQL 16, 72 app tests, TypeScript, the bundled API check and both variants of the reference gateway fixture. The [recovery drill](qa/recovery-drill.yaml) passed on an isolated iPhone 16 simulator and a Pixel 6 Android emulator. A €10.80 practice order kept its €2.80 cash portion. Replaying a paid receipt left one sale and 38 cappuccinos. Abandoning the separate unpaid order restored all 40 and recorded no sale. The café history stayed empty.

[Restart tests](__tests__/merchantContinuity.test.tsx) exercise a replacement cashier, a missing reservation, a matching owner release during startup or refresh and a lost cancellation reply. [Setup tests](__tests__/merchantReadiness.test.tsx) separate testnet checkout from mainnet guidance. See [the physical-device checklist](#required-before-real-funds) for the remaining pilot work.

Run the [gateway fixture](qa/gateway.ts) with a sibling checkout or an adapter directory. The path must expose `service/controller.ts` with the reference `PosService` constructor, `call(signedRpc)` and `emptyState()`. Use an isolated test adapter with in-memory storage and the supplied acceptance callback. Never give it real wallet keys or production endpoints.

```sh
# Use a disposable PostgreSQL 16 database already migrated as described above.
npm run test:recovery -- ../bsv-merchant --store
# Run the gateway protocol checks without PostgreSQL.
npm run test:recovery -- ../bsv-merchant
```

The full run creates independent owner, cashier and buyer identities. It signs an invitation and split invoice, drops the settlement reply, takes the original cashier out of recovery, delays network visibility and loses the first database acknowledgement. A replay must leave both clients with one €6.50 receipt, €1.50 cash and one deduction of two items. The price feed, transport, wallet acceptance and network response are controlled fixtures. The store transactions and gateway controller run locally.

[PostgreSQL coverage](qa/postgres.test.ts) also checks an abandoned split, including premature release, missing records, pending or paid responses, timeouts, unauthorised callers, incorrect cash amounts and repeated release. [The staff exercise](qa/recovery-drill.yaml) starts with a fresh demo on a dedicated phone. It covers both recovery outcomes without changing café sales. Run it with an explicit Maestro device ID.

## Required before real funds

- Verify an encrypted loyalty backup and replacement on physical devices, including a spent or stale snapshot. Check a current DPP report on a real serial label. Test receipt output through AirPrint and the intended Android print service, including paper width, long orders and shop logos.
- Reconcile an isolated offline cash queue after another till consumes the last item. Verify the owner can see the final recorded outcome and that no paper or digital receipt claims a pending BSV sale was paid.
- Verify operator recovery, device authentication, approved and revoked cashier identities, gateway service identity and network, pinned app versions and quote freshness with a staging deployment. Rehearse losing connectivity at each payment boundary on two physical devices.
- Pay a testnet invoice with the actual buyer wallet and verify merchant internalization, BEEF ancestry, broadcast status, signed receipt, stock, till totals and subsequent mining. Check camera scanning of both single and animated QR codes. The simulator tests do not exercise physical cameras, biometrics or payment transport over the air.
- Fund an isolated testnet loyalty output. Check ARC policy and status, chain-index availability, delivery to Desktop, a holder transfer and redemption with a new wallet. Reject the old wallet, spent credential and reused challenge. Check retries after a delivery outage, depleted funds and insufficient stock. Desktop's parser accepting the image is only one part of delivery.
- Test accessibility and hardware keyboard navigation with the actual tablet and peripherals. Verify access logs, backups, restore procedures, per-device limits and key loss handling. The checkout requires a working gateway and store. There is no live mainnet or Vercel deployment implied by these results.

### Loyalty cards and transfers

With a fresh demo at the welcome screen, run [the loyalty counter test](qa/loyalty-member.yaml) using `maestro --device <simulator-id> test qa/loyalty-member.yaml`. The iPad flow opens all five card sections, redeems a croissant for 15 points and issues a single-use product voucher. Use an isolated simulator. Running it again requires a fresh demo because the sample card keeps its balance.

Run `npx jest --runInBand merchantLoyaltyLifecycle` for two independent wallet journeys. To exercise Desktop's own Collectibles import, identity transfer, signing and delivery modules, point `BSV_DESKTOP` at a trusted checkout with those modules and its dependencies installed.

```sh
BSV_DESKTOP=../bsv-desktop-collectibles npx jest --runInBand merchantLoyaltyLifecycle
```

The test uses disposable keys and local substitutes for deposits, wallet storage, inbox transport, WhatsOnChain and the broadcaster. It validates each transaction input with the SDK, follows the original satoshi, checks the balance after each sale, interrupts both delivery and redemption, transfers a full card, and checks that only the current holder can claim. It retries the free receipt and checks inventory once more after replay. No profile, funded wallet or public chain is used.

For a funded testnet acceptance run, use two independent wallet identities and a dedicated test till. Check the network on all three. Send via **Collectibles → Send → wallet identity** so the recipient gets signing instructions. Verify that the sender loses the card, the recipient sees ten points on refresh, and only the recipient can redeem. Check that the zero-value receipt reduces stock by one and the refreshed card shows zero. Record the mint, transfer and redemption transaction IDs privately. Never use a real customer's card for QA.

### Counter and loyalty QA results

The demo café ran on dedicated iPhone 16 and iPad Air simulators and an Android emulator at phone and tablet sizes. [Issue and redeem](qa/loyalty-lifecycle.yaml) takes a €45 practice BSV payment, checks that nine points cannot redeem, adds a €5 exact cash payment, redeems the tenth point and opens the zero-value receipt. [Select an existing card](qa/loyalty-attached.yaml) starts with the empty practice card from that flow. It associates the card before checkout and verifies the handover after payment. For tablets use **Review order** in place of **Checkout** and skip **View basket**.

The [signed lifecycle test](__tests__/merchantLoyaltyLifecycle.test.ts) also checks an overfilled card, a second redemption, wrong operator, wrong device, unpaid and altered sales, tips, insufficient stock, expired requests and a transfer during an interrupted redemption. The network simulation imports the Desktop source modules when configured. The tests do not automate the installed application’s approval prompts.

Read-only testnet probes retrieved the fee policy, decoded public transaction BEEF and distinguished a spent output from an unspent one. The indexer returned HTTP 429 on consecutive reads. [Read tests](qa/loyalty-reads.test.ts) cover recovery and failure without assuming an output is unspent. The testnet broadcaster returned unknown for two unrelated public transactions. A configured broadcaster must see the actual credential transfer before the till can accept the recipient’s proof. Live wallet messaging, funded broadcast, index propagation and the time between transfer and redemption remain commissioning checks.
