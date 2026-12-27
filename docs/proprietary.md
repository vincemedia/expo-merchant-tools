# Connect a proprietary register and ledger

Suppose your register already calculates tax and books sales. The cashier needs a BSV tender button. Your accounting system needs a payment reference and settlement fees. Keep the existing sale and add an adapter on your backend.

## 1. Map one saved order

Use a test location and a new order. Complete [location setup](integrations.md#bring-up-one-location) first. Keep your POS credentials in the adapter. Use a scoped Merchant Tools token.

| Register field | Payment API | Example |
| --- | --- | --- |
| Store location | `locationId` | `amsterdam-01` |
| Immutable register reference | `externalOrderId` | `ORDER-1042` |
| Total after taxes and discounts | `amount` in hundredths | `1080` |
| Shop currency | `currency` | `EUR` |
| Local tender reference | Returned `id` | Save before showing success |
| Blockchain reference | Accepted `txid` | Keep with the receipt |

```sh
# Run in a trusted connector shell with STORE_URL and a scoped POS_API_TOKEN.
curl --fail-with-body "$STORE_URL/api/v1/payments" \
  -H "Authorization: Bearer $POS_API_TOKEN" \
  -H 'Content-Type: application/json' \
  --data '{"externalOrderId":"ORDER-1042","locationId":"amsterdam-01","amount":1080,"currency":"EUR"}'
```

Expect `requested` on a new order. Choose the order on the paired till. On a timeout repeat the identical request. A changed total for the same key returns 409. Store the mapping under merchant, network, location and order. Never generate a fresh order ID just to resolve an uncertain result.

For an online channel use [hosted checkout](checkout.md#sell-online) with a different order. Save the returned payment ID before issuing the private link. A standalone register that needs product sync can [import a catalogue or apply a price update](build-your-own.md#import-the-catalogue).

## 2. Confirm one tender

Read the payment from your backend using the saved ID.

```sh
curl --fail-with-body "$STORE_URL/api/v1/payments/$PAYMENT_ID" \
  -H "Authorization: Bearer $POS_API_TOKEN"
```

Use polling or [verify a signed webhook](integrations.md#webhooks) and re-read. Match the ID, mode, merchant deployment, network, location, order, amount and currency against your stored request. Require `accepted` and a transaction ID. Use the [receipt verifier](../packages/accounting/settlement.ts) with a pinned merchant identity for independent receipt checks.

In one local database transaction, lock your order, validate its outstanding balance, mark the tender received and enqueue a ledger update. Put a unique constraint on your merchant, network and payment ID. Return success for an exact retry. Flag a different tender on an already paid order for review. Acknowledge a webhook only after committing. See the [PostgreSQL receiver](../examples/webhook.ts) for the conditional update and [hosted example](../examples/storefront.ts) for the cart checks.

## 3. Deliver to a proprietary ledger

Use the payment ID as the external key when posting the tender. If your ledger cannot deduplicate a request, look up its external reference before retrying an ambiguous response. Do not send a second sales invoice or deduct stock again.

For a €10.80 payment converted at par with €0.12 fees, €10.68 is the matched net. Reconcile this against the original tender. Keep fees and any conversion difference separate from sale revenue. The [provider adapter](commerce.md#match-settlement-proceeds) reads records supplied by your provider.

If Merchant Tools owns the sale instead, [send balanced journal groups](connectors.md#automate-delivery). That workflow includes tax, discounts, split tenders and credit notes.

## 4. Prove the handoff

In a disposable environment, retry order creation, replay an accepted event, deliver an older pending event and run reconciliation twice. Your register should show one tender, the ledger one matching posting and stock one deduction. Then test an amount mismatch. Hold it for investigation. Use [the recovery lab](recovery-lab.md) before repeating on testnet.
