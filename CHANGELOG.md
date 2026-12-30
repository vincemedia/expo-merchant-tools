# Merchant Tools releases

## 0.1.0 preview 1 · Testnet

Use the [preview guide](docs/distribution.md) for a new isolated shop. The packaged installer and store restrict operation to testnet. The SDK and WooCommerce client follow your configuration. Keep them on your test deployment. The GitHub archive contains the native source. No app signing credentials are distributed.

- [Send a payment request](docs/payment-links.md), accept deposits, create a renewal, print a QR or list products on a shared menu.
- [Operate the store](docs/commerce.md) from an owner dashboard or a browser terminal. Recover a submitted payment after closing checkout. Inspect failures before releasing an order.
- [Connect your systems](docs/integrations.md) with scoped grants, isolated delivery retries, the Node SDK and a resumable feed. Supply a separate verified external refund record without moving funds.
- [Plan a pilot](docs/release-criteria.md) with test evidence and known limitations. See [the implementation record](docs/implementation.md).

### Compatibility

Keep the native app, store, gateway and storage at the same reviewed revision. API v1 payment statuses and webhook format are preserved. For source upgrades, stop writes, back up and restore in isolation, migrate the test copy on PostgreSQL 16 and verify identities, receipts and worker state before switching. The database adds tables, indexes, columns and change triggers. Reverting the application alone cannot undo a migration. See [upgrade and rollback](docs/pilot-operations.md#upgrade-a-shop).
