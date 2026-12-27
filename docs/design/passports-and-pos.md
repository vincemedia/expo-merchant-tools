# Product passports and BSV at the counter

## Which verifier fits this till?

We compared scope, evidence, data disclosure and how much work a cashier has to do. The strongest fit for a BSV product history check is the [BSV DPP reference project](https://github.com/bsv-blockchain/dpp). For a fast label check, [GS1 Scan2Trust](https://www.gs1-germany.de/en/produkte-services/scan2trust/) is the more useful model. These solve different parts of the sale.

| Reference | What it checks | What Merchant Tools takes from it |
| --- | --- | --- |
| [BSV Digital Product Passports](https://github.com/bsv-blockchain/dpp) and the [reference verifier](https://dpp.bsvb.net/verify) | Product records, linked history, signatures and available chain evidence | Offer an explicit handoff to the verifier, keeping the shop's inventory match separate from the verifier's evidence. |
| [GS1 Scan2Trust](https://www.gs1-germany.de/en/produkte-services/scan2trust/) | Barcode and Digital Link structure | Show the product code and serial before adding an item. Support a small subset of the [GS1 Digital Link URI syntax](https://ref.gs1.org/standards/digital-link/uri-syntax/). |
| [Verified by GS1](https://www2.gs1.org/services/verified-by-gs1) | Registered identifiers and company or product information | Distinguish a valid check digit from a registry lookup. A merchant can use the registry separately when onboarding stock. |
| [Transpareo](https://transpareo.com/en/dpp-verification) | Issuer and platform signatures and version history for its passports | Make a separate evidence check available after the sale. Preserve the identifier the cashier actually saw. |
| [UN Transparency Protocol](https://untp.unece.org/docs/specification/VerifiableCredentials/) | Credential integrity and the identity controlling the signing key | Keep evidence, issuer authority and physical authenticity separate. No claim of UNTP verification or regulatory compliance. |

The companion Passcheck project supplied a useful interaction pattern and the Hearth 10 label fixture. The till recognises the same public resolver hosts. The BSV reference application's verifier accepts a `link` parameter. No verifier SDK, hosted proxy or additional merchant account is required.

## Three improvements

### 1. Identify a labelled unit

Paste a product link into the **Barcode** field in Stock to save its model GTIN. At the counter scan the QR or paste it into search and choose **Review product link**. Compare the printed serial if available. A mismatch blocks the add action. A matching check digit alone cannot establish that the label belongs to the physical item.

The supported subset is an HTTPS link on `dpp.bsvb.net`, `dpp.bsvblockchain.tech`, `dpp-proof.bsvb.net` or `id.gs1.org`, or a bare `01/{GTIN}` path. A GTIN contains 14 digits. An optional `/21/{serial}` identifies the individual unit. The till matches a valid shorter EAN or UPC by left-padding it with zeros. It drops tracking parameters and never navigates to a scanned URL. **Check history with BSV** sends the normalised public product link to the fixed verifier on the user's request. The verifier can see that identifier. No customer, payment or till data is included.

Serial tracking applies to scanned units. Plain catalogue taps remain quantity sales. The store checks duplicate serials across holds, unpaid reservations and completed receipts while processing the order under its existing database lock. Voiding the hold or cancelling the unpaid invoice releases its reservation. A refund request does not re-stock an item. Model-only labels do not identify a unique unit.

### 2. Follow the invoice through payment

[AnyPay's SDK](https://github.com/anypay/anypay-sdk) exposes invoice payment events. Its [retail integration with AcadiaPOS](https://medium.com/%40anypayinc/for-immediate-release-bitcoin-point-of-sale-now-reality-for-retail-thanks-to-acadiapos-anypay-8d9dff296ef) keeps confirmation at the register. [BTCPay Server's invoice guide](https://docs.btcpayserver.org/Invoices/) distinguishes invoice states from a transaction being broadcast.

Merchant Tools keeps the gateway's signed BSV invoice and the customer payment QR handoff. The till shows the earlier of the invoice and quote deadlines. After a scanned payment, it can recover a lost receipt via up to five foreground checks. These run after 2, 3, 5, 8 and 12 seconds of idle time. A check never resends the customer frame. Only **Retry confirmation** can explicitly retry the saved submission when the gateway has no receipt. The store still requires independent network evidence. A conflicting or rejected transaction calls for owner review. **Payment details → Check BSV status** provides a fresh broadcaster read without changing the historical receipt.

### 3. Retrieve the right receipt

[Shopify POS](https://help.shopify.com/en/manual/sell-in-person/shopify-pos/order-management/search-orders) supports receipt barcode lookup. [Square](https://squareup.com/help/gb/en/article/5145-transaction-search) lets staff filter transaction history.

A paid receipt has a QR containing the mode, a shop fingerprint and the original order ID. The same reference appears on the final line of the shared text. Scan it in Sales or paste the reference into **Find receipt**. It resolves against the current operator's visible paid sales. A copied code grants no permissions. The cashier can record a refund request, never move funds. Search also covers GTIN and serial number. Split sales appear under both payment methods and in the Split filter.

## Boundaries

BSV is the only supported cryptocurrency. Cash recording remains available and a card terminal can be simulated in the café. No AnyPay, BTCPay, Square or Shopify credentials, APIs or payment rails are involved. Live payment and passport services require separate commissioning. See [the QA record](../../TESTING.md).
