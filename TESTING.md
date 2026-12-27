# Merchant Tools QA

## Shop setup, handover and returns · 27 December 2026

Use a fresh café on a dedicated test device. Run these flows in order. Always pass the simulator UDID or emulator serial explicitly. The final two flows also work independently from an open, empty demo counter with the original products.

```sh
maestro --device "$DEVICE" test qa/first-shift.yaml
maestro --device "$DEVICE" test qa/handover.yaml
maestro --device "$DEVICE" test qa/returns.yaml
maestro --device "$DEVICE" test qa/archive.yaml
```

- **Shift reconciliation** checks the €15.80 demo with €7.80 in the drawer and €8.00 paid in BSV. Closing with €7 requires an explanation. Reopen the shop, inspect the previous shift for the note and start a fresh shift.
- **Returns** sells a flat white for €3.80, requests the full amount and records the owner’s approval. Receive the item once, check that the return action disappears and verify the original receipt remains paid. No money moves.
- **Catalogue** archives the flat white, checks it disappears from the counter, restores it and checks it is available again.
- **PostgreSQL 16** passed 40 POS and service tests with no skips. Two simultaneous setup attempts preserved one shop. Concurrent returns changed inventory once. A revoked cashier could neither poll a known revision nor post a sale. The bundled HTTP handler accepted signed setup, rejected a repeated nonce and returned the expected readiness headers.
- **Gateway fixture** verified legacy and extended invitations, rejected altered addresses and wrong-network codes, activated the owner till and paired an independent cashier. It also checked the QR invoice, BRC-29 output and lost settlement response. The Desktop fixture accepted the card image. These tests use generated identities and simulated acceptance.
- **Build checks** passed for TypeScript, both native debug builds and both mobile exports. Metro used file resolution for `@bsv/btms-permission-module` on both platforms. The production dependency audit reported 11 high and 11 moderate findings with no critical findings. Review these before release. Several proposed fixes change the Expo or native library major version.
- **Wallet suite** passed 1,853 tests in 170 suites serially. Two vault PIN sheet checks timed out under concurrent simulator load. The isolated file passed all 17 tests before the serial rerun.

The first-shift and handover checks ran in stages on a dedicated iPhone 16 and Android API 36 phone. Both retained the variance note after locking. The Android emulator stopped during refund review. On reopening the same emulator, the request was still available. The owner completed the return and confirmed the receipt status. Both phones hid and restored the archived product. The iPad Air 11-inch simulator and the isolated Android emulator at 1920 × 1200 in dark mode passed the two-pane checkout. Use physical devices for camera, biometrics, printer and buyer-wallet checks before rollout.

## Retail and recovery checks · 27 December 2026

| Local check | What passed |
| --- | --- |
| TypeScript and Jest | 170 suites, 1,853 tests in the development checkout. The clean archive also ran the suite before the backup test was added. One generated iOS project check skips when that project is absent. |
| Store and POS | 33 tests passed with PostgreSQL 16. Coverage includes legacy upgrade, revision patches, final-stock and serial races, concurrent owner and cashier recovery, offline cash retries, mixed tax, modifiers, drawer movements and request decisions. |
| Build and HTTP | Clean install, both native debug builds, both Hermes exports and the bundled store handler. Signed setup succeeded, nonce replay failed, HEAD reported the test network and GET returned 405. |
| Backup rehearsal | Restored the disposable database into a second database. Both had 8 shops, 12 sales, 49 audit entries and 6 invoices at the time of the drill. |
| Loyalty | The backup test used BSV SDK operator wallets with in-memory storage and simulated chain responses. Verified recovery of the original funding address, stamp state and spend counters. Rejected another operator, wrong shop, existing installation, spent output and an unfinished backup. |
| Interoperability | The sibling gateway fixture accepted pairing, a signed QR invoice and a BRC-29 output, then recovered a lost response. Desktop Collectibles parsed the membership artwork. The DPP application’s report fixture preserved separate passed and unknown checks. |
| Phone flows | The [first shift](qa/first-shift.yaml) and [retail sale](qa/retail.yaml) ran on iPhone and Android. A €3.50 drink with a €0.50 extra and a 10% tip showed €4.40 through payment and customer receipt. The iPhone also completed the [guided sale and kitchen flow](qa/kitchen.yaml) through collection. |
| Tablet flows | The [two-pane test](qa/tablet.yaml) passed on an iPad Air 11-inch simulator and the dedicated Android emulator in a landscape tablet configuration with dark mode. Both completed a €7.30 cash sale. |

These checks ran in stages. The Android emulator lost its debug connection once. Testing resumed on the same isolated device. Product save now stays visible, incomplete extras survive editing, and fractional input such as `.50` works. The affected Android steps passed after correction. The tests used practice money, local fixtures and test identities. They did not send funds or deploy a service.

Use a fresh demo for the retail test. The kitchen test starts at an empty demo counter with kitchen tickets off. The simulator tests do not establish printer, camera, real-wallet or store-submission readiness. See [pilot operations](docs/pilot-operations.md) for deployment checks and the restore drill.

## Local run · 27 December 2026

| Check | Result |
| --- | --- |
| Clean archive, Node 22, npm ci, service bundle and strict TypeScript | Passed |
| Android debug build and iOS simulator build | Passed |
| Final Expo Hermes exports for Android and iOS | Passed |
| Jest | 168 suites, 1,845 tests passed. Includes inherited wallet tests adjusted for the archived routes and new app identity. |
| POS and reward suite with PostgreSQL 16 | Eight tests passed, including change and split calculations, concurrent stock changes, replay, permissions, invoice and receipt mismatches, capped signing, transfer ancestry and a stale credential. |
| Bundled Vercel handler served locally over HTTP | Signed setup accepted, repeated nonce refused and GET returned 405. |
| Local reference merchant controller | Signed invitations, approval, a QR-encodable invoice, BRC-29 output, sealed BSV frame and recovery after losing a settlement response passed. The wallet acceptor was a fixture. |
| Desktop Collectibles parser | The local collectibles branch accepted the generated 1Sat image, title, collection and unlock instructions. |
| iPhone 16 simulator on iOS 26.5 and Android phone emulator | Checkout, discounts, keypad, cash, held order resume and void, product add and search, theme change, reports, count and close passed. |
| Restart on both phones | Force-stopped only Merchant Tools with a €50 demo invoice open. It reopened the original sale. Both completed it, issued ten stamps, redeemed a free cappuccino and showed zero stamps. |
| Requests on both phones | Recorded a €1 refund and €2 withdrawal request. Total sales stayed at €61.50. |
| iPad Air 11-inch simulator and Android tablet layout | Both kept products and basket visible together and recorded a €7.30 cash sale. Android used the dedicated emulator at 1920 × 1200 and 240 dpi. |

The tests ran in stages. After a failure the affected steps were repeated from the saved state. Fixes included numeric focus and duplicate label targeting, a stray text node on checkout, keyboard obstruction, popover targeting, stale refresh results, lost-response reconciliation and handling a rejected cash sale. The development launcher occasionally covered controls. Its overlay was dismissed or moved on the dedicated targets. The final icon was added after the simulator builds. Native exports still report a Metro fallback to file resolution for a wallet dependency. Optional iOS signing frameworks were excluded after their binary manifest failed verification. The app uses the SDK implementation. Do not enable the binary pods without verifying their provenance.

## UX follow-up · 27 December 2026

All amounts below came from the local café demo. Dedicated targets ran alongside the existing development devices.

| Device | Result |
| --- | --- |
| iPhone 16 | A fresh install completed the [README walkthrough](README.md#your-first-sale). Two cappuccinos and a flat white produced one €10.80 receipt with €2.80 cash and €8 in simulated BSV, then two stamps. A €5 sale paid with €10 left €15.80 in sales and €7.80 in the drawer. |
| iPhone 16 | Reviewed Sales, Stock, More and dark mode. The programme editor saved Plum and Flat white from the colour and product popovers. |
| iPad Air 11-inch | The side-by-side basket showed three drinks at €10.80. A €20 note produced €9.20 change. The sale completed and the counter reopened. |
| Android phone, API 36 | Repeated checkout, discount, stock search, shift close and restart recovery. A €50 payment survived a force-stop, earned ten stamps and redeemed a cappuccino. Recording a €1 refund request and €2 withdrawal request left sales at €61.50. |

The silent walkthrough uses real simulator screens and explanatory captions. It covers the demo only. The testnet and physical-device checks below remain open.

## BSV and security follow-up · 27 December 2026

The [security review](docs/security-review.md) records the remaining native key-handling findings and dependency advisories. This pass used generated fixture identities, local HTTP, a disposable PostgreSQL 16 database and simulated broadcaster responses.

- A clean install applied all repository patches. TypeScript, 1,845 Jest tests and 15 POS, service and loyalty tests passed, including PostgreSQL concurrency. The till rejects live wallet and selected-profile network mismatches before signing.
- A signed receipt stayed pending until the correct transaction reached the required network state. A committed sale remained recoverable without a second broadcaster read. A provisional POST response alone could not complete a saved loyalty update.
- The bundled API accepted a signed setup, rejected a repeated nonce and refused GET. The standalone host served the holder page, script and permission manifest with the expected headers.
- The local gateway fixture recovered the original receipt after losing the settlement response. The Desktop parser accepted the sample collectible. No live gateway, physical wallet or funded transactions were used.

## Product passports, BSV and receipts · 27 December 2026

- TypeScript, 1,845 Jest tests and 21 POS, service and loyalty tests passed with a migrated PostgreSQL 16 database. Two tills tried to sell the same serial through different resolver links with five units available. One sale committed and four units remained. Separate tests exercised voiding a hold and cancelling a reserved invoice.
- The signed gateway fixture checked an invoice before submission and recovered the receipt after a lost response. It recorded one merchant credit. The broadcaster fixture distinguished a mined transaction from a conflicting one. Running the BSV guardrails again produced the four existing native key findings in the [security review](docs/security-review.md).
- On dedicated iPhone 16 and Android phone simulators, the café flow added a product, checked mismatching and matching serials, displayed a BSV countdown and completed a simulated €15 sale. Both platforms exercised the Pending filter, clearing it, finding the order by serial and opening the history control. Android also rejected a repeat sale of the unit.
- Initial iPhone testing found a blank shop name and total above the QR. Moving the order details below it kept the text visible on both phones. OpenCV decoded both screen captures before and after the change. Pasting each decoded reference into Sales opened the original paid order. The iOS run resumed after replacing a keyboard dismissal step with a direct tap on **Review product link**.
- The public verifier served the check page for a sample product link. No issuer or physical product was authenticated. The phone tests used text input and QR decoding from screenshots. They did not exercise a physical camera, a real customer wallet or live settlement.

## Counter and stock follow-up · 27 December 2026

The [counter flow](qa/counter-polish.yaml) ran in stages on a dedicated iPhone 16 simulator and Android phone emulator. Both used the same sample café and a simulated BSV payment.

| Check | Result |
| --- | --- |
| Adjustments | Two €3.50 drinks came to €6.30 after 10% off. Clearing restored €7. Applying the discount and then a 15% tip produced €7.25. |
| Inventory | Raising the count from two to seven removed the product from Low. A sold-out product moved from Out to Low after adding one. |
| Repeat orders | The €7.25 receipt stayed unchanged. With a new price of €4 per drink, the fresh basket totalled €8. A second repeat left the open basket intact. |
| Shared store | A stale product update after another client sold the last unit failed on local PostgreSQL. The count stayed at zero. |

The iPhone initially displayed the stock warning without exposing its count in the button label. The corrected label and remaining inventory steps passed on iPhone. The Android run preceded that label change. TypeScript, the service bundle check, 1,845 Jest tests and 25 POS, service and loyalty tests passed. No live payments were made.

## First shift and plain language · 27 December 2026

The [first-shift flow](qa/first-shift.yaml) ran in stages on a dedicated iPhone 16 simulator and Android phone emulator. Both used the café with simulated payments. The Android run resumed from the counter after a development reload. A further iOS screenshot run resumed at the payment screen.

- A new cashier can reach setup without seeing a recovery phrase field. Restoring a wallet reveals that field. The in-app guide opens and closes without changing the order.
- A blank cash portion kept the split payment button disabled. The €10.80 order recorded €2.80 in cash and €8 in BSV, then earned two stamps. On the €5 cash order, an empty cash field kept confirmation disabled. Selecting €10 showed €5 change.
- Counting €7 against an expected €7.80 showed €0.80 short. Entering €7.80 showed a match. Both checks stopped before closing the shift.
- Android also covered holding and resuming, cancelling with a reason, rejecting an excessive refund request, recording a smaller request and expanding the withdrawal form. After the copy update, iPhone completed a fully discounted order without requesting payment. Android showed the exchange rate and completed an exact cash payment in dark mode.
- TypeScript, 1,845 Jest tests and 26 POS, database and loyalty tests passed. The local service bundle check passed. No live wallet enrolment, real customer payments or user study took place.

### Check understanding with a new cashier

The simulator checks establish behaviour. To assess comprehension, use a fresh demo and ask a first-time cashier to complete these tasks without pointing out controls. Give them one task at a time and record where they pause or ask for help.

1. Practise a sale without connecting a shop or wallet.
2. Sell a €5 item for a €10 note. Explain how much to give back and when to hand over the item.
3. Save an unfinished order and find it again. Explain how saving differs from cancelling.
4. Take a practice BSV payment. Explain what to do if the customer says they paid but the till has no paid receipt.
5. Record a refund request. Explain whether the customer has received money.

Treat collecting twice, handing over goods before payment or confusing a refund request with a completed refund as issues to resolve before independent use.

## Illustrated empty states · 27 December 2026

Run `maestro --device "$FRESH_PHONE" test qa/empty-states.yaml` on a fresh demo. It creates a simulated BSV sale. Use separate demo data for the first-shift walkthrough.

- The [phone flow](qa/empty-states.yaml) passed on a dedicated iPhone 16 and Android API 36 emulator. It covered the first sale, held orders, returning to a basket, removing the last item, failed searches, stock filters, reports, BSV sales and finding a paid receipt from Requests. The initial iPhone run exposed a partly hidden search action. The compact layout kept **Show all items** above the keyboard on both phones.
- The [tablet flow](qa/tablet.yaml) passed on an iPad Air 11-inch simulator. The empty basket switched to the keypad and back, returned after the last removal, and gave way to a €7.30 cash sale. The Android emulator also showed the two-column layout in dark mode at 1920 × 1200 and 240 dpi. With reduced motion enabled, two captures of Held orders a second apart were identical.
- The [component tests](__tests__/merchantEmptyStates.test.tsx) covered all eleven scenes at rest, accessible headings, shift and basket actions, and owner and cashier choices for an empty shop. Live staff approval and funded loyalty updates were outside this demo run.
- TypeScript, both Expo exports, 1,852 Jest tests and 26 POS, database and loyalty tests passed with PostgreSQL 16.

## Repeat the automated checks

Use the [local database instructions](README.md#run-the-shared-service-locally). `TEST_DATABASE_URL` must point to a disposable migrated database. Without it the database race test is skipped.

```sh
export TEST_DATABASE_URL="$DATABASE_URL"
npm run typecheck
npm test
npm run build:service
npx tsx qa/bundle.ts
npx expo export --platform ios --platform android --output-dir qa/results/mobile --max-workers 2
```

Optional interoperability checks use the corresponding source checkouts and ephemeral test identities. These commands do not call production services. The Desktop check needs the Collectibles implementation.

```sh
NODE_PATH="$PWD/node_modules" npx tsx qa/gateway.ts ../bsv-merchant
npx tsx qa/desktop.ts ../bsv-desktop-collectibles
```

## Repeat the device checks

Create dedicated simulators with unique names. Record their UDIDs and serials, verify the Android AVD name, and choose a free Metro port. Install and launch the app on those targets only. Never use an unqualified adb action, the generic booted target, global shutdown, an existing debug emulator or a shared Metro port. Start with fresh demo state on each phone. If the Expo dev menu covers a control, move its floating button away from Held and dismiss any introduction.

With Maestro installed, run each file against an explicit device identifier. For the first-shift walkthrough, run `maestro --device "$FRESH_PHONE" test qa/first-shift.yaml` on a fresh install at setup. Do not create a wallet. For the longer regression run, start with separate fresh demo data, then run the first three flows below in order. The first demo shift opens automatically. The next one must be opened manually.

```sh
maestro --device "$DEVICE" test qa/checkout.yaml
maestro --device "$DEVICE" test qa/operations.yaml
maestro --device "$DEVICE" test qa/pending.yaml
```

Terminate only `com.vincemedia.merchanttools` on that device and reopen the same build with its data intact. Continue before the two-minute quote expires. Dismiss any Expo dev menu. If the quote expired, cancel the unpaid invoice and review a new quote.

```sh
maestro --device "$DEVICE" test qa/recovery.yaml
maestro --device "$DEVICE" test qa/requests.yaml
```

For the README example, use a separate fresh phone at setup. Run [the split payment flow](qa/split.yaml). It ends on Shift. Tap **Back**, then **Counter** to return to the counter before running [the programme editor flow](qa/loyalty-design.yaml). The second flow changes the free product, so run it separately from the cappuccino redemption test.

```sh
maestro --device "$FRESH_PHONE" test qa/split.yaml
# Return to Counter.
maestro --device "$FRESH_PHONE" test qa/loyalty-design.yaml
```

To repeat the counter and stock checks, run `maestro --device "$FRESH_PHONE" test qa/counter-polish.yaml` at setup with a fresh café. The test changes prices and stock, so use a separate demo installation from the other walkthroughs.

For [passport checkout](qa/passport.yaml) and [receipt lookup](qa/receipt-search.yaml), start a fresh phone at setup after the development client has loaded. Run both in order. At the end of the first flow, save the QR for a separate lookup check. Decode it locally, then paste the entire reference into **Sales → Find receipt**. The result should open the same paid €15 order. Repeating the product scan should block that serial.

```sh
maestro --device "$FRESH_PHONE" test qa/passport.yaml
maestro --device "$FRESH_PHONE" test qa/receipt-search.yaml
```

On an independent tablet at setup or with an open demo shift and empty basket run `maestro --device "$TABLET" test qa/tablet.yaml`. The two-product total assumes the default cafe inventory and tax settings.

## Required before real funds

- Verify an encrypted loyalty backup and replacement on physical devices, including a spent or stale snapshot. Check a current DPP report on a real serial label. Test receipt output through AirPrint and the intended Android print service, including paper width, long orders and shop logos.
- Reconcile an isolated offline cash queue after another till consumes the last item. Verify the owner can see the final recorded outcome and that no paper or digital receipt claims a pending BSV sale was paid.

- Verify operator recovery, device authentication, approved and revoked cashier identities, gateway service identity and network, pinned app versions and quote freshness with a staging deployment. Rehearse losing connectivity at each payment boundary on two physical devices.
- Pay a testnet invoice with the actual buyer wallet and verify merchant internalization, BEEF ancestry, broadcast status, signed receipt, stock, till totals and subsequent mining. Check camera scanning of both single and animated QR codes. The simulator tests do not exercise physical cameras, biometrics or payment transport over the air.
- Fund an isolated testnet loyalty output. Check ARC policy and status, chain-index availability, delivery to Desktop, a holder transfer and redemption with a new wallet. Reject the old wallet, spent credential and reused challenge. Check retries after a delivery outage, depleted funds and insufficient stock. Desktop's parser accepting the image is only one part of delivery.
- Test accessibility and hardware keyboard navigation with the actual tablet and peripherals. Verify access logs, backups, restore procedures, per-device limits and key loss handling. The checkout requires a working gateway and store. There is no live mainnet or Vercel deployment implied by these results.
