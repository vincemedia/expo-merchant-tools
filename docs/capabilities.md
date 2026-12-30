# Is Merchant Tools a fit?

Use this starter if your team can operate a store service, integrate a receiving gateway and adapt the checkout to your business. If you need a managed acquiring account, automatic conversion or turnkey fiscal certification, plan for additional providers and implementation work.

| Requirement | Included | What you provide |
| --- | --- | --- |
| Keep an existing register | Payment-only terminal or orders sent to a till | Existing sale, receipt and tax handling |
| Use a language other than TypeScript | [Versioned HTTP API](openapi.yaml), signed events and lookup | Server-side client and signature verification |
| Add BSV online | Hosted checkout, button, [WooCommerce adapter](woocommerce.md) | Store setup, separate gateway, HTTPS and scheduled recovery |
| Operate without React Native | HTTP client, checkout pages, dashboard and browser demos | [Set up the shop and online cashier in the browser](commerce.md) with the configured owner wallet. Use the browser for amount-only sales or the native till for cash, shifts and stock |
| Run a standalone shop | Products, stock, staff, shifts, cash, BSV and split tenders | App build, device security and local business rules |
| Operate offline | Local practice café and queued standalone cash recovery | Sync before exporting. BSV verification requires connectivity |
| Accept cards or other coins | Practice card flow only. Live crypto support is BSV only | Retain your existing card processor |
| Accept from a customer | Signed invoices, BRC-29 output checks and receipt matching | Funded [BRC-100 customer wallet](integrations.md#wallet-compatibility) and the merchant receiving wallet |
| Convert to fiat | Read-only matching of settlement proceeds and fees | Provider contract and execution |
| Refund customers | Requests and owner decisions for hosted orders, standalone credit records | Reimburse through existing systems. Withdrawals and staff payouts are disabled |
| Meet local tax requirements | Configurable rates, reporting and journals | [Market-specific rules and validation](accounting.md#adapting-a-fork-to-a-market) |
| Use multiple locations | Location credentials and till routing | Shared stock, currency and staff. Separate deployments for independent books |
| Issue loyalty cards | Transferable 1Sat cards, points and holder proof | Separate funded issuer wallet, network access and recovery |
| Add a second display or NFC | Customer view and integration hooks | Your display driver, hardware and validation |

## Can we self-host and customise it?

Yes. Use [Node and PostgreSQL](deployment.md) or deploy the HTTP service on Vercel. The receiving gateway runs separately. The [core licence](../LICENSE) is Apache 2.0. Review [NOTICE](../NOTICE), [PATENTS](../PATENTS) and the [separate WooCommerce terms](../integrations/woocommerce/merchant-tools-bsv/COPYING) when distributing a fork.

## Who can move money?

The buyer signs a purchase in their wallet. The gateway holds the merchant receiving identity. Hosted checkout uses a separate unfunded cashier identity. Loyalty has its own limited wallet per issuing till. See [custody and acceptance assumptions](trust.md) before choosing your operating model.

## Is this ready for my shop?

The project is a pilot starter. Start with [a simulated interruption](recovery-lab.md), then [test your own gateway and buyer wallet](first-payment.md). Test the exact devices, printer, network failures, backup restore, accounting exports and any required fiscal controls before authorising a rollout.
