# Merchant platform implementation record

Source plan and scope are in [the benchmark](btcpay-benchmark.md). Start from 6c13b9f. Continue at the first open priority after checking git log and the verification notes. Public previews use testnet. Keep the buyer wallet in control, the receiver on merchant infrastructure and the online cashier unfunded. Preserve signed receipts, exact invoice checks, independent broadcaster verification and existing v1 clients. No outgoing BSV, Shopify, hosted custody or automatic debit.

1. Distribution and preview evidence
2. Durable payment requests
3. Merchant dashboard
4. Supervised recovery
5. Payment timeline and exceptions
6. Browser terminal
7. Integration permissions and deliveries
8. Public buttons and QR
9. Operations and maintenance
10. Website and adoption
11. Remaining extensions and release checks

A build is not evidence of a funded transaction. Record pending release gates explicitly.

- e194850 P1 preview staging passed the disposable Linux restore drill, both cross-builds, SDK and Woo packaging and all six checksum checks. Restage after final changes.

- 7110467 P2 private request API passed disposable gateway concurrency, authorization, idempotency and cancellation checks.

- fab2b30 P2 web UI typechecked and passed commerce regression suite. Preserve fragment-only private links.

- 2c31748 P3 signed stock edits, reports, shifts, staff access, settings and loyalty overview passed types and browser regression. Keep profiles on the issuer.

- 59cb20b P4 sandbox recovered a lost reply through the scheduler before the buyer returned. Unauthorized job calls failed.

- 9b55079 P5 preserved four public states and added owner-only reasons, filters, timeline and delivery retry. Types and protocol lab passed.

- 461fcb9 P6 browser terminal passed typecheck and gateway simulation for denied location, duplicate charge and cancellation.

- e256ff2 P7 sandbox verified scoped readers cannot create orders and a failed ledger receiver retries independently. Typecheck passed.

- 058b2d6 P8 verified tampered amounts fail, a buyer retry gets the original invoice, different sessions get separate invoices and a disabled button stops new checkouts.

- d6aa04d P9 guard on install, migration and startup plus configuration isolation. Repeat restore on final archives.

- b159326 P9 disposable stack confirmed read-only system checks, blocked cashier and redacted secrets. Types passed.

- e9ba7dd P10 offline demos, 29 guides, search and 2622 internal asset and anchor checks passed. Compare every live file after deploy.

- 8901a6a Gateway simulation passed changed balance, concurrent reservation, expired deposit replacement and rescinded checkout tests.

- b537968 Commerce smoke passed refused unapproved, changed and duplicate external references, exact retry, settlement and original approval checks.

- 88c016e Typecheck and signed owner smoke covered date boundaries and all three exception filters.

- d8ed3fb Hosted checkout lab and web regression passed new and renewed quotes, branded receipt page and signed acceptance.

- 76d3488 Operator preflight passed local engine, space, DNS and public TLS checks. Owner enrolment remains explicit.

- 0cecb77 Menu lab passed private listing separation, basket retry, tampered amount, removal and owner quantity display.

- 9c6cb83 Commerce and sandbox checks passed ordered changes, cursor resume, private payload omission and scoped event access.

- 8919a83 Signed sandbox exercised test quote and idempotent private notes. Changed note IDs cannot override previous entries.

- 6c9c83c Concurrent renewal simulation returned one new unpaid successor and rejected renewal of a cancelled request.

- ac76c1a Woo profile generated separate secrets and excluded refund privileges. Rewriting an existing file failed closed.

- 1f05988 Shared payment copy passed fallback, amount, Dutch hold-language and browser receipt tests. Other screens remain English.

## Testnet preview boundaries

The numbered priorities are implementation tracks. These commits do not constitute production sign-off. The change feed requires PostgreSQL 16 as used in the test stack. Review [the operating guide](operator-guide.md), [integration permissions](integrations.md) and [the checkout contract](commerce.md). Production still requires the separate [pilot gates](release-criteria.md).

- The downloadable preview covers the self-hosted stack, Node SDK and WooCommerce plugin. Native signing, funded tests, independent installer trials, multi-device physical wallet checks and observed merchant stories remain separate.
- Keep one merchant per deployment. Role presets apply to API clients. Human access uses owner and cashier wallet identities. No shared cross-merchant admin session, watch-only receiver or shared custody.
- Recovery is supervised and has owner-visible warnings. Connect external alerting and reminder delivery through your own infrastructure. The change feed starts when installed. Keep private customer profiles, shipping and country-specific documents in the system that owns the order.
- Use the browser menu for final prices without stock reservations. Use the existing shop adapter for inventory and taxes. Keep detailed wallet activity on trusted owner devices. Language coverage starts with Dutch payment instructions, verification and receipts.
