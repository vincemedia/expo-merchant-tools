# Merchant Tools decisions

## Project brief

Build the point of sale on the existing Expo wallet at `fb85a57`. Target phones, iPads and Android tablets. Use Scrip's visual language and feature set and the local merchant point-of-sale brief for checkout and reconciliation. Use shared anchored popovers for dropdowns on all form factors.

Keep the private repository at `vincemedia/expo-merchant-tools`. Work in small commits. Complete the interview before implementing the app.

## 1. Payment scope

BSV is the only supported cryptocurrency in the shop and café. Accept incoming BSV payments through the merchant gateway and let cashiers record cash. Keep the simulated card terminal in the café only. See [the product passport, payment and receipt decisions](passports-and-pos.md).

## 2. Merchant and cashier access

Ship one Expo app. Include merchant and cashier modes from the first release. Defer all payments to cashiers. The [staff payout proposal](staff-payouts.md) describes the recommended future workflow and alternatives. It is not approval to implement staff transfers.

### Outgoing payments

Round 2 supersedes the initial request for live refunds and payouts. Defer every outgoing BSV transfer. Record customer refund requests against the original sale and merchant withdrawal requests against the merchant account. Preserve the requested amount, reason, requester and timestamp. A request leaves the original receipt, sales totals and holdings unchanged. Display it as a request throughout the app and exports. Do not create, sign, queue or broadcast outgoing payments. Round 6 separately authorizes building merchant-funded loyalty issuance and card updates.

## 3. Shared store and payment recovery

Use the existing BSV merchant gateway for signed invoices and receipts. A shared backend owns store data across devices. Each till keeps local recovery data through disconnections and restarts.

- Keep order, till, merchant, network, quote and gateway invoice linked. Save the pending order before handoff and the exact payment before forwarding it.
- After an ambiguous response, check the existing invoice and retry the same submission if needed. Prevent a second charge while the first is unresolved.
- Verify the signed receipt against the merchant, invoice, transaction and amount. Check the network against the signed invoice. Distinguish merchant acceptance from mining.
- Reconcile the accepted payment with the shared order exactly once. If store sync fails, show “Payment received · Till update pending” and retry reconciliation alone. Replaying a receipt must never duplicate stock movements or shift totals.

## 4. Shift permissions

| Mode | Responsibilities |
| --- | --- |
| Merchant (owner) | Pair tills, approve individual cashiers, manage permissions and stock, review reports and audit history, record withdrawal requests |
| Cashier | Sell, hold and resume orders, apply discounts, void unpaid orders, request customer refunds and count the drawer |

Unlock once per shift. Allow discounts up to the order value and voids of unpaid orders without owner approval. Log both for owner review with the actor, till, shift, order, time and change in amount or status. A pending BSV submission must be resolved before treating the order as unpaid. A void cannot reverse an accepted payment.

## 5. Merchant Tools and loyalty

Use Scrip’s Geist and Story Script typefaces, raised buttons and tiles, and light and dark themes. Owners choose currency and tax treatment during setup. Provide a euro café demo.

Open the counter on the item catalogue with a keypad toggle. Show the basket alongside items on tablets and keep the basket total visible on phones. Lead with the fiat value and show the BSV amount in smaller type. Keep BSV and cash on the live till. Treat other provider simulations as demo-only unless revised.

Implement Scrip’s loyalty card as a 1Sat Ordinal compatible with BSV Desktop Collectibles. The local reference is the desktop repository’s `collectibles` branch at `dd6c1c87` in the sibling `bsv-desktop-collectibles` worktree. The checked-out `ux` branch at `f65213f4` lacks this view.

Compatibility target: one spendable satoshi with an image inscription, P2PKH destination and MAP name, collection and edition. Test with Desktop’s actual parser and collection model. For wallet-to-wallet delivery, Desktop expects AtomicBEEF and key derivation details in `collectibles_inbox`. Keep private redemption credentials and customer records out of public artwork and metadata.

## 6. Loyalty, store service and pilot

The merchant mints and delivers a 1Sat loyalty card to the customer. Points earn a free product selected from the catalogue. They have no BSV redemption value. The one satoshi carries the collectible. Only issuance and the associated network fees are in scope for loyalty spending. No cash-equivalent rewards, staff payments, customer refunds or withdrawals.

Update the card on chain for stamps and redemptions. No dedicated loyalty server or authoritative points table. A customer and a till must be able to verify card state independently of the shared store. Network access remains necessary to publish a change and check acceptance. Avoid names, payment details and receipt identifiers in public data.

Include a self-hostable PostgreSQL service using Drizzle in this repository. Optimize for Vercel, test locally with PostgreSQL and document deployment. Use the existing merchant gateway for the mainnet pilot. Run automated tests on testnet settings. Building for mainnet does not authorize broadcasts.

### Reference findings

[Twetch's Apu Foxes #37310](https://twetch.com/market/032d07205bb89fc56081925a9cfa6a486a4f32d2620e7c4812a43b79a2c554a7?token=37310) has a stable inscription identifier, a current outpoint and a [history of mint and sale events](https://api.twetch.com/v1/tokens/032d07205bb89fc56081925a9cfa6a486a4f32d2620e7c4812a43b79a2c554a7/37310/provenance). This suggests a way to distinguish a card from its latest state. The history does not demonstrate a stamp update or prove where the marketplace gets every attribute.

Use [1Sat origin tracking](https://github.com/bsv-blockchain/BRCs/blob/master/tokens/0159.md) and [re-inscription](https://docs.1satordinals.com/) for the actual update. Keep the card as the first input and first one-satoshi output. Verify the final transaction's order. Bind merchant authorization to the previous outpoint and resulting points. Validate provenance back to an authorized mint and reject copied state on a new origin. Displaying an image or reading [MAP fields](https://docs.1satordinals.com/adding-metadata) alone cannot authorize a reward. Release a free item only after the redemption transaction is accepted. Recover interrupted updates by their original transaction.

## Loyalty decisions and QA

Merchant-controlled updates, no customer approval to earn. Each approved till uses a separate merchant-funded wallet with automatic spending limits. One stamp per €5 of qualifying spend, ten per selected free product, configurable. Rewards transfer with the holder. Keep the collectible as the transferable ownership proof and link it to a merchant-controlled on-chain record so the customer need not sign every stamp. Check current control before redemption. Desktop can show the collectible without automatically resolving separate stamp data.

QA both phone platforms on dedicated simulators. Never change other projects' devices or servers. Fix findings and repeat affected checks.
