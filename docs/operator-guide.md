# Choose a route to testnet

## I run a shop

For the current source build, [follow the seven setup steps](shop-setup.md). Bring a product and a price. [Try a sale](https://merchant-tools-docs.vercel.app/customise.html) without an account. To test your own store you need a Linux host or operator, two DNS names and separate testnet wallets for the merchant and buyer. [Install the preview](distribution.md), then [send a request](payment-links.md). Keep your normal register and decide who handles backup and support first.

## I connect software

Keep order creation, fulfilment and journal ownership in the existing system. Use Node 22 and disposable PostgreSQL for [the local lab](getting-started.md). Test one successful order and repeat it after a lost reply. Verify the signed notification, fetch the accepted payment and enforce a single fulfilment in your own database.

| Route | Status in this preview | What to bring | Verification boundary |
| --- | --- | --- | --- |
| [Node SDK](integrations.md) | Maintained in this repository | Server with a scoped credential | API v1 and simulated signed payments |
| [WooCommerce](woocommerce.md) | Packaged reference | WordPress test store, HTTPS, admin access | Test the exact plugin and checkout versions before rollout |
| [Browser terminal](commerce.md#browser-terminal) | Built in | Approved operator and online checkout | Amount only, no drawer |
| [Ledger](connectors.md) | Reference contract | A test ledger and mapping rules | Merchant validates accounts and tax treatment |
| [Custom POS](proprietary.md) | Reference contract | Order IDs, location and fulfilment rules | Adapter maintained by the integrator |

These are integration boundaries for the preview. No third-party product certification or measured installation time is implied. See [release criteria](release-criteria.md) for what still needs observation.

## I host for clients

Run one isolated stack per merchant. Give each its own DNS, database, backups, gateway, cashier and secrets. Keep production and testnet separate. A host with access to receiver keys is trusted with funds. Let the merchant operate the [separate gateway](deployment.md) when the application host should have no access to those keys. Keep the online cashier unfunded. The deployment does not provide a watch-only receiver.

### Before opening the till

- Confirm both public hostnames resolve to your host. Check TLS, disk space and persistent database volumes. Confirm store, receiver and wallets agree on identity and network. Re-run the installer verification if pairing fails.
- Open **System** on the signed-in dashboard. Check recovery and delivery timestamps after the first scheduled runs. If checks are stale for three minutes, inspect the [worker or scheduler](commerce.md#background-processing). Leave unresolved orders on hold.
- Check **Payments** for overdue submissions. Verify the receiver before retrying any failed delivery. Check each integration can see only its own location.
- [Back up both databases and rehearse a restore](deployment.md) on an isolated host. Review TLS expiry and backup freshness with the host health command. Keep recovery material off the server.
- Upgrade a copy before switching traffic. Keep the original and new builds and compare schemas, identity, network, gateway and ledger totals. [Rollback procedure](pilot-operations.md#upgrade-a-shop).

### Support

The merchant owns payment decisions. The operator owns availability and recovery. The repository accepts [reproducible issues](https://github.com/vincemedia/expo-merchant-tools/issues) without an on-call guarantee. Include the build revision, network, component, time in UTC, last visible state and steps using sample data. Keep receipt links, shop URLs, identifiers, customer records and credentials private. Follow [security reporting](../SECURITY.md) for sensitive issues.
