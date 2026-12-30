# Accept BSV in the checkout you already use.

Add a payment option to your shop or register. Keep the catalogue, stock and financial records where they are. Or build your own mobile till with the open-source starter.

<div class="hero"><img src="../docs/images/merchant-tools.jpg" alt="Merchant Tools café checkout on a mobile device"><div><strong>Try your products at the till</strong><p>Start with a sample or describe your shop to AI. Try a practice sale without a wallet or installation.</p><a class="start" href="/customise.html">Build my shop →</a></div></div>

[Step-by-step guide](../docs/customisation.md) · [Try a €10.80 online checkout](https://merchant-tools-docs.vercel.app/checkout.html)

## Where will you run your shop?

<div id="hosting" class="stack">
<div class="tools" aria-label="Choose a setup route" role="group">
<button data-route="new" aria-pressed="true">My own server</button>
<button data-route="split" aria-pressed="false">Existing BSV gateway</button>
<button data-route="ready" aria-pressed="false">Already installed</button>
</div>
<p id="route-help" aria-live="polite">Start on testnet with a dedicated Linux host, Docker, two DNS names and a separate receiving wallet. Anyone with access to the gateway key can spend its funds. Keep savings separate.</p>
<div id="hosts">
<label>Shop hostname<input id="shop-host" placeholder="shop.example.com" autocapitalize="off" autocomplete="off"></label>
<label id="receiver-field">Gateway hostname<input id="pay-host" placeholder="pay.example.com" autocapitalize="off" autocomplete="off"></label>
<p id="host-result" role="status"></p>
</div>
<div><a id="host-guide" href="/deployment.html#install-a-complete-test-shop">Install from source →</a></div>
<small>Only enter public hostnames. The planner runs in your browser and never asks for keys.</small>
</div>

[Watch setup in 45 seconds](../docs/images/shop-setup.mp4) · [Follow the seven steps](../docs/shop-setup.md)

## From price to receipt

1. **Set a price** in dollars, pounds or euros. Use your own register or send a [payment link](../docs/payment-links.md).
2. **The customer approves BSV** in their wallet. The merchant’s receiver accepts BSV. Conversion to a bank currency is separate.
3. **Release the order once** after verification. Send the payment record to your shop and your accounts.

<div class="cards">
<a href="/operator-guide.html#i-run-a-shop"><b>I run a shop</b>Try a sale and choose a till.</a>
<a href="/operator-guide.html#i-connect-software"><b>I connect software</b>Find an adapter and test the API.</a>
<a href="/operator-guide.html#i-host-for-clients"><b>I host for clients</b>Review key custody and operations.</a>
<a href="/distribution.html"><b>Install on testnet</b>Verify a preview package and rehearse recovery.</a>
</div>

[Watch a café sale](../docs/images/merchant-tools.mp4) · [Get the testnet preview](https://github.com/vincemedia/expo-merchant-tools/releases) · [Get support](../docs/operator-guide.md#support)

## Customers can use their own wallet

Merchant Tools is [compatible with BRC-100 wallets by design](../docs/integrations.md#wallet-compatibility). Customers scan the payment QR at the till or follow the same kind of link online. They check the amount and approve in their wallet. No shop registration is required.

## Explore the demos

<div class="cards">
<a href="/till.html"><b>01 · Mobile till</b>Build a basket and split cash with BSV.</a>
<a href="/dashboard.html"><b>02 · Dashboard</b>Find a payment and review a refund.</a>
<a href="/playground.html"><b>03 · Playground</b>Recover a receipt and replay an event.</a>
<a href="/getting-started.html"><b>04 · Local lab</b>Verify a signed order with PostgreSQL.</a>
</div>

## What happens if the reply disappears?

The buyer approved. Your screen is still waiting. Keep the order on hold and recover the original receipt. The store verifies that the merchant signed it and checks the transaction on the network. Your adapter can then release the order once.

[Run the failure exercise](../docs/recovery-lab.md) · [See the architecture](../docs/architecture.md)

## Choose an integration

- [Online shop](../docs/checkout.md) · embed the payment button or [install WooCommerce support](../docs/woocommerce.md).
- [Existing register](../docs/integrations.md) · send an order to a paired till and receive the result.
- [Custom mobile POS](../docs/build-your-own.md) · fork the native app, adjust the theme and import your products.
- [Accounting connector](../docs/proprietary.md) · map your order IDs, match fees and avoid duplicate revenue.

[Compare with Shopify](../docs/shopify-benchmark.md) · [Measure readiness for a merchant pilot](../docs/release-criteria.md)

## Before going live

This is a pilot starter for Bitcoin SV. Live payments need a separate merchant gateway and a funded BRC-100 wallet on the same network. Review [the limits](../docs/capabilities.md), [take a testnet payment](../docs/first-payment.md) and [plan recovery](../docs/pilot-operations.md) before accepting real funds.
