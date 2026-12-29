# Payment verification and custody

## Trust model

**Who holds the funds?** Customers approve purchases in their wallets. The merchant gateway controls the receiving wallet. Hosted checkout gives the shared service a dedicated unfunded cashier identity to issue invoices and submit customer responses. It retains pending signed payment data for recovery. Protect the service, database, backups and publishing account. Never supply the merchant receiving key. Refund approvals and withdrawal requests send no money.

**When is BSV accepted?** The gateway verifies the BRC-29 output and transaction ancestry. The store checks the signed receipt against the reserved sale, then checks the exact transaction ID with BSV Broadcaster. It requires `SEEN_ON_NETWORK` or later and no reported competing transaction. A successful submission or `ACCEPTED_BY_NETWORK` alone leaves payment pending. This zero-confirmation policy trusts the gateway, broadcaster and network's first-seen behaviour. It does not cover miner collusion.

**Which services need to agree?** Use a gateway that broadcasts to the instance the store queries. Before funding a till or accepting a card transfer, verify the loyalty broadcaster can see those transactions too. A missing transaction on that instance leaves the operation pending. The app preserves the original transaction and never automatically collects a replacement payment.

**Why does the customer approve a free item?** Showing a wallet identity QR lets the cashier find the card and award points. Spending them requires the current holder’s wallet to sign one message. The customer scans the till QR, checks the item, cost and matching code, then shows the cashier a new QR. The till confirms the deduction and records the free item. There’s no customer payment or loyalty server. See the [counter instructions](merchant-guide.md#issue-earn-and-redeem) and [wallet integration](wallet.md#redemption-from-a-customer-wallet).

**What can served code do?** The holder page requests grouped access to the wallet's collectibles basket. It requests no spending allowance or blanket signing permission. JavaScript served from that origin can exercise any permissions the customer has granted, including earlier grants. Protect hosting and build access. Revoke wallet permissions if the site is compromised.

**What if a till is lost?** The native app signs loyalty transactions using a separate per-till key stored in SecureStore. The fee limits are enforced locally. A compromised device could spend the funded balance. Revoking a cashier stops store access but cannot reclaim a key or move its existing cards. See the [security review and remaining checks](security-review.md).

## Payment links and loyalty

The [standard payment link](integrations.md#wallet-compatibility) works with BRC-100 wallets by design. Customers can use a wallet the shop has never tested. Merchant approval applies to staff and tills. Open `/pay.html` without an invoice to check connectivity and network. A real checkout still requires the buyer's explicit approval. The customer-facing screen can also feed a native NFC driver. The fork supplies the hardware integration.

For loyalty, choose a stocked reward and fund the separate, limited issuer wallet. The customer can show the same [public wallet identity QR](wallet.md#wallet-identity-at-the-counter) to join, earn and check points. The issuing till can opt into automatic points for that sale. Another approved till can [request a signed update](merchant-guide.md#use-a-card-at-a-different-till). The issuer or its recovered replacement must be available to approve it. A free item needs a fresh proof from the current holder. The public reader caches verified transaction history and checks the current holder and latest output on every refresh. Optional Apple and Google presentation links require your own pass provider.

## Commission a till and rehearse recovery

1. Open **More → Go-live checks** as the owner. Verify both services, the till identity and a current rate. Pair a cashier in **Team** if needed. A separate testnet build can prepare a one-unit checkout plus applicable tax. Use a funded testnet buyer wallet and verify the receipt. Mainnet never offers this test sale.
2. In the demo café, open **More → Payments → Practise payment recovery**. Walk through a lost connection, replay a receipt and try an abandoned split. The exercise has separate stock and receipts.
3. Run `npm run sandbox` to exercise integration and recovery with a disposable database. See [how to substitute a gateway adapter](../TESTING.md#payment-recovery-lab). The fixture uses generated test identities and a simulated broadcaster.
4. For a live interruption, follow [the recovery guide](merchant-guide.md#recover-on-another-till). The [recovery logic](../src/pos/recovery.ts) only records existing receipts. [The service](../server/recovery.ts) independently checks the original invoice before the owner can release unused stock. See the [gateway contract](pilot-operations.md#gateway-contract-for-recovery) before enabling this with another provider.

## Before taking real payments

Use the checks for the features you enable.

- [ ] For online sales, place a testnet order, interrupt the return to the shop, then replay its signed event. Verify one paid order and one fulfilment. Test expired links, cancellation and pending-payment recovery.
- [ ] For WooCommerce, test the checkout layouts you offer. Confirm the transaction ID on the paid order. Rehearse a late payment on a cancelled order with [the plugin guide](woocommerce.md).
- [ ] Use separate testnet and mainnet databases, endpoints and builds. Back up the store and practise restoring it.
- [ ] Pair two physical devices. Verify cashier approval, revocation, device authentication and a drawer handover.
- [ ] Pay a testnet invoice with the intended buyer wallet. Check QR scanning, merchant acceptance, broadcast, mining and the receipt in both tills.
- [ ] Interrupt checkout before and after acceptance. Verify one stock movement, one receipt and one drawer adjustment for a split sale.
- [ ] Fund an isolated testnet loyalty wallet. Test minting, delivery, transfer and redemption. Confirm the former holder cannot redeem and that a reused proof fails.
- [ ] Review the [remaining device checks](../TESTING.md#required-before-real-funds) and agree on a recovery procedure for lost tills before distributing a pilot build.
