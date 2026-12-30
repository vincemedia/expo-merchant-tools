# Merchant Tools pilot operations

Use a separate gateway, database and build for each network. Start with the demo, then the automated tests on a disposable database, then an isolated testnet shop. Keep one cashier identity per till. The [test record](../TESTING.md) separates simulations from physical checks.

Complete the [owner trials and operational release checks](release-criteria.md) before approving a live pilot.

## Upgrade a shop

Deploy the store service before updating the tills. Owner setup uses the signed `mt.setup` method. With an older service the connection check fails. Keep the existing merchant identity, database and network. Shift notes, return records and archived flags use the existing JSON records. Upgrade all tills together so older clients cannot edit products without their archive status.

The [accounting upgrade](accounting.md#upgrading-an-existing-shop) adds `shop_books`. Apply the schema before serving new requests. Update the service and all tills together. Older clients omit accounting fields when saving settings.

1. Close shifts after syncing cash. Make sure no device has an unfinished payment or loyalty update. Schedule downtime and stop writes to the old service.
2. Back up PostgreSQL and rehearse a restore into an empty, isolated database. Use your provider’s protected backup storage or a restricted encrypted volume. The following commands assume local PostgreSQL connection profiles named `merchant` and `merchant_drill`. Keep passwords out of command history.

   ```sh
   umask 077
   pg_dump --format=custom --file=merchant.dump 'service=merchant'
   pg_restore --exit-on-error --no-owner --dbname='service=merchant_drill' merchant.dump
   ```

3. Compare store and invoice counts. On an already migrated database, compare sale totals, drawer balances, the latest paid receipt and audit entries as well. Test restoration behind a separate test service with live integrations disabled. Never run two writers against the same shop.
4. Run `DATABASE_URL="$DIRECT_DATABASE_URL" npm run db:migrate` with the direct connection. Switch all writers to the new service together. The first successful write for an older shop moves existing collections into indexed tables in the same transaction. Before that write, the original document remains readable. Once converted, the older service cannot read the full shop. Deploy a compatible fix or restore the pre-upgrade backup before permitting any new sales.
5. Check signed access with an owner and cashier. Add and edit one product, sell it, replay a saved command and compare stock and reports on both tills. Verify that revoking the cashier blocks their next sync. Keep the pilot small. Changed snapshots still require server-side hydration and initial sync returns the operator’s full visible history. Monitor response sizes and latency as images and receipts accumulate.

## Verify an updated till

1. On a trusted owner device, enter the existing addresses. Confirm that **Check shop connection** offers **Open existing shop**. Stop if it offers a new shop unexpectedly. Check the deployment, database, network and merchant identity.
2. Scan a new invitation on the cashier device. Compare the shop and payment addresses and the till ID before approval. Revoke a test cashier when its shift is closed and confirm the next online sync locks the till. An offline device cannot learn about a revocation until it reconnects.
3. On testnet, check the drawer after a split payment. Count it short, leave an explanation and look it up from the owner’s **Previous shifts**. Repeat on a physical till with the intended buyer wallet before accepting live payments.
4. Check a refund request against its receipt. Approving it must leave the drawer and inventory unchanged. Record the physical goods only after inspecting them. Verify that a second till cannot restock the same quantity again. The decision, inventory record and payment are separate.

## Check the service

Use `curl --head "$EXPO_PUBLIC_STORE_URL/api/store"` over HTTPS. Expect HTTP 204, a request ID and the intended network. HTTP 503 indicates a failed readiness check. GET remains disabled. This probe checks the server configuration and schema. It does not sign a payment. Set `STORE_METRICS=1` for JSON logs containing request ID, status and elapsed time. Alert on repeated failed probes, elevated errors, rising latency and failed database backups. Restrict log access. Never log signed bodies, QR payloads or wallet secrets.

The optional second rate feed must have a different hostname and use the same simple-price format. Use independently sourced prices. Each observation must be no more than two minutes old and cannot be in the future. If either feed fails, or the difference exceeds 2% of the smaller rounded price, BSV quoting stops. Investigate both feeds. Do not edit an existing invoice.

## Recover a shift

| What staff see | What to do |
| --- | --- |
| Offline, cash only | An unlocked shift can save up to 100 positive cash orders. Keep the device. Don’t use another till to re-enter these sales. Starting a shift, BSV, split payments, held orders, passport lines and free rewards need connectivity. |
| Cash sales to sync | Reconnect at the counter or in the queue for automatic sync. Tap **Sync cash sales** to retry. Each sale retains its original ID, shift, time, total and tax. Already recorded entries are recognised. Unsynced entries are excluded from shared reports and the drawer count. |
| Store rejected this order | Check stock, prices and the shift with the owner. Correct the cause and retry. Only record a cancellation after returning the cash. An ambiguous timeout never enables that action. Escalate unresolved conflicts before closing or switching staff. |
| BSV payment pending | Open **More → Payments → Check payments now**. Follow [the status guide](merchant-guide.md#recover-on-another-till). If the gateway has saved the submission but has no receipt, keep the order open. Do not collect twice. |
| Missing loyalty update | Keep the original till and retry its saved update. Once a redemption is accepted, retry recording the free product if necessary. Only serve it when instructed. |

### Gateway contract for recovery

Update the service before the tills. The new commands use existing JSON records and the audit table. No additional schema migration is required. Set `MERCHANT_GATEWAY_URL` on the store to the trusted HTTPS gateway root. Keep the two clocks synchronised. The till supplies an owner-signed, short-lived, read-only RPC for the service to forward. The service chooses the destination from its environment, refuses redirects and verifies the signer, operation, network and invoice. **Go-live checks** uses `info` to test this connection.

- The reference gateway restricts `status` to the issuing cashier. Recovery uses `sales`, scoped to the caller. Each row has a signed `request`, an optional signed `receipt` and an explicit `pending` boolean. Keep responses private. The reference method returns the visible history in one response. For large deployments, adapt the gateway to look up selected invoices with equivalent authorization and completeness.
- Use one authoritative, durable gateway state. It must serialize reads with settlement, save the submitted frame before processing it and reject first submissions after the signed expiry. Never serve stale reads. The gateway's pending flag is trusted over HTTPS. If a proprietary service cannot guarantee this behaviour, leave owner release disabled until you implement an equivalent finality check.
- For an abandoned invoice, wait until the signed expiry plus 90 seconds, beyond the gateway's 60-second RPC clock window. The store reads the gateway directly, rejects missing, duplicate, submitted or receipted entries and checks the locked sale, operator, amount and invoice again before release. Quote expiry alone is insufficient. Verify any payment claim independently. An owner confirms the cash return, which the app cannot physically verify.
- A release logs the owner, device, reason, sale, original cashier and returned cash. It restores reserved stock once and issues no receipt. The issuing till learns the outcome on its next check or unlock. For an accepted payment, recovery uses the same command ID as checkout and still requires the store’s network check. No operation here re-sends a payment frame or transfers funds.
- Saved offline cancellations use the original order ID. Check **Activity** for the cash return after sync. Losing an unsynced device can still lose its local queue. A lost payment frame that never reached the gateway cannot be rebuilt from the store.

## Replace a loyalty till

In **Loyalty wallet setup → Protect this till**, save a fresh encrypted copy after each update. Store it separately from the operator’s wallet recovery material. Use **Verify saved backup** on the original device to check the issuer, local ledger, card history and unspent funding output. Verification reads chain data. Repeat it with a new file after each change. Confirm the file is available before retiring a device. A copy covers that operator, shop and network. It excludes other tills, the payment wallet and the offline sale queue.

On an empty replacement, restore the same operator identity and choose **Restore encrypted backup** before creating a new funding address. The app verifies the operator, network, issuer locks and unspent outputs. A stale copy can fail and cannot recover subsequent changes. Never operate two copies. Revoke a lost device’s store access, stop funding it and review the affected cards. Restoring a copy cannot invalidate a stolen key.

## Release gate

- Run `npm run pilot:check` from a trusted release host with the intended service and public mobile variables. It checks the mainnet profile, EAS project ID format, database configuration, live price response, broadcaster settings and deployed service readiness. It never submits a transaction. Compare the actual gateway identity and deployment separately.
- Resolve the [security review](security-review.md), verify wallet and backup compatibility on real hardware, and finish the [device checklist](../TESTING.md#required-before-real-funds). Test a low-value incoming payment only with merchant approval. Compare wallet, receipt, stock, tax and reports after a restart.
- Set the EAS project ID and public mobile variables in the build environment. Keep database and merchant service credentials out of mobile builds. Use `preview` for internal testnet builds, `pilot` for approved internal mainnet builds and `production` for store distribution. The profiles do not provision signing identities, publish a release or submit an app for review.

### Record the independent review

The current source dashboard uses the [guided setup](shop-setup.md) opening review. Choose the sales channel, approve the online cashier and test any connector before recording the review. Run the existing pilot check with service variables on a trusted host. For a browser-only deployment, use `npm run pilot:check -- --web` with the exact HTTPS `CHECKOUT_ORIGIN` instead of mobile build variables.

Only after independent sign-off on the [release criteria](release-criteria.md), add `--record-review` and your non-secret review reference. For example, a browser-only host can run `npm run pilot:check -- --web --record-review REVIEW-123`. For a mobile pilot use `npm run pilot:check -- --record-review REVIEW-123`. The reference is visible to the owner. Never include a key, customer data or an approval URL.

The command checks the deployment and records the operator’s reference against the merchant, currency, route, cashier, active connection IDs, store, gateway and broadcaster. Changes can require a new review. Repeat the relevant trials after changing software or the deployment. This record cannot verify the contents of an external review. It controls the dashboard opening prompt only. Restrict production access at the host until sign-off.
