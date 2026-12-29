# Test and troubleshoot

## Verify a change

Run `npm run typecheck` and `npm test` from the root. Without `TEST_DATABASE_URL`, database tests are skipped. To test the packaged endpoint, use the [disposable database instructions](deployment.md#run-directly-on-node).

| If you changed | Check |
| --- | --- |
| Two tills | Run `npm run test:pressure` with a migrated, disposable `TEST_DATABASE_URL`. This checks 30 simulated sales including ten splits and a further ten lost replies. The owner sees both tills. The cashier sees only their own receipts. It measures no funded payment latency. |
| Encrypted recovery | Run `npm run test:restore` with the deployment tools, `age` and `age-keygen`. Check [an independent restore](deployment.md#rehearse-a-restore) with the operator before deployment. |
| Full deployment | `npm run test:shop` builds and destroys a private test stack. Check live DNS and TLS separately with [the setup guide](deployment.md#install-a-complete-test-shop). |
| Terminal payments and wallet evidence | [Shift and dashboard tests](../__tests__/merchantShift.test.tsx), [register checks](../qa/merchantPilot.test.ts) and `npm run test:recovery -- ../bsv-merchant --store --integrated` with the [disposable gateway fixture](../TESTING.md#payment-recovery-lab) |
| Hosted checkout, dashboard or playground | `npm run test:commerce` for browser simulations and `npm run dev:commerce -- --smoke` for the local service |
| WooCommerce gateway | `npm run woo:pack` for PHP checks and the ZIP, then `bash scripts/woo-test.sh` for a real WooCommerce order with a simulated payment provider |
| Prices, inventory or tender handling | [Store](../qa/store.test.ts), [retail](../qa/retail.test.ts) and [PostgreSQL](../qa/postgres.test.ts) tests |
| RPC, gateway or receipt verification | [Transport](../qa/transport.test.ts), [bundled handler](../qa/bundle.ts) and [gateway fixture](../qa/gateway.ts) |
| App layout or checkout | [Component tests](../__tests__) and the [Maestro split-sale flow](../qa/split.yaml) on a phone and tablet |
| Wallet, loyalty or the holder page | [Wallet upgrade guide](wallet.md), [loyalty](../qa/loyalty.test.ts) and [holder tests](../qa/holder.test.ts) |

The [QA record](../TESTING.md) includes native build commands, gateway and Desktop fixtures, and the remaining physical-device checks. For contributions, describe the merchant workflow, include a regression test and document any migration or recovery steps.

### Troubleshooting

| Symptom | First check |
| --- | --- |
| Store responds with 405 in a browser | Expected for a GET to `/api/store`. Run `npm run test:bundle` with the disposable database. A login page or redirect will prevent the till from connecting. |
| Phone cannot reach the local service | Use an HTTPS origin the phone can reach and trust. Check that the store address omits `/api/store`. |
| Holder page loads but stays blank | Build the service and verify that `/card.js` and `/card.css` load from the same origin. Open the page inside a compatible wallet. |
| BSV checkout is unavailable | Check till approval, the merchant identity and network on each service, the availability of a fresh quote for the shop currency and the broadcaster tracking the merchant gateway. |
| Buyer returned to the shop but the order is unpaid | Look up the original payment ID. If pending, check recovery. If accepted, inspect [webhook deliveries](integrations.md#webhooks) and the saved order mapping. |
| Dashboard shows no cash sales | Open **Reports** on the till. The dashboard covers hosted, integrated and terminal payments. |
| Points will not update | Verify the original issuing till, the funding output, the fee limit and chain service availability. Check any pending submission before retrying. |
