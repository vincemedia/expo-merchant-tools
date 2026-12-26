# Paymail Send in the App Implementation Plan (plan 3 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A user types `name@domain` in Send. If the domain is a legacy paymail wallet (HandCash), the app pays it in BSV through the toolbox rail. The app shows who sent an incoming legacy payment, as unverified text.

**Architecture:** The app uses the toolbox 0.27.0 API from plan 2 through deep imports. A new `usePaymailCheck` hook classifies a typed domain. A new `usePaymailTools` hook builds one resolver and one legacy client per network. `SendTarget` gets a third kind, `paymail`. `useSendPayment` sends that kind through `sendViaPaymail` and maps `PaymailSendError` to the existing `SendOutcome`. The receive label needs two small releases outside this repo: `@bsv/message-box-client` must keep the token's `note` and `paymail` (Task 7), and the toolbox must turn `paymail` into a wallet label (Task 8). The app reads that label (Task 6) and shows the abbreviated key when it is missing. Activity gets Retry and Cancel for an unsent paymail payment (Task 6A).

**Tech Stack:** Expo SDK 57, React Native, expo-router, TypeScript, jest 29 with `jest-expo`, `@testing-library/react-native`, npm. Tasks 7 and 8 use the `ts-stack` and `bsv-wallet` pnpm monorepos.

**Spec:** `docs/superpowers/specs/2026-11-24-paymail-compatibility-design.md`, parts 3 and 5, and "Order of work" steps 3 and 4. Plan 2 (`docs/superpowers/plans/2026-11-24-paymail-send-toolbox.md`) defines the toolbox API. Plan 1 serves the receive side.

**Repos:** Tasks 0 to 6, 6A, 9 and 10 run in this worktree (`/Users/personal/git/bitcoin-sv-wallet/worktrees/paymail-compatibility`). Task 7 runs in `~/git/ts-stack`. Task 8 runs in `~/git/bsv-wallet`.

## Consumed toolbox API (plan 2, released as `@bsv/expo-wallet-toolbox` 0.27.0)

The app imports these by deep path, as it does for `core/pay/rails/handle` today. Plan 2 defines each one. Do not change them here.

| Import path (after `@bsv/expo-wallet-toolbox/`) | Names |
|---|---|
| `core/identity/handleRegistry/resolver` | `createRegistryResolver(args: { pinned?: RegistryPin })`, type `RegistryResolver` with `clearCache(domain?: string): void` |
| `core/identity/handleRegistry/classify` | `classifyPaymailDomainDetailed(args: { resolver; ownDomains: readonly string[] }, domain: string): Promise<{ kind: 'peerpay' \| 'legacy' \| 'unsupported' \| 'failed'; reason?: 'unsecured' \| 'no_capabilities' }>`, type `UnsupportedReason` |
| `core/pay/paymail/client` | `createLegacyPaymailClient(args: { resolver }): LegacyPaymailClient` |
| `core/pay/paymail/networkCheck` | `statusFnFromStorage(storage: { getServices(): unknown }): StatusFn` |
| `core/pay/rails/paymail` | `sendViaPaymail(args: { wallet; adminOriginator; storage; client; getStatusForTxids; paymail: string; satoshis: number; note?: string }): Promise<{ outboxId: string; txid: string; satoshis: number; broadcastPending: boolean }>`, `PaymailSendError` with `kind: 'not_sent' \| 'refused' \| 'maybe_sent' \| 'abort_failed'` and `code: string`, type `PaymailFailure`, `paymailAddressLabel(paymail: string): string`, `retryPaymailDelivery(args: PaymailRailDeps & { entry: PaymailOutboxEntry }): Promise<void>`, `cancelPaymailPayment(args: PaymailRailDeps & { entry: PaymailOutboxEntry }): Promise<{ aborted: boolean; sent: boolean }>`, type `PaymailRailDeps` (the same `wallet`, `adminOriginator`, `storage`, `client`, `getStatusForTxids` as `sendViaPaymail`) |
| `core/peerpay/outbox` | `getOutboxEntries(storage)`, `isPaymailEntry(entry)`, type `PaymailOutboxEntry` (`status: 'unsent' \| 'sent' \| 'import_hold'`, `txid`, `paymail`, `delivered?`) |

Error codes that plan 2 throws, by kind. `not_sent`: `invalid_amount`, `send_all_unsupported`, `invalid_paymail`, `unsupported`, `unreachable`, `refused`, `invalid_destination`, `mint_failed`. `refused`: `recipient_refused`. `maybe_sent`: `no_answer`, `status_unavailable`, `unreadable_receipt`. `abort_failed`: `abort_failed`. `cancelPaymailPayment` also throws `maybe_sent / already_delivered` (the receiver has the payment) and `maybe_sent / status_unavailable`. `retryPaymailDelivery` can throw a plain `Error('outbox_txid_mismatch')`. The rail labels its action `paymail` and `paymail:<address in lower case>`.

**What this plan needs from plan 2.** In `sendViaPaymail`, every throw after `savePaymailOutboxEntry` has succeeded must be a `PaymailSendError`. A throw from `updateOutboxEntry`, `postBeef` or `settlePaymailPost` that is not one becomes `PaymailSendError('maybe_sent', ..., 'no_answer')`. The receiver may already have the payment, and the row is in flight. Task 1 checks this in the installed code. Task 2 also maps by `kind`, so a code that plan 2 adds later cannot re-enable Send.

## Decisions

- **Receive label (spec part 5).** The app cannot get `paymail` or `note` from MessageBox payments today, because `@bsv/message-box-client` 2.7.0 `normalizePaymentToken` drops them. Chosen path: a small additive client change (Task 7), then a toolbox change that adds the wallet label `paymail:<address>` (Task 8). The app reads the label (Task 6). Without the releases, no label exists, and the row shows the abbreviated key as it does today. Other paths were rejected: reading raw messages in the app would bypass `PeerPayClient`, and a local map would not survive a restore. The toolbox already reads `token.note`, so the client change also fixes that dead read for every sender.
- **Incoming sender key.** The `anyone` key is the sender of every legacy payment. `counterpartyOf` in the toolbox ignores that key (it is `SENTINEL_SENDER_KEY`). The incoming row therefore has no identity counterparty. The Activity screen offers no "Add to contacts" for it, and `senderLookupKey` asks the registry nothing. Task 6 pins this with tests. No app change is needed for it.
- **Contacts for a legacy paymail (spec part 3).** The spec says contacts can save a legacy paymail "as today". A contact row is keyed by identity key (`ContactsStore.createContact` needs one). A legacy paymail has no identity key and no certificate. This plan does not add a contact path for it. A keyless contact is a new store shape and belongs in its own plan.
- **Cancel and retry (spec part 2).** The toolbox screens that cancel an outbox row (`UniversalSend`, `WalletHomeScreen`) are not used by this app. The app has no other cancel for a paymail row, so Task 6A adds Retry and Cancel to the Activity detail screen. They show only for an unsent paymail outbox row. A row exists only if a paymail payment was sent. Retry also runs by itself through the drain in `WalletContext`.
- Owner decision 2026-11-24: the send side ships on in the first release. There is no flag.
- Contacts for a legacy paymail: not in this plan (owner decision 2026-11-24).
- HandCash label on received payments: in this plan, through @bsv/message-box-client 2.8.0 and toolbox 0.28.0 (owner decision 2026-11-24).
- **Copy.** Strings for people are plain English in the code, as `app/send.tsx` does. The i18n tables live in the toolbox package and are out of scope.
- **One resolver per network.** `usePaymailTools` makes it. The registry client in `WhoStep` keeps its own resolver. A foreign domain that classifies `peerpay` is looked up twice. This is accepted to keep existing code unchanged.

## Global Constraints

- `SendTarget` third kind, exact: `{ kind: 'paymail'; paymail: string; name?: string }`.
- `peerpay` keeps the current resolve path. `legacy` makes a `paymail` target. `unsupported` shows an inline error. `failed` shows an error and a way to try again.
- `useSendPayment` sends a `paymail` target through `sendViaPaymail`. It skips the live (direct pay) attempt and the message-box fallback prompt.
- The key check (`keyCheck.ts`) is skipped for a legacy paymail. The UI must not show a verified badge for it.
- The asset picker disables tokens for a `paymail` target. BSV only.
- "Send all" (`SEND_ALL_SATS = 2099999999999999`) is off for a `paymail` target. The rail throws `send_all_unsupported`.
- `metadata.sender` and `metadata.note` are unverified. Show them as text. Never show them as a name, a face, a contact or a verified identity.
- A token must never carry a `sender` field.
- The app pins `@bsv/expo-wallet-toolbox` to an exact version, with no toolbox patch. `scripts/check-toolbox-version.cjs` `MIN` follows the pin.
- Result mapping from plan 2, by `kind` first and by `code` only for the message: `not_sent` and `refused` give `refused: true`. `maybe_sent` and `abort_failed` give `maybeSent: true`, also for a code this plan does not know. An error with no known `kind` gives a plain failure with no flags.
- Every test mocks the toolbox modules it uses. No test calls the network.
- Commands: one test file `npx jest __tests__/<file>`; types `npm run typecheck`; all tests `npm test`.
- Release builds go to `/Volumes/External/eas-builds` (`EAS_OUTPUT_DIR=/Volumes/External/eas-builds npm run release:ios`). Tell the person first if the volume is not mounted.
- End each commit message with the attribution line that the session asks for.

## Review Focus

1. **A half-typed address** (`deggen@handcash.co` on the way to `deggen@handcash.com`): the app must not show "can't receive" for the domain it passed on the way. It waits 400 ms, ignores stale answers, and shows only a neutral "Checking" line. Tests in Task 4.
2. **The network is down while the user types a legacy address**: today that reads "No one by that name or handle". The user must see "couldn't reach", and "Try again" must ask again past the resolver's 1-minute failure cache. Tests in Tasks 4 and 5.
3. **A payment that may have gone** (`maybe_sent`, `abort_failed`, or any code under those kinds): Send stays disabled and the box says "May have been sent". The user must not pay twice. Tests in Tasks 2, 3 and 5.
4. **The user taps Available on a paymail payment**: no send-all request may reach the rail. Test in Task 5.
5. **A hostile sender text on an incoming payment** (a claim of `ceo@bitcoinsv.com`, 5,000 characters, control or bidi characters): it is never the row title, never a face, never a contact. Only a valid, short address shows, and it reads "Says it's from …". Tests in Tasks 6 and 8.
6. **The user leaves Send after a payment that may have gone**: the row stays in Activity with Retry and Cancel. Cancel on a payment that the network knows says "already sent" and keeps the row. Tests in Task 6A.

---

### Task 0: Preconditions

No production code.

- [ ] **Step 1: Check that toolbox 0.27.0 is on npm.** Run `npm view @bsv/expo-wallet-toolbox@0.27.0 version`. Expected: `0.27.0`. If not, stop and report: plans 2 (Tasks 8 and 9) must finish first.
- [ ] **Step 2: Run the baseline.** `npm ci && npm run typecheck && npx jest __tests__/sendPayment.test.tsx __tests__/sendKeyGate.test.tsx __tests__/activityItems.test.ts __tests__/senderHandle.test.ts __tests__/toolboxVersion.test.ts`. Expected: all PASS. If a test fails, stop and report.

### Task 1: Move to toolbox 0.27.0

**Files:**
- Modify: `package.json` (line 42 `"@bsv/expo-wallet-toolbox"`), `package-lock.json`
- Modify: `scripts/check-toolbox-version.cjs` (`MIN`, header comment)
- Test: `__tests__/toolboxVersion.test.ts`
- Modify: `__tests__/toolboxDocs.test.ts` (line 21, the exact pin check)

**Interfaces:**
- Produces: `MIN = [0, 27, 0]`. A build with an older toolbox fails `check-toolbox-version.cjs installed`.

- [ ] **Step 1: Change the test first.** In `toolboxVersion.test.ts`, change the "0.26.0 and newer pass" test to `0.27.0 and newer pass`: the pass list is `['0.27.0', '0.27.1', '0.28.0', '1.0.0', '^0.27.0']`, and the fail list adds `'0.26.0'` and `'^0.26.1'`. Update the first comment line to 0.27.0. Update the `project(...)` calls in the "two modes" tests that use `0.26.0` as the passing version to `0.27.0`. In `toolboxDocs.test.ts` line 21, replace the exact string check with a pattern: `expect(read('package.json')).toMatch(/"@bsv\/expo-wallet-toolbox": "\d+\.\d+\.\d+"/)`. The test only says that the toolbox has an exact pin, so a later bump needs no edit. Line 12 of that test (`toContain('0.26.0')` on `docs/vault-toolbox.md`) still passes: the note still names 0.26.0 as the version that holds the patch changes.
- [ ] **Step 2: Run** `npx jest __tests__/toolboxVersion.test.ts`. Expected: FAIL.
- [ ] **Step 3: Set `MIN = [0, 27, 0]`** in the script and change the header comment and the `declared` message to say 0.27.0 (paymail send and the resolver capability map).
- [ ] **Step 4: Install the new pin.** `npm install @bsv/expo-wallet-toolbox@0.27.0 --save-exact`. Check `git diff package.json`: only line 42 changes. The `overrides` entry at line 170 stays. Check `npm ls @bsv/sdk` shows one version. Then read `node_modules/@bsv/expo-wallet-toolbox/core/pay/rails/paymail.ts`. In `sendViaPaymail`, every throw after the call to `savePaymailOutboxEntry` must be a `PaymailSendError` (kind `maybe_sent`, `refused` or `abort_failed`). If a plain `Error` can leave the function after that call, stop and report it to plan 2.
- [ ] **Step 5: Run** `npm run typecheck && node scripts/check-toolbox-version.cjs installed && npm test`. Expected: no type errors, `toolbox 0.27.0 is installed`, and the whole suite PASS. `toolboxRestyle.test.ts` and `design.test.ts` read toolbox files as text. If one of them fails, stop and report the failing line. Do not weaken the test.
- [ ] **Step 6: Commit** `build: toolbox 0.27.0 for paymail send`.

```bash
git add package.json package-lock.json scripts/check-toolbox-version.cjs __tests__/toolboxVersion.test.ts __tests__/toolboxDocs.test.ts
git commit -m "build: toolbox 0.27.0 for paymail send"
```

### Task 2: Address parsing, copy and outcome mapping

**Files:**
- Create: `src/pay/paymailRecipient.ts`
- Test: `__tests__/paymailRecipient.test.ts`

**Interfaces:**
- Produces, in `paymailRecipient.ts`:
  ```ts
  export function isPaymailAddress(text: string): boolean
  export function parsePaymailInput(text: string): { paymail: string; domain: string } | null
  export function classificationCopy(c: { kind: 'unsupported'; reason: 'unsecured' | 'no_capabilities' } | { kind: 'failed' }): string
  export function paymailFailureOutcome(error: unknown): { kind: 'failed'; message: string; refused?: boolean; maybeSent?: boolean }
  export const PAYMAIL_SENT_NOTE: string
  export const PAYMAIL_BROADCAST_PENDING_NOTE: string
  ```
  `isPaymailAddress` is strict. It does not trim, does not lower-case and does not drop `@`. It accepts only the exact text `local@domain` with `local` matching `[a-z0-9][a-z0-9._+-]{0,63}`, `domain` of two or more dot-separated labels (each `[a-z0-9-]+`) with a last label of two or more letters, and a total length of at most 254. Any other character gives `false`: a space, a newline, a control or bidi character, an upper-case letter. `parsePaymailInput` is for what a person types: trim, lower-case, drop one leading `@`, then call `isPaymailAddress`. A pass gives `{ paymail, domain }`. A fail gives `null`.

  `paymailFailureOutcome` reads `error.kind` and `error.code` by shape (no `instanceof`, so the module needs no toolbox import at run time). It reads `kind` first and `code` only to pick the message:
  - `kind` is `maybe_sent` or `abort_failed`: `maybeSent: true`, no `refused`. The message is the one for the `code`. For an unknown `code` it is the generic copy below.
  - `kind` is `not_sent` or `refused`: `refused: true`. The message is the one for the `code`, or `Not sent. Try again.` for an unknown `code`.
  - Anything else (a plain `Error`, a value that is not an object, an unknown `kind`): no flags. The message is `error.message` when it is a non-empty string, else `Not sent. Try again.` This is safe because plan 2 makes every throw after the outbox row exists a `maybe_sent`: a plain error means no row exists.

Copy (exact):
- `unsecured`: `This address isn’t on a secured domain, so the wallet can’t pay it.`
- `no_capabilities`: `This address can’t receive from this wallet.`
- `failed`: `Couldn’t reach this address. Check your connection.`
- Outcome messages by `code`: `send_all_unsupported`: `Pick an amount. This address can’t take “send all”.`; `invalid_paymail`: `That address isn’t valid. Check it and try again.`; `unsupported`: the `no_capabilities` copy; `unreachable`: `Couldn’t reach their wallet. Nothing was sent.`; `refused` (from the destination call): `Their wallet turned the payment down. Nothing was sent.`; `invalid_destination`: `Their wallet gave bad payment details. Nothing was sent.`; `mint_failed`: `The payment couldn’t be made. Nothing was sent.`; `invalid_amount`: `Enter a valid amount.`; `recipient_refused`: `Their wallet refused the payment. Your money is unlocked.`; `no_answer`, `unreadable_receipt`, `status_unavailable`: `Their wallet didn’t answer clearly, so it may have been sent. The wallet keeps trying. Open it in Activity to retry or cancel. Don’t pay again.`; `already_delivered`: `Their wallet already has this payment, so it can’t be cancelled. The wallet is finishing it.`; `abort_failed`: `Their wallet refused the payment, but your money isn’t unlocked yet. The wallet keeps trying. Open it in Activity to retry or cancel.`; generic copy for an unknown `code` under `maybe_sent` or `abort_failed`: `This payment may have been sent. Open it in Activity to check. Don’t pay again.`
- `PAYMAIL_SENT_NOTE` = `Sent to their wallet. They have it now.` `PAYMAIL_BROADCAST_PENDING_NOTE` = `Their wallet has it. The wallet is still telling the network.`

- [ ] **Step 1: Write the failing tests** in `paymailRecipient.test.ts`:
  - `isPaymailAddress accepts only the exact lower-case form`: `'deggen@handcash.io'` gives `true`. These give `false`: `'@deggen@handcash.io'` (leading `@`), `'deggen@handcash.io\n'` (trailing newline), `' deggen@handcash.io'` and `'deggen@handcash.io '` (spaces), `'Deggen@handcash.io'` (upper case), `'deggen@handcash.io\u202e'` and `'deg\u2066gen@handcash.io'` (bidi), `'a@b..io'` (empty label), `'x'.repeat(250) + '@a.io'` (too long).
  - `parsePaymailInput reads a plain and an @-prefixed paymail in lower case`: `'deggen@handcash.io'` and `' @Deggen@HandCash.io '` both give `{ paymail: 'deggen@handcash.io', domain: 'handcash.io' }`.
  - `parsePaymailInput refuses what is not a complete paymail`: `''`, `'deggen'`, `'@deggen'`, `'a@b'`, `'a@b.c'`, `'a@b@c.io'`, `'a b@c.io'`, `'deggen@handcash.io/x'`, `'x'.repeat(250) + '@a.io'` all give `null`.
  - `classificationCopy` returns the three exact strings above.
  - `paymailFailureOutcome maps every plan 2 code`: a table of `[kind, code, flags]`. `not_sent` codes give `{ refused: true }` and no `maybeSent`; `refused / recipient_refused` gives `refused: true`; `maybe_sent` (three codes, and `already_delivered`) and `abort_failed` give `maybeSent: true` and no `refused`. Each message equals the exact copy above.
  - `an unknown code is mapped by kind`: a table with the code `'future_code'` for each kind. `not_sent` and `refused` give `refused: true` and `Not sent. Try again.`. `maybe_sent` and `abort_failed` give `maybeSent: true`, no `refused`, and the generic copy `This payment may have been sent. Open it in Activity to check. Don’t pay again.` (Review Focus 3.)
  - `a plain Error gives a failed outcome with its message and no flags`; an error with no message gives `Not sent. Try again.`; a thrown string and an object with an unknown `kind` give no flags.
- [ ] **Step 2: Run** `npx jest __tests__/paymailRecipient.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the file.
- [ ] **Step 4: Run** the same command and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(pay): paymail input, copy and outcome mapping`.

```bash
git add src/pay/paymailRecipient.ts __tests__/paymailRecipient.test.ts
git commit -m "feat(pay): paymail input, copy and outcome mapping"
```

### Task 3: `useSendPayment` sends a paymail target

**Files:**
- Create: `src/pay/usePaymailTools.ts`
- Modify: `src/pay/useSendPayment.ts` (`SendTarget` at line 22; the token guard; a new branch before the `person` branch; header comment)
- Modify: `app/send.tsx` (`RecipientFace`, line 903, one line, so that the types stay green)
- Test: `__tests__/sendPayment.test.tsx` (add cases and mocks)

**Interfaces:**
- Consumes: the toolbox API table; `ownDomains` (`src/contacts/handles.ts`); `getHandleRegistryConfig`, `useWallet` (`@bsv/expo-wallet-toolbox`); `paymailFailureOutcome`, `PAYMAIL_SENT_NOTE`, `PAYMAIL_BROADCAST_PENDING_NOTE` (Task 2).
- Produces, in `usePaymailTools.ts`: `export function usePaymailTools(): { resolver: RegistryResolver; client: LegacyPaymailClient; own: string[] }`. It returns one memoised object: a single `useMemo` builds `resolver`, `client` and `own` together, so the object keeps its identity across renders. The memo depends on the registry domain and url of `getHandleRegistryConfig(selectedNetwork)`: `createRegistryResolver({ pinned: { domain, url } })` (no `pinned` when the network has no registry), `createLegacyPaymailClient({ resolver })`, `own = ownDomains(registry?.domain)`.
- Produces, in `useSendPayment.ts`: `SendTarget` gains `| { kind: 'paymail'; paymail: string; name?: string }`. `send` accepts it.

Behaviour: in the BSV path, after the `!wallet || !storage` check and before the `person` branch, a `paymail` target calls `sendViaPaymail({ wallet: wallet as never, adminOriginator, storage: storage as never, client: tools.client, getStatusForTxids: statusFnFromStorage(storage as never), paymail, satoshis: units, note })`. It returns `{ kind: 'sent', amountText: bsv(result.satoshis), statusNote: result.broadcastPending ? PAYMAIL_BROADCAST_PENDING_NOTE : PAYMAIL_SENT_NOTE, settled: true }`. A thrown error returns `paymailFailureOutcome(error)`. It never calls `directPay`, `payIdentity`, `makePeerPayClient` or returns `ask_fallback`. In the token branch, a `paymail` target returns `{ kind: 'failed', message: 'Tokens can’t be sent to this address. Send BSV instead.' }` before the runtime check.

- [ ] **Step 1: Write the failing tests.** In `sendPayment.test.tsx` add these mocks beside the existing ones: `jest.mock('@bsv/expo-wallet-toolbox/core/pay/rails/paymail', () => ({ sendViaPaymail: (...a) => mockSendViaPaymail(...a) }))`; `jest.mock('@bsv/expo-wallet-toolbox/core/pay/paymail/networkCheck', () => ({ statusFnFromStorage: () => mockStatusFn }))`; `jest.mock('../src/pay/usePaymailTools', () => ({ usePaymailTools: () => mockTools }))`, where `mockTools` is one module-level constant `{ resolver: {}, client: mockPaymailClient, own: ['bitcoinsv.com'] }`. Add a `legacy` constant `{ kind: 'paymail', paymail: 'deggen@handcash.io' }`. New cases:
  - `pays a paymail target through the paymail rail`: `mockSendViaPaymail` resolves `{ outboxId: 'o', txid: 't', satoshis: 5000, broadcastPending: false }`. `send({ target: legacy, units: 5000, note: 'lunch' })` gives `{ kind: 'sent', amountText: '0.00005 BSV', statusNote: 'Sent to their wallet. They have it now.', settled: true }`. The rail got `objectContaining({ paymail: 'deggen@handcash.io', satoshis: 5000, note: 'lunch', adminOriginator: 'admin', client: mockPaymailClient, getStatusForTxids: mockStatusFn })`.
  - `a paymail payment never tries live pay or the message box`: `mockSendDirect`, `mockSendViaHandle` not called, and the result has no `live` key and is not `ask_fallback`, even with `canSendDirect` true.
  - `says when the network is still being told`: `broadcastPending: true` gives the broadcast-pending note.
  - `a refused paymail payment says Not sent`: the rail rejects with `{ kind: 'refused', code: 'recipient_refused', message: 'x' }` (a plain object cast to Error with those fields). Result `{ kind: 'failed', refused: true, message: 'Their wallet refused the payment. Your money is unlocked.' }`.
  - `a maybe-sent paymail payment blocks a second payment`: `{ kind: 'maybe_sent', code: 'no_answer' }` gives `maybeSent: true`.
  - `send all is refused by the rail, not sent`: `units: 2099999999999999` reaches the rail unchanged and the rail's `not_sent / send_all_unsupported` error maps to `Pick an amount…` (the screen blocks this earlier, Task 5).
  - `a token to a paymail target is refused with nothing spent`: `send({ target: legacy, units: 5n, asset: {...} })` gives the exact token copy above and the rail is not called.
  - `an unknown code under maybe_sent still blocks a second payment`: the rail rejects with `{ kind: 'maybe_sent', code: 'future_code' }`. Result: `maybeSent: true` and the generic copy. (Review Focus 3.)
  - `a plain Error from the rail gives a failed outcome with no flags`: the message is the error's message. (Only an error thrown before the outbox row exists can look like this; plan 2 makes the later ones `maybe_sent`.)
  - `a person payment is unchanged` (the existing cases keep passing; add no new assertion).
- [ ] **Step 2: Run** `npx jest __tests__/sendPayment.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** `usePaymailTools.ts`, the `SendTarget` kind, the token guard and the paymail branch. In `RecipientFace`, the face for kind `paymail` is `{ kind: 'txid', value: t.paymail }`. Add `tools` to the `useCallback` dependencies. Update the header comment with a bullet for the paymail rail.
- [ ] **Step 4: Run** `npx jest __tests__/sendPayment.test.tsx __tests__/sendKeyGate.test.tsx` and `npm run typecheck`. Expected: PASS, no type errors. If `tsc` reports another place in `app/send.tsx` that does not accept the new target kind, fix it with the smallest change. Task 5 adds the behaviour.
- [ ] **Step 5: Commit** `feat(pay): send a paymail target through the toolbox rail`.

```bash
git add src/pay/usePaymailTools.ts src/pay/useSendPayment.ts app/send.tsx __tests__/sendPayment.test.tsx
git commit -m "feat(pay): send a paymail target through the toolbox rail"
```

### Task 4: `usePaymailCheck`

**Files:**
- Create: `src/pay/usePaymailCheck.ts`
- Test: `__tests__/usePaymailCheck.test.tsx`

**Interfaces:**
- Consumes: `parsePaymailInput` (Task 2); `usePaymailTools` (Task 3); `classifyPaymailDomainDetailed` (toolbox).
- Produces:
  ```ts
  export type PaymailCheck =
    | { state: 'idle' }
    | { state: 'checking'; paymail: string }
    | { state: 'peerpay'; paymail: string }
    | { state: 'legacy'; paymail: string }
    | { state: 'unsupported'; paymail: string; reason: 'unsecured' | 'no_capabilities' }
    | { state: 'failed'; paymail: string }
  export function usePaymailCheck(query: string): { check: PaymailCheck; retry: () => void }
  ```
  Rules: `idle` when `parsePaymailInput(query)` is `null`, or when the domain is one of `own` (the existing path handles those). Otherwise wait 400 ms, then call `classifyPaymailDomainDetailed({ resolver, ownDomains: own }, domain)`. The state is `checking` from the first render of a complete address until the answer. A newer query cancels the older answer. A throw gives `failed`. `retry()` calls `resolver.clearCache(domain)` and asks again at once. The effect depends on `parsed.domain` and a retry counter only. It reads `usePaymailTools()` through a ref, so a state update for `checking` never restarts the 400 ms timer.

- [ ] **Step 1: Write the failing tests** (fake timers; `jest.mock` of `usePaymailTools` returning a module-level constant `mockTools = { resolver: { clearCache: mockClearCache }, client: {}, own: ['bitcoinsv.com', 'deggen.com'] }` (one object with one identity, shared with the assertions; never build it inside the factory function); `jest.mock` of the classify module with `mockClassify`):
  - `idle for empty text, a bare name and a half-typed address` (`'deggen@hand'`, `'deggen@handcash.i'`): `mockClassify` not called.
  - `idle for an own domain`: `'rosa@bitcoinsv.com'` and `'rosa@deggen.com'`; no call.
  - `waits 400 ms, shows checking, then the answer`: after typing `'deggen@handcash.io'`, state is `checking`; after 399 ms `mockClassify` is not called; after 400 ms and the promise, state is `{ state: 'legacy', paymail: 'deggen@handcash.io' }`. The first argument was `{ resolver, ownDomains: ['bitcoinsv.com', 'deggen.com'] }` and the second `'handcash.io'`.
  - `maps peerpay, unsupported with its reason, and failed`.
  - `one lookup for a settled address typed in steps` (`'deggen@handcash.co'`, then 100 ms later `'deggen@handcash.com'`): `mockClassify` called once, with `'handcash.com'`. (Review Focus 1.)
  - `a late answer for an old query is ignored`: the first promise resolves after the query changed; the state reflects the second query only.
  - `a throw gives failed`.
  - `retry clears the cache for that domain and asks again`: `clearCache` called with `'handcash.io'` and `mockClassify` called twice; the state ends `legacy`. (Review Focus 2.)
- [ ] **Step 2: Run** `npx jest __tests__/usePaymailCheck.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** `usePaymailCheck` per the rules. Use a request counter in a ref for the stale check, and clear the timer on cleanup.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(pay): classify a typed paymail domain`.

```bash
git add src/pay/usePaymailCheck.ts __tests__/usePaymailCheck.test.tsx
git commit -m "feat(pay): classify a typed paymail domain"
```

### Task 5: The Send screen

**Files:**
- Modify: `app/send.tsx` (`WhoStep` at line 924; `RecipientFace` at line 901; the amount step: `CoinButton` at lines 698 to 702, `Available` and `Choose currency` at lines 722 to 760; confirm step at lines 527 to 528 and 623; `allBsv` at line 299; imports)
- Test: `__tests__/sendPaymail.test.tsx`

**Interfaces:**
- Consumes: `usePaymailCheck`, `PaymailCheck` (Task 4); `classificationCopy` (Task 2); `SendTarget` (Task 3).
- Produces: no new exports. `Recipient.target` may now be `{ kind: 'paymail' }`.

Behaviour:
- `WhoStep` calls `const { check, retry } = usePaymailCheck(query)`. The registry search effect runs only when `check.state` is `idle` or `peerpay`. This stops a `search failed` from a legacy domain.
- When `check.state === 'legacy'`, `WhoStep` adds one row above the contacts: face `{ kind: 'txid', value: paymail }` (the toolbox hashes a value that is not hex into a stable face), title `paymail`, sub `paymail`. A press calls `onPick({ target: { kind: 'paymail', paymail }, name: paymail, detail: paymail })`. The row has no badge.
- `checking`: one muted line, `Checking this address…`. `unsupported` and `failed`: one line with `classificationCopy(...)`; `failed` also has a `Try again` pressable that calls `retry`. The empty-state text `No one by that name or handle.` shows only when `check.state` is `idle` or `peerpay`.
- `RecipientFace` handles `paymail` with the same face as the row. This also fixes the line where a non-person target was assumed to be an address.
- The key gate already gets `null` for a non-person target (`person` is `null`), so `review()` goes straight to `confirm`. Do not change `useKeyGate`.
- Amount step: `allBsv = sendAll && !asset && target.kind !== 'paymail'`. The `Available` pressable is `disabled` for a paymail target (the figure still shows). The `Choose currency` pressable is hidden for a paymail target. The `CoinButton` above the amount gets `badge={mandala.assets.length > 0 && target.kind !== 'paymail'}`. `CoinButton` disables its press when `badge` is false, so it no longer opens the picker, and its label no longer says `Change currency`. The sheet cannot open, so its rows need no change.
- Confirm step: `Arrives` reads `As soon as their wallet accepts it` for a paymail target. `payLive` and `linkHost` stay false.
- `notifyMoney` and `doneRow` need no change (`counterparty` is already `null` for a non-person target).

- [ ] **Step 1: Write the failing tests** in `sendPaymail.test.tsx`. Copy the mock set of `sendKeyGate.test.tsx` (router, insets, toolbox, `ui`, registry client, `useContacts` with `checkKey: mockCheckKey`). Mock `../src/pay/CoinButton` with a component that stores its props in `mockCoinProps` and renders a `Pressable` (`disabled={!props.badge}`, `onPress={props.onPress}`, `accessibilityLabel={props.accessibilityLabel}`), so that the test can see what the real one receives. Add `jest.mock('../src/pay/usePaymailCheck', () => ({ usePaymailCheck: () => mockCheckState }))` where `mockCheckState = { check: {...}, retry: mockRetry }`, and make `useLocalSearchParams` return `{}` so Send opens at the "who" step. `mockMandala.assets` holds one asset in the token cases. Cases:
  - `a legacy answer shows one row for the address`: `check = { state: 'legacy', paymail: 'deggen@handcash.io' }`; after typing in the `Who to pay` input, `getByText('deggen@handcash.io')` exists and `queryByText('No one by that name or handle.')` is null. `mockRegistry.search` was not called with a legacy domain (the search effect stays off).
  - `picking it goes to the amount step; Review goes to confirm and never runs the key check`: press the row, enter `1000` sats the way `sendKeyGate.test.tsx` does, press Review; `Send Payment` is on screen; `mockCheckKey` and `mockRegistry.resolveHandle` are not called; no key-changed sheet.
  - `Send Payment sends the paymail target with no asset`: `mockSend` called with `objectContaining({ target: { kind: 'paymail', paymail: 'deggen@handcash.io' }, asset: null })` and `units` a number.
  - `the confirm step says when it arrives`: text `As soon as their wallet accepts it`; no `Live, if they have Receive open`.
  - `tokens are hidden for a paymail target`: with one asset held, `queryByText('Choose currency')` is null, `mockCoinProps.badge` is false and its label has no `Change currency`; the coin pressable is disabled, so the picker sheet never opens. With a person target (control, same screen) the text shows and `badge` is true.
  - `Available does not request send-all`: the `Available` pressable (`getByLabelText(/Available/)`) has `accessibilityState.disabled` true (or `props.disabled`), and `mockSend` never receives `2099999999999999`. (Review Focus 4.)
  - `a maybe-sent result keeps Send disabled`: `mockSend` resolves `{ kind: 'failed', maybeSent: true, message: 'm' }`; the box says `May have been sent`; the `Send Payment` button is disabled. (Review Focus 3.)
  - `unsupported shows its copy and no row`: `check = { state: 'unsupported', paymail, reason: 'no_capabilities' }` shows `This address can’t receive from this wallet.` and not `No one by that name or handle.`; `unsecured` shows the secured-domain copy.
  - `failed offers Try again`: shows `Couldn’t reach this address. Check your connection.`; pressing `Try again` calls `mockRetry` once. (Review Focus 2.)
  - `checking shows a neutral line`: `Checking this address…`, no error text.
  - `idle and peerpay keep today's behaviour` (a characterization test: it passes on today's code, so a green result in the red step is right): with `check = { state: 'idle' }`, a typed `rosa` still calls `mockRegistry.search`.
  - `no verified mark for a paymail recipient`: on the confirm step, collect every `accessibilityLabel` string in the rendered tree and check each one against an explicit allow-list of regular expressions. Write the list from the labels that the confirm step has today (read them from `app/send.tsx`). A new label, such as a verified badge, then fails the test.
- [ ] **Step 2: Run** `npx jest __tests__/sendPaymail.test.tsx`. Expected: FAIL for the cases that need the legacy row, the new copy, the disabled coin and the disabled Available line. The `idle and peerpay` case passes already.
- [ ] **Step 3: Implement** the changes in `app/send.tsx` as listed. Reuse the `row(...)` helper and the `styles.none` text style. Keep the text in the file's own plain-English style.
- [ ] **Step 4: Run** `npx jest __tests__/sendPaymail.test.tsx __tests__/sendKeyGate.test.tsx __tests__/sendPayment.test.tsx __tests__/handlePicker.test.tsx && npm run typecheck`. Expected: PASS, no type errors.
- [ ] **Step 5: Commit** `feat(send): pay a legacy paymail wallet from the Send screen`.

```bash
git add app/send.tsx __tests__/sendPaymail.test.tsx
git commit -m "feat(send): pay a legacy paymail wallet from the Send screen"
```

### Task 6: Activity shows the paymail

**Files:**
- Create: `src/activity/paymailLabel.ts`
- Modify: `src/activity/items.ts` (`ActivityItem`, `toActivityItems`)
- Modify: `src/activity/TxRow.tsx` (nothing if `note` carries the text; check `txSubtitle`)
- Modify: `app/activity/[id].tsx` (the `rows` list, before the `Paid with` row at line 374)
- Test: `__tests__/activityItems.test.ts`, `__tests__/senderHandle.test.ts`, `__tests__/paymailLabel.test.ts`

**Interfaces:**
- Produces, in `paymailLabel.ts`: `export function paymailFromLabels(labels: readonly string[]): string | undefined`. It finds the first label that starts with `paymail:`, takes the rest, lower-cases it, and returns it only if `isPaymailAddress` from Task 2 accepts it. It does not use `parsePaymailInput`: that one trims and drops `@`, so it would accept text that the toolbox label check (no trim) refuses. The strict check allows at most 254 characters, a plain address, and no space, control or bidi character. The bare label `paymail` gives `undefined`.
- Produces, in `items.ts`: `ActivityItem.paymail?: { address: string; claimed: boolean }`. `claimed` is `true` for an incoming payment (the sender wrote it) and `false` for an outgoing one (this wallet's own rail wrote it).
- Behaviour. Outgoing with an address: `title` = the address; `counterparty` stays as `counterpartyOf` gave it (a legacy paymail has no identity key, so it is the `txid` kind, and Activity draws no face for that kind: `TxRow` and the detail screen show a face only when the kind is not `txid`); `paymail.claimed = false`. Incoming with an address: `title` stays `Payment received`; `counterparty` stays as `counterpartyOf` gave it; `note` = `Says it’s from <address>` when there is no other note; `paymail.claimed = true`. A label that fails the check changes nothing.
- Detail screen: when `tx.paymail`, add the row `{ label: tx.paymail.claimed ? 'Sender says' : 'To', value: tx.paymail.address }` as plain text. No `Handle`, no face, no add-contact action.

- [ ] **Step 1: Write the failing tests.**
  - `paymailLabel.test.ts`: `reads the address from a paymail: label and lower-cases it`; `ignores the bare paymail label`; `ignores no label`; `refuses a label that is not an address` (`'paymail:x'`, `'paymail:a b@c.io'`, `'paymail:' + 'a'.repeat(300) + '@c.io'`, `'paymail:ceo@bitcoinsv.com\u202e'`, `'paymail:a@b.io\n'`, `'paymail:a@b.io '`, `'paymail:@rosa@handcash.io'`, `'paymail:ce\u2066o@bitcoinsv.com'`); `takes the first valid one`.
  - `activityItems.test.ts` (with the `action(...)` helper): `a legacy payment sent shows the address as its title`: labels `['paymail', 'paymail:deggen@handcash.io']`, description `deggen@handcash.io` gives `title: 'deggen@handcash.io'`, `note: undefined`, `paymail: { address: 'deggen@handcash.io', claimed: false }`. The `counterparty` equals what `counterpartyOf` gives for the same action (no override). `a legacy payment sent keeps its note` (description `Lunch` gives `note: 'Lunch'`). `a legacy payment received says who it says it is from`: `isOutgoing: false`, `senderIdentityKey: '0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798'`, labels `['peerpay', 'paymail:rosa@handcash.io']`, description `0279be66…1798` gives `title: 'Payment received'`, `note: 'Says it’s from rosa@handcash.io'`, `counterparty.kind` `'txid'`, `contactKey: undefined`, `paymail.claimed: true`. `a received paymail with a real note keeps the note`. `a hostile label is ignored` (a 300-character address and a bidi one give `title: 'Payment received'`, no `paymail` key, note unchanged). `a received payment with no label is unchanged`. `a claimed address that matches a contact's handle gives no contact` (a contact with `cachedHandle: 'rosa@handcash.io'` in `contactsByKey` does not change the title).
  - Which of these fail first: the cases that read `paymail`, the new title and the new note fail. The cases `a received payment with no label is unchanged`, `a hostile label is ignored`, `a claimed address that matches a contact's handle gives no contact` and the `senderHandle` case are characterization tests. They pass on today's code and must keep passing. A green result for them in Step 2 is right.
  - `senderHandle.test.ts`: `asks nothing for a payment from the anyone key` (`{ incoming: true, counterparty: { kind: 'txid', value: 'aa'.repeat(32) } }` gives `undefined`).
- [ ] **Step 2: Run** `npx jest __tests__/paymailLabel.test.ts __tests__/activityItems.test.ts __tests__/senderHandle.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the helper, the `items.ts` change and the detail row. In `txSubtitle` no change is needed: the `note` text shows.
- [ ] **Step 4: Run** the same command, `npx jest __tests__/activityFilters.test.ts` and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(activity): show a legacy paymail on sent and received rows`.

```bash
git add src/activity __tests__/paymailLabel.test.ts __tests__/activityItems.test.ts __tests__/senderHandle.test.ts "app/activity/[id].tsx"
git commit -m "feat(activity): show a legacy paymail on sent and received rows"
```

### Task 6A: Retry and cancel an unsent paymail payment in Activity

After `maybe_sent` or `abort_failed` the outbox row stays `unsent` and the money stays locked. The drain in `WalletContext` retries by itself. Nothing in the app can cancel. The Task 2 copy sends the user to Activity, so Activity must offer it.

**Files:**
- Create: `src/pay/paymailRowActions.ts`
- Modify: `app/activity/[id].tsx` (imports; handlers beside `cancelParked` at line 154; menu actions after the `parked` action at line 280)
- Test: `__tests__/paymailRowActions.test.ts`, `__tests__/activityPaymailActions.test.tsx`

**Interfaces:**
- Consumes: `getOutboxEntries`, `isPaymailEntry`, `retryPaymailDelivery`, `cancelPaymailPayment`, `PaymailRailDeps`, `PaymailOutboxEntry`, `PaymailSendError` (toolbox table); `paymailFailureOutcome` (Task 2); `usePaymailTools` (Task 3); `ActivityItem.paymail` (Task 6).
- Produces, in `paymailRowActions.ts`:
  ```ts
  export function findUnsentPaymailEntry(storage: unknown, txid: string): Promise<PaymailOutboxEntry | undefined>
  export function cancelPaymailRow(args: { entry: PaymailOutboxEntry; deps: PaymailRailDeps }): Promise<{ outcome: 'cancelled' | 'already_sent' | 'kept'; message: string }>
  export function retryPaymailRow(args: { entry: PaymailOutboxEntry; deps: PaymailRailDeps }): Promise<{ outcome: 'retried' | 'failed'; message: string }>
  ```
  `findUnsentPaymailEntry` reads `getOutboxEntries(storage as never)` and returns the first entry with `isPaymailEntry(entry)`, `status === 'unsent'` and a txid equal to `txid` (compare in lower case).

  `cancelPaymailRow` calls `cancelPaymailPayment({ ...deps, entry })` and maps the result. `{ aborted: true }`: `cancelled`, `Payment cancelled. The money is back in your wallet.` `{ sent: true }`: `already_sent`, `It was already sent, so it can’t be cancelled.` A `PaymailSendError` (by shape) with code `already_delivered`: `kept`, the `already_delivered` copy from Task 2. Code `status_unavailable`: `kept`, `Couldn’t check the network, so the payment was kept. Try again in a moment.` Code `abort_failed`: `kept`, `Cancel didn’t work yet, so the payment was kept. The wallet keeps trying.` Any other error with a `kind`: `kept`, the message from `paymailFailureOutcome`. A plain error: `kept`, `The payment couldn’t be cancelled. Try again in a moment.` The row is never removed in the app: the toolbox does that.

  `retryPaymailRow` calls `retryPaymailDelivery({ ...deps, entry })`. A resolve gives `retried`, `Tried again. The status updates in a moment.` A thrown error with a `kind` gives `failed` and the message from `paymailFailureOutcome`. A plain error gives `failed` and `The payment couldn’t be retried. Try again in a moment.`
- Screen. When `tx.paymail && !tx.paymail.claimed && tx.txid && storage`, an effect calls `findUnsentPaymailEntry` and keeps the entry in state. It runs again after each action. When the entry exists, the menu shows `Retry sending` (icon `RefreshCw`) and `Cancel payment` (icon `Ban`, `danger`). Cancel first shows `Alert.alert('Cancel this payment?', 'The wallet checks the network first. If the payment already went through, it can’t be cancelled.', [Keep it, Cancel payment])`. Only `Cancel payment` calls `cancelPaymailRow`. The `deps` are `{ wallet: managers.permissionsManager as never, adminOriginator, storage: storage as never, client: tools.client, getStatusForTxids: statusFnFromStorage(storage as never) }`. The result message goes to `showToast` (`success` for `cancelled`, else `info` or `error`). `cancelled` also calls `router.back()`. Both actions share the `cancelling` busy flag. An entry exists only if a paymail payment was sent.

- [ ] **Step 1: Write the failing tests.** The tests mock the toolbox calls. What they check is the mapping. The real cancel behaviour (an unknown network answer aborts and removes the row; a known txid broadcasts and marks it sent; a status error keeps the row) is tested in plan 2 Task 7.
  - `paymailRowActions.test.ts`, `findUnsentPaymailEntry`: returns an unsent paymail row for the txid, also when the case differs. It ignores a `sent` paymail row, a PeerPay row and a row with another txid.
  - `cancelPaymailRow`: `{ aborted: true, sent: false }` gives `cancelled` with its message. `{ aborted: false, sent: true }` gives `already_sent`. Rejects with `{ kind: 'maybe_sent', code: 'already_delivered' }`, `status_unavailable`, `{ kind: 'abort_failed', code: 'abort_failed' }` and an unknown code under `maybe_sent`: each gives `kept` and the exact message above. A plain `Error` gives `kept` and the generic message. `cancelPaymailPayment` got `entry` and the `deps` fields unchanged.
  - `retryPaymailRow`: a resolve gives `retried`. A `PaymailSendError`-shaped rejection gives `failed` with the `paymailFailureOutcome` message. A plain `Error('outbox_txid_mismatch')` gives `failed` and the generic message.
  - `activityPaymailActions.test.tsx` (render the detail screen with the mock set of `sendKeyGate.test.tsx` plus `useWallet`, `useLocalSearchParams` and `useActivity` fakes; mock `paymailRowActions` and `usePaymailTools`): an outgoing item with `paymail.claimed: false` and an unsent entry shows `Retry sending` and `Cancel payment` in the menu. No entry, a sent entry, an incoming item and an item without `paymail` show neither. Pressing `Cancel payment` shows the alert. `Keep it` calls nothing. `Cancel payment` calls `cancelPaymailRow` once with `deps.client` equal to the mocked tools client. A `cancelled` result calls `router.back`. An `already_sent` result does not.
- [ ] **Step 2: Run** `npx jest __tests__/paymailRowActions.test.ts __tests__/activityPaymailActions.test.tsx`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `paymailRowActions.ts` and the screen changes.
- [ ] **Step 4: Run** the same command, `npx jest __tests__/activityItems.test.ts` and `npm run typecheck`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(activity): retry or cancel an unsent paymail payment`.

```bash
git add src/pay/paymailRowActions.ts "app/activity/[id].tsx" __tests__/paymailRowActions.test.ts __tests__/activityPaymailActions.test.tsx
git commit -m "feat(activity): retry or cancel an unsent paymail payment"
```

### Task 7: `@bsv/message-box-client` keeps `note` and `paymail`

Repo: `~/git/ts-stack`, package `packages/messaging/message-box-client` (call it `MB`). The old `~/git/message-box-client` is archived: do not change it. Read `AGENTS.md` and `CONTRIBUTING.md` in the repo root first. The BotBoard and Lockfile steps in `AGENTS.md` apply to this maintainer work. Follow them before the first commit.

**Files:**
- Modify: `MB/src/PeerPayClient.ts` (`PaymentToken` at line 384, `normalizePaymentToken` at line 147)
- Test: `MB/src/__tests/PeerPayClientUnit.test.ts` (group `listIncomingPayments`, line 536, and the live payment group)
- Modify: `MB/package.json`, `MB/CHANGELOG.md`, `governance/package-release-notes.json` (entry `@bsv/message-box-client`)

**Interfaces:**
- Produces: `PaymentToken` gains `note?: string` and `paymail?: string`. `normalizePaymentToken` returns them only when valid. It never throws for them: a throw makes `paymentFromMessage` return `null` and the payment is lost.
- Rules. `note`: a string, not empty after trim, at most 500 characters and 2,000 UTF-8 bytes, no control characters (use `hasControlCharacters`). `paymail`: a string of at most 254 bytes matching `^[A-Za-z0-9._+-]{1,64}@[A-Za-z0-9.-]{1,190}\.[A-Za-z]{2,}$`, no control characters. Invalid values are dropped. The returned object holds the key only when the value is valid, so the old token shape is unchanged for an old sender. The `sender` rule is unchanged.

- [ ] **Step 1: Make a worktree.** `cd ~/git/ts-stack && git fetch origin && git worktree add ~/git/ts-stack-mbclient-paymail -b feat/message-box-client-note-paymail origin/main && cd ~/git/ts-stack-mbclient-paymail && pnpm install --frozen-lockfile`.
- [ ] **Step 2: Write the failing tests.** `keeps a bounded note and paymail on the token`: a message body with `note: 'Lunch'` and `paymail: 'rosa@handcash.io'` gives a token that equals the old shape plus those two keys. `drops a bad note and still returns the payment`: empty, whitespace only, 501 characters, a number, a string with `\u0000` all give a token without `note` and a non-null payment. `drops a bad paymail and still returns the payment`: `'rosa'`, `'a b@c.io'`, 255 bytes, a number, `'rosa@handcash.io\n'`. `an old token keeps exactly its old shape` (`toEqual` with the four old keys). `a token with a sender field still drops the message` (copy the existing case if present). Add `live payments carry note and paymail` in the group that tests `listenForLivePayments` (find it with `grep -n listenForLivePayments src/__tests/*.ts`).
- [ ] **Step 3: Run** `cd packages/messaging/message-box-client && node --experimental-vm-modules node_modules/jest/bin/jest.js --config=jest.config.ts --watchman=false src/__tests/PeerPayClientUnit.test.ts`. Expected: the new cases FAIL. (If this command does not start, use `pnpm test` in the package.)
- [ ] **Step 4: Implement** two private helpers, `optionalNote(value: unknown): string | undefined` and `optionalPaymail(value: unknown): string | undefined`, and the conditional spread in the `normalizePaymentToken` return object.
- [ ] **Step 5: Run** the Step 3 command, then the whole package: `pnpm test`, and `pnpm exec tsc -p tsconfig.typecheck.json --noEmit` (use the package's own typecheck script if it differs). Expected: all PASS. Fix any older test that deep-equals a token with extra keys.
- [ ] **Step 6: Release files.** Set `"version": "2.8.0"` (additive optional fields are a minor). Add a CHANGELOG entry: `PaymentToken` keeps a bounded `note` and `paymail`; invalid values are dropped; no wire or data migration. Update the `@bsv/message-box-client` entry in `governance/package-release-notes.json` as `CONTRIBUTING.md` (lines 245 to 260) and `docs/about/versioning.md` say; the migration text is `No migration required. note and paymail are optional and absent on older senders.` Run `pnpm docs:packages` from the repo root.
- [ ] **Step 7: Commit** `feat(message-box-client): keep note and paymail on incoming payments`.

```bash
git add packages/messaging/message-box-client governance docs
git commit -m "feat(message-box-client): keep note and paymail on incoming payments"
```

- [ ] **Step 8: Open the PR.** Ask the person first. Push to `fork` (`sirdeggen/ts-stack`) and open the PR to `bsv-blockchain/ts-stack`. Maintainers publish to npm with provenance. Wait for 2.8.0 on npm (`npm view @bsv/message-box-client@2.8.0 version`) before Task 9.

### Task 8: Toolbox turns `paymail` into a wallet label

Repo: `~/git/bsv-wallet`, package `packages/expo-wallet-toolbox` (call it `TB`). Start after plan 2's release (0.27.0) is on `master`. Do not use the main checkout: it is on `chore/broadcast-whatsonchain-url` and has uncommitted edits.

**Files:**
- Create: `TB/core/pay/paymailLabel.ts`
- Modify: `TB/core/pay/rails/handle.ts` (`internalizeIncoming`, the `labels: ['peerpay']` line)
- Test: `TB/__tests__/pay/handleRail.test.ts` (group `internalizeIncoming`, line 93)
- Modify: `TB/CHANGELOG.md`, `TB/package.json`

**Interfaces:**
- Produces, in `paymailLabel.ts`: `export const PAYMAIL_LABEL_PREFIX = 'paymail:'` and `export function incomingPaymailLabel(value: unknown): string | undefined`. It returns `paymail:<lower-case address>` for a string of at most 254 characters that matches `^[a-z0-9._+-]{1,64}@[a-z0-9.-]{1,190}\.[a-z]{2,}$` after lower-casing, with no control characters. Else `undefined`. It lives in its own file so `handle.ts` does not import `rails/paymail.ts` (that file imports `handle.ts`).
- `internalizeIncoming` builds `labels: ['peerpay', ...(label ? [label] : [])]` from `(payment.token as { paymail?: unknown }).paymail`. It never adds the bare label `paymail`: plan 2's `isAbortSafe` treats that label as "outbox-protected", and an incoming payment has no outbox row. A label is at most 262 characters.

- [ ] **Step 1: Make a worktree** off `origin/master`: `cd ~/git/bsv-wallet && git fetch origin && git worktree add ~/git/bsv-wallet-paymail-label -b feat/toolbox-paymail-sender-label origin/master && cd ~/git/bsv-wallet-paymail-label && pnpm install --frozen-lockfile`. Check `grep '"version"' packages/expo-wallet-toolbox/package.json` shows `0.27.0` or newer.
- [ ] **Step 2: Write the failing tests** in the `internalizeIncoming` group (use its existing `payment` and wallet fakes): `adds a paymail label when the token carries a valid paymail` (`labels` equals `['peerpay', 'paymail:rosa@handcash.io']`); `lower-cases the address`; `ignores an invalid paymail` (not a string, `'rosa'`, a 300-character address, an address with `\n`, with `‮`): labels equal `['peerpay']`; `never adds the bare paymail label`; `the label equals what the send rail writes`: `incomingPaymailLabel('A@B.io') === paymailAddressLabel('A@B.io')` (import `paymailAddressLabel` from `core/pay/rails/paymail`); `a token with no paymail is unchanged` (the existing assertions pass).
- [ ] **Step 3: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/handleRail.test.ts`. Expected: new cases FAIL.
- [ ] **Step 4: Implement** `paymailLabel.ts` and the `labels` change.
- [ ] **Step 5: Version and changelog.** Set the next minor (for example `0.28.0` if `0.27.0` is the latest tag). Add `## 0.28.0` under `## Unreleased`, in the style of the 0.26.0 entry: No native change, hosts do not rebuild. Added: an incoming PeerPay payment whose token has a valid `paymail` gets the wallet label `paymail:<address>`. A host sees the field only with `@bsv/message-box-client` 2.8.0 or newer; an older client gives no label. No host action.
- [ ] **Step 6: Run the CI checks.** `pnpm exec tsc --noEmit -p . && pnpm exec jest --ci packages/expo-wallet-toolbox/ && (cd packages/expo-wallet-toolbox && npm pack --dry-run 2>&1 | tail -5)`. Expected: no type errors, all PASS, the pack list shows `core/pay/paymailLabel.ts`.
- [ ] **Step 7: Commit** `feat(toolbox): label an incoming payment with its paymail sender`.

```bash
git add packages/expo-wallet-toolbox
git commit -m "feat(toolbox): label an incoming payment with its paymail sender"
```

- [ ] **Step 8: Release.** Follow plan 2, Task 9, with this branch: push and open a PR (ask the person first), wait for green CI, and after the merge tag the merged commit `expo-wallet-toolbox-v0.28.0` (ask the person again, because the tag publishes to npm). Check `npm view @bsv/expo-wallet-toolbox@0.28.0 version`. Remove the worktree when done.

### Task 9: Take both releases into the app

Run this task only when `npm view @bsv/message-box-client@2.8.0 version` and `npm view @bsv/expo-wallet-toolbox@0.28.0 version` both answer. If one does not, skip it: Tasks 1 to 6 stand alone, and the receive row shows the abbreviated key.

**Files:**
- Modify: `package.json` (lines 42 and 44), `package-lock.json`, `scripts/check-toolbox-version.cjs` (`MIN`), `__tests__/toolboxVersion.test.ts`

- [ ] **Step 1: Change the version test** as in Task 1, for `0.28.0` (pass list `['0.28.0', '0.28.1', '0.29.0', '1.0.0', '^0.28.0']`; fail list adds `'0.27.0'`). `toolboxDocs.test.ts` needs no edit: Task 1 made its pin check a pattern. Run `npx jest __tests__/toolboxVersion.test.ts`. Expected: FAIL.
- [ ] **Step 2: Set `MIN = [0, 28, 0]`.**
- [ ] **Step 3: Install.** `npm install @bsv/expo-wallet-toolbox@0.28.0 --save-exact && npm install @bsv/message-box-client@^2.8.0`. Check `npm ls @bsv/message-box-client`: one version, `2.8.0` or newer, with no nested older copy under the toolbox.
- [ ] **Step 4: Run** `npm run typecheck && npm test` (the whole suite, not a subset). Expected: all PASS. If `toolboxRestyle.test.ts` or `design.test.ts` fails, stop and report the failing line.
- [ ] **Step 5: Commit** `build: toolbox 0.28.0 and message-box-client 2.8.0 for the paymail sender label`.

```bash
git add package.json package-lock.json scripts/check-toolbox-version.cjs __tests__/toolboxVersion.test.ts
git commit -m "build: toolbox 0.28.0 and message-box-client 2.8.0 for the paymail sender label"
```

### Task 10: Real-money check (spec "Order of work", step 4)

No code. Do it by hand with small amounts. It needs plan 1 deployed and a build from this branch. Save any build files to `/Volumes/External/eas-builds`.

- [ ] **Step 1: Our wallet to HandCash.** In Send, type `deggen@handcash.io`. Expected: a "Checking this address…" line, then one row. Send 1,000 sats. Expected: the done screen; HandCash shows the payment at once; Activity shows the row titled `deggen@handcash.io` with `Sent`; the `Send` screen shows no tokens and a disabled Available line.
- [ ] **Step 2: A domain that cannot receive.** Type an address at a domain with no paymail (for example `a@example.com`). Expected: the "can't receive" line, no row, nothing spent.
- [ ] **Step 3: Offline.** Switch to flight mode and type `deggen@handcash.io` again. Expected: the "Couldn't reach this address" line. After the network returns, `Try again` finds the row.
- [ ] **Step 4: The receiver refuses.** Use a domain that you control. It serves a paymail capability document over HTTPS, and its BEEF endpoint answers `503`. Keep the small server script in `$PANE_SCRATCH_DIR`, not in the repo. The resolver refuses non-public hosts, so `localhost` does not work: use a tunnel. Send 1,000 sats to an address at that domain. Expected: the screen says `Not sent`, the money is unlocked (the balance is the same as before), and Activity has no row for it.
- [ ] **Step 5: The app stops between the mint and the post.** Make the same server hold the BEEF post for 60 seconds. Send 1,000 sats, then kill the app during the wait. Reopen it. Expected: Activity shows the row as unsent, with `Retry sending` and `Cancel payment`. Press `Cancel payment` while the server still holds the post. Expected: the network does not know the transaction, so the row goes and the money is unlocked. Repeat once and press `Retry sending` after the server answers `200`. Expected: the row is sent. If the check cannot be run, say so in the Self-Review, so that the gap stays on record.
- [ ] **Step 6: HandCash to our handle.** From HandCash, pay `<handle>@bitcoinsv.com` 1,000 sats. Expected: the payment arrives; Activity shows `Payment received`. With Tasks 7 to 9 done, the subtitle reads `Says it’s from <their address>` and the detail screen has a `Sender says` row. Without them, the row shows the abbreviated key and nothing else. There is no "Add to contacts" action for it either way.

---

## Self-Review

**Spec coverage.**
- Part 3, `SendTarget` kind: Task 3. Routing by classification (`peerpay` today's path, `legacy` target, `unsupported` inline error, `failed` retry): Tasks 4 and 5. `useSendPayment` through `sendViaPaymail`, no live attempt, no message-box prompt: Task 3. Key check skipped and no verified badge: Task 5 (tests). Tokens disabled: Tasks 3 and 5, with the coin button also off for a paymail target. Send all off (plan 2 hand-off): Task 5. Result mapping by `kind`, with unknown codes and plain errors: Tasks 2 and 3. Retry and cancel of an unsent row (spec part 2): Task 6A.
- Part 3, contacts "as today": not met. The Decisions section says why (a contact needs an identity key). The owner decided on 2026-11-24 that it is not in this plan.
- Part 5, label: Tasks 6, 7 and 8, with the fallback to the abbreviated key. A token never carries `sender`: Task 7 keeps the existing rule and its test. The `anyone` key is not a counterparty: Task 6 tests.
- Plan 2 hand-offs (exact pin 0.27.0, `MIN`, no patch, result mapping, send-all): Tasks 1, 2, 3 and 5.
- Order of work steps 3 and 4: Tasks 1 to 6 and Task 10.
- Not in this plan: the toolbox rail, MessageBox routes, infra (plans 1 and 2).

**Step scan.** Test steps name each case and assertion. Code steps give the file, the signature and the pinned copy. Component bodies (`WhoStep` rows, the hook) are left to the implementer. The exact copy is fixed in Task 2 and the rules in Tasks 4 to 6 fix every ordering that tests alone do not.

**Type consistency.** `SendTarget` paymail kind (Task 3) is used in Task 5. `PaymailCheck` and `usePaymailCheck` (Task 4) are used in Task 5. `parsePaymailInput`, `paymailFailureOutcome`, `classificationCopy`, the two notes (Task 2) are used in Tasks 3, 4, 5 and 6. `usePaymailTools` (Task 3) is used in Task 4. `paymailFromLabels` and `ActivityItem.paymail` (Task 6) are used in the detail screen. `isPaymailAddress` (Task 2) is used by `parsePaymailInput` and by `paymailFromLabels` (Task 6). `findUnsentPaymailEntry`, `cancelPaymailRow` and `retryPaymailRow` (Task 6A) are used in the detail screen. `incomingPaymailLabel` (Task 8) equals plan 2's `paymailAddressLabel`, and a test pins that. The `sendViaPaymail` and `PaymailSendError` shapes match plan 2 Task 6.

**Review Focus.** Line 1 in Task 4, line 2 in Tasks 4 and 5, line 3 in Tasks 2, 3 and 5, line 4 in Task 5, line 5 in Tasks 6 and 8, line 6 in Task 6A.

**Red steps.** Some new tests pass on today's code (Tasks 5 and 6 mark them as characterization tests). They guard behaviour that must not change. Only the new-module and new-field cases fail first.

**Proportion.** Plan 2's executor sees a long spec section for each of its tasks. This plan holds the spec's two app parts and one cross-repo part. Code blocks are signatures only.

**Open points for the owner.** The owner has decided contacts for a legacy paymail (not in this plan) and the HandCash label (in this plan). (1) The `message-box-client` and toolbox releases are outside this repo and need a person to push and tag. (2) Plan 2 Task 6 must wrap every throw after `savePaymailOutboxEntry` as `maybe_sent`. Task 1 checks the released code.
