# Connecting the till to the books

[Wallet statements](#wallet-statements-and-accountant-zip) · [Run an export](#run-an-export) · [Choose an integration boundary](#choose-an-integration-boundary) · [Reconcile a shift](#reconcile-a-shift) · [Scrip comparison](#comparison-with-the-scrip-prototype) · [Local requirements](#adapting-a-fork-to-a-market)

The starter records the sales side of a shop. It can supply a journal to an accounting system, or supply payment evidence to a POS that already journals its own orders. Pick one system to post each transaction. If a sale arrives through both systems, importing both journals doubles revenue.

## Wallet statements and accountant ZIP

As owner, sync all tills and open **More → Money → Wallet statements and accountant ZIP**. In the demo café, take a practice BSV payment first. Practice files use simulated movements, carry a practice label and have no explorer QR. An unpaired till can report its own records only.

1. Choose a period. The shop time zone determines the dates. Weeks start on Monday. Quarters follow calendar months. Custom dates include both ends. Current periods run through today.
2. Open **Currency and financial year** to change the reporting currency or the first month and day of the financial year. For example, enter 4 and 6 for 6 April. Preview saves these choices for this shop and network on this device. The default is 1 January and the shop currency.
3. Tap **Preview statement**. If the wallet balance or shop revision changes during the read, preview again. Review the counts, dates, balance and any missing information.
4. Choose **Share accountant ZIP** for the full period. For a smaller file, pick a statement type and PDF, CSV or JSON. Wallet filters apply only to the individual wallet files. Search within the preview to find a single transaction PDF.

| View | PDF | CSV | JSON |
| --- | --- | --- | --- |
| Wallet | Opening and closing balances, movement totals and dated entries | Signed movements, fees, payment references, rates and matching status | Filtered rows, balances and totals |
| Payments | Customer payments by payment date | Orders, tender, cash applied, BSV share and quote | Gross totals by currency and underlying payments |
| Settlements | Proceeds and results by conversion date | Original basis, gross proceeds, fee, net and gain | Currency totals and conversion records |
| Accountant | Financial summary | Standalone journal | Complete period report and supporting tables |

Opening and closing balances cover the whole receiving gateway even on a filtered statement. The app reconstructs them from dated, completed or unproven wallet movements only when their sum agrees with the current signed balance. An unproven transaction may still be awaiting mining. Incomplete history, pending activity or a discrepancy leaves balances unavailable. A matching total cannot prove that the gateway has every historical action. Other wallets, including a separate loyalty wallet, are outside this scope.

Wallet dates use the action creation time. For older gateways, a payment date can place a matched entry in the period without claiming it is the wallet time. Entries without either date appear under **All time** and in the exception file. Network fees are informational. The receiver derives them for outgoing transactions only when all source values can be matched against the raw transaction. A blank is unknown. A zero is a known value.

**Example.** A £50 BSV payment in March stays in March sales. A recorded April conversion for £65 with a £1 fee shows £15 gain before fees, £64 net proceeds and £14 after fees in April. A £10 cash portion of a £60 split sale creates no additional BSV basis. A refund request alone never reduces revenue. A posted credit appears on its own date.

### What to give the accountant

The ZIP includes two PDFs, twelve tables and data files, and a reading guide. It is unencrypted. Use a private transfer channel. Cached exports are eligible for cleanup the next time you export after 24 hours. Save your submitted files securely.

- **Financial-summary.pdf** and **Wallet-statement.pdf** show the standalone books and the complete wallet period. The original signed gateway responses are checked during preview. The generated reports are not digitally signed.
- **Wallet-transactions.csv**, **Exchange-rates.csv** and **Reconciliation-issues.csv** provide a trail from each transaction to receipts and valuation evidence. Use the individual PDF to review related refunds, credits and conversions across dates. Its explorer QR is generated locally. Opening it shares the public transaction ID with WhatsOnChain.
- **Sales.csv** includes standalone, terminal, integrated POS and hosted orders. Match external orders to the system that owns them. **Sale-lines.csv**, **Tax-summary.csv** and **Accounting-journal.csv** cover standalone books. Import the journal only once.
- **Refunds-and-credits.csv** distinguishes requests from posted credits. **Settlements.csv**, **Fees.csv** and **Realised-gains.csv** describe overlapping events. Avoid deducting a fee twice.
- **Accounting-data.json** contains the versioned report model. **README.txt** records the scope, period, units and conventions.

### Historical rates

Amounts and rates use integer hundredths of the named fiat currency. BSV uses integer satoshis. Each matched payment retains the original BSV-funded amount and quote. Reporting in another currency uses a daily estimate. The shop's live quote values the current balance only. Opening estimates use the previous shop day's rate and closing estimates use the last day of the period. Missing historical data stays unavailable. Older quotes may have no observation timestamp.

For a self-hosted feed, set `HISTORICAL_RATE_URL` on the store service. The owner-authenticated `mt.history` read sends an HTTPS GET with `from`, `to`, `currency` and `zone` to that fixed endpoint. The data request includes the previous day where needed. Return one observation per shop day for the requested currency. Use your chosen daily close convention. Future, duplicate, out-of-window or wrong-currency observations invalidate the feed response. A provider outage leaves original prices intact.

You can also paste a JSON array under **Currency and financial year → Historical BSV rates**. The following example records £18.00 per BSV.

```json
[
  { "at": "2026-03-31T20:00:00Z", "currency": "GBP", "rateMinor": 1800, "source": "Example daily close" }
]
```

A successful preview replaces the device's previous imported list. Imported observations take precedence over the optional provider for the same shop day and currency. They never replace a matched checkout price in its original currency. The provider limit is 20,000 observations and 3 million characters. No third-party historical provider is enabled by default.

### Build a custom statement connector

The [accounting entry point](../packages/accounting/index.ts) exposes the same data and renderers as the till. Supply a trusted store snapshot and verified wallet evidence. Use [the tests](../qa/statements.test.ts) as fixtures for your connector.

```ts
import { statements, statementRates, statementDocuments } from './packages/accounting'

const prefs = statementRates.settings.parse({ currency: 'GBP', fiscalMonth: 4, fiscalDay: 6 })
const report = statements.report(store, snapshot, {
  owner, network: 'test', demo: false, period: 'Last month', prefs,
  now: Date.now(), rates: statementRates.dailyRates(samples, store.config.zone)
})
const files = statementDocuments.archiveText(report)
const summaryHTML = statementDocuments.summaryHTML(report, store.config.logo)
```

The version 1 JSON uses `base` for identity, scope, shop zone, period, preferences and generation time. `balances` records the signed observation and reconstructed amounts. `rows` contains wallet and receipt evidence. `sales`, `adjustments` and `conversions` use their own event dates. `books` contains standalone figures and header-first journal, tax and line arrays. Event times are Unix milliseconds. Observation strings and CSV times use ISO 8601. Treat absent fields as unknown. Use `base.network`, owner and transaction ID together for wallet matching.

Replace the [daily lookup and period rules](../src/pos/statements/rates.ts) for other calendars and pricing conventions. Adapt the [settlement provider](../packages/accounting/settlement.ts) for external conversions, the [lot allocation](../src/pos/accounting.ts) for your basis policy and [journal mappings](../src/pos/exports.ts) for your target ledger. Keep local tax and statutory forms downstream of the shared model.

## Run an export

In the app, open **More → Accounts** as owner. Pick a period, check the totals and expand **Export files**. Try the [demo order](merchant-guide.md#your-first-sale) before importing a real file. Files from the demo use a `merchant-practice-` prefix.

For batch jobs, use the same code from a trusted host with Node.js and the project dependencies installed. Set `DATABASE_URL` to a read-only connection for the intended database, `MERCHANT_ID` to the store's public identity key and `BSV_NETWORK` to match the deployment. Set the shop time zone in Settings first. Keep generated files outside the repository.

```sh
umask 077
mkdir -p "$HOME/merchant-exports"
npm run books:export -- 2026-02-01 2026-02-28 journal "$HOME/merchant-exports/feb-journal.csv"
npm run books:export -- 2026-02-01 2026-02-28 lines "$HOME/merchant-exports/feb-lines.csv"
npm run books:export -- 2026-02-01 2026-02-28 tax "$HOME/merchant-exports/feb-tax.csv"
npm run books:export -- 2026-02-01 2026-02-28 archive "$HOME/merchant-exports/feb.json"
```

The [command](../server/export.ts) refuses to overwrite a file. Each run reads a consistent snapshot in a read-only transaction. For several formats from the **same** snapshot, call [readBooks](../server/books.ts) once and apply the [formatters](../src/pos/exports.ts) to its result. The date range includes both dates in the shop's time zone.

| Record | What it contains | How to use it |
| --- | --- | --- |
| Journal | Debit and credit rows, account role, mapped code and name, event key, document number, currency and posting date | Import a balanced group at a time. Cash excludes change. |
| Lines | Product ID, quantity sold, original unit price, line index, net amount, tax code, rate and credit reference | Credit amounts have a negative sign. Quantity is blank on a credit because returning stock is a separate action. A zero-value reward can appear here without a cash posting. |
| Tax | Net, tax and total grouped by code, rate, jurisdiction and registration | Includes credits dated in the period. Review unclassified zero rates before filing. Staff tips are outside this summary. |
| JSON archive v1 | Source sales, linked earlier orders, events, journal, tax, drawer movements, closed shifts and audit context | Useful for reconciliation or custom connectors. Restrict access because invoices can contain buyer details. Use separate database backups for recovery. |
| Sales CSV in the app | Paid orders, original tender, receipt number, accepted time, posting time, original rate and satoshis | This is the original sales register. Credits are separate documents. A cross-period credit can refer to an earlier register. |

Store amounts in hundredths of the shop currency. The rate `900` means 9%. A BSV quote rate is fiat hundredths per BSV. Quantities in `sats` are integer satoshis. Keep identifiers as strings, including account codes with leading zeroes. The generic CSV protects formula-like text. Prefer the typed object for exact machine-to-machine values.

## Choose an integration boundary

| An existing system already owns… | What the fork should do |
| --- | --- |
| Orders and inventory | Maintain an external order and SKU mapping. Send the payment result back once. Reconcile cancellations against reservations. Avoid decrementing external stock both at reservation and at payment. |
| Revenue and refunds | Forward tender, tax and credit evidence to that system. Disable duplicate journal imports. |
| Customer invoicing | Keep the external invoice number in your mapping and issue invoices there. The gateway's `invoice` field identifies a payment request. A merchant invoice has its own document number. |
| Bookkeeping | Use [postingGroups](../src/pos/exports.ts) to prepare one balanced entry per source event. Match clearing accounts to the bank, wallet or existing POS. |
| Tax calculations | Replace the calculation and allocation rules together. Validate the final calculation on the server and persist its result on the sale. Never rely on a client-supplied tax total. |

### Implement a connector

Start with the [adapter example](connectors.md#automate-delivery). Give the connector a dedicated service identity on the accounting platform. Do not copy wallet recovery words or merchant signing keys into a worker.

1. Read the selected period. Keep `main`, `test` and `practice` data separate. Reject practice data at a live destination.
2. Use `group.key` for retries. It contains the environment, shop identity, event kind and ID. A credit has its own key even when several credits refer to the same sale. Treat the key as opaque. If your vendor limits its length, persist a stable lookup.
3. Map each role to the destination account. A transfer or a refund clearing balance needs a matching entry elsewhere. Preserve journal amounts and currency. Map explicit tax amounts only once.
4. Save the destination ID and success time after acknowledgement. On a timeout, query the destination by the same key before retrying. Re-read an overlapping window to capture late entries. Use a transactional outbox in [the service write](../server/service.ts) if your vendor requires immediate delivery.
5. Compare net sales, tax, credits, cash, BSV and drawer variance with **Accounts**. Test a retry, an overnight credit, a conversion fee and cash with change. A balanced entry alone cannot detect a duplicate import.

**CSV templates.** The app offers a generic journal, account names with debit and credit columns, account codes with a signed amount, and nominal codes with JD/JC rows. These are starting points for QuickBooks, Xero or Sage style imports. The last three layouts use decimal amounts, ISO dates and the current mappings. Confirm the destination's edition, date order, accepted account names, currency, no-tax code, journal ID limits and headers with a sandbox import. No vendor credentials, SDKs or certified formats ship with the starter.

## Reconcile a shift

**Sales and credits.** A €10.80 sale including 9% tax posts €9.91 of revenue and €0.89 of tax. Crediting its €3.80 flat white reverses €3.49 of revenue and €0.31 of tax. In the same period that leaves €7.00 including €0.58 of tax. A later credit belongs to the later posting period in this starter. Approving a request or returning stock alone changes neither amount.

<img src="images/accounts-credit.png" width="290" alt="The café’s Accounts screen after a €3.80 credit shows €6.42 of revenue and €0.58 of tax.">

Replay the [invoice and credit walkthrough](../qa/books.yaml) with the [device test instructions](../TESTING.md#device-matrix).

**Cash.** Expected drawer equals opening float plus retained cash plus signed movements. A credit settled from the active owner drawer creates one refund movement. The journal posts it once through the credit. Use external clearing for refunds handled elsewhere. Count differences post against the drawer difference role. Opening float is a balance carried into the shift. Cash transfers and petty cash need matching bank or expense records.

**BSV.** Each accepted purchase starts a lot for the BSV portion at its original fiat amount. In **Money**, compare the outstanding units to a matching statement. Record an external conversion against a specific lot, including gross proceeds and a fiat fee. The journal credits the allocated basis, debits net bank proceeds and fees, and records the difference as gain or loss. The final slice consumes all remaining basis. Other wallet activity, BSV-denominated fees, external BSV refunds and loyalty wallet spends need independent reconciliation. These records never broadcast a payment.

**Period close.** Sync all tills and check the queue, shifts, refunds and wallet exceptions. Archive the reconciled period. The owner can close through a completed day. The service checks for older open shifts, pending payments and an intervening store write. After closing, the shop time zone is locked. A new credit leaves its original sale unchanged. Save the actual submitted export because changing the account mapping changes labels on a later export. Application controls cannot prevent a database administrator from editing data.

## Comparison with the Scrip prototype

This is a source review of the prototype's books, tax, register, close and treasury workflows. It compares functionality and boundaries. It does not certify third-party imports or measure transaction speed.

| Workflow | Scrip prototype | Merchant Tools starter |
| --- | --- | --- |
| Tax | Register defaults, product rates, exemptions, filing periods and tax service choices | Shop and product rates, separate reporting codes, seller registration, jurisdiction, inclusive or added tax and saved line allocations. Implement local exemptions and filing rules in a fork. |
| Accounts | Role mappings and package-specific CSV layouts | Owner mappings, four CSV layouts and one typed export for mobile and scheduled jobs. No vendor dependency. |
| Close | Daily review of takings, exceptions and refunds | Shift counts and movements, period review, credit notes, close guards and private archives. |
| Treasury | Simulated settlements, asset lots, payouts and gain calculations | Verified incoming BSV, specific-lot records of external conversions, statement comparison and fee postings. No automated withdrawals or exchange trades. |
| Corrections | Refund activity in the sales and close workflow | Separate staff requests, inventory returns, owner credits and external settlement evidence. |
| Storage | Prototype server state and sample data | Signed store operations, PostgreSQL transactions, owner-only accounting events and an isolated offline demo. |

## Adapting a fork to a market

These are questions to settle with a local accountant and your POS provider. The starter applies no national filing rules.

- **Tax scope.** Identify the seller, registration, place of supply and applicable product rules. Decide how to distinguish exemptions, zero rates, out-of-scope sales, reverse charge and buyer certificates. Today codes are reporting labels. They never override numeric rates. For multiple authorities or compound taxes, extend [the calculation](../src/pos/tax.ts) and [line allocation](../src/pos/accounting.ts) with separate components and effective dates.
- **Rounding and time.** Decide whether to round by line, rate band or document and how to allocate discounts and partial credits. The default rounds by rate band. Validate cash rounding, non-two-decimal currencies, the taxable date, late offline orders, time zone and cash versus accrual reporting. Split service charges and gratuities if the market distinguishes them.
- **Documents.** Check mandatory buyer fields, receipt and invoice series, correction dates, original document references, permitted languages and electronic formats. The starter shares a per-shop sequence across receipt, invoice and credit prefixes. It generates PDFs. Add any required separate sequences, fiscal device, electronic signatures, structured e-invoicing, submission or clearance service before issuing regulated documents.
- **Inventory and rewards.** Decide how to value stock, purchases, returned goods, spoilage and loyalty obligations. Today a reward is a fully discounted product. Keep supplier invoices, input tax, cost of goods sold, payroll and deferred revenue in the accounting system unless your fork owns them.
- **Digital assets.** Confirm the accepted valuation source, timestamp, cost method, reporting currency and treatment of network fees. The built-in lot calculation uses specific identification. Implement any required alternative in one place and keep the original trade evidence.
- **Audit and privacy.** Agree on record retention, buyer privacy, tax authority exports, access logs, encryption, immutable archive storage, backup restoration and corrections. Test a full month against independently prepared books before going live.

## Upgrading an existing shop

Back up and rehearse the [upgrade procedure](pilot-operations.md#upgrade-a-shop). Run `npm run db:migrate` before updating the service and tills. This adds `shop_books`. Keep old writers offline after upgrading. Earlier sales use their saved pricing and rates to reconstruct line allocations. Missing historical tax codes or seller details need manual review. Receipt numbering starts on newly completed sales.
