# How close is Merchant Tools to Shopify?

A shop owner wants to try real prices today and trade safely tomorrow. Shopify has the easier path from an idea to a running online and physical store. Merchant Tools is best suited to a different buying decision. A shop wants to keep its register or accounting system, accept BSV and own the code that connects them.

**For an owner working without a developer, I rate Merchant Tools 5.5/10 and Shopify 9/10.** These are editorial estimates based on the workflows below, not measured success rates. Four equally weighted tasks cover the work from starting a shop to running it. A 5 means an owner can practise or complete part of the task with a technical handoff. A 9 means the usual workflow is available in a managed product. A 10 would require independent task evidence for this shop. Shopify plans, hardware, provider eligibility and region can affect availability.

| Owner task | Merchant Tools | Shopify | Why this matters |
| --- | --- | --- | --- |
| Start selling | 5 | 9 | Our [shop builder](customisation.md) needs no login for practice. A live shop needs a build, backend, device pairing and BSV receiving gateway. Shopify provides a [guided store launch](https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/new-to-shopify-checklists/general-checklist) with hosting and payment setup. |
| Make a change with AI | 6 | 9 | Our builder shows price and quantity changes, accepts edits and exports a file. Design changes still need a coding assistant and review. Shopify offers [store design generation](https://www.shopify.com/tools/ai-store-builder) and [approval before Sidekick applies changes](https://help.shopify.com/en/manual/ai-powered-tools/sidekick/pulse). |
| Run a physical shop | 6 | 9 | We support paired tills, shifts, stock, cash, BSV and split sales. Stock is shared across locations and outgoing refunds require a separate process. Shopify documents [staff permissions](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/staff-management/understanding-pos-staff-management), [location counts](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/inventory-management/planning-an-inventory-count) and [partial payments](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/payment-management/multiple-partial-payments). Some controls require POS Pro. |
| Sell online and fulfil orders | 5 | 9 | We provide BSV hosted checkout, WooCommerce and signed events. The merchant supplies the storefront, shipping and fulfilment. Shopify provides [store setup and end-to-end testing](https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-prepare-for-launch/), including failed payments. |

## Where the comparison changes

**For a team building a bespoke BSV checkout, I rate Merchant Tools 9/10 as a starter.** You can fork the till, service and journal, replace adapters and self-host. Integration tests and gateway operations remain your responsibility. Shopify supports [apps and extensions](https://shopify.dev/docs/apps/build) within its managed platform. We use its owner workflows as a design reference only. There is no Shopify integration.

[Base’s payment tools](https://docs.base.org/get-started/accept-payments) are the reference for authorisation, capture, refund and developer demonstrations. [Coinbase Business checkout](https://www.coinbase.com/business/features-checkouts) is a separate hosted product. Scoring those payment tools as a complete retail suite would obscure the difference. Merchant Tools remains BSV-only for live crypto. Refund records do not move funds.

## What we borrowed and what to measure next

1. **Show a result before setup.** [Try a sale](https://merchant-tools-docs.vercel.app/customise.html) with the owner's products before asking for a wallet. Measure time to a correct receipt.
2. **Make AI edits reversible.** Show additions, removals and changed prices. Ask the owner to find and fix a planted tenfold price error.
3. **Rehearse the handoff.** Measure how often owners get the file onto a till, import it once and complete a training sale. A separate [failure exercise](recovery-lab.md) tests whether the operator can safely recover a lost payment response.

The biggest remaining obstacle is installation and provisioning. Test a preconfigured training build with a guided connection check next. Track time spent by whoever prepares the store separately from the owner's task time. A fast practice checkout cannot establish that a business can go live unaided.

[Read the measurable release criteria](release-criteria.md) · [Check capabilities and limits](capabilities.md)
