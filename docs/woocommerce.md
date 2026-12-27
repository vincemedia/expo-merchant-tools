# WooCommerce

Build the installable ZIP with `npm run woo:pack` (Docker and zip). Upload `dist/merchant-tools-bsv.zip` in WordPress and activate WooCommerce, then Merchant Tools BSV. The [fork](../integrations/woocommerce/merchant-tools-bsv) is separately licensed GPL-2.0-or-later. WordPress needs PHP 8.1+ and access to a public HTTPS store service.

1. Complete [hosted checkout setup](commerce.md). Give this WooCommerce site a unique location in POS_LOCATION_KEYS. Set CHECKOUT_RETURN_ORIGINS to its exact HTTPS origin. Match the shop currencies. Prices have two decimal places.
2. Configure WEBHOOK_URL on Merchant Tools as `https://shop.example.com/wp-json/merchant-tools/v1/payment`. Schedule dispatch and recovery. Use a webhook router if you need more than one destination.
3. Define these constants in wp-config.php. Source secrets from your host. The token must be scoped to this site, distinct from the webhook secret.

```php
define('MTBSV_URL', 'https://pay.example.com');
define('MTBSV_LOCATION', 'web');
define('MTBSV_NETWORK', 'test');
define('MTBSV_TOKEN', getenv('MTBSV_TOKEN'));
define('MTBSV_SECRET', getenv('WEBHOOK_SECRET'));
```

4. Enable **WooCommerce → Settings → Payments → Merchant Tools · BSV**. Test classic and Blocks checkout with a compatible testnet wallet. Verify the signed notification and order transaction ID before shipping. A late payment on a cancelled order needs manual reconciliation. Review rejected deliveries and replay only after resolving discrepancies.
5. For a live deployment switch both the store and plugin to their respective mainnet settings (`mainnet` and `main`). Use fresh credentials. Finish old SendBSV orders in their original gateway and disable the old payment option for new orders. No historical address or key import is performed.

## BSV guardrail review

Reviewed [BSVanon 6.1.1 at 46cf5d3](https://github.com/BSVanon/bsv-woocommerce-gateway/tree/46cf5d3f1035fa7c1f550458ffef5e966ca16454) and the adapter manually against bsv-dev. This is a payment architecture review, not certification. The MCP servers were unavailable. Optional skill setup for Codex follows.

```sh
codex mcp add bsv-docs --url https://bsv.writedocs.io/mcp
codex mcp add bsv-mcp --env BSV_NETWORK=testnet -- npx -y @bsv/mcp
```

| Checks | Assessment and action |
| --- | --- |
| G-01–02, G-06–08 | The upstream browser script at assets/js/bsv-brc100-payment.js uses multiple wallet transports. Replaced with the shared BRC-100 customer page, network pinning and local BRC-29 output verification. Customer spending stays in the buyer wallet (A). The separately operated gateway receives (B). WordPress holds neither signing key. |
| G-03–05 | No grouped spending grant or recurring wallet login in the adapter. The shared manifest grants collectibles access for loyalty. Use dedicated trusted hosting and review permissions separately before deployment. |
| G-09–15, G-23 | Upstream includes/blockchain-api.php reads mainnet address balances. includes/bip270-payment-receiver.php uses best-effort public broadcast services. Removed both paths. The gateway handles broadcast and retry classification. Merchant Tools requires the signed invoice receipt and exact noncompeting network transaction. PHP verifies raw event HMAC and freshness, then reads the accepted record over authenticated HTTPS. |
| G-16–22 | No raw transaction decoding, coin selection, operator-funded fees, escrow, outgoing remittance or multiparty spend in WordPress. Store persists a validated frame before submission. The operator must verify the gateway’s own wallet recovery and broadcaster settings. |
| G-24–30, G-35–38 | No funded test wallets, custom contracts, channels or fee estimation in this adapter. Simulated tests use disposable identities and never broadcast. |
| G-31–34 | Upstream pinned and attributed. Reused the HPOS declaration, Blocks integration, dependency manifest and JS payment registration. Changed gateway ID, checkout UI, order handling, authentication and settlement checks. PHP tests and package build are local gates. Live compatibility, network fee behaviour and funded wallet rehearsal remain operator checks. See [trust model](commerce.md#payment-trust). |

Use the [WooCommerce gateway API](https://developer.woocommerce.com/docs/features/payments/payment-gateway-api/) and [Blocks payment API](https://developer.woocommerce.com/docs/block-development/extensible-blocks/cart-and-checkout-blocks/checkout-payment-methods/payment-method-integration/) when extending the fork. The store is authoritative for verification. A compromise of that service, its deployment or the shop backend can falsify fulfilment. The plugin does not implement outgoing payments.

Run `bash scripts/woo-test.sh` for an isolated WordPress, MariaDB and WooCommerce test. It exercises a real WooCommerce order, authenticated REST callback and duplicate handling with a simulated HTTP payment provider. No network payment is sent.
