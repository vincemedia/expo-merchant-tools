# Merchant Tools security review

27 December 2026 · [Trust model](../README.md#trust-model) · [Test record](../TESTING.md) · [Pilot checklist](../README.md#before-taking-real-payments)

This review covers the Expo till, shared store, static loyalty page and interfaces to the merchant gateway and BSV Desktop. It uses local fixtures and a disposable PostgreSQL instance. It does not certify the deployed gateway, the customer's wallet, a production database or a funded till.

## What changed at the counter

| Operation | Required evidence | If verification fails |
| --- | --- | --- |
| Sign a store or gateway command | Selected profile and active wallet both match the build network | Stop before signing |
| Resume a checkout | Signed invoice, merchant, cashier, chain, session, reserved sale, cash portion, quoted amount and any committed transaction ID agree | Preserve the saved order for review |
| Mark a BSV sale paid | Merchant receipt and an independent BSV Broadcaster read of the matching transaction with no competitor | Keep the original reservation. Never ask for a second payment |
| Retry a loyalty operation | The saved AtomicBEEF and extended transaction agree with the recorded ID, funding input, issuer, stamps and change lock | Preserve the original transaction and escalate to the owner |
| Redeem | Current one-satoshi credential, ancestry, network status, unspent check and a signed challenge for the selected card | No free product until the update and stock record both succeed |

The gateway must submit received payments to the broadcaster the store queries. Set `BSV_BROADCASTER_URL` on the service and `EXPO_PUBLIC_BSV_BROADCASTER_URL` for the till's loyalty wallet if using private instances. Check the actual transaction status endpoints during commissioning. A missing status is inconclusive, including for a funding transaction or transferred card accepted by another broadcaster.

## Guardrail review

The [BSV Blockchain toolkit](https://github.com/bsv-blockchain/bsv-ai-toolkit) supplied the development guidance and local `@bsv/mcp` 2.0.1 checker. The checker classified this repository as a wallet client (shape A). The existing merchant wallet is a separate service. The loyalty issuer is a native wallet inside each approved till.

The final static run reported **five G-06 errors** for private key handling and no warnings. These remain visible in the tool. They require a custody decision before changing the implementation.

- [Native loyalty wallet](../src/pos/rewards/wallet.ts) generates and restores the merchant-funded signing key on the issuing till. This is the explicitly selected custody model. The key is held in SecureStore at rest and enters the app process to sign. A device compromise can defeat local limits. Fund minimally and preserve the original device. Moving signing to a separate wallet requires a migration plan for existing outputs.
- [Backup printing](../src/print/printBackup.ts) and [cloud backup deletion](../src/sync/SyncSheet.tsx) decode legacy wallet material in inherited consumer flows. The POS has no navigation into those features. Reassess them before exposing consumer wallet routes. The holder page and store do not need any of these keys.

| Manual checks | Result |
| --- | --- |
| G-05, G-07 | The holder explicitly connects, shows the receiving identity, then requests collectibles. The manifest groups basket access alone. Per-holder signing remains subject to wallet permissions. The proof parser bounds keys and DER signatures. Confirm prompts on the actual wallet. |
| G-11, G-13 | Loyalty retries check the saved ID before posting, then check it again after submission. A rejected or competing transaction stays unresolved for owner review. Payment broadcasting belongs to the gateway. Third-party funding and transfers must be visible to the configured instance. |
| G-28, G-29, G-32 | Real SDK transactions and Spend checks cover ordinal updates. Fees use signed byte length and the broadcaster policy. The bundled API, holder assets and native exports are checked locally. |
| G-33 | A funded testnet rehearsal with physical devices remains open. See [required checks](../TESTING.md#required-before-real-funds). |
| G-20, G-22, G-26, G-27, G-30, G-35, G-37, G-38 | No escrow, shared-input funding ceremony, Rúnar covenant, script-level data signature or payment channel is implemented. |

## bOpen and dependency checks

The [bOpen review tools](https://github.com/b-open-io/prompts/tree/HEAD/modules/review/skills) supplied the local code-audit scripts and Codex Security preflight. The optional paid CLI scan was excluded to keep source local. The pattern scan found no hardcoded secrets or high-priority markers. It flagged 18 log or debug statements in inherited code, tooling and test fixtures. None was in the POS, holder or store service. This scan covers the tracked snapshot, not Git history or deployed secrets.

The production dependency audit went from 31 findings to 22, with both critical findings resolved. The remaining 11 high and 11 moderate include transitive reports. The affected dependency paths involve Firebase, Expo tooling, SVG parsing, internationalisation and networking. The count includes packages that depend on the same affected package. It does not establish runtime exposure. Review `npm audit --omit=dev` before release and retest native patches with any Expo, Firebase or wallet upgrade. No forced major upgrade or downgrade was applied.

The clean install also reported a security deprecation notice for the inherited `react-native-quick-crypto@0.7.17`. The current native patch addresses GCM authentication handling. It does not resolve the entire upstream notice. Review the installed component, upgrade the wallet bootstrap and test compatibility with existing encrypted wallets on both platforms before a funded release. Audit counts alone cannot clear this gate.

The five G-06 findings cover three signing-key operations in the native loyalty wallet and two inherited wallet paths. An encrypted operator-bound backup exports the signing key inside wallet ciphertext. Restoring it checks outstanding outputs but cannot revoke a lost device or stop an operator from running duplicate copies. Limits are local. Keep the available balance small.

## Verification boundary

Run the [automated checks](../TESTING.md#repeat-the-automated-checks) with a disposable migrated database. The broadcaster tests use local responses for missing, provisional, conflicting, rejected and seen transactions. The checkout test verifies that an already committed receipt replays during a status outage. No real funds were sent and no production services were changed.
