# Merchant Tools QA

## Local run · 27 December 2026

| Check | Result |
| --- | --- |
| Clean archive, Node 22, npm ci, service bundle and strict TypeScript | Passed |
| Android debug build and iOS simulator build | Passed |
| Final Expo Hermes exports for Android and iOS | Passed |
| Jest | 168 suites, 1,845 tests passed. Includes inherited wallet tests adjusted for the archived routes and new app identity. |
| POS and reward suite with PostgreSQL 16 | Seven tests passed, including concurrent stock changes, replay, permissions, invoice and receipt mismatches, capped signing, transfer ancestry and a stale credential. |
| Bundled Vercel handler served locally over HTTP | Signed setup accepted, repeated nonce refused and GET returned 405. |
| Local reference merchant controller | Signed invitations, approval, a QR-encodable invoice, BRC-29 output, sealed BSV frame and recovery after losing a settlement response passed. The wallet acceptor was a fixture. |
| Desktop Collectibles parser | The local collectibles branch accepted the generated 1Sat image, title, collection and unlock instructions. |
| iPhone 16 simulator on iOS 26.5 and Android phone emulator | Checkout, discounts, keypad, cash, held order resume and void, product add and search, theme change, reports, count and close passed. |
| Restart on both phones | Force-stopped only Merchant Tools with a €50 demo invoice open. It reopened the original sale. Both completed it, issued ten stamps, redeemed a free cappuccino and showed zero stamps. |
| Requests on both phones | Recorded a €1 refund and €2 withdrawal request. Total sales stayed at €61.50. |
| iPad Air 11-inch simulator and Android tablet layout | Both kept products and basket visible together and recorded a €7.30 cash sale. Android used the dedicated emulator at 1920 × 1200 and 240 dpi. |

The tests ran in stages. After a failure the affected steps were repeated from the saved state. Fixes included numeric focus and duplicate label targeting, a stray text node on checkout, keyboard obstruction, popover targeting, stale refresh results, lost-response reconciliation and handling a rejected cash sale. The development launcher occasionally covered controls. Its overlay was dismissed or moved on the dedicated targets. The final icon was added after the simulator builds. Native exports still report a Metro fallback to file resolution for a wallet dependency. Optional iOS signing frameworks were excluded after their binary manifest failed verification. The app uses the SDK implementation. Do not enable the binary pods without verifying their provenance.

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

With Maestro installed, run each file against an explicit device identifier. On a phone, start at setup, then run the first three flows in order. The first demo shift opens automatically. The next one must be opened manually.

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

On an independent tablet at setup or with an open demo shift and empty basket run `maestro --device "$TABLET" test qa/tablet.yaml`. The two-product total assumes the default cafe inventory and tax settings.

## Required before real funds

- Verify operator recovery, device authentication, approved and revoked cashier identities, gateway service identity and network, pinned app versions and quote freshness with a staging deployment. Rehearse losing connectivity at each payment boundary on two physical devices.
- Pay a testnet invoice with the actual buyer wallet and verify merchant internalization, BEEF ancestry, broadcast status, signed receipt, stock, till totals and subsequent mining. Check camera scanning of both single and animated QR codes. The simulator tests do not exercise physical cameras, biometrics or payment transport over the air.
- Fund an isolated testnet loyalty output. Check ARC policy and status, chain-index availability, delivery to Desktop, a holder transfer and redemption with a new wallet. Reject the old wallet, spent credential and reused challenge. Check retries after a delivery outage, depleted funds and insufficient stock. Desktop's parser accepting the image is only one part of delivery.
- Test accessibility and hardware keyboard navigation with the actual tablet and peripherals. Verify access logs, backups, restore procedures, per-device limits and key loss handling. The checkout requires a working gateway and store. There is no live mainnet or Vercel deployment implied by these results.
