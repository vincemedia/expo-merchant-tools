# Merchant Tools pilot design

See [product decisions](decisions.md) for the interview, [staff payouts](staff-payouts.md) for the deferred proposal and [QA](../../TESTING.md) for the verification boundary.

## One app for both roles

The Expo entry point mounts the wallet providers once. The [wallet dependency](../wallet.md) provides recovery, identity and permission prompts. Merchant Tools owns its counter, QR renderer, haptics and navigation. A merchant signs in with the identity recognised by the existing gateway. A cashier has a separate identity per till. The owner checks that identity before approving it in both the gateway and the shared store. The owner can enrol their own counter for BSV through Team or at checkout. A gateway owner alone does not have cashier access at the reference gateway.

Device authentication unlocks the live till. Close and count the drawer at handover. Use a distinct device identity for each cashier in this pilot. The identity doubles as the till identifier. Shared-device rotation between several retained cashier identities needs a separate login and key isolation design. Do not copy a till identity to another device.

The catalogue appears first. Tablets from 760 logical pixels show the basket beside the items. Narrow windows retain a fixed basket total. Nunito uses tabular figures and extra-bold totals. Caveat marks the practice guide. Raised controls compress on touch. Gold actions keep charcoal labels in both themes. Form controls share the same anchored menu. Practice data is local and separate from live data.

## Taking payment

1. The till captures line names and prices, discount, tax treatment, tip, any cash portion and a rate in minor currency units per BSV. The shared store creates a short-lived quote using the upstream update time. The remaining amount rounds up to whole satoshis. Cash needs no rate.
2. The enrolled cashier gets a signed invoice with a random local-payment session. The merchant and cashier keys, session, network and expiry must match. The till saves it before the shared transaction reserves stock and consumes the held order.
3. The customer opens the payment link in a BRC-100 wallet and approves the payment. The till retrieves the sealed response automatically. With the optional two-way QR protocol, the cashier scans the returned single or animated payment QR instead. The till checks the sealed session, kind, output and amount and saves the exact frame before submitting. Only plain BSV fields go to the gateway's version 5 RPC body. The merchant wallet must verify BRC-29 destination, amount, scripts and BEEF ancestry, internalize and check broadcast status. That trust boundary is outside this repository.
4. The till checks the receipt's signature, invoice, amount and transaction ID. Retry checks gateway status before sending the same saved frame again. A verified receipt awaiting store sync stays saved. No fresh collection or cancellation is offered after submission. Merchant acceptance and block confirmation are distinct.
5. The store verifies the merchant signature, matches the invoice and checks the exact transaction with BSV Broadcaster. It requires a network-seen or later status without a competitor before applying the accepted order once. Status lookup runs outside the store lock. A retry of an already committed payment can recover from the local database during a broadcaster outage. Signed commands use the toolbox POS protocol, a fresh nonce and a timestamp. A row lock serializes changes. Unique invoice, order and transaction IDs and the audit log reject duplication. A timeout keeps the original cash command. An explicit stock rejection lets staff correct the basket and return any cash already collected.

Local recovery uses SQLite. A live unlock needs connectivity to check access. Preserve the original till if a payment is unresolved. Do not delete the app, switch stores or collect again. After connectivity returns, unlock and retry the saved action. Escalate a lost till or permanent gateway rejection to the owner for gateway and store reconciliation. There is no automatic offline authorization.

## A transferable reward with merchant updates

A single ordinary P2PKH output controlled exclusively by the customer cannot be updated unilaterally by a cashier. Mint two linked one-satoshi outputs in one transaction. Each uses an image inscription and MAP fields. The first is the issuer's mutable stamp record. The second is the customer's transferable membership credential. Stamps carry no monetary redemption right. The mint consumes two carrier satoshis plus a fee. Later updates consume the preceding record first, recreate it at index zero and pay fees from a separate loyalty output. The original merchant receiving wallet never funds a transaction automatically.

The till stores its independent key in SecureStore and keeps an outbox and card references locally. Top up only a small amount. Caps are 1,500 sat per action and 15,000 sat per UTC day in app code. They are local controls, not consensus rules. The owner limits exposure by funding the wallet sparingly. Preserve the key, local ledger and original till. Device loss or a wiped installation can strand change and prevent future updates. Revoking store access cannot recover funds already sent to a device.

Each eligible paid receipt can be applied once on the issuing till. Spend after discounts, including tax and excluding tips, earns whole stamps per receipt. No fractional carry. The owner selects the threshold, stamp goal, colour, title and free item. Staff select or scan the credential. No customer signature is required for earning. Accepted updates retry delivery using the same AtomicBEEF and transfer instructions in the Desktop collectibles inbox.

The static holder page reads a compatible BRC-100 wallet, checks the current outpoint and follows the first-output chain for the displayed stamp count. Its challenge signature uses the credential's derived transfer key, never a payment action. On redemption the till checks the current unspent holder output, proves the satoshi descends from the recorded mint, verifies a short-lived challenge, checks the existing issuer lock and stamps, and submits the decrement. Staff release the product only after network acceptance and recording the free item. If stock changed after acceptance, replenish it and retry fulfilment. The saved fulfilment uses a deterministic order ID.

A transfer must preserve the satoshi, inscription and compatible wallet derivation instructions. The new holder can prove control. Plain address transfers without key instructions are outside this wallet UI. Desktop shows the membership art. Live points appear on the holder page and issuing till. The issuer key is per till, so another till cannot update the original record. No loyalty database or signing server is required. Network services for BEEF, unspent lookup, ARC and wallet delivery are required. The store remains responsible for sale eligibility and inventory.

Public card data includes artwork, merchant name, serial, stamp count, goal and reward. Wallet activity can be correlated by observers. Keep customer names, receipts and other private details out of programme names and art.

## Boundaries

The pilot targets one merchant per service. The owner row serialises writes. Collections are stored in indexed PostgreSQL tables with versioned JSONB records. Initial sync returns an authorised snapshot. Unchanged polls check access without hydrating the shop. Other syncs merge changed records and deletions using the previous revision. The server still hydrates shop history on changes. Test larger stores before expanding the pilot.

Unlocked tills can stage unreserved cash sales locally. Replaying a sale and recording a cash return use the same command ID. The server rechecks the shift, tax, amount, available stock and access. See [pilot operations](../pilot-operations.md) for recovery, database restore and the optional second price source.

This build covers counter and back-office flows. Hosted remote checkout, payment links, banking, realtime settlement adapters for other currencies, tax-provider integrations, disposal accounting and scheduled sweeps from the Scrip concept remain outside the pilot. Only the demo simulates other tenders. Refunds and withdrawals are logged requests. Staff payouts are deferred.
