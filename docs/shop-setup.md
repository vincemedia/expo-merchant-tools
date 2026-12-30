# Open your first test shop

Start with the [practice till](https://merchant-tools-docs.vercel.app/till.html) for a simulated sale. To take a payment in your own shop, use the dashboard on **your own domain**. These steps require the current source build and [database migration](pilot-operations.md#upgrade-a-shop). Older preview archives may only have the individual tools.

[Watch the 45-second walkthrough](images/shop-setup.mp4) with simulated dashboard data. The silent video covers each step below, including the register connection and recovery check.

## 1. Choose where to host

- **New shop**. Use a dedicated Linux machine, two public hostnames, Docker and persistent storage. Follow [Install a complete test shop](deployment.md#install-a-complete-test-shop). The installer shows two public keys. Keep the page open to compare them.
- **Existing receiving gateway**. [Deploy the store](deployment.md#run-the-shared-service-locally) with its own PostgreSQL database and recovery worker. Configure [online checkout](commerce.md) for the web rehearsal. The receiver needs the signed statement extension in [the supplied gateway](../deploy/statement.go) for automated recovery checks.
- **Already installed**. Visit `https://YOUR-SHOP/dashboard.html#setup`. Check the hostname against the installer first.

The receiving key lives on the gateway host. Anyone with access to it can control the funds. Use a separate wallet for savings and keep your recovery material offline.

## 2. Connect your wallet

Unlock the dedicated owner wallet on testnet. Choose **Connect owner wallet**. For a phone, expand **First visit or using a phone?** and open the QR address in your wallet browser. This opens setup on that phone. It grants no access on the other device.

The public key must match the one used to provision the gateway. If it differs, stop and check the wallet, address and network. You never need to paste a key or recovery phrase into the dashboard.

## 3. Check business details

Choose your name, currency, default tax rate and whether displayed prices include tax. Review before signing. An existing register still calculates its own final amount. If a previously configured shop looks new, stop and check which database you opened.

## 4. Receive one test payment

1. Choose **Check cashier** and enrol the separate online cashier. Compare the full public key with the installer, then approve. This identity does not need funds.
2. Create the 1.00 test request in your shop currency. Use a different buyer wallet with [test coins](https://bsvfaucet.com/) for the amount and fee. Open the link, check the shop and amount, then approve once.
3. Choose **Check receipt**. If the response disappears, return to **Setup** with the same owner wallet. A submitted payment stays on hold while the worker recovers it. Never send another payment to clear a pending status. Check **Payments** and **System** if it stays unresolved.

The shop saves one private request and verifies the signed receipt against the invoice, transaction and amount. A testnet transaction has no cash value. A live deployment never issues this practice request.

## 5. Connect your checkout

Choose **Browser terminal** to type an amount and show a QR without a connector. For a cash drawer, products and shifts, [pair the mobile till](first-payment.md#owner-setup-qr).

For an existing system, select **Existing register** or **Online checkout**, assign a unique location and approve the connection. Send the credential directly to your connector's server secret store. It disappears after a minute or when you leave the tab. The shop stores only a digest. If lost, revoke and replace it. Access expires after 90 days. Switching routes keeps other connections intact until you revoke them.

| Connection | Server action | How to test |
| --- | --- | --- |
| [Register](integrations.md) | Create a till order with `POST /api/v1/payments` | Select Integrated checkout on the paired till and use the same location ID. |
| [Website](commerce.md) | Open a hosted payment with `POST /api/v1/checkouts` | Send the customer to the returned URL. Check the original order server-side before fulfilment. |
| [WooCommerce](woocommerce.md) | Use the plugin with a checkout credential | Also configure the approved return origin, a separate webhook signing secret and dispatch. |

For a read-only connection test, use the [Node SDK](getting-started.md#reuse-one-part-of-the-starter) on your connector server. Set its environment variables through your secret manager. The URL is the HTTPS shop origin. The location must match the dashboard.

```js
const shop = createMerchant({ url: process.env.SHOP_URL, token: process.env.SHOP_TOKEN })
await shop.reconcile({ locationId: process.env.SHOP_LOCATION })
```

Choose **Check connection**. A timestamp proves a successful API request. Test the actual paid order and [duplicate handling](release-criteria.md) separately. Each dashboard credential can read orders at its location, create orders of the selected type and cancel unpaid orders of that type. No refunds, administration or event feeds. For more permissions use [operator-managed grants](commerce.md).

## 6. Check recovery

Independently restore the owner wallet and match its public identity. Then [back up the shop, restore it in isolation and record the drill](deployment.md#back-up-and-restore-the-whole-shop). Include the test payment in the archive. Keep the original and restored wallets from writing simultaneously.

Choose **Verify wallet and recovery**. Compare the gateway’s signed balance, receipt and transaction with your independent records. The checks use a 36-hour maintenance and backup window, a 30-day restore window and at least 30 days remaining on storage TLS. A host-reported timestamp alone cannot demonstrate control of your offline copy.

## 7. Review opening checks

Use **Run opening checks** for a fresh result. It expires with the quote or within one minute. Resolve the specific warnings in **System**, **Payments** or **Setup**. A test shop always stays on testnet.

For real sales, provision a separate mainnet deployment, repeat setup with new credentials and follow the [independent release review](pilot-operations.md#release-gate). The guide offers the reviewed sales channel after the checks pass. Existing APIs and tills retain their own payment and access controls. Keep traffic closed until the review is complete.
