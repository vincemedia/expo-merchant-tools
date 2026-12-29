# From the demo to a testnet receipt

Your goal is one paid order with a matching invoice, signed receipt and transaction ID. Use a test shop, a separate buyer and test coins. Start with a till so you can test receiving before adding a storefront.

## What you need

| Component | Who provides it | Check |
| --- | --- | --- |
| Store API and database | This repository and your PostgreSQL host | A migrated database for one test merchant |
| Receiving gateway | Your operator or [Go Wallet Toolbox](https://github.com/bsv-blockchain/go-wallet-toolbox/tree/adaf8c6bd913538fd4fba94d35e1e7b23d741ead/pkg/pos) | Persistent gateway state and a functioning wallet storage service |
| Owner | Merchant administrator | Wallet identity matches the gateway's public identity |
| Buyer | Separate testnet BRC-100 wallet | [Payment link connection and signing](integrations.md#wallet-compatibility), test coins for amount and fees |
| Rates and network visibility | Store operator | A fresh quote and a broadcaster tracking gateway transactions |

The development lab supplies simulations of these services. It cannot issue a real testnet receipt. The starter includes neither a hosted merchant account nor a funded wallet. If you have no receiving infrastructure yet, [run the local exercise](recovery-lab.md) first.

## 1. Prepare the receiving gateway

**Starting from scratch?** Follow [Install a complete test shop](deployment.md#install-a-complete-test-shop) for the store, gateway, wallet storage, HTTPS and owner QR. Once the checks pass, continue at [Owner setup QR](#owner-setup-qr). Use the manual steps below if your services run separately.

**Already have one?** Ask the operator for its testnet HTTPS origin, compressed public merchant identity (66 hex characters starting with 02 or 03), supported RPC methods and broadcaster. Confirm that the merchant administrator controls the corresponding wallet. Skip to step 2.

**Hosting your own?** Use the [upstream deployment instructions](https://github.com/bsv-blockchain/go-wallet-toolbox/blob/adaf8c6bd913538fd4fba94d35e1e7b23d741ead/pkg/pos/README.md). Provision an authenticated Wallet Toolbox storage service with blockchain validation and background broadcast monitoring. An empty database by itself cannot receive payments.

Provision a fresh recoverable **testnet** merchant identity through your wallet operator. Ensure the owner app can use the same identity before funding anything. Mount the gateway key from your secret manager into a restricted file. Keep the key and recovery words out of shell history, WordPress, Merchant Tools environment variables and cashier devices.

```sh
git clone https://github.com/bsv-blockchain/go-wallet-toolbox.git
cd go-wallet-toolbox
git checkout adaf8c6bd913538fd4fba94d35e1e7b23d741ead
```

### Wallet storage

Use the Go version in `go.mod`. If storage is already provisioned, skip to the gateway. For an isolated development server follow the [upstream storage quick start](https://github.com/bsv-blockchain/go-wallet-toolbox/blob/adaf8c6bd913538fd4fba94d35e1e7b23d741ead/README.md#quick-start-storage-server). In a fresh checkout with no existing `infra-config.yaml`, use `umask 077` then `go run ./cmd/infra_config_gen -k`. This creates a **storage server** key. Keep the generated configuration private and separate from the merchant identity.

**Check the network before starting.** The [sample configuration](https://github.com/bsv-blockchain/go-wallet-toolbox/blob/adaf8c6bd913538fd4fba94d35e1e7b23d741ead/infra-config.example.yaml) uses `bsv_network: main`. Set `bsv_network: test`, check all configured services and chain tracking endpoints use testnet, and enable validation and broadcast monitoring. Run `go run ./cmd/infra` only after review. Use persistent storage and a trusted HTTPS endpoint for authenticated access. The local default port is 8100. Have your operator verify storage access and broadcast monitoring before proceeding.

### Gateway process

In a second terminal in the Go checkout, replace both example origins and use the secret mount and state directory you prepared.

```sh
export POS_STORAGE_URL=https://storage.example.com
export POS_PUBLIC_URL=https://gateway.example.com
export POS_MERCHANT_NAME='Practice shop'
export POS_CHAIN=test
export POS_MERCHANT_KEY_FILE=/run/secrets/test-merchant
export POS_STATE_FILE=/var/lib/bsv-pos/state.json
go run ./cmd/pos
```

Run one long-lived process behind HTTPS. Route `POST /rpc` to the gateway on loopback port 8787. Mount a writable persistent state directory, back it up and avoid overlapping replicas. The state file preserves invoice and receipt deduplication. Verify the gateway can reach storage. Check [the recovery contract](pilot-operations.md#gateway-contract-for-recovery) before enabling owner release.

The [included TypeScript simulator](../qa/simulator/service/controller.ts) lets you exercise the protocol without any other repository. Running `npm run sandbox` supplies a simulated wallet. It provisions no live receiving service.

## 2. Connect the shared store

Return to your Merchant Tools checkout. Set `BSV_NETWORK=testnet`, `MERCHANT_ID` to the gateway **public** identity and `MERCHANT_GATEWAY_URL` to its HTTPS origin without `/rpc`. Use [Docker Compose](deployment.md#bring-up-a-persistent-store-with-docker-compose) or [Vercel](deployment.md#deploy-on-vercel). Route the full store through HTTPS. The store and gateway have different origins.

```sh
curl -I https://store.example.com/api/store
```

Expect HTTP 204 and `x-store-network: testnet`. This checks store readiness only. A 503 calls for checking migrations, the database connection and merchant identity. A browser GET returns 405 by design.

## Owner setup QR

If the installer supplied a QR, scan it directly. For manual deployments, export these four values in the operator shell. Use the actual public merchant identity and choose a new output filename.

```sh
export BSV_NETWORK=testnet
export EXPO_PUBLIC_STORE_URL=https://store.example.com
export MERCHANT_GATEWAY_URL=https://gateway.example.com
export MERCHANT_ID='<compressed public merchant identity>'
npm run owner:code -- owner-setup.png
```

On the owner device, open **Set up my shop**, unlock the matching wallet and tap **Scan owner setup code**. Compare both HTTPS origins with the operator through a trusted channel before tapping **Check shop connection**. The QR contains only the two addresses, network and public owner identity. It is an unsigned setup hint. A copied QR cannot unlock the wallet or approve a cashier. The app checks the network and local identity before filling the form, then checks the gateway identity and shop. Use a separate cashier invitation for staff.

## 3. Pair an owner and prepare a buyer

1. [Build a native testnet app](build-your-own.md#run-the-mobile-app). Choose **Set up my shop** on the owner device. Use the merchant administrator wallet, then scan the setup QR or enter both HTTPS origins. Check the name and identity before saving the shop. Choose EUR for the examples.
2. Choose **More → Go-live checks** and **Enable BSV on this owner till** if prompted. Open the shift once the till is approved. Resolve network, approval or quote errors before collecting. [Pair another cashier](merchant-guide.md#3-pair-a-cashier) only after this works.
3. In a separate buyer wallet, select **testnet**. Request test coins from the [BSV faucet](https://bsvfaucet.com/) or another test wallet. Wait until the wallet shows spendable funds. Check the quoted satoshis plus network fee against the balance. A testnet rate can still be based on a real fiat price.
4. Open **Help customers pay with BSV** in Settings and scan its public guide QR, or visit `/pay.html?network=testnet` at the store origin inside a BRC-100 wallet browser and choose **Check wallet**. Confirm testnet. Connectivity alone cannot prove that the wallet supports the full payment flow.

## 4. Collect and verify one payment

In **Go-live checks**, follow the rehearsal for the way this till will be used. Return here after payment. **First payment verified** requires a paid BSV sale in this mode and location and a fresh signed response from the configured gateway matching its invoice, transaction and amount. Open **Money** to check the spendable balance separately. A verified receipt alone does not establish access to a particular unspent output.

The included gateway build adds the owner-only [statement method](../deploy/statement.go). An unmodified upstream gateway can accept payments but cannot provide this automatic cross-check. Check its own statement and backup records independently. Never repeat a payment to clear a missing status.

| Mode | First test |
| --- | --- |
| Payment terminal | Choose **Open terminal for test payment**, enter 1.00 and a unique register number, then request BSV. |
| Integrated checkout | [Submit an order](integrations.md) to the configured location. Open the test order queue, match the order number and request the exact amount. |
| Standalone POS | Review the test sale for one currency unit plus applicable tax and choose BSV. |

The buyer scans the till QR or opens the private link in their BRC-100 wallet, checks merchant, network, amount and fee, then approves once. Use the two-way QR fallback only with a wallet that supports the signed POS protocol.

- **Cashier** — wait for **Payment verified** and open the paid receipt. An upload or wallet notification is insufficient.
- **Owner** — find the same sale and transaction ID in the till activity and gateway records. Check the receipt amount in satoshis. The store checks independent network visibility under the [acceptance policy](trust.md#trust-model).
- **Integrator** — for an API order also read the saved payment ID, check the exact order, amount, network, currency and location, then [post once](proprietary.md). Standalone receipts stay in till reports.

If confirmation is missing, keep the same invoice and use [payment recovery](merchant-guide.md#when-a-payment-stops-halfway). Check the broadcaster and wallet storage monitor. Never start a second payment to diagnose the first.

**Optional.** After verifying your own test payment, open **Go-live checks → Share wallet test results** to [share the build and route you tried](integrations.md#optional-wallet-test-results). Customers can pay with their own BRC-100 wallet even if you never publish a result.

## 5. Add online orders

[Enrol a separate, unfunded hosted cashier](commerce.md), approve it at the gateway and configure a scoped web location. Schedule recovery and dispatch. Start with the [storefront example](checkout.md) or [WooCommerce](woocommerce.md). The owner still needs a configured shop. A till can stay closed while the web service processes payments.

## Costs and the mainnet decision

Budget for persistent wallet storage, the gateway process, PostgreSQL, HTTPS hosting, backups, monitoring and scheduled jobs. Check rate provider and broadcaster limits. Measure the buyer fee displayed for a representative transaction. Loyalty issuance uses a separate merchant-funded wallet. Any fiat conversion, payment processing or settlement fees depend on your providers. The lab predicts none of these charges.

Use new identities, endpoints, secrets and databases for mainnet. Align `POS_CHAIN=main` on the gateway, `BSV_NETWORK=mainnet` on the store and mobile build, and `MTBSV_NETWORK=main` in WooCommerce if used. Verify the [release gate](pilot-operations.md#release-gate) and [physical-device checklist](../TESTING.md#required-before-real-funds). Testnet success alone is insufficient to authorise release.
