# Who owns the order?

Use Merchant Tools for the payment step while your system keeps the basket, prices, tax, inventory and receipt. When you need a whole till, standalone mode owns those records too.

## Architecture

```mermaid
flowchart TD
  A[POS or shop backend] -->|Order and total| B[Merchant Tools store]
  C[Mobile till] -->|Signed operations| B
  B -->|Hosted invoice| D[Merchant gateway]
  C -->|Till invoice| D
  E[Customer wallet] -->|Approved response| F[Checkout page or till]
  F -->|Submit original payment| D
  D -->|Signed receipt| B
  B -->|Check transaction| G[BSV Broadcaster]
  B -->|Verified result| A
  A -->|Post once| H[Accounting system]
```

The arrows show responsibilities. For hosted checkout the store relays the customer response to the gateway. For in-person checkout the till submits to the gateway and brings the receipt back to the store. A customer never sends a private key to the shop.

| You keep | Merchant Tools provides | You supply for live BSV |
| --- | --- | --- |
| Cart, customer relationships and pricing | API, payment links, checkout UI and SDK | Authenticated cart and trusted server |
| Order history, stock and financial posting | Signed receipt checks, recovery and delivery history | Gateway, wallet storage and approved cashiers |
| Your normal fulfilment process | Payment status, events and settlement matching | Order mapping, deduplication and operational monitoring |

## Payment lifecycle

```mermaid
flowchart LR
  A[POS order] --> B[requested]
  B --> C[pending]
  D[Hosted or terminal] --> C
  B --> E[cancelled]
  C -->|Verified unused| E
  C -->|Receipt and network checks| F[accepted]
  F --> G[Post once]
```

This diagram covers API payments. The standalone till uses its own sale and stock reservations. A pending order can stay pending through a network interruption, a conflict or an uncertain gateway response. A hosted quote can expire while the payment record stays pending. Reissue only an unused quote against the same order. Check [hosted recovery](checkout.md) or [till recovery](integrations.md#lifecycle-and-failure-recovery) before cancelling.

**Acceptance and conversion are separate.** A verified sale may still have no matched fiat settlement. A refund request records a new decision against that sale. It never rewrites the original payment.

## Where to integrate

- [Storefront](checkout.md) for a private checkout link or [WooCommerce](woocommerce.md) for a plugin.
- [Register](integrations.md) for a till inbox, signed webhooks and order lookup.
- [Proprietary systems](proprietary.md) for an order mapping and a ledger handoff.
- [Standalone app](build-your-own.md) for branded checkout, stock, shifts, receipts and tax.
