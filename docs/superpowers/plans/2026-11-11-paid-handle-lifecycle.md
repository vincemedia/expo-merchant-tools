# Paid Handle Lifecycle Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A paid handle registers only with a verified subscription, lapses with notice, a reserved fallback handle and a 14-day hold, and a changed key behind a saved contact warns the payer.

**Architecture:** Two tracks that share only a wire contract. The registry track (Go) adds short lookup, the reserve, the hold, lapse notifications and a status route. The wallet track (TypeScript) changes the toolbox through `patch-package`, then the wallet code that uses each change. Each track is sequential with one writer. Wallet tests mock the registry from the contract below.

**Tech Stack:** Go 1.x, MongoDB store, FCM; Expo SDK 57, React Native, Jest, `patch-package`, `expo-iap`.

**Spec:** `docs/superpowers/specs/2026-11-11-paid-handle-lifecycle-design.md` (wallet repo). Read it with this plan. Where the plan is silent, the spec decides.

## Global Constraints

- Registry repo: `/Users/personal/git/go/go-message-box-server`, branch `feat/paid-handle-lifecycle` (stacked on `feat/store-receipt-verification`). Wallet repo: `/Users/personal/git/ts/bitcoin-sv-wallet`, branch `feat/paid-handle-lifecycle` (from `main`).
- Commit after each task on the feature branch. Never push. Never open a pull request. Never switch branch. Commit messages are Conventional Commits and end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Do not change `eas.json`. Do not add dependencies. No SQL backend support for handles.
- Baselines are green: registry `go test ./...`; wallet `npm test` (41 suites, 351 tests) and `npm run typecheck`. A task is done only when its track's commands pass.
- No Mongo test server is available (`MONGO_TEST_URI` unset). Mongo code must compile and follow the shared `storagetest` suite; state in the report that the Mongo suites did not run.
- Toolbox changes: edit the TypeScript files under `node_modules/@bsv/expo-wallet-toolbox/`, then run `npx patch-package @bsv/expo-wallet-toolbox`. Commit only `patches/@bsv+expo-wallet-toolbox+0.24.3.patch`. Do not run `npm install` or `npm ci`.
- Follow the existing style of each file. Wallet copy uses the app's existing plain tone; exact words are the builder's unless given here.

**Wire contract (verbatim; both tracks build to it):**

1. `GET /api/handle/{query}`: a query shorter than 2 characters returns the exact handle only.
2. `PUT /api/handle` body: `{ "certificate": { }, "purchase": { }, "fallback": { } }`. `fallback` is optional.
3. Fallback taken or too similar: HTTP 409, code `ERR_FALLBACK_UNAVAILABLE`, nothing claimed.
4. `GET {prefix}/handleStatus` (authenticated, next to `/registerDevice`):
   ```json
   { "handle": "r", "paid": true,
     "subscription": { "state": "grace", "expiresAt": "…", "releaseAt": "…", "reason": "billing", "store": "app-store" },
     "fallback": "ableotter07",
     "lapsed": { "handle": "r", "releasedAt": "…", "heldUntil": "…" } }
   ```
   `subscription` is absent for a free handle. `lapsed` is present from the release until the hold ends. `handle` is `null` when the key holds none. Times are RFC 3339. `reason` is `billing` or `canceled`.
5. FCM data block: `{ "type": "handle_lapse", "stage": "started" | "reminder" | "released", "handle": "r", "releaseAt": "<RFC 3339>", "fallback": "ableotter07", "reason": "billing", "recipient": "<identity key>" }`. For `released`, `releaseAt` carries the end of the hold.

## Review Focus

1. A paid handle registers free: `fallback` on a free claim is ignored (R4); no bare certificate goes out after `ERR_INVALID_CERTIFICATE` (W2); the previous key inside the hold still needs a purchase (R5); another key cannot claim a reserved row (R3).
2. A crash between release and activation: the next sweep completes the activation (R5).
3. A lookup that fails or passes 3 seconds shows no warning and pays the stored key (W9).
4. A renewal clears the sent-markers, so the next lapse notifies again (R6).
5. The old subscription of a key that moved from paid `@r` to paid `@s` lapses: no release, no hold, no activation, no notification (R5, R6).

---

## Track R: registry (Go)

Test command for every task: `go test ./...` and `go vet ./...`. The fake stores in `pkg/handlers/fakestore_*_test.go` and the shared suite in `pkg/storage/storagetest` must get every new store method.

### Task R1: Exact lookup of a 1-character handle

**Files:** Modify `pkg/handlers/lookup.go` (`searchMinLength`, `normaliseQuery`, `search`). Test `pkg/handlers/lookup_test.go`.

- [ ] Test `TestSearchHandles_OneCharExactOnly`: with handles `r`, `rosa`, `ar` registered, `GET /api/handle/r` returns exactly one certificate, the one for `r`; `GET /api/handle/x` returns an empty list with status 200; a 2-character query keeps its present behaviour.
- [ ] Implement: a normalised query of 1 character runs only the exact match tier. An empty query stays rejected.
- [ ] Run tests. Commit `feat(lookup): resolve one-character handles by exact match`.

### Task R2: Duration settings and the hold setting

**Files:** Modify `pkg/config/config.go`, `pkg/handlers/purchases.go` (`PurchaseConfig`), `cmd/server/purchases.go`, the env example or README section that lists `HANDLE_GRACE_DAYS`. Test `pkg/config/*_test.go`.

**Produces:** `PurchaseConfig.Grace time.Duration` (existing field, keep its name if different) and new `PurchaseConfig.LapseHold time.Duration`.

- [ ] Tests: `HANDLE_LAPSE_HOLD_DAYS` defaults to 14 days and is capped like `HANDLE_GRACE_DAYS`; `HANDLE_GRACE=5m` wins over `HANDLE_GRACE_DAYS=14`; `HANDLE_LAPSE_HOLD=10m` wins over `HANDLE_LAPSE_HOLD_DAYS`; an invalid or negative duration is a config error that names the variable.
- [ ] Implement, wire both values into `EnablePurchases`. Document the four variables.
- [ ] Run tests. Commit `feat(config): lapse hold and sub-day grace settings`.

### Task R3: Reserve storage, hold on release, extended exemption

**Files:** Modify `pkg/storage/handles.go`, `pkg/storage/errors.go`, `pkg/storage/mongostore/handles.go`, `pkg/storage/storagetest/*` (handle suite), `pkg/handlers/fakestore_handles_test.go`, `pkg/storage/handles_test.go`.

**Produces:**

```go
// HandleRecord gains:
ReservedFor         *string
ReserveCertificate  *string
ReserveSerialNumber string
ReserveIssuedAt     *time.Time
func (r *HandleRecord) Reserved() bool

type HandleReserve struct {
    Handle, Skeleton, IdentityKey, Certificate, SerialNumber string
    IssuedAt, Now time.Time
}

// HandleStore gains:
ReserveHandle(ctx context.Context, r HandleReserve) error
EndReserve(ctx context.Context, identityKey string) error            // no reserve is not an error
ActivateReserve(ctx context.Context, identityKey string, now time.Time) (*HandleRecord, error)
// HandleReader gains:
GetReserve(ctx context.Context, identityKey string) (*HandleRecord, error)          // (nil, nil) when none
GetLapsedHandle(ctx context.Context, lastIdentityKey string, now time.Time) (*HandleRecord, error)
```

`HandleRelease` gains `CooldownUntil *time.Time`; when set it replaces the computed cooldown. `ErrFallbackUnavailable` is new. `ActivateReserve` returns `(nil, nil)` when the key has no reserve and `ErrIdentityHasHandle` (use the existing error for "key already holds a handle") when the key holds one; in that case the reserve is kept.

Rules (spec "The reserve", "Release, activation and hold"):

- `ReserveHandle` fails with `ErrFallbackUnavailable` when the handle or its skeleton belongs to another key, is reserved for another key, or is in a cooldown that does not exempt this key. A row that `IdentityKey` released itself is reservable inside its cooldown. `IssuedAt` must be later than the row's stored `IssuedAt`.
- One reserve per key: a new reserve frees the old reserved row (it becomes claimable by any person, with no cooldown).
- A reserved row has no `IdentityKey`. `ClaimHandle` by another key answers the existing "taken" result. `ClaimHandle` by `ReservedFor` succeeds and clears the reserve fields. `FindHandles`, `GetHandleByIdentityKey` never return a reserved row as a match.
- `cooldownExempt` also returns true for `LastIdentityKey == identityKey` when `ReleasedBy == "subscription-lapsed"`.
- `GetLapsedHandle` returns the row with `LastIdentityKey == key`, no `IdentityKey`, `ReleasedBy == "subscription-lapsed"` and `CooldownUntil` after `now`.
- Mongo: a partial unique index on `reservedFor`; conditional writes in the style of the existing claim.

- [ ] Add suite cases (run by the fake store and by Mongo): `ReserveThenActivate`, `ReserveReplacesOldReserve`, `ReservedRowTakenForOtherKey`, `ReservedForClaimsDirectly`, `ReserveOwnReleasedRowInsideCooldown`, `ReserveTakenIsFallbackUnavailable`, `ActivateSkippedWhenKeyHoldsHandle` (reserve kept), `ActivateTwiceIsNoop`, `LapsedReleaseHoldsForPreviousKeyOnly` (other key refused until `CooldownUntil`, previous key allowed), `ReservedRowNotFound` (lookup and search).
- [ ] Implement in the fake store, then Mongo. Run `go test ./...`.
- [ ] Commit `feat(storage): fallback reserve and lapse hold for handles`.

### Task R4: The envelope, the reserve at claim, undo

**Files:** Modify `pkg/handlers/purchases.go` (`splitPutBody`), `pkg/handlers/lookup.go` (`PutHandle`, `unavailableReason`, `writeStoreError`), `pkg/handlers/response_types.go`, `docs/` swagger if generated by hand. Test `pkg/handlers/purchases_test.go`.

**Consumes:** R3. **Produces:** `splitPutBody(body []byte) (cert []byte, p *purchases.Purchase, fallback []byte)`.

- [ ] Tests:
  - `TestPutHandle_PaidClaimWithFallback_Reserves`: 200, `GetReserve(key)` is the fallback handle.
  - `TestPutHandle_FallbackTaken_409`: code `ERR_FALLBACK_UNAVAILABLE`, the paid handle is not claimed, no subscription is bound.
  - `TestPutHandle_ClaimFailsAfterReserve_UndoesReserve`: the fallback handle is claimable by another key afterwards.
  - `TestPutHandle_FallbackOnFreeClaim_Ignored`: free claim succeeds, no reserve exists.
  - `TestPutHandle_FallbackRules`: different subject key, a handle that fails `handles.IsGenerated`, `issuedAt` not later than the claim certificate → 400 `ERR_INVALID_CERTIFICATE`, nothing claimed.
  - `TestPutHandle_OwnerReleaseOfPaidHandle_EndsReserve` and `TestPutHandle_ChangeToFreeHandle_EndsReserve`.
  - `TestHandleAvailable_ReservedRow_Taken`.
  - `TestPutHandle_PaidClaimWithoutFallback_Succeeds`.
- [ ] Implement: verify the fallback certificate with the same verifier as the claim certificate; order is purchase check, reserve, claim; undo on claim failure.
- [ ] Run tests. Commit `feat(handles): reserve a fallback handle with a paid claim`.

### Task R5: Release with hold and activation

**Files:** Modify `pkg/handlers/purchases.go` (`releaseLapsed`, `SweepLapsedSubscriptions`, `requirePurchase` if the buy-back path needs it). Test `pkg/handlers/purchases_test.go`.

**Consumes:** R2 (`LapseHold`), R3.

- [ ] Tests (fake clock):
  - `TestSweep_Lapse_ReleasesHoldsAndActivates`: after grace, `@r` is released with `ReleasedBy = "subscription-lapsed"` and `CooldownUntil = now + LapseHold`; the key now holds the fallback handle; lookup of the fallback handle returns the reserve certificate.
  - `TestSweep_CrashBetweenReleaseAndActivation_Retried`: make `ActivateReserve` fail once; the subscription is not marked released; the next sweep activates and marks it.
  - `TestSweep_KeyMovedToOtherPaidHandle_NoHoldNoActivation`: old subscription for `@r`, key holds `@s`; nothing is released, the reserve stays, `@s` stays.
  - `TestHold_OtherKeyRefused_PreviousKeyNeedsPurchase`: inside the hold another key with a valid purchase gets the cooldown refusal; the previous key without a purchase gets `ERR_PURCHASE_REQUIRED`; the previous key with a purchase and a new fallback (after it released the fallback handle) succeeds.
  - `TestBuyBack_OldSubscriptionActiveAgain_Accepted`.
  - `TestSweep_NoReserve_KeyHoldsNothing`: release succeeds, activation is a no-op.
  - `TestSweep_StoreGraceState_KeepsHandlePastReleaseAt`.
- [ ] Implement: `MarkSubscriptionReleased` only after the activation is done or skipped; a re-run for a row whose handle is already released for this key continues at the activation.
- [ ] Run tests. Commit `feat(purchases): hold a lapsed handle and activate the fallback`.

### Task R6: Lapse notifications

**Files:** Modify `pkg/storage/subscriptions.go` (+ Mongo, fake, suite), `pkg/handlers/purchases.go`; create `pkg/handlers/lapse_notify.go`; modify `cmd/server/purchases.go` or `main.go` (inject the FCM sender), `internal/firebase/send_fmc_notification.go` only if `FCMPayload` cannot carry a notification block plus the data block. Test `pkg/handlers/lapse_notify_test.go`.

**Produces:**

```go
type LapseNotice struct {
    Stage     string    // "started" | "reminder" | "released"
    Handle    string
    ReleaseAt time.Time // for "released": end of the hold
    Fallback  string    // "" when none
    Reason    string    // "billing" | "canceled"
}
type LapseNotifier interface {
    NotifyLapse(ctx context.Context, recipient string, n LapseNotice) error
}
func (s *Server) SetLapseNotifier(n LapseNotifier)
// Subscription gains: LapseReason string; LapseNotified []string; LapseNotifiedFor time.Time (the ExpiresAt the markers belong to)
// SubscriptionStore gains:
MarkLapseNotified(ctx context.Context, id, stage string, expiresAt time.Time) error
SetLapseReason(ctx context.Context, id, reason string) error
ListExpiredSubscriptions(ctx context.Context, before time.Time, limit int) ([]Subscription, error) // ExpiresAt < before, no ReleasedAt
```

- [ ] Tests with a recording notifier:
  - `started` fires once when `ExpiresAt` is past, the state is not `active` and the handle is held; a second sweep sends nothing.
  - Reason: `billing` for `grace`/`on_hold`, `canceled` for `canceled`; a later `expired` state keeps the recorded reason; default `billing` when never known.
  - `reminder` fires once when `now >= releaseAt - 3 days`; with a grace shorter than 3 days, it does not fire before `started` and fires at most once.
  - `released` fires once from `releaseLapsed` with the fallback handle and the end of the hold.
  - A renewal (new `ExpiresAt`, state `active`) clears the markers; the next lapse sends `started` again.
  - The moved-key case of R5 sends nothing.
  - The triggers also run after a store notification refresh (`refreshByID`), not only in the sweep.
  - A notifier error does not stop the sweep and does not set the marker.
  - No notifier set: no panic.
- [ ] Implement. The FCM implementation builds a notification block (title, body with the sense of the spec texts) and the data block of the wire contract, and sends through `SendFCMNotification`.
- [ ] Run tests. Commit `feat(purchases): notify the owner when a paid handle lapses`.

### Task R7: Status route

**Files:** Create `pkg/handlers/handle_status.go`, test `pkg/handlers/handle_status_test.go`. Modify `cmd/server/main.go` (register `GET {prefix}/handleStatus` beside `/registerDevice`, same auth), swagger docs as the repo does for other routes, README route list.

**Consumes:** R3 (`GetReserve`, `GetLapsedHandle`), R6 (`LapseReason`).

- [ ] Tests: free handle (no `subscription`, `paid: false`); paid active; paid in grace with `releaseAt = expiresAt + grace` and `reason`; after release (`handle` = fallback, `lapsed` present with `heldUntil`); after the hold (`lapsed` absent); key with no handle (`handle: null`); unauthenticated request refused as `/registerDevice` refuses it; registry or purchases not enabled → 404.
- [ ] Implement `func (s *Server) HandleStatus(w http.ResponseWriter, r *http.Request)`. The subscription shown is the one bound to the held handle and this key; `paid` is `!handles.IsGenerated(handle)`.
- [ ] Run tests. Commit `feat(handles): status route for the caller's handle and subscription`.

---

## Track W: wallet (TypeScript)

Test commands for every task: `npm test` and `npm run typecheck`.

### Task W1: Phase 1 wallet fixes

**Files:** Modify `src/state/useFirstWallet.ts`, `src/handles/useHandleStore.ts` (header comment), `src/state/prefs.ts` (comment), `src/contacts/handles.ts` (or the helper that normalises a typed handle; find it from `app/send.tsx:845` and `app/contacts/add.tsx`). Tests `__tests__/handles.test.ts`, the test that covers `useFirstWallet` or a new `__tests__/firstWalletPurchase.test.ts`.

- [ ] Tests: on a `refused` claim result `useFirstWallet` clears `pendingHandlePurchase` (mirror `useProfileHandle.ts`); a typed `@r` and `r` become `r@<domain>` for an exact lookup; `@rosa` behaviour is unchanged.
- [ ] Implement. Correct the two stale comments: the registry verifies store purchases.
- [ ] Commit `fix(handles): clear a refused purchase and resolve bare short handles`.

### Task W2: Toolbox phase 1

**Files:** `node_modules/@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client.ts` → patch file. Tests `__tests__/registryQuery.test.ts`, `__tests__/handlePurchaseRegistry.test.ts`.

- [ ] Tests: `routeFor('r@domain')` routes to the lookup (complete address, 1-character local part); `routeFor('r')` stays refused as too short; after a 400 `ERR_INVALID_CERTIFICATE` answer to an envelope, `putCertificate` makes no second request and reports the rejection.
- [ ] Implement, run `npx patch-package @bsv/expo-wallet-toolbox`, check that the patch diff holds only the intended hunks.
- [ ] Commit `fix(toolbox-patch): one-character lookup and no bare-certificate retry`.

### Task W3: Toolbox phase 2 (fallback certificate)

**Files:** toolbox `handleRegistry/client.ts`, `registration.ts`, `profileCert.ts` if needed → patch file. Tests `__tests__/handlePurchaseRegistry.test.ts`, `__tests__/handleChange.test.ts`.

**Produces:**

```ts
putCertificate(cert, purchase?: StorePurchase, fallback?: ProfileCertificate)
registerHandle(..., opts: { purchase?: StorePurchase; fallbackHandle?: string })
changeHandle(..., opts: { purchase?: StorePurchase; fallbackHandle?: string })
// rejection code surfaced unchanged: 'ERR_FALLBACK_UNAVAILABLE'
```

Keep the existing parameter shape; add `fallbackHandle` where `purchase` is passed today.

- [ ] Tests: the PUT body has `fallback` when `fallbackHandle` is given and omits the member otherwise; the fallback certificate has the same subject key, the fallback paymail, and an `issuedAt` later than the claim certificate; in `changeHandle` both are later than the release tombstone; a retry of an open journal entry sends byte-identical `certificate` and `fallback`; `fallbackHandle` without `purchase` sends no `fallback`; `ERR_FALLBACK_UNAVAILABLE` ends the journal entry as a rejection.
- [ ] Implement, regenerate the patch. Commit `feat(toolbox-patch): send a fallback certificate with a paid claim`.

### Task W4: Wallet claim with a fallback

**Files:** Modify `src/handles/claim.ts`, `src/handles/useProfileHandle.ts`, `src/state/useFirstWallet.ts`, `src/onboarding/HandleCheckout.tsx` (`TERMS`); create `src/handles/fallback.ts`. Tests `__tests__/handleClaim.test.ts`, new `__tests__/handleFallback.test.ts`.

**Consumes:** W3. **Produces:**

```ts
// src/handles/fallback.ts
export async function readFallbackHandle(kv): Promise<string | null>
export async function writeFallbackHandle(kv, handle: string | null): Promise<void>
export function chooseFallback(current: string | null, stored: string | null, generate: () => string): string
// claim.ts: claimHandle(..., { purchase, fallbackHandle })
```

- [ ] Tests: a paid claim from a generated handle uses the held handle as fallback; a purchase at creation uses the generated handle the checkout shows; paid to paid sends the stored fallback again; on `ERR_FALLBACK_UNAVAILABLE` the claim retries with a new generated handle, at most 3 times, then reports `refused`; the fallback is stored per wallet after success and cleared on a change to a free handle; `REFUSED` has an entry for `ERR_FALLBACK_UNAVAILABLE`.
- [ ] `TERMS` states: 14 days to renew; then the handle is released and this wallet becomes `@<fallback>`; 14 more days in which only you can buy it back; then any person can.
- [ ] Commit `feat(handles): reserve the fallback handle at purchase`.

### Task W5: Handle status

**Files:** Create `src/handles/status.ts`, `src/handles/useHandleStatus.ts`. Modify the Profile screen code that corrects `HANDLE_KV_KEY` today (move the correction into the hook). Test `__tests__/handleStatus.test.ts`.

**Produces:**

```ts
export type HandleStatus = {
  handle: string | null; paid: boolean; fallback?: string;
  subscription?: { state: string; expiresAt: string; releaseAt: string; reason: 'billing' | 'canceled'; store: string };
  lapsed?: { handle: string; releasedAt: string; heldUntil: string };
};
export type HandlePhase = 'free' | 'paid' | 'ending' | 'payment-problem' | 'released' | 'paid-no-handle';
export async function fetchHandleStatus(authFetch, baseUrl: string): Promise<HandleStatus | null>   // null on any failure
export function phaseOf(s: HandleStatus, now: Date): HandlePhase
export function useHandleStatus(): { status: HandleStatus | null; phase: HandlePhase | null; refresh(): Promise<void> }
```

`fetchHandleStatus` uses the SDK authenticated fetch the way the device registration does (`src/push/`). `phaseOf`: `ending` = state `canceled` or reason `canceled` inside grace; `payment-problem` = `grace`/`on_hold`/expired with reason `billing`; `released` = `lapsed` present; `paid-no-handle` = an active subscription whose handle the key does not hold.

- [ ] Tests: `phaseOf` for each phase; a failed fetch leaves the last status and shows nothing; when the status handle differs from the stored handle, the hook corrects `HANDLE_KV_KEY`; when `handle` is `null` and no journal entry is open, the hook registers a new generated handle once.
- [ ] Commit `feat(handles): read the handle status from the registry`.

### Task W6: Lapse screens

**Files:** Modify `app/(tabs)/index.tsx` or the Home screen file, `app/handles.tsx`; create `src/handles/LapseCard.tsx`, `src/handles/ReleasedNotice.tsx`. Tests new `__tests__/lapseScreens.test.tsx`.

**Consumes:** W5.

- [ ] Tests: Home shows the card in `ending` and `payment-problem` with the handle, the release date and a button that opens `MANAGE_URL`; no card in `free` and `paid`; Settings → Handles pill reads Free, Paid with the renewal date, Ends on a date, Payment problem; in `released` the notice shows once per release (stored flag keyed by `lapsed.releasedAt`) with the old handle, the present handle, `heldUntil` and a button that starts the purchase of the old handle; `paid-no-handle` shows the claim-again action when `lapsed` is present, the store link otherwise.
- [ ] Implement with the existing components (`GlassButton`, the card and pill styles already on those screens). Commit `feat(handles): show the lapse state on Home and in Handles`.

### Task W7: Push routing

**Files:** Modify `src/push/firebasePushAdapter.ts`, `src/notify/*` (event routing, simulator). Test new `__tests__/handleLapsePush.test.ts`.

**Consumes:** W5 (`refresh`).

- [ ] Tests: data `type: "handle_lapse"` becomes an event with stage, handle, releaseAt, fallback, reason; in the foreground it calls the status refresh and `showToast` with the stage text; a tap routes to `/handles`; an unknown stage is ignored; the push simulator lists the three stages.
- [ ] Commit `feat(push): route handle lapse notifications`.

### Task W8: Toolbox phase 3 (pin reports a mismatch)

**Files:** toolbox `handleRegistry/client.ts`, `keyPinStore` file, `resolver.ts` if needed → patch file. Test new `__tests__/handleKeyPin.test.ts`.

**Produces:**

```ts
export type ResolveResult =
  | { kind: 'found'; profile: HandleProfile }
  | { kind: 'changed'; profile: HandleProfile; pinnedKey: string }
  | { kind: 'none' }
  | { kind: 'failed' };
client.resolveHandle(paymail: string): Promise<ResolveResult>
client.acceptKey(paymail: string, identityKey: string): Promise<void>
// search(): a complete-address row whose key differs from the pin is returned with changedFrom: string
```

`HandleProfile` is the profile type `search` returns today.

- [ ] Tests: first sight pins and answers `found`; same key → `found`; a valid certificate under another key → `changed` with the pinned key, and the pin does not move; `acceptKey` then makes it `found`; an invalid certificate → `none`; a network error or non-2xx → `failed`; partial `search` still drops a mismatch row; a complete-address `search` returns it with `changedFrom`.
- [ ] Implement, regenerate the patch. Commit `feat(toolbox-patch): report a changed key behind a handle`.

### Task W9: The key check and the contact update

**Files:** Create `src/contacts/keyCheck.ts`. Modify `src/contacts/useContacts.ts` (or the store wrapper) for the contact update. Test new `__tests__/keyCheck.test.ts`.

**Consumes:** W8. **Produces:**

```ts
export type KeyCheck =
  | { kind: 'ok' }
  | { kind: 'relabel'; handle: string }                       // stored key now goes by another handle; label updated
  | { kind: 'changed'; newKey: string; newProfile: HandleProfile; ownersHandle: string | null; hasContact: boolean };
export const KEY_CHECK_TIMEOUT_MS = 3000;
export async function checkHandleKey(deps, input: { paymail: string; contact?: ContactRow }): Promise<KeyCheck>
export async function payOwnerAtNewHandle(deps, contact: ContactRow, handle: string): Promise<void>   // updates cachedHandle only
export async function useNewKey(deps, input: { paymail: string; newKey: string; contact?: ContactRow }): Promise<ContactRow | null>
```

- [ ] Tests, one per row of the spec table: same key → `ok`; `failed` → `ok`; no answer inside 3000 ms (fake timers) → `ok`; `none` with a contact → reverse lookup of the stored key; a handle found → `relabel` and `cachedHandle` updated; none found → `ok`, label unchanged; different key with a contact → `changed` with `ownersHandle` from the reverse lookup (`null` when the lookup fails); the contact's stored key is the reference even when the device pin equals the new key; a typed handle with no contact uses the pin (`resolveHandle` `changed`) and has `hasContact: false`; `useNewKey` calls `acceptKey`, creates a row for the new key with the same name, handle and favourite flag, soft-removes the old row, and returns the new row; when a contact for the new key already exists, it keeps that row and soft-removes the old one; `payOwnerAtNewHandle` changes only `cachedHandle`.
- [ ] Commit `feat(contacts): check a handle's key against the saved contact`.

### Task W10: The warning sheet in Send and in the contact detail

**Files:** Create `src/contacts/KeyChangedSheet.tsx` (model: `RemoveWalletSheet`, the notice in `HandleSheet`). Modify `app/send.tsx` (between the recipient choice and the `confirm` step, all entry points), `app/contacts/[id].tsx` (or the detail file). Tests new `__tests__/keyChangedSheet.test.tsx`, extend `__tests__/sendPayment.test.tsx`.

**Consumes:** W9.

- [ ] Tests: form A (`ownersHandle` set, contact) shows three actions in this order: Cancel payment · Pay <name> at `@<ownersHandle>` · Use the new key and update contact, and the line "<name> now goes by @<ownersHandle>"; form B shows Cancel payment · Use the new key and update contact; with no contact the second action reads Use the new key; Cancel returns to the recipient step and changes nothing, and the sheet shows again on the next attempt; the second action of form A continues to `confirm` with the stored key; Use the new key continues to `confirm` with the new key; `ok` and `relabel` show no sheet; Send reaches `confirm` after at most 3 seconds when the check does not answer; the contact detail shows a notice on a `changed` result.
- [ ] The sheet text tells the payer to confirm the change with the contact before a payment.
- [ ] Commit `feat(send): warn before a payment when a handle has a new key`.

### Task W11: TESTING.md store purchase section

**Files:** Modify `TESTING.md`: a `## Store purchases` section before `## Decisions still open`, and a bullet under `## What CI does not cover`.

- [ ] Content: which build to use (`dev-physical` or TestFlight / internal track; simulators and `EXPO_PUBLIC_STORE_STUB` do not reach a store); App Store sandbox account and renewal rates (1 month = 5 minutes, 1 year = 1 hour, up to 12 renewals; TestFlight renews daily); Play license testers, test instruments, renewal rates (1 month = 5 minutes, 1 year = 30 minutes, at most 6 renewals), refund after 3 minutes when a purchase is not acknowledged, Play Billing Lab for grace and hold; registry settings for a test (`APPLE_ENVIRONMENTS` with `Sandbox`, `HANDLE_GRACE=10m`, `HANDLE_LAPSE_HOLD=10m`); a check list: buy a 1-letter handle, refused without a purchase, renewal, cancel → `started` notification, release → fallback handle and `released` notification, buy-back inside the hold, another account refused inside the hold, changed-key warning on a second phone. Mark the Apple renewal table as "check against App Store Connect Help before use".
- [ ] Commit `docs(testing): store purchase tests`.

---

## Not builder tasks

- Merge `feat/store-receipt-verification` and this branch to `main` through pull requests (needs a push; the owner decides).
- The operator steps in the spec.
- Mongo suites: run with `MONGO_TEST_URI` set before a deploy.
