# Paid handle lifecycle: verification, lapse, and the changed-key warning

Date: 2026-11-11. Status: approved 2026-11-11.

## Intent

A custom handle (`@r`) is a store subscription. Three things must be true before the wallet sells one:

1. Only a person with a verified, active subscription can register a paid handle.
2. When the subscription ends, the owner gets notice, time to renew, and a known handle to fall back to.
3. When a handle moves to a different key, a person who knows the old owner is warned before money moves.

"Rosa" is the owner of `@r` in this document. "The friend" has Rosa as a saved contact.

## Repositories

| Short name | Path | Role |
|---|---|---|
| Registry | `/Users/personal/git/go/go-message-box-server` | Handle registry, store verification, sweep, push |
| Toolbox | `node_modules/@bsv/expo-wallet-toolbox` in the wallet repo | Registration journal, registry client, key pin |
| Wallet | `/Users/personal/git/ts/bitcoin-sv-wallet` | Screens, contacts, send flow |

Toolbox changes are made as `patch-package` hunks in `patches/@bsv+expo-wallet-toolbox+0.24.3.patch`, the same way the purchase envelope already is. Moving the hunks upstream is a later task.

## What exists today

- Registry branch `feat/store-receipt-verification` (10 commits ahead of `main`, not merged) verifies App Store and Play purchases, binds one subscription to one handle and key, and releases a lapsed handle 14 days after the paid period ends (`HANDLE_GRACE_DAYS`). Handles and subscriptions exist on the Mongo backend only.
- A lapse release has no hold. The previous owner has no priority.
- One identity key holds one handle (unique index). A handle change is a release, then a claim.
- The registry sends push messages only when a message arrives. It has no push of its own.
- The toolbox patch sends `{certificate, purchase}`. If the server answers 400 `ERR_INVALID_CERTIFICATE`, it sends the bare certificate again.
- The toolbox pins the first key seen for a paymail, per device. A later certificate with a different key is dropped with no signal.
- A contact row is unique per identity key and has a `cachedHandle` (a paymail). Payments go to the key. Nothing in the wallet refreshes `cachedHandle`.
- A handle of one character can be claimed, but cannot be found: the registry search and the toolbox both refuse a query shorter than 2 characters.
- The checkout terms promise "this wallet becomes @<fallback>" after a lapse. No code does this.

## Goals

- G1. A paid handle cannot be registered without a subscription that the store confirms.
- G2. A handle of any valid length, from 1 character, resolves by its exact address.
- G3. Rosa gets a notification when the paid period ends without renewal, and a notification when the handle is released.
- G4. For 14 days after the paid period ends, `@r` stays Rosa's.
- G5. At release, Rosa's wallet holds the generated handle that was reserved for her, with no action from her phone.
- G6. For 14 more days, only Rosa can buy `@r`. After that, any person can.
- G7. When a saved contact's handle resolves to a different key, the friend sees a warning before the payment, with Cancel as the first action.

## Non-goals

- Moving a handle from one wallet to another.
- A redirect from a released handle to the fallback handle. A payment to a held handle finds nobody.
- A background check of all contacts.
- Protection for a payer who never saw the old owner, beyond the 14-day hold.
- SQL backend support for handles.
- A toolbox release. The patch is the delivery.

## Anti-goals

- A paid handle that registers free, on any path.
- A warning that appears because the network failed. A failed lookup never blocks or warns.
- A warning that delays a payment by more than a short, fixed time.
- A silent change of the key behind a saved contact.

## Timeline

Day 0 is the moment the paid period ends (`ExpiresAt`) and the store did not renew.

| Time | `@r` | Rosa | Other people |
|---|---|---|---|
| Day 0 | Rosa's | Notification 1 | `@r` pays Rosa |
| Day 0–14 | Rosa's | Renews in the store and keeps it | No change |
| Day 11 | Rosa's | Reminder (my call) | — |
| Day 14 | Released, held | Notification 2. Wallet is now `@<fallback>` | Friends get the warning only after a new key takes `@r` |
| Day 14–28 | Held for Rosa's key | Can buy `@r` back | `@r` finds nobody. Not for sale |
| Day 28 | For sale | — | Any person can buy it |

Both periods are settings: `HANDLE_GRACE_DAYS` (exists, 14) and `HANDLE_LAPSE_HOLD_DAYS` (new, 14).

**The clock and the store's own grace period.** The rule of the branch stays as it is:

- The 14 days count from `ExpiresAt`, in every state. `releaseAt` in the status route and in the notifications is `ExpiresAt` + grace.
- While the store reports its own billing grace period (state `grace`), the handle is kept, even past `releaseAt`. When that state ends later than `releaseAt`, the handle goes on the next sweep.
- `started` fires when `ExpiresAt` is past and the state is not `active`. This includes `grace`, with the reason `billing`.
- A refund or a revoke (`revoked`) gets the same 14 days from the revocation date, as the branch does today. (My call.)

---

## Phase 1: the gate

Phase 1 can ship alone. It makes G1 and G2 true.

### Registry

- Merge `feat/store-receipt-verification` to `main` through a pull request.
- Exact lookup of a short handle: `GET /api/handle/{query}` accepts a query of 1 character. For a query shorter than 2 characters it returns the exact handle only, with no prefix or substring matches.

### Toolbox patch

- `routeFor` accepts a 1-character local part when the address is complete (`r@domain`).
- Remove the re-send of the bare certificate on `ERR_INVALID_CERTIFICATE`. The server is deployed before the app, so the fallback only opens a free path against an old server. (My call.)

### Wallet

- `useFirstWallet.ts`: clear `pendingHandlePurchase` on `refused`, as `useProfileHandle.ts` does.
- Correct the comments that say the registry does not verify purchases (`useHandleStore.ts`, `prefs.ts`).
- A bare `@r` typed in Send or Add contact resolves as `r@<domain>`.

### Operator steps (not code; the owner of the deployment does these)

1. Deploy the merged registry with `STORAGE_BACKEND=mongo`, `PAYMAIL_DOMAIN`, `HANDLE_PURCHASES_REQUIRED=true`.
2. Set the App Store keys (`APPLE_*`) and Play keys (`GOOGLE_*`). Add `Sandbox` to `APPLE_ENVIRONMENTS` for TestFlight and App Review.
3. Set the App Store Server Notifications URL (version 2, production and sandbox) and the Play real-time notification topic with a push subscription to the registry.
4. Create the 14 App Store products and the 7 Play products with two base plans each (`src/handles/store.ts`).

The builder does not change `eas.json`. Open question for the operator: `eas.json` points development builds (`deggen.com`) and production builds (`bitcoinsv.com`) at one URL. One registry process serves one `PAYMAIL_DOMAIN`.

---

## Phase 2: the lapse (Rosa)

### The reserve

The registry cannot sign for Rosa. Her wallet signs a second certificate at purchase, for a generated handle, and the registry keeps it until it is needed.

**Wire format.** `PUT /api/handle` accepts a third member:

```json
{ "certificate": { }, "purchase": { }, "fallback": { } }
```

`fallback` is a normal profile certificate. Rules:

- Same subject key as `certificate`.
- Its handle passes `handles.IsGenerated`.
- Its `issuedAt` is later than the `issuedAt` of `certificate`, and later than the stored `issuedAt` of the fallback handle's row if a row exists.
- It is accepted only with a paid claim. On a free claim, an update or a release it is ignored.

**Storage.** The reserve is a state of the fallback handle's own row: no `identityKey`, plus `reservedFor` (the key), `reserveCertificate`, `reserveSerialNumber`, `reserveIssuedAt`. The row holds its skeleton, so the unique skeleton index keeps other people out.

- A key has at most one reserve. A new reserve for the same key replaces the old one and frees the old row.
- A reserved row is claimable only by `reservedFor`. For other keys, a claim answers `ERR_HANDLE_TAKEN` and availability answers `taken`.
- Lookup and search do not return a reserved row. It resolves to nobody.
- If `reservedFor` claims the reserved handle directly, the claim succeeds and the reserve ends.
- An owner release of the paid handle, or a change to a free handle, ends the reserve.

**Order and undo.** The handler reserves first, then claims. If the reserve fails because the handle is taken or too similar, the answer is 409 `ERR_FALLBACK_UNAVAILABLE` and nothing is claimed. If the claim fails after the reserve, the handler ends the reserve, and the fallback handle is claimable by any person again.

**No reserve sent.** The claim succeeds without one. At release the key has no handle, and the wallet registers a new generated handle when it next opens (see "Wallet").

**Which handle is the fallback.**

- Rosa holds a generated handle and changes to a paid one: the fallback is the handle she holds. The journal is release, then claim with purchase and fallback. The fallback certificate is stamped after the release tombstone.
- Rosa buys at wallet creation: the fallback is the generated handle the checkout shows.
- Rosa changes from one paid handle to another: the wallet sends the same fallback handle again with a newer certificate.

### Release, activation and hold

In `releaseLapsed`, after the paid handle is released:

1. The release sets `CooldownUntil = now + hold` and keeps `ReleasedBy = "subscription-lapsed"`.
2. The registry activates the reserve: the fallback row gets `identityKey` and `certificate` from the reserve fields, and the reserve fields are cleared.

- Activation is retried on each sweep until it is done or the key holds another handle. A crash between step 1 and step 2 must not lose it.
- `cooldownExempt` also lets the previous key back in after a `subscription-lapsed` release. A purchase is still required.
- Buy-back is a normal handle change from the fallback handle to `@r`: a release of the fallback handle, then a claim of `@r` with a purchase and a new fallback certificate. The reserve rule lets `reservedFor` reserve a row that it released itself, inside that row's cooldown.
- The purchase for a buy-back can be the old subscription, if the store collected a late payment and it is active again. It is already bound to `@r` and Rosa's key, so the existing bind rule accepts it.

**When the hold and the activation apply.** Only when the sweep really released a handle that the subscription's key held. The existing checks in `releaseLapsed` decide that.

- Rosa changed from paid `@r` to paid `@s` earlier, and the old subscription lapses: `@r` is no longer hers, so nothing is released, no hold starts, no reserve is activated and no notification is sent. The reserve stays for `@s`.
- Another subscription of the same key still pays for the handle: nothing is released.
- A change of tier in the store (`wrong_tier`) that ends in a release gets the hold and the activation like any lapse.
- If the key holds a handle at activation time, the registry skips the activation and keeps the reserve.

### Notifications

The registry sends them. Triggers are evaluated in the sweep and after each store refresh.

| Stage | When | Sent once per |
|---|---|---|
| `started` | `ExpiresAt` is past, the subscription is not active, the handle is still held | subscription and `ExpiresAt` |
| `reminder` | 3 days before the release (my call) | subscription and `ExpiresAt` |
| `released` | the handle was released by the sweep | release |

- The subscription row records which stages were sent. A renewal clears the record.
- The subscription row records the reason while it is still known: `billing` when the state is `grace` or `on_hold`, `canceled` when the state is `canceled`. The state `expired` alone does not say which.
- The sweep needs a query for subscriptions whose `ExpiresAt` is past, not only those past the grace period.
- No new sweep interval is needed, but both periods must accept a duration shorter than a day for sandbox tests, where a month is 5 minutes. New optional settings `HANDLE_GRACE` and `HANDLE_LAPSE_HOLD` take a Go duration and win over the day settings. (My call.)

**Payload.** An FCM message with a `notification` block, so the system shows it when the app is closed, and a data block:

```json
{ "type": "handle_lapse", "stage": "started", "handle": "r", "releaseAt": "<RFC 3339>", "fallback": "ableotter07", "reason": "billing", "recipient": "<identity key>" }
```

Texts (wallet and server use the same sense; exact words are the builder's):

- `started`, billing: "@r needs a payment. Update your payment details in <store> by <date> to keep it."
- `started`, canceled: "@r is yours until <date>. Renew in <store> to keep it."
- `reminder`: "@r is released on <date>."
- `released`: "@r was released. This wallet is now @ableotter07. You can buy @r back until <date>."

### Status for the wallet

A push can be missed, so the wallet also asks. New route, behind the registry's existing BRC-31 auth, for the caller's own key (my call: authenticated, because it shows subscription dates):

The route sits with the authenticated routes, next to `/registerDevice` (`GET /handleStatus`). The wallet calls it from app code with the SDK's authenticated fetch, as the device registration does. It is not part of the toolbox registry client, which sends no credentials.

`GET /handleStatus` answers

```json
{ "handle": "r", "paid": true,
  "subscription": { "state": "grace", "expiresAt": "…", "releaseAt": "…", "reason": "billing", "store": "app-store" },
  "fallback": "ableotter07",
  "lapsed": { "handle": "r", "releasedAt": "…", "heldUntil": "…" } }
```

`subscription` is absent for a free handle. `lapsed` is present from the release until the hold ends.

### Toolbox patch

- `putCertificate(cert, purchase?, fallback?)` sends the third member.
- `registerHandle` and `changeHandle` take `fallbackHandle?`. They sign the fallback certificate after the claim certificate and put it on the claim step of the journal, so a retry sends the same bytes.
- `ERR_FALLBACK_UNAVAILABLE` is a rejection like any other. The wallet picks a new generated handle and tries again, at most 3 times.

### Wallet (my calls, except the two notifications)

- **The registry is the source of truth for the wallet's handle.** The toolbox keeps no certificate after a registration; it keeps the handle name in key-value storage (`HANDLE_KV_KEY`) and a journal only while a write is unfinished. The wallet already corrects `HANDLE_KV_KEY` from a reverse lookup of its own key on the Profile screen. That correction moves into the status hook, so it also runs on Home. No toolbox change is needed for it. A journal entry for `@r` that is still open after the release is refused by the registry and cleared by the existing journal code.
- The fallback handle is stored per wallet in the wallet's key-value storage.
- A `useHandleStatus` hook reads the status on Home, on Settings → Handles, and when a `handle_lapse` push arrives.
- **Home:** a card while the handle is in its 14 days: the handle, the date, and a button to the store's subscription page (`MANAGE_URL`).
- **Settings → Handles:** the real state in place of the fixed "Free" pill: Free, Paid with the renewal date, Ends on a date, Payment problem.
- **After release:** the wallet shows the fallback handle everywhere, and tells Rosa once: what happened, her handle now, and the date until which she can buy `@r` back, with a button to do so.
- **No handle after release** (no reserve existed): the wallet registers a new generated handle, then shows the same message.
- **Push:** `data.type === "handle_lapse"` in the foreground refreshes the status and shows a toast. A tap opens Settings → Handles. The push simulator gets the three stages.
- **Checkout terms** state the real rule: 14 days to renew, then the handle is released and this wallet becomes `@<fallback>`; 14 more days in which only you can buy it back; then any person can.
- **Subscription active, no handle.** A store can collect a late payment after the handle is gone. The wallet then says that the subscription pays for no handle, and offers to claim the handle again if it is still held, or to open the store's subscription page.

---

## Phase 3: the changed-key warning (the friend)

### Toolbox patch

The pin must report a mismatch.

- New client method `resolveHandle(paymail)`. It answers `found` (key matches the pin, or first sight), `changed` (a valid certificate under a different key, with the profile and the pinned key), `none`, or `failed`.
- New client method `acceptKey(paymail, identityKey)`. It replaces the pin.
- `search` keeps its present behaviour for partial queries. For a complete address, a mismatch row is returned with a `changedFrom` key, not dropped.

### The check

Input: a contact with a `cachedHandle`, or a typed complete handle.

1. Resolve the handle to a key (`resolveHandle`).
2. Compare with the contact's stored key. The contact is the reference, not the device pin, so the check also works on a new phone.

| Result | What happens |
|---|---|
| Same key | Nothing |
| Lookup failed or timed out | Nothing. The payment goes to the stored key |
| Handle resolves to nobody | No warning. The wallet asks the registry for the stored key's handle. If it has one, the contact's label is updated to it |
| Different key | The warning |

The "resolves to nobody" row is how a friend's contact learns of Rosa's lapse: the label changes to her fallback handle the next time the friend opens the contact or pays her. There is no other refresh, and none is needed for a correct payment, because the payment goes to the key.

A typed handle with no saved contact uses the device pin as the reference. A mismatch shows the warning in its two-button form, without the contact update.

**Where.** One place: between the choice of a recipient and the Send confirm step, for all entry points. The contact detail screen also runs it on open and shows a notice.

**Time.** The check starts when the recipient is chosen. The Send button waits at most 3 seconds for it. After that the result counts as failed.

### The warning

A bottom sheet, modelled on `RemoveWalletSheet` and the notice in `HandleSheet`. It tells the friend to confirm the change with Rosa before a payment.

Before the sheet opens, the wallet asks the registry which handle Rosa's stored key holds now (`lookupProfile`).

| Form | Condition | Actions, in order |
|---|---|---|
| A | Rosa's key holds another handle | Cancel payment · Pay Rosa at `@<her handle>` · Use the new key and update contact |
| B | Rosa's key holds no handle, or the lookup failed | Cancel payment · Use the new key and update contact |

Form A says "Rosa now goes by `@ableotter07`".

- **Cancel payment** changes nothing. The warning shows again on the next attempt.
- **Pay Rosa at her handle** keeps the stored key, updates the contact's `cachedHandle` to her new handle, and continues to the confirm step.
- **Use the new key and update contact** accepts the new key (`acceptKey`), and continues to the confirm step with the new key. Contacts are unique per key and no method changes a key, so "update" is: a contact row for the new key with the same name, handle and favourite flag, and the old row is removed with the existing soft remove. Past payments stay in Activity under the old key.
- After an accept there is no more warning for that handle, until the key changes again.

The order in form A puts the payment to Rosa before the new key. The owner asked for Cancel first and the new key second, before the third action existed. (My call; easy to swap.)

---

## Tests

- **Registry:** the shared store suite (`storagetest`) and the fake store get the reserve, activation, the lapse hold and the extended exemption. Handler tests cover the envelope, `ERR_FALLBACK_UNAVAILABLE`, undo, the three notification stages with a fake push sender, the status route, and 1-character lookup. Sweep tests use the fake clock.
- **Toolbox patch:** tests live in the wallet's `__tests__` (`handlePurchaseRegistry`, `handleChange`), as today.
- **Wallet:** unit tests for the check (all rows of the table), the contact update, the status hook, and the push routing. `npm test` and `npm run typecheck` pass.
- **On devices:** a section in `TESTING.md` for store sandbox tests, with short `HANDLE_GRACE` and `HANDLE_LAPSE_HOLD` values. This is the last task.

## Left to the builder

- Field and function names not given above.
- The Mongo index for a reserve, and the exact conditional writes.
- The exact texts and layout of the card, the sheet and the notices, in the app's existing style.
- How the fake push sender is injected in registry tests.

## Order

1. Phase 1 (gate). 2. Phase 2 (lapse). 3. Phase 3 (warning).

Phase 1 is needed before the first sale. No subscription can end sooner than one paid period after the first sale, so phases 2 and 3 have that long, but they are built now.
