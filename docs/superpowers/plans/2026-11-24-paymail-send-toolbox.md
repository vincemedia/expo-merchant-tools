# Paymail Send in the Toolbox Implementation Plan (plan 2 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `@bsv/expo-wallet-toolbox` 0.27.0 can classify a `name@domain` as `peerpay`, `legacy`, `unsupported` or `failed`. It can pay a `legacy` paymail (HandCash) with BSV through a new rail, `sendViaPaymail`, and it can retry or cancel that payment from the outbox.

**Architecture:** The registry resolver gets one new method, `discoverCapabilities`, that returns the raw capability map from the same cached and DNSSEC-checked discovery. `resolve()` derives its endpoints from that method, so its behaviour does not change. A new `classifyPaymailDomain` reads the map. A small `LegacyPaymailClient` (own code, bounded fetch, no `@bsv/paymail`) asks for the P2P destination and posts the plain BEEF. The rail follows `sendViaHandle`: mint with `noSend`, write an outbox row, post, then broadcast with `sendWith`. The outbox row type becomes a union with a new `paymail` kind. A refusal aborts only after a network txid check says that the network does not know the txid. Arcade is never asked.

**Tech Stack:** TypeScript (raw source package, no build), `@bsv/sdk` ^4.0.1 (`Transaction.fromAtomicBEEF(...).toHexBEEF()`), jest 29 with `jest-expo`, pnpm monorepo `~/git/bsv-wallet`.

**Spec:** `docs/superpowers/specs/2026-11-24-paymail-compatibility-design.md` (in the `bitcoin-sv-wallet` repo), parts 1 and 2, "Test payment results", and "Order of work" step 2. Plan 1 (`docs/superpowers/plans/2026-11-24-paymail-receive-messagebox.md`) serves the receive side. Plan 3 (app routing) follows.

**Repo:** all tasks run in `~/git/bsv-wallet`, package `packages/expo-wallet-toolbox` (call it `TB`). Do the work in a new worktree (Task 0). Do not use the main checkout: it is on `chore/broadcast-whatsonchain-url`, at 0.24.3, and it has uncommitted edits.

## Decision: no `@bsv/paymail` dependency (owner confirmed 2026-11-24)

The spec says `@bsv/paymail` goes in as a dependency, and it allows a fallback: "post to the endpoint URLs that the classifier returned, with the toolbox's bounded fetch". This plan uses the fallback for all of it. Reasons, all checked on the published 2.5.1 package:

- Its main bundle (`dist/mod.cjs`) also loads the Express router and `joi`. It has `express` and `@types/express` as peer dependencies and `joi` and `cross-fetch` as dependencies. The toolbox has peer dependencies only, so every host would take these.
- Its `PaymailClient` does its own discovery. The spec requires our checks (AD flag, `isPublicHttpsUrl`) on every discovery. A DNS adapter can carry the SRV answer, but it cannot carry the public-URL check on each capability URL.
- The two calls the rail needs are one POST each. The bounded fetch gives the 256 KiB body cap and a timeout that covers headers and body.

The paymail P2P capability ids go in `rules.ts` as constants. If the owner wants `@bsv/paymail` anyway, only `LegacyPaymailClient` (Task 3) changes. Say this in the PR description.

## Global Constraints

- Capability ids (exact): peerpay lookup `0ace65da5987`; reverse lookup `43dcf83ddc5f`; P2P payment destination `2a40af698840`; P2P receive BEEF `5c55a7fdb7bb`.
- `peerpay` when `0ace65da5987` is present. This wins even if the domain also serves the legacy pair. `legacy` when `2a40af698840` and `5c55a7fdb7bb` are both string URLs. `unsupported` when the document loads and has neither. `failed` when DNS or HTTP gives no answer. An SRV answer that is not authenticated gives `unsupported` (copy: "domain is not secured").
- Own domains (`bitcoinsv.com`, the build's registry domain) are always `peerpay` and skip the lookup.
- The resolver keeps its DNSSEC (AD flag) check, its `isPublicHttpsUrl` checks, its 256 KiB body cap, and its cache windows (10 minutes for a success, 1 minute for a failure).
- Destination check: each script is valid hex, each amount is a positive integer, the sum equals the requested amount. If any check fails, nothing is spent.
- `createAction` for the payment: the destination outputs, `options: { noSend: true, randomizeOutputs: false }`, label `paymail`, description from the note or `paymail`.
- The BEEF that goes to the receiver is plain BEEF: `Transaction.fromAtomicBEEF(created.tx).toHexBEEF()`, with no `metadata`. HandCash refuses AtomicBEEF with HTTP 503.
- Write the outbox row before the POST.
- After the receiver accepts: `createAction({ options: { sendWith: [txid] } })`. Record the receiver's `txid` and `note`. If the receiver's `txid` differs from ours, log a warning.
- A timeout or a network error with no HTTP answer is an unknown result: the row stays `unsent`, nothing is aborted. Any HTTP answer that is not 2xx is a probable refusal: ask the network about the txid (toolbox `getStatusForTxids`), never Arcade. If the network knows the txid, the payment is sent and nothing is aborted. If not, abort with `abortAction` on the txid. If the abort is refused, keep the row `unsent`.
- "Reference" means the wallet action reference. The paymail reference is `paymailReference`.
- The HTTP client timeout is 15 s. Every call to the status service or to `abortAction` has a deadline of 10 s (`withDeadline`, Task 5). A call that does not answer counts as an error: the status check gives `'error'`, and the abort gives `abort_failed`. Nothing waits for ever, and the drain cannot stay stuck.
- One txid has one flow at a time. A module-level in-flight set in `paymail.ts` stops a send, a retry and a cancel from working on the same txid together (Task 6).
- A retry never aborts. Only the first send, and an explicit user Cancel, can abort. Both use the two-check helper `confirmUnknown` (Task 6).
- BSV only. Tokens do not use this rail.
- `@bsv/sdk` stays `^4.0.1`. No new dependency.
- Every test injects `fetchImpl`. No test calls the real network. Production code uses `createBoundedNativeFetch` only through the existing default.
- Prose and error text for people: short sentences. Exact copy and i18n keys belong to plan 3 (the app). The toolbox throws codes and plain English messages.

## Review Focus

1. **A receiver that accepts and then answers with an error** (HandCash sends a malformed-transaction refusal as 503, so a 5xx is not proof of a refusal): the wallet checks the network twice, with a delay between the checks, before it aborts. Test in Task 6.
2. **The status service is down** (`getStatusForTxids` throws, is missing, or the call reports `error`): the wallet must not abort. The row stays `unsent` and the result is "maybe sent". Test in Task 6.
3. **A destination from a hostile or broken server** (a script that is not hex, a zero or fractional amount, amounts that do not add up, a huge output list, a reference that is not a string): the rail stops before `createAction`. Test in Task 3.
4. **Send all** (the app uses the sentinel `2099999999999999`): the destination call needs the exact amount, so the rail refuses the sentinel with a clear code, before any network call. Test in Task 6.
5. **A paymail row from an old backup or a restore**: the row is `import_hold`, and approval must check that `beefHex` hashes to the row's `txid`. Test in Task 4.
6. **A capability URL on a private address, or a well-known document that is not an object** (`"capabilities": "x"`): `unsupported`, never a thrown error. Test in Task 1.
7. **Cancel and abort paths** (the Activity Cancel chip, the outbox Cancel, a retry, a send in flight): none may free inputs while the receiver may hold the payment. Tests in Tasks 5, 6 and 7.
8. **A hung network call** (status service or abort): a deadline of 10 s, then the safe result. Tests in Tasks 5 and 6.

---

### Task 0: Worktree and baseline

No production code.

- [ ] **Step 1: Make the worktree** from the release tag, in a new branch.

```bash
cd ~/git/bsv-wallet && git fetch origin
git worktree add ~/git/bsv-wallet-paymail-send -b feat/toolbox-paymail-send origin/master
cd ~/git/bsv-wallet-paymail-send && git log --oneline -1 && grep '"version"' packages/expo-wallet-toolbox/package.json
```

Expected: commit `02abb71d` (or a newer master commit) and version `"0.26.0"`.

- [ ] **Step 2: Install and run the baseline tests** for the files this plan touches.

```bash
cd ~/git/bsv-wallet-paymail-send && pnpm install --frozen-lockfile
pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/identity/handleRegistry packages/expo-wallet-toolbox/__tests__/pay/handleRail.test.ts packages/expo-wallet-toolbox/__tests__/monitor/taskDrainOutbox.test.ts
pnpm exec tsc --noEmit -p .
```

Expected: all PASS, no type errors. If not, stop and report. All later commands run in `~/git/bsv-wallet-paymail-send`. Paths `TB/...` mean `packages/expo-wallet-toolbox/...`.

### Task 1: Resolver exposes the capability map

**Files:**
- Modify: `TB/core/identity/handleRegistry/rules.ts` (constants)
- Modify: `TB/core/identity/handleRegistry/resolver.ts`
- Modify: `TB/__tests__/identity/handleRegistry/client.test.ts` (`resolverFor` returns a `RegistryResolver`, so it needs the new method)
- Create: `TB/__tests__/__helpers__/fakeTransport.ts` (shared test helpers)
- Test: `TB/__tests__/identity/handleRegistry/resolverCapabilities.test.ts`

**Interfaces:**
- Produces, in `rules.ts`: `export const BRFC_P2P_DESTINATION = '2a40af698840'`, `export const BRFC_P2P_RECEIVE_BEEF = '5c55a7fdb7bb'`.
- Produces, in `resolver.ts`:
  ```ts
  export type CapabilityDiscovery =
    | { kind: 'ok'; domain: string; origin: string; capabilities: Readonly<Record<string, unknown>> }
    | { kind: 'unsecured' }  // SRV not authenticated, or SRV target not a public https origin
    | { kind: 'none' }       // answered, but not a usable capability document (HTTP 4xx, not an object)
    | { kind: 'failed' }     // DNS or HTTP gave no answer (throw, timeout, 5xx)
  // RegistryResolver gains:
  discoverCapabilities(domain: string): Promise<CapabilityDiscovery>
  // clearCache gains an optional argument:
  clearCache(domain?: string): void
  ```
- Produces, in `fakeTransport.ts`: `wellKnown(over?)`, `ok(body)`, `notOk(status, body?)`, `srv(data, over?)`, `transport(rules)`, copied unchanged from `resolver.test.ts` lines 9 to 45 (with `OTHER = 'other.example'` exported). `resolver.test.ts` stays as it is.
- `client.test.ts`: add `async discoverCapabilities() { return { kind: 'none' } }` to the literal that `resolverFor` returns. Without it, `tsc` fails with TS2741, because the root `tsconfig` includes `__tests__`.

Behaviour to keep: `resolve()` results, call counts and the cache windows of the 25 existing resolver tests do not change. A pinned domain in `discoverCapabilities` returns `kind: 'ok'` with `origin` = the pinned origin and a map holding only `0ace65da5987` and `43dcf83ddc5f`, built from the pin. The cache holds the discovery result. A result of `ok` lives 10 minutes. `unsecured`, `none` and `failed` live 1 minute. `resolve()` keeps its pinned short-circuit: for the pinned domain it returns the pinned endpoints directly, ahead of `discoverCapabilities` and with no `templateOf` or `isPublicHttpsUrl` check, as today (a plain-`http` development pin keeps working). For any other domain, `resolve()` is `discoverCapabilities` plus the same two `templateOf` checks as today. One change is intended: a foreign domain that serves only the legacy pair is now cached as `ok` for 10 minutes, where `resolve()` used to cache a null for 1 minute. `resolve()` still returns null for it.

- [ ] **Step 1: Write the failing tests** in `resolverCapabilities.test.ts` (import helpers from `../__helpers__/fakeTransport`):
  - `returns the raw map and the origin for a foreign domain`: SRV `10 5 8443 mb.other.example.`, well-known with extra `'2a40af698840': 'https://mb.other.example/p2p/{alias}@{domain.tld}'`. Expect `{ kind: 'ok', domain: OTHER, origin: 'https://mb.other.example:8443', capabilities: <the map, equal to the document's> }`.
  - `returns ok for a legacy-only document` (no `0ace65da5987`): `kind` is `'ok'`, and `resolve(OTHER)` is `null` (as today).
  - `unsecured for an SRV without AD that points elsewhere`; the transport has no well-known rule, so a request to it would throw `unexpected request`.
  - `unsecured for an SRV target that is a loopback literal` (`10 5 443 127.0.0.1.`).
  - `none for HTTP 404 on the well-known` and `none when capabilities is a string` (`ok({ capabilities: 'x' })`) and `none when capabilities is an array`.
  - `failed for HTTP 503 on the well-known`, `failed when the well-known request throws`, `failed when both resolvers are down`.
  - `a private-address capability URL stays in the map but resolve() refuses it`: expect `discoverCapabilities(...).kind === 'ok'` and `resolve(...)` null. (Classification in Task 2 checks each URL itself.)
  - `pinned domain: no network, kind ok, map has the two lookup ids`.
  - `caches ok for ten minutes and the other kinds for one minute` (inject `now`; assert the call counts of `calls`).
  - `clearCache(domain) forgets only that domain`; `clearCache()` forgets all.
  - `resolve() and discoverCapabilities() share one discovery`: one `resolve` then one `discoverCapabilities` makes one DNS call and one well-known call.
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/identity/handleRegistry/resolverCapabilities.test.ts`. Expected: FAIL (`discoverCapabilities is not a function`).
- [ ] **Step 3: Implement.** In `rules.ts` add the two constants beside `BRFC_LOOKUP`. In `resolver.ts`: change the internal `lookupSrv` to return `{ target, port } | 'unsecured' | null` (the AD refusal returns `'unsecured'`, an all-resolvers failure returns `null`). Change `discover` to return `CapabilityDiscovery`: SRV `null` gives `failed`; `'unsecured'` or a non-public origin gives `unsecured`; a thrown fetch or a 5xx gives `failed`; a 4xx, or a body that is not a plain object with a plain-object `capabilities` (or no `capabilities`, which is `{}`), gives `none`. Change the cache to `Map<string, { at: number; value: CapabilityDiscovery }>`. `resolve()` calls `discoverCapabilities` and then builds `RegistryEndpoints` from `ok` results with the existing `templateOf` calls. Keep the `looksLikeDomain` check ahead of the cache in both methods (`discoverCapabilities` returns `{ kind: 'none' }` for a non-domain, uncached).
- [ ] **Step 4: Run** the new file and the 25 existing tests: `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/identity/handleRegistry`. Expected: all PASS, with `resolver.test.ts` unchanged.
- [ ] **Step 4a: Type-check.** `pnpm exec tsc --noEmit -p .`. Expected: no errors (this proves `client.test.ts` compiles).
- [ ] **Step 5: Commit**

```bash
git add packages/expo-wallet-toolbox/core/identity/handleRegistry packages/expo-wallet-toolbox/__tests__/__helpers__/fakeTransport.ts packages/expo-wallet-toolbox/__tests__/identity/handleRegistry
git commit -m "feat(toolbox): resolver exposes the raw capability map"
```

### Task 2: Classify a paymail domain

**Files:**
- Create: `TB/core/identity/handleRegistry/classify.ts`
- Test: `TB/__tests__/identity/handleRegistry/classify.test.ts`

**Interfaces:**
- Consumes: `RegistryResolver.discoverCapabilities` (Task 1), `BRFC_LOOKUP`, `BRFC_P2P_DESTINATION`, `BRFC_P2P_RECEIVE_BEEF`, `looksLikeDomain` (`./rules`), `isPublicHttpsUrl` (`../../net/publicDestination`).
- Produces:
  ```ts
  export type PaymailClass = 'peerpay' | 'legacy' | 'unsupported' | 'failed'
  export type UnsupportedReason = 'unsecured' | 'no_capabilities'
  export interface PaymailClassification { kind: PaymailClass; reason?: UnsupportedReason }  // reason only when kind is 'unsupported'
  export interface ClassifyArgs { resolver: Pick<RegistryResolver, 'discoverCapabilities'>; ownDomains: readonly string[] }
  export function classifyPaymailDomainDetailed(args: ClassifyArgs, domain: string): Promise<PaymailClassification>
  export function classifyPaymailDomain(args: ClassifyArgs, domain: string): Promise<PaymailClass>  // = detailed(...).kind
  export function isLegacyCapabilityUrl(value: unknown, placeholders: readonly string[]): value is string
  ```
  `isLegacyCapabilityUrl` is true for a string that starts with `https://`, contains every placeholder, has no placeholder in the authority (the text between `https://` and the first `/`, `?` or `#`), and passes `isPublicHttpsUrl`. A placeholder in the host would let user input choose the host. Task 3 uses it for the two legacy URLs, with placeholders `['{alias}', '{domain.tld}']`.

Rules: trim and lowercase the domain. A domain in `ownDomains` (compared lowercase) gives `peerpay` with no resolver call. A text that fails `looksLikeDomain` gives `unsupported` with reason `no_capabilities`. `ok`: `0ace65da5987` present as a string gives `peerpay`. Else the legacy pair, each passing `isLegacyCapabilityUrl`, gives `legacy`. Else `unsupported` with `no_capabilities`. `unsecured` gives `unsupported` with `unsecured`. `none` gives `unsupported` with `no_capabilities`. `failed` gives `failed`. `peerpay` does not need `43dcf83ddc5f` (the existing resolve path still needs both for a search, and it answers as it does today).

- [ ] **Step 1: Write the failing tests** in `classify.test.ts`, with a fake `resolver` object (`discoverCapabilities: jest.fn()`):
  - `own domain is peerpay with no lookup` (`ownDomains: ['bitcoinsv.com', 'deggen.com']`, input `'BitcoinSV.com'`; `discoverCapabilities` not called).
  - `0ace65da5987 present gives peerpay`.
  - `peerpay wins when the legacy pair is also present`.
  - `legacy pair without 0ace65da5987 gives legacy` (HandCash-like map: `2a40af698840`, `5c55a7fdb7bb`, `5f1323cddf31`, `pki`, `paymentDestination`).
  - `one of the legacy pair gives unsupported / no_capabilities` (two cases, one per missing id).
  - `a legacy URL that is not a string, is http, or is private gives unsupported`.
  - `a legacy URL without {alias} gives unsupported`.
  - `a legacy URL with a placeholder in the host (https://{alias}.x.com/p) gives unsupported`.
  - `document with neither gives unsupported / no_capabilities`.
  - `unsecured gives unsupported / unsecured`, `none gives unsupported / no_capabilities`, `failed gives failed`.
  - `not a domain gives unsupported without a resolver call`.
  - `classifyPaymailDomain returns only the kind`.
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/identity/handleRegistry/classify.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** the four exports in `classify.ts` per the rules above.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(toolbox): classifyPaymailDomain`.

```bash
git add packages/expo-wallet-toolbox/core/identity/handleRegistry/classify.ts packages/expo-wallet-toolbox/__tests__/identity/handleRegistry/classify.test.ts
git commit -m "feat(toolbox): classify a paymail domain as peerpay, legacy, unsupported or failed"
```

### Task 3: Legacy paymail HTTP client

**Files:**
- Create: `TB/core/pay/paymail/client.ts`
- Modify: `TB/core/identity/handleRegistry/resolver.ts` (`fetchWithTimeout` gets a timeout argument)
- Test: `TB/__tests__/pay/paymailClient.test.ts`
- Test: add two cases to `TB/__tests__/identity/handleRegistry/resolverCapabilities.test.ts` for the timeout argument

**Interfaces:**
- Consumes: `RegistryResolver.discoverCapabilities`, `isLegacyCapabilityUrl` (Task 2), `fetchWithTimeout`, `REGISTRY_MAX_BODY_BYTES`, `createBoundedNativeFetch`, `looksLikeDomain` (`core/identity/handleRegistry/rules`). It does not use `parsePaymail`: that function applies this wallet's own handle rules (at most 32 characters, no `+`, at least `getHandleMinLength()` characters), and a legacy paymail alias is broader.
- Produces, in `resolver.ts`: `fetchWithTimeout(fetchImpl, url, init?, timeoutMs = REGISTRY_TIMEOUT_MS)`. The default keeps today's behaviour. The deadline and the body timer use `timeoutMs`.
- Produces, in `client.ts`:
  ```ts
  export const PAYMAIL_TIMEOUT_MS = 15_000
  export const MAX_DESTINATION_OUTPUTS = 10
  export interface P2pOutput { script: string; satoshis: number }
  export interface P2pDestination { outputs: P2pOutput[]; reference: string; beefEndpoint: string }
  export type DestinationResult =
    | { kind: 'ok'; destination: P2pDestination }
    | { kind: 'failed'; reason: 'invalid_paymail' | 'unsupported' | 'unreachable' | 'refused' | 'invalid_destination'; message: string }
  export type PostBeefResult =
    | { kind: 'accepted'; txid: string; note: string }
    | { kind: 'http'; status: number; message: string }
    | { kind: 'network'; message: string }
  export interface LegacyPaymailClient {
    getP2pDestination(paymail: string, satoshis: number): Promise<DestinationResult>
    postBeef(args: { endpoint: string; beefHex: string; reference: string }): Promise<PostBeefResult>
  }
  export function createLegacyPaymailClient(args: { resolver: Pick<RegistryResolver, 'discoverCapabilities'>; fetchImpl?: typeof fetch }): LegacyPaymailClient
  ```
  `fetchImpl` defaults to `createBoundedNativeFetch(REGISTRY_MAX_BODY_BYTES)`.

Behaviour of `getP2pDestination`: parse the text locally. Trim and lowercase it, split on `@` into exactly two parts, require the local part to match `^[a-z0-9][a-z0-9._+-]{0,63}$` and the domain to pass `looksLikeDomain`. A failure gives `invalid_paymail`. The rule is the same as `parsePaymailInput` in plan 3 Task 2. Keep the two identical. `discoverCapabilities(domain)`: `failed` gives `unreachable`; `unsecured` or `none` gives `unsupported`; `ok` without both legacy URLs gives `unsupported`. Fill `{alias}` and `{domain.tld}` of both URLs with the encoded alias and domain. Check the filled destination URL with `isPublicHttpsUrl` before the POST; a failure gives `unsupported`. POST JSON `{"satoshis": n}` to the destination URL (header `content-type: application/json`, `accept: application/json`). A throw or timeout gives `unreachable`. Read the body in its own try/catch, apart from the fetch. Any non-2xx gives `refused` (message = the body's `message` if the body is JSON and `message` is a string, else `HTTP <status>`; a body that is not JSON, such as a plain-text 503, gives `HTTP <status>`). Only a throw before the headers arrive gives `unreachable`. A 2xx body that is not JSON gives `invalid_destination`. A 2xx body must be an object. `outputs` must be an array of 1 to `MAX_DESTINATION_OUTPUTS` items. Each `script` must be a non-empty hex string of even length, at most 10,000 characters. Each `satoshis` must be a positive safe integer. The sum must equal `satoshis`. `reference` must be a non-empty string of at most 4,096 characters. Any failure gives `invalid_destination`. `postBeef` POSTs `{"beef": beefHex, "reference": reference}` (no `metadata`) to `endpoint`, with the 15 s timeout. It re-checks that `endpoint` passes `isPublicHttpsUrl`; a failure gives `network` with message `endpoint_not_public`. A throw before the headers arrive gives `network`. For a non-2xx, read the body in its own try/catch: a body that is not JSON gives `{ kind: 'http', status, message: 'HTTP <status>' }`, never `network` (a reply came, so the network-error path, which skips the network check, must not be used). A 2xx body that is not JSON gives `network` with message `unreadable_receipt`. A 2xx body whose `txid` is 64 hex characters gives `accepted` (`note` is the body's string `note` or `''`). A 2xx with any other body gives `network` with message `unreadable_receipt` (the receiver may have accepted, so the result is unknown). A non-2xx gives `http`.

- [ ] **Step 1: Write the failing tests** in `paymailClient.test.ts`, with the `fakeTransport` helpers and a fake resolver whose `discoverCapabilities` returns `{ kind: 'ok', domain: 'handcash.io', origin: 'https://cloud.handcash.io', capabilities: { '2a40af698840': 'https://cloud.handcash.io/p2p/dest/{alias}@{domain.tld}', '5c55a7fdb7bb': 'https://cloud.handcash.io/p2p/beef/{alias}@{domain.tld}' } }`:
  - `asks the destination URL with alias and domain filled, and posts {"satoshis":1000}`: assert the URL `https://cloud.handcash.io/p2p/dest/deggen@handcash.io`, method `POST`, body `'{"satoshis":1000}'`.
  - `returns outputs, reference and the filled beef endpoint`.
  - `refuses a script that is not hex`, `an odd-length script`, `a zero amount`, `a fractional amount`, `a negative amount`, `amounts that do not add up`, `more than 10 outputs`, `no outputs`, `a missing reference`, `a numeric reference`, `a body that is a string`: each gives `invalid_destination`.
  - `a 4xx or 5xx from the destination gives refused with the server's message`; `a 503 with a plain-text body gives refused / HTTP 503`.
  - `refuses a paymail whose alias is 1 character (a@handcash.io works) or has a plus tag (a+b@handcash.io works)`: both reach the destination call. `an alias of 65 characters, or one that starts with a dot, gives invalid_paymail`.
  - `a destination URL template with a host placeholder gives unsupported` (through the resolver fake), and `a filled URL that is private gives unsupported with no request`.
  - `a throw gives unreachable`.
  - `discovery failed gives unreachable; unsecured gives unsupported; missing legacy pair gives unsupported`.
  - `an invalid paymail (no @) gives invalid_paymail with no request`.
  - `postBeef sends {"beef","reference"} and nothing else`: `expect(JSON.parse(body)).toEqual({ beef: 'ab', reference: 'r' })`.
  - `postBeef accepted returns txid and note`; `a 2xx with a bad txid gives network / unreadable_receipt`; `a 503 gives http with status 503 and the message`; `a 503 with a plain-text body gives http / HTTP 503, not network`; `a throw gives network`; `a private endpoint gives network / endpoint_not_public with no request`.
  - In `resolverCapabilities.test.ts`: `fetchWithTimeout aborts at the timeout argument` (fake timers, `timeoutMs = 15000`, abort after 15 s and not at 8 s), and `fetchWithTimeout default is still 8 s` (a regression guard: it passes before the change, so it is not a red test).
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailClient.test.ts packages/expo-wallet-toolbox/__tests__/identity/handleRegistry/resolverCapabilities.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the `timeoutMs` argument in `fetchWithTimeout`, then `createLegacyPaymailClient` in `client.ts`, per the behaviour above.
- [ ] **Step 4: Run** the Step 2 command plus `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/identity/handleRegistry`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(toolbox): legacy paymail client for P2P destination and BEEF`.

```bash
git add packages/expo-wallet-toolbox/core/pay/paymail packages/expo-wallet-toolbox/core/identity/handleRegistry/resolver.ts packages/expo-wallet-toolbox/__tests__/pay/paymailClient.test.ts packages/expo-wallet-toolbox/__tests__/identity/handleRegistry/resolverCapabilities.test.ts
git commit -m "feat(toolbox): legacy paymail client for P2P destination and BEEF"
```

### Task 4: Outbox entry kind `paymail`

**Files:**
- Modify: `TB/core/peerpay/outbox.ts`
- Modify (type narrowing, guided by `tsc`): `TB/core/pay/rails/handle.ts` (`MintedPeerPayToken` uses `PeerPayOutboxEntry['token']`), `TB/core/pay/rails/direct.ts`, `TB/core/peerpay/handleResendRequests.ts`, `TB/core/peerpay/rebuildToken.ts` (its `OutboxEntry['token']` becomes `PeerPayOutboxEntry['token']`), `TB/core/context/WalletContext.tsx` (the drain closure passes the row to `retryDelivery`, so it needs an `isPeerPayEntry` narrowing here; Task 7 adds the paymail branch), `TB/ui/components/pay/UniversalSend.tsx`, `TB/ui/components/pay/ImportedOutboxApproval.tsx`, `TB/ui/screens/WalletHomeScreen.tsx`
- Modify (tests that read union fields and fail the root `tsc`, for example `TB/__tests__/pay/handleRail.test.ts` at the lines that read `[0].token.amount` and `.recipientHost`): narrow with `isPeerPayEntry` or a cast to `PeerPayOutboxEntry`. Let `tsc` list the others.
- Test: `TB/__tests__/pay/paymailOutbox.test.ts`

**Interfaces:**
- Produces, in `outbox.ts`:
  ```ts
  export interface PeerPayOutboxEntry { /* every field of today's OutboxEntry */ kind?: 'peerpay' }
  export interface PaymailOutboxEntry {
    kind: 'paymail'
    id: string
    createdAt: string
    status: 'unsent' | 'sent' | 'import_hold'
    lastAttemptAt?: string
    lastError?: string
    txid: string                // our txid, 64 hex
    paymail: string
    endpoint: string            // the BEEF URL, resolved at send time
    paymailReference: string    // the receiver's reference, not the wallet action reference
    beefHex: string             // plain BEEF
    satoshis: number
    note?: string               // the user's note
    delivering?: boolean        // set just before the POST
    delivered?: boolean         // the receiver accepted
    receiverTxid?: string
    receiverNote?: string
    refused?: boolean           // a retry saw a refusal and did not abort: only a user Cancel can finish it (Task 7)
  }
  export type OutboxEntry = PeerPayOutboxEntry | PaymailOutboxEntry
  export function isPaymailEntry(e: OutboxEntry): e is PaymailOutboxEntry
  export function isPeerPayEntry(e: OutboxEntry): e is PeerPayOutboxEntry   // kind !== 'paymail'
  export async function savePaymailOutboxEntry(
    storage: StorageLike,
    params: { paymail: string; endpoint: string; paymailReference: string; beefHex: string; satoshis: number; txid: string; note?: string }
  ): Promise<string>   // id = `${Date.now()}_pm_${txid.slice(0, 8)}`, with the same collision suffix and lock as saveOutboxEntry
  ```
  `saveOutboxEntry` (`token`, `via` params) and `MintedPeerPayToken` use `PeerPayOutboxEntry['token']` and `PeerPayOutboxEntry['via']`. `updateOutboxEntry`'s `patch` becomes `Partial<PeerPayOutboxEntry> | Partial<PaymailOutboxEntry>`. Stored rows without `kind` are PeerPay rows. They keep working with no migration.
- `validateImportedOutboxEntry(entry, wallet, adminOriginator)`: for a paymail entry, require `status === 'import_hold'`, `Transaction.fromHex`-style parse of `beefHex` with `Transaction.fromHexBEEF(beefHex)`, a txid equal to `entry.txid`, `satoshis` a positive safe integer, `endpoint` passing `isPublicHttpsUrl`, and non-empty `paymailReference`. Any failure throws an `Error` whose message starts with `Imported payment`. It does no wallet derivation for this kind. `releaseImportedOutboxEntry` for a paymail row sets `status: 'unsent'` and clears `delivered`, `delivering`, `refused`, `receiverTxid`, `receiverNote`, `lastAttemptAt` and `lastError`: an imported row must not claim a delivery that this wallet did not see. The endpoint is not trusted. `ImportedOutboxApproval.tsx` shows the endpoint host beside the paymail address, so the person sees where the signed BEEF will go.

- [ ] **Step 1: Write the failing tests** in `paymailOutbox.test.ts` (use a Map-backed `fakeStorage()` as in `handleRail.test.ts`; build a real BEEF with `@bsv/sdk` for the import tests):
  - `savePaymailOutboxEntry stores a paymail row with status unsent and a pm id`.
  - `two saves in one millisecond get different ids` (mock `Date.now`).
  - `getOutboxEntries returns peerpay and paymail rows together; isPaymailEntry and isPeerPayEntry split them`.
  - `a row with no kind is a peerpay row`.
  - Regression guards (generic code, so they pass before the change; they prove paymail rows go through it): `quarantineImportedOutbox holds an unsent paymail row`, and the `unsentEntries` and `pruneExpiredSent` case below.
  - `validateImportedOutboxEntry accepts a paymail row whose beefHex hashes to txid`.
  - `validateImportedOutboxEntry rejects a paymail row whose txid differs from the beefHex txid`, `whose endpoint is http://`, `whose endpoint is a private host`, `with satoshis 0`, `with beefHex that is not BEEF`.
  - `releaseImportedOutboxEntry turns a validated paymail row into unsent and clears delivered, delivering, refused, receiverTxid and receiverNote`: the imported row carries all five set.
  - `unsentEntries and pruneExpiredSent handle paymail rows` (a sent paymail row older than 30 days is pruned).
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailOutbox.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the types and the three functions in `outbox.ts`.
- [ ] **Step 4: Fix every compile error the union causes.** Run `pnpm exec tsc --noEmit -p .` and fix each error. The rule: code that reads `token`, `recipient`, `messageBoxUrl` or `recipientHost` takes a `PeerPayOutboxEntry`. At a call site that gets rows from `getOutboxEntries`, narrow with `isPeerPayEntry`, or branch with `isPaymailEntry` where the screen must also show a paymail row. For `UniversalSend.tsx`, `WalletHomeScreen.tsx` and `ImportedOutboxApproval.tsx`: a paymail row shows `entry.paymail` as the recipient and `entry.satoshis` as the amount. In this task, the screens only compile and render the row. Their retry and cancel handlers branch in Task 7. Do not change any behaviour for a PeerPay row.
- [ ] **Step 5: Run** `pnpm exec tsc --noEmit -p .` (expected: no errors), then `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay packages/expo-wallet-toolbox/__tests__/monitor packages/expo-wallet-toolbox/__tests__/ui`. Expected: all PASS (the existing outbox tests prove that PeerPay rows are unchanged).
- [ ] **Step 6: Commit**

```bash
git add packages/expo-wallet-toolbox
git commit -m "feat(toolbox): paymail outbox entry kind"
```

### Task 5: Network txid check and a label-aware abort

**Files:**
- Modify: `TB/core/pay/rails/handle.ts` (`abortPeerPayNosend`, `isAbortSafe`)
- Create: `TB/core/pay/paymail/networkCheck.ts`
- Test: `TB/__tests__/pay/paymailNetworkCheck.test.ts`
- Test: add cases to `TB/__tests__/pay/handleRail.test.ts`: the `isAbortSafe` group, and a new `describe('abortNosendByTxid')`. The file does not import `abortNosendByTxid` or `abortPeerPayNosend` today, so add both imports.

**Interfaces:**
- Produces, in `handle.ts`:
  ```ts
  export async function abortNosendByTxid(
    wallet: Pick<HandleRailWallet, 'listActions' | 'abortAction'>,
    adminOriginator: string,
    txid: string,
    label: string
  ): Promise<boolean>
  ```
  The body is today's `abortPeerPayNosend` with `labels: [label]`. `abortPeerPayNosend(wallet, adminOriginator, txid)` stays exported and calls `abortNosendByTxid(..., 'peerpay')`. `isAbortSafe` treats an action with label `paymail` exactly as one with label `peerpay` (a missing row, or a `delivered` or `delivering` row, gives `{ aborted: false, needsAbandon: true }`).
- Produces, in `networkCheck.ts`:
  ```ts
  export type StatusFn = (txids: string[]) => Promise<{ status?: string; results?: { txid: string; status: string }[] }>
  export type NetworkVerdict = 'known' | 'unknown' | 'error'
  export const NETWORK_CALL_DEADLINE_MS = 10_000
  export function withDeadline<T>(work: Promise<T>, ms?: number): Promise<T>   // rejects with Error('deadline') after ms
  export function statusFnFromStorage(storage: { getServices(): unknown }): StatusFn
  export async function networkKnowsTxid(getStatusForTxids: StatusFn, txid: string, deadlineMs?: number): Promise<NetworkVerdict>
  ```
  `statusFnFromStorage` follows the wrapper at `WalletContext.tsx` (the `verifyDeclinedAborts` call): `storage.getServices()`, and if `getStatusForTxids` is not a function, the returned function throws `Error('status_unavailable')`. `networkKnowsTxid` runs the call inside `withDeadline` (default 10 s): a call that does not answer in time gives `'error'`. A throw, a top-level `status === 'error'`, or a missing `results` array gives `'error'`. A result row for the txid (compare lowercase) with status `mined` or `known` gives `'known'`. Any other outcome, including no row for the txid, gives `'unknown'`.

- [ ] **Step 1: Write the failing tests.**
  - `paymailNetworkCheck.test.ts`: `a StatusFn that never resolves gives error after the deadline` (fake timers), `withDeadline rejects after ms and passes a fast result through`, `known for mined`, `known for known`, `unknown for unknown`, `unknown when the txid has no row`, `error when the call throws`, `error when the top status is error`, `error when results is missing`, `txid compare ignores case`, `statusFnFromStorage throws status_unavailable when services lack getStatusForTxids`, `statusFnFromStorage passes the txids through`.
  - `handleRail.test.ts` additions (the `isAbortSafe` cases for `paymail` fail before the change; `abortPeerPayNosend still lists label peerpay` is a regression guard): `abortNosendByTxid lists by the label it is given` (assert `listActions` called with `{ labels: ['paymail'], limit: 1000 }`), `abortNosendByTxid returns false for { aborted: false }`, `abortPeerPayNosend still lists label peerpay`, `isAbortSafe refuses a paymail-labelled action with no row`, `isAbortSafe refuses a paymail row that is delivering`, `isAbortSafe allows a paymail row that is neither delivering nor delivered`.
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailNetworkCheck.test.ts packages/expo-wallet-toolbox/__tests__/pay/handleRail.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `abortNosendByTxid`, the `isAbortSafe` change and `networkCheck.ts`. The `isAbortSafe` change alone does not protect an Activity abort: its only caller, `onAbort` in `WalletHomeScreen.tsx`, calls it only for a `peerpay` label. Task 7 Step 4 changes that gate.
- [ ] **Step 4: Run** the same command. Expected: PASS (all old `handleRail` tests too).
- [ ] **Step 5: Commit** `feat(toolbox): network txid check and label-aware nosend abort`.

```bash
git add packages/expo-wallet-toolbox/core/pay packages/expo-wallet-toolbox/__tests__/pay
git commit -m "feat(toolbox): network txid check and label-aware nosend abort"
```

### Task 6: `sendViaPaymail`

**Files:**
- Create: `TB/core/pay/rails/paymail.ts`
- Test: `TB/__tests__/pay/paymailRail.test.ts`

**Interfaces:**
- Consumes: `withDeadline`, `NETWORK_CALL_DEADLINE_MS` (Task 5); `LegacyPaymailClient`, `PostBeefResult` (Task 3); `savePaymailOutboxEntry`, `updateOutboxEntry`, `markOutboxSent`, `removeOutboxEntry`, `PaymailOutboxEntry` (Task 4); `networkKnowsTxid`, `StatusFn` (Task 5); `abortNosendByTxid`, `broadcastNoSend`, `HandleRailWallet` (`./handle`); `TaskDrainOutbox.noteEnqueued()` (`../../monitor/TaskDrainOutbox`).
- Produces:
  ```ts
  export type PaymailFailure = 'not_sent' | 'refused' | 'maybe_sent' | 'abort_failed'
  export class PaymailSendError extends Error {
    constructor(readonly kind: PaymailFailure, message: string, readonly code: string)
  }
  // 'not_sent': nothing was spent (code: invalid_amount, send_all_unsupported, invalid_paymail, unsupported, unreachable, refused, invalid_destination, mint_failed)
  // 'refused': the receiver refused, the network does not know the txid, and the abort worked (code: recipient_refused)
  // 'maybe_sent': the result is unknown; the row stays unsent (codes: no_answer, status_unavailable, unreadable_receipt)
  // 'abort_failed': the receiver refused, but the abort did not work; the row stays unsent (code: abort_failed)
  export interface PaymailRailWallet extends Pick<HandleRailWallet, 'createAction' | 'listActions' | 'abortAction'> {}
  export interface PaymailRailDeps {
    wallet: PaymailRailWallet
    adminOriginator: string
    storage: { getKeyValue(key: string): Promise<string | undefined>; setKeyValue(key: string, value: string): Promise<void> }
    client: LegacyPaymailClient
    getStatusForTxids: StatusFn
    /** Wait between the two network checks. Default 4000 ms. Tests pass 0. */
    recheckDelayMs?: number
    sleep?: (ms: number) => Promise<void>
  }
  export interface PaymailSendResult { outboxId: string; txid: string; satoshis: number; broadcastPending: boolean }
  export function sendViaPaymail(args: PaymailRailDeps & { paymail: string; satoshis: number; note?: string }): Promise<PaymailSendResult>
  export const PAYMAIL_LABEL = 'paymail'
  export function paymailAddressLabel(paymail: string): string   // `paymail:${paymail.toLowerCase()}`
  /** Shared by send, retry and cancel (Task 7). `allowAbort` is true only for the first send. */
  export function settlePaymailPost(
    deps: PaymailRailDeps,
    entry: PaymailOutboxEntry,
    post: PostBeefResult,
    opts?: { allowAbort?: boolean }   // default true
  ): Promise<{ broadcastPending: boolean }>
  /** Two network checks with a delay between them. Returns 'known' if either says known, 'error' if either errors, else 'unknown'. Shared by send and cancel. */
  export function confirmUnknown(deps: Pick<PaymailRailDeps, 'getStatusForTxids' | 'recheckDelayMs' | 'sleep'>, txid: string): Promise<NetworkVerdict>
  /** Run `work` only if no other flow holds `txid`. Returns undefined at once when the txid is held. Releases in `finally`. */
  export function withTxidLock<T>(txid: string, work: () => Promise<T>): Promise<T | undefined>
  ```
  `withTxidLock` uses a module-level `Set<string>` of txids. `sendViaPaymail` takes the lock from the mint result on (the txid is known then) until `settlePaymailPost` returns. `retryPaymailDelivery` and `cancelPaymailPayment` (Task 7) take it too. A held txid makes retry a no-op, and makes cancel throw `PaymailSendError('maybe_sent', ..., 'in_progress')`.
  `settlePaymailPost` rules, in order:
  - `accepted`: `updateOutboxEntry` with `{ delivered: true, delivering: false, receiverTxid, receiverNote }`. If `receiverTxid` differs from `entry.txid` (compare lowercase), `console.warn` with both. Then `broadcastNoSend`. If it throws: keep the row `unsent` with `lastError`, call `TaskDrainOutbox.noteEnqueued()`, and return `{ broadcastPending: true }` (the receiver has the payment). Else `markOutboxSent` and return `{ broadcastPending: false }`.
  - `network` (no HTTP answer): write `lastAttemptAt` and `lastError`, call `TaskDrainOutbox.noteEnqueued()`, throw `PaymailSendError('maybe_sent', ..., code)` where `code` is `unreadable_receipt` for that message and `no_answer` otherwise.
  - `http`: `confirmUnknown`. `'error'` gives `lastError` `status_unavailable`, `noteEnqueued`, throw `maybe_sent / status_unavailable`. `'known'` goes to the `accepted` path with no receiver fields (the network has it). `'unknown'` (two checks, with `await sleep(recheckDelayMs)` between them): if `allowAbort` is false, write `refused: true` and `lastError` `recipient_refused`, do not abort, and throw `maybe_sent / refused_unconfirmed`; only an explicit Cancel can finish the row. If `allowAbort` is true: `abortNosendByTxid(..., 'paymail')` inside `withDeadline`. `true` gives `removeOutboxEntry` and throw `refused / recipient_refused` (message: the server's message). `false`, a throw or a deadline gives `lastError` `abort_failed`, `noteEnqueued`, throw `abort_failed`.
  - The `accepted` and `known` paths call one helper, `broadcastOrSettle`: `broadcastNoSend`; on a throw, `networkKnowsTxid` once more. If the network says `'known'` (the transaction is already mined or in a mempool, so `sendWith` may answer with a status other than `sending` or `unproven`), mark the row `sent` with `lastError: 'broadcast_not_confirmed'` and return `{ broadcastPending: false }`, so the drain does not loop on a payment that is complete. Otherwise keep the row `unsent`, call `noteEnqueued` and return `{ broadcastPending: true }`. The implementer must also read the wallet-toolbox `sendWith` code for an already-known txid and write the result in the PR description. The wallet then finishes its own local action through the monitor's status checks.

  `sendViaPaymail` order:
  1. `Math.round(Number(satoshis))`. Non-finite or `<= 0` throws `not_sent / invalid_amount`. A value over `2_099_999_999_999_998` (this includes the send-max sentinel `2099999999999999`) throws `not_sent / send_all_unsupported`. Both throw before any network call.
  2. `client.getP2pDestination(paymail, sats)`. A `failed` result throws `not_sent` with `code` = the result's `reason` (`refused` keeps code `refused`).
  3. Mint: `wallet.createAction({ description, labels: [PAYMAIL_LABEL, paymailAddressLabel(paymail)], outputs: destination.outputs.map(o => ({ lockingScript: o.script, satoshis: o.satoshis, outputDescription: 'Paymail payment' })), options: { noSend: true, randomizeOutputs: false } }, adminOriginator)`. `description` = `(note?.trim() || paymail).slice(0, 500).padEnd(5)`. Wrap the call in try/catch: a throw (insufficient funds, a permission denial) becomes `PaymailSendError('not_sent', <the error's message>, 'mint_failed')`, because nothing was spent. A result without `tx` or `txid` throws `not_sent / mint_failed`.
  4. `tx = Transaction.fromAtomicBEEF(created.tx)`. If `tx.id('hex')` differs from `created.txid`, or `tx.outputs[i]` does not equal `destination.outputs[i]` (script hex and satoshis) for each `i`, abort with `abortNosendByTxid` and throw `not_sent / mint_failed`. `beefHex = tx.toHexBEEF()`.
  5. `savePaymailOutboxEntry` with `endpoint: destination.beefEndpoint`, `paymailReference: destination.reference`. If it throws: `abortNosendByTxid` (warn if that fails) and rethrow.
  6. Inside `withTxidLock`: `updateOutboxEntry(..., { delivering: true })`, then `client.postBeef({ endpoint, beefHex, reference })`, then `settlePaymailPost` (`allowAbort: true`). Return `{ outboxId, txid, satoshis: sum of outputs, broadcastPending }`.

- [ ] **Step 1: Write the failing tests** in `paymailRail.test.ts`. Use `fakeStorage()` and a `fakeWallet()` like `handleRail.test.ts` (its `createAction` builds a real `Transaction` with the requested outputs and returns `{ txid, tx: tx.toAtomicBEEF() }`; with `options.sendWith` it returns `{ sendWithResults: [{ txid, status: 'sending' }] }`; `listActions` returns one action `{ txid, reference: 'ref1' }` after the mint; `abortAction` returns `{}`). Use a fake `client` (`getP2pDestination`, `postBeef` as `jest.fn()`), `getStatusForTxids` as `jest.fn()`, and `recheckDelayMs: 0`.
  - `happy path`: result `{ txid, satoshis: 1000, broadcastPending: false }`. `createAction` was called first with `options: { noSend: true, randomizeOutputs: false }`, labels `['paymail', 'paymail:deggen@handcash.io']` and the destination script. `postBeef` got `beefHex` equal to `Transaction.fromAtomicBEEF(tx).toHexBEEF()` and not equal to the AtomicBEEF hex. The second `createAction` was `{ options: { sendWith: [txid] } }`. The row is `sent` with `delivered: true` and `receiverTxid`.
  - `the outbox row exists before the POST`: inside the `postBeef` mock, read the row and assert `status: 'unsent'`, `delivering: true`, `beefHex`, `paymailReference`, `endpoint`.
  - `a receiver txid that differs from ours logs a warning and still sends` (spy on `console.warn`).
  - `multi-output destination`: two outputs (600 and 400) give `satoshis: 1000` and `outputs[1]` checked.
  - `send-all sentinel throws not_sent / send_all_unsupported with no network call`; `0`, `-5` and `NaN` throw `invalid_amount`.
  - `destination failures map to not_sent`: each `reason` from Task 3 with `createAction` never called.
  - `createAction throwing on the mint (insufficient funds) gives not_sent / mint_failed with the message, and no row`.
  - `mint without tx throws not_sent / mint_failed`; `tx whose output differs from the destination aborts and throws mint_failed`.
  - `save failure aborts the nosend and rethrows` (storage `setKeyValue` throws).
  - `network error: row stays unsent, no abort, maybe_sent / no_answer, TaskDrainOutbox.hasPending is true`; `getStatusForTxids` not called, `abortAction` not called.
  - `a 2xx with a bad body: maybe_sent / unreadable_receipt, no abort`.
  - `HTTP 503 and the network knows the txid (first check known)`: no abort, `sendWith` broadcast, row `sent`, result returned (not thrown).
  - `HTTP 503, unknown then known on the recheck`: no abort, row `sent`. (This is Review Focus 1.)
  - `HTTP 503, unknown twice, abort works`: `refused / recipient_refused`, `abortAction` called with `{ reference: 'ref1' }`, row removed, `listActions` called with `{ labels: ['paymail'], limit: 1000 }`.
  - `HTTP 503, unknown twice, abortAction returns { aborted: false }`: `abort_failed`, row stays `unsent`.
  - `HTTP 503 and getStatusForTxids never resolves (fake timers)`: after 10 s, `maybe_sent / status_unavailable`, no abort, the row stays `unsent`.
  - `HTTP 503, unknown twice, abortAction never resolves`: after 10 s, `abort_failed`, the row stays `unsent`.
  - `HTTP 503 and getStatusForTxids throws`: `maybe_sent / status_unavailable`, no abort, row stays `unsent`. (Review Focus 2.) Same with a result of `{ status: 'error' }`.
  - `accepted but the sendWith broadcast fails`: result `broadcastPending: true` (no throw), row `unsent` with `delivered: true`.
  - `known txid, sendWith answers with another status, network says known (mined)`: the row is marked `sent`, no throw, and `broadcastPending` is false.
  - `confirmUnknown returns known when the second check is known, error when either errors, unknown when both are unknown`.
  - `withTxidLock: a second flow on the same txid gets undefined at once, and the lock is released after a throw`.
  - `HTTP 404 from the receiver is a refusal path too` (non-2xx), `a 3xx is a refusal path too`.
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailRail.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `core/pay/rails/paymail.ts` per the order and rules above. Do not edit `handle.ts` here.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(toolbox): sendViaPaymail rail`.

```bash
git add packages/expo-wallet-toolbox/core/pay/rails/paymail.ts packages/expo-wallet-toolbox/__tests__/pay/paymailRail.test.ts
git commit -m "feat(toolbox): sendViaPaymail rail"
```

### Task 7: Retry, cancel, drain and screens for the paymail row

**Files:**
- Modify: `TB/core/pay/rails/paymail.ts` (add `retryPaymailDelivery`, `cancelPaymailPayment`)
- Modify: `TB/core/context/WalletContext.tsx` (the `TaskDrainOutbox` closure that builds `retry`)
- Modify: `TB/ui/components/pay/UniversalSend.tsx` (`handleRetry`, `handleCancel`)
- Modify: `TB/ui/screens/WalletHomeScreen.tsx` (`onFailedSendAgain`, which calls `retryDelivery`; `onAbort`, the Activity abort gate. This file has no `handleRetry`, `handleCancel` or `cancelOutboxPayment` call.)
- Modify: `TB/ui/txStatus.ts` (`PAYMENT_LABELS` gets `'paymail'`)
- Test: `TB/__tests__/pay/paymailRetryCancel.test.ts`
- Test: `TB/__tests__/monitor/taskDrainOutbox.test.ts` (one regression guard)
- Test: `TB/__tests__/ui/txStatusView.test.ts` (new case)
- Test: a new `TB/__tests__/ui/walletHomeAbortPaymail.test.tsx` (the `onAbort` gate), modelled on the nearest existing `WalletHomeScreen` test

**Interfaces:**
- Consumes: Task 6 (`PaymailRailDeps`, `settlePaymailPost`, `PaymailSendError`), Task 4, Task 5.
- Produces:
  ```ts
  export function retryPaymailDelivery(args: PaymailRailDeps & { entry: PaymailOutboxEntry }): Promise<void>
  export function cancelPaymailPayment(args: PaymailRailDeps & { entry: PaymailOutboxEntry }): Promise<{ aborted: boolean; sent: boolean }>
  export function resolveOrphanPaymailAction(args: Pick<PaymailRailDeps, 'wallet' | 'adminOriginator' | 'getStatusForTxids' | 'recheckDelayMs' | 'sleep'> & { txid: string }): Promise<{ aborted: boolean; sent: boolean }>
  ```
  `retryPaymailDelivery`: no-op unless `entry.status === 'unsent'` and `entry.refused !== true`. It is also a no-op when `withTxidLock` says that another flow holds the txid (the drain can fire while the first POST is in flight). It never aborts: it calls `settlePaymailPost` with `allowAbort: false`. Write `lastAttemptAt`. Re-read the row by id before each side effect and stop if it is gone (as `retryDelivery` does, XR-052). Re-derive the txid with `Transaction.fromHexBEEF(entry.beefHex).id('hex')`; a mismatch with `entry.txid` throws `Error('outbox_txid_mismatch')` before anything is posted or broadcast (XR-048). If `entry.delivered` is true: only `broadcastNoSend`, then `markOutboxSent`. Else: set `delivering: true`, `client.postBeef` with the stored `endpoint`, `beefHex` and `paymailReference` (the same BEEF and reference), then `settlePaymailPost`. Errors from `settlePaymailPost` are `PaymailSendError`; rethrow them (the drain treats a throw as a failure and backs off). A refusal in a retry sets `refused: true` on the row (Task 6), so the drain stops posting it.
  `cancelPaymailPayment`: re-read the row; a missing row gives `{ aborted: false, sent: false }`. If `entry.delivered` is true, throw `PaymailSendError('maybe_sent', ..., 'already_delivered')` (the receiver has it; cancel is not allowed; the retry finishes the broadcast). Otherwise take `withTxidLock` (held: throw `maybe_sent / in_progress`). Get the verdict: if the row has `delivering === true` or `lastAttemptAt` set (a POST may have gone out), use `confirmUnknown` (two checks); a row never posted may use one `networkKnowsTxid`. A single `'unknown'` after a POST is never safe to release (compare XR-103 in `build.ts`). `'error'` throws `maybe_sent / status_unavailable` and keeps the row. `'known'`: `broadcastOrSettle` (Task 6), `markOutboxSent` if it did not already, return `{ aborted: false, sent: true }`. `'unknown'`: `abortNosendByTxid(..., 'paymail')` inside `withDeadline`; on `true`, `removeOutboxEntry` and return `{ aborted: true, sent: false }`; on `false`, a throw or a deadline, keep the row, throw `abort_failed`. A paymail cancel ignores the `delivering` flag as a block: the network answer decides. There is no "abandon" mode for this kind, because abandon never aborts and would leave the funds locked.
  `resolveOrphanPaymailAction` handles a noSend `paymail` action that has no outbox row. This happens after a crash between the mint and the row save, or after a restore (`key_value_store` is not in the backup). It takes `withTxidLock`, runs `confirmUnknown`, then: `'known'` gives `broadcastNoSend` (return `{ aborted: false, sent: true }`); `'unknown'` gives `abortNosendByTxid(..., 'paymail')` (return `{ aborted: true, sent: false }`, or throw `abort_failed`); `'error'` throws `maybe_sent / status_unavailable`. `onAbort` calls it when the action has the `paymail` label and no row exists. Without it, `isAbortSafe` refuses such an action for ever and the funds stay locked.

- [ ] **Step 1: Write the failing tests** in `paymailRetryCancel.test.ts` (same fakes as Task 6; save a row through `savePaymailOutboxEntry` first):
  - `retry never aborts: HTTP 503 and unknown twice sets refused: true, keeps the row, calls no abortAction, and throws maybe_sent / refused_unconfirmed`; `a retry of a row with refused: true is a no-op`.
  - `retry is a no-op while a send holds the txid`: start `sendViaPaymail` with a `postBeef` that waits, call `retryPaymailDelivery` meanwhile, release. `postBeef` was called once.
  - `retry reposts the same beefHex, reference and endpoint`: `postBeef` got the stored values, byte for byte.
  - `retry after a network error then success marks the row sent and broadcasts`.
  - `retry of a delivered row only broadcasts` (`postBeef` not called).
  - `retry throws outbox_txid_mismatch for a row whose beefHex hashes to another txid`, with no POST and no broadcast.
  - `retry stops cleanly when the row was removed during the call`.
  - `retry is a no-op for a sent or import_hold row`.
  - `retry after a confirmed refusal aborts and removes the row`.
  - `cancel with the network unknown aborts and removes the row`; `cancel with the network knowing the txid broadcasts and marks sent`; `cancel with the status service down keeps the row and throws status_unavailable`; `cancel when the abort is refused keeps the row`; `cancel of a delivered row throws already_delivered`; `cancel of a delivering row (unknown POST) asks the network instead of refusing`; `cancel with a delivering row and unknown-then-known on the recheck broadcasts and does not abort`; `cancel while a send holds the txid throws in_progress`.
  - `resolveOrphanPaymailAction`: `unknown twice aborts`, `known broadcasts`, `status error keeps the action and throws`.
  - In `taskDrainOutbox.test.ts`: `drainUnsentEntries retries a paymail row through the same retry callback` (the callback receives the `PaymailOutboxEntry`). This is a regression guard: the drain code is generic and the case passes before Task 7.
  - In `txStatusView.test.ts`: `activityKind(false, ['paymail', 'paymail:a@b.io'])` is `'sent'`, and `txStatusView` for that action reads as sent, not spent. This fails before the `PAYMENT_LABELS` change.
  - In `walletHomeAbortPaymail.test.tsx`: an Activity abort of a `paymail` action whose row is `delivering`, `delivered`, or missing, with a status service that says `known`, does not call `abortAction`, and shows the `tx_abort_maybe_delivered` toast when the row is `delivered` or `delivering`. A `paymail` action with no row calls `resolveOrphanPaymailAction`, not `abortAction` directly. A `paymail` action with an `unsent` row that is neither `delivering` nor `delivered` aborts as usual.
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailRetryCancel.test.ts packages/expo-wallet-toolbox/__tests__/monitor/taskDrainOutbox.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** the two functions in `paymail.ts`.
- [ ] **Step 4: Wire the dispatch.** Import the new names in the UI files by deep path, never from the `@bsv/expo-wallet-toolbox` barrel. Existing UI tests replace that barrel (and `../../core/index`) with a fixed factory, so a new name imported from it is `undefined` there and the first `isPaymailEntry(entry)` throws. `createHandleRegistryClient` is already imported this way. The paths: `isPaymailEntry`, `isPeerPayEntry` from `core/peerpay/outbox`; `retryPaymailDelivery`, `cancelPaymailPayment`, `resolveOrphanPaymailAction` from `core/pay/rails/paymail`; `createLegacyPaymailClient` from `core/pay/paymail/client`; `statusFnFromStorage` from `core/pay/paymail/networkCheck`; `createRegistryResolver` from `core/identity/handleRegistry/resolver`. Each UI file builds one `createRegistryResolver({ pinned: getHandleRegistryConfig(selectedNetwork) })` in a `useMemo` per screen, and passes `statusFnFromStorage(storage)` as `getStatusForTxids`. In `WalletContext.tsx`, the `retry` callback of the `TaskDrainOutbox` drain: if `isPaymailEntry(entry)`, call `retryPaymailDelivery({ wallet: permissionsManager as never, adminOriginator, storage: phoneStorage!, client: createLegacyPaymailClient({ resolver }), getStatusForTxids: statusFnFromStorage(phoneStorage!), entry })`. Else keep today's code. For `resolver`, build one with `createRegistryResolver({ pinned: <the chain's registry pin from getHandleRegistryConfig(chain)> })` once per wallet build, if no shared resolver already exists in that file (use the existing one if the file has one). A chain without a registry config uses `createRegistryResolver({})`. In `UniversalSend.tsx`: `handleRetry` and `handleCancel` branch on `isPaymailEntry(entry)`: retry calls `retryPaymailDelivery`; cancel shows the existing "cancel this payment" confirm alert (no abandon sheet, no `delivered` branch) and calls `cancelPaymailPayment`. In `WalletHomeScreen.tsx`: `onFailedSendAgain` branches on `isPaymailEntry(entry)` before it calls `makePeerPayClient` (a paymail row has no message box), and calls `retryPaymailDelivery`. `onAbort` changes its gate from `action?.labels?.includes('peerpay')` to `action?.labels?.some(l => l === 'peerpay' || l === 'paymail')`, so the Activity Cancel chip checks the outbox for a paymail action too. Without this change, `isAbortSafe` is never called for a paymail action, and `abortAction` could free inputs for a payment that the receiver holds. For a `paymail` action with no row, `onAbort` calls `resolveOrphanPaymailAction` and does not call `abortAction`. Check that no other `abortAction` caller on the detail sheet bypasses `onAbort`. A `PaymailSendError` shows its `message` in the existing toast. These screens must not call `isMessageBoxNetworkError` for a paymail row. Then add `'paymail'` to `PAYMENT_LABELS` in `ui/txStatus.ts`, so `activityKind` and `txStatusView` read an outgoing paymail action as `sent`, not `spent`. Do not add `paymail` to `REDELIVERABLE_LABELS` (`detailActionKeys.ts`), `RESENDABLE_LABELS`, or the label check at `ActivityRow.tsx` line 335: those offer the PeerPay "send details again" flow, which does not work for a paymail payment. Showing the `paymail:<address>` label as the counterparty belongs to plan 3 (the app's activity mapping, plan 3 Task 10).
- [ ] **Step 5: Run** `pnpm exec tsc --noEmit -p .` (expected: no errors) and `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/` (expected: all PASS, including the existing `universalSend` UI tests).
- [ ] **Step 6: Commit** `feat(toolbox): retry, cancel and drain a paymail outbox row`.

```bash
git add packages/expo-wallet-toolbox
git commit -m "feat(toolbox): retry, cancel and drain a paymail outbox row"
```

### Task 8: Public exports, changelog and version

**Files:**
- Modify: `TB/core/index.ts` (exports)
- Modify: `TB/CHANGELOG.md`, `TB/package.json` (version)
- Test: `TB/__tests__/pay/paymailExports.test.ts`

**Interfaces:**
- Produces, in `core/index.ts` (add next to the existing `export * from './pay/rails'` block): `export * from './pay/rails/paymail'`, `export * from './pay/paymail/client'`, `export * from './pay/paymail/networkCheck'`, and `export { classifyPaymailDomain, classifyPaymailDomainDetailed } from './identity/handleRegistry/classify'` with `export type { PaymailClass, PaymailClassification, UnsupportedReason } from './identity/handleRegistry/classify'` and `export { createRegistryResolver } from './identity/handleRegistry/resolver'` with `export type { RegistryResolver, CapabilityDiscovery } from './identity/handleRegistry/resolver'`. If `tsc` reports a duplicate export name, drop that one name from the new line (see the note near line 375 of `core/index.ts`, which does this for `isCompressedPublicKey`).
- Plan 3 (the app) imports these names from `@bsv/expo-wallet-toolbox`: `classifyPaymailDomain`, `classifyPaymailDomainDetailed`, `createRegistryResolver`, `createLegacyPaymailClient`, `sendViaPaymail`, `PaymailSendError`, `statusFnFromStorage`, `isPaymailEntry`. Note: `createHandleRegistryClient` accepts a `resolver` argument, so the app can share one resolver and one cache between the classifier, the rail and the registry client.

- [ ] **Step 1: Write the failing test** `paymailExports.test.ts`. Put these two lines first, before any import, as `__tests__/mandala/colorBarrel.test.ts` does (the barrel loads native ESM that jest does not transform): `jest.mock('expo-secure-store', () => require('../__mocks__/secureStoreFake').fake)` and `jest.mock('expo-local-authentication', () => require('../__mocks__/localAuthFake').fake)`. Then `import * as toolbox from '../../core'` and assert `typeof` is `'function'` for each of the eight names above (`PaymailSendError` is a function; it is a class).
- [ ] **Step 2: Run** `pnpm exec jest --watchman=false packages/expo-wallet-toolbox/__tests__/pay/paymailExports.test.ts`. Expected: FAIL.
- [ ] **Step 3: Add the exports** to `core/index.ts`.
- [ ] **Step 4: Update the version and the changelog.** Set `"version": "0.27.0"` in `TB/package.json`. Add a `## 0.27.0` heading to `TB/CHANGELOG.md`, directly under `## Unreleased`, in the style of the 0.26.0 entry (use the exact line `## 0.27.0`; the publish workflow greps for it). The entry says, in short sentences: No native change, hosts do not rebuild. Added: `classifyPaymailDomain`, `sendViaPaymail`, the `paymail` outbox kind and its retry and cancel, `RegistryResolver.discoverCapabilities`. Host action: a host that supplies its own `RegistryResolver` must add `discoverCapabilities`. A host that reads outbox rows must handle the `OutboxEntry` union (`isPaymailEntry`). Changed: `abortPeerPayNosend` now calls the new `abortNosendByTxid`, `isAbortSafe` also guards `paymail` actions, and an outgoing `paymail` action reads as sent, not spent. Not added: no `@bsv/paymail` dependency.
- [ ] **Step 4a: Check the package needs nothing new.** Run `git diff origin/master -- packages/expo-wallet-toolbox/package.json`. Expected: only the version line changed. Run `grep -rn "@bsv/paymail" packages/expo-wallet-toolbox/core`. Expected: no output.
- [ ] **Step 5: Run the full CI checks.**

```bash
pnpm exec tsc --noEmit -p .
pnpm exec jest --ci packages/expo-wallet-toolbox/
(cd packages/expo-wallet-toolbox && npm pack --dry-run 2>&1 | tail -5)
```

Expected: no type errors, all tests PASS, and the pack list shows `core/pay/rails/paymail.ts`, `core/pay/paymail/client.ts`, `core/pay/paymail/networkCheck.ts` and `core/identity/handleRegistry/classify.ts`. If the jest coverage threshold (85/80/82/85) fails in `pnpm run test:ci`, add tests for the uncovered branches of the new files.

- [ ] **Step 6: Commit** `feat(toolbox): export the paymail classifier and rail; release 0.27.0`.

```bash
git add packages/expo-wallet-toolbox
git commit -m "feat(toolbox): export the paymail classifier and rail; release 0.27.0"
```

### Task 9: Release

No new code. The publish is by CI (npm OIDC). Ask the person before the push of the PR and again before the tag, because both are visible to others and the tag publishes to npm.

- [ ] **Step 1: Push the branch and open a PR** to `master` (`gh pr create`). The PR description lists the decision "no `@bsv/paymail` dependency" and the three host actions from the changelog. It ends with the attribution line that the session asks for. CI runs `verify` and the dry-run publish only.
- [ ] **Step 2: Wait for green CI** (`gh pr checks --watch`). Fix any failure with a new commit.
- [ ] **Step 3: After the PR is merged to `master`**, tag the merged commit and push the tag.

```bash
git fetch origin && git checkout master && git pull --ff-only
grep '"version"' packages/expo-wallet-toolbox/package.json   # expected: 0.27.0
git tag expo-wallet-toolbox-v0.27.0 $(git rev-parse HEAD)
git push origin expo-wallet-toolbox-v0.27.0
```

- [ ] **Step 4: Check the publish.** `gh run watch` on the `publish.yaml` run. Then `npm view @bsv/expo-wallet-toolbox@0.27.0 version`. Expected: `0.27.0`.
- [ ] **Step 5: Tell plan 3's executor** that the app must bump `@bsv/expo-wallet-toolbox` to `0.27.0` (exact pin, line 42 of the app `package.json`), set `MIN=[0,27,0]` in `scripts/check-toolbox-version.cjs`, and refresh the lockfile. The app has no toolbox patch. Do not add one. Also tell plan 3: the app must disable "send all" for a `paymail` target (the rail throws `send_all_unsupported`), and must map `PaymailSendError.kind` to the Send result: `not_sent` gives "Not sent", `refused` gives `refused: true`, `maybe_sent` and `abort_failed` give `maybeSent: true`.
- [ ] **Step 6: Remove the worktree** when done: `git worktree remove ~/git/bsv-wallet-paymail-send`.

---

## Self-Review

**Spec coverage.**
- Part 1 (classification): Task 1 (raw map, AD and public-URL checks kept), Task 2 (all four results, own domains, `peerpay` wins, "not secured" reason).
- Part 2 steps 1 to 6: Task 3 (destination checks), Task 6 (mint, plain BEEF, outbox before POST, sendWith, txid warning, refusal, unknown result), Task 5 (network check, abort by txid).
- Discovery inside the client: Task 3 uses `discoverCapabilities` and `isLegacyCapabilityUrl`, so no unchecked DNS. This replaces the spec's `PaymailClient` adapter. The spec allows it.
- Outbox kind `paymail` with retry and cancel and drain: Tasks 4 and 7. Spec fields `{ paymail, endpoint, reference, beefHex, satoshis, txid, note }` are all present (`reference` is named `paymailReference`, as the spec's own rule requires).
- Activity label: the `paymail` and `paymail:<address>` labels in Task 6. The status classification (`PAYMENT_LABELS`) is in Task 7. The counterparty display is plan 3's (Task 10 of plan 3).
- HTTP client timeout 15 s: Task 3. Release: Tasks 8 and 9.
- Not in this plan, by design: app routing, contacts, tokens disabled (plan 3); the `@bsv/paymail` dependency (decision above).

**Step scan.** Each code step names the file, the exact signature and the rule. Test steps name the cases. The bodies of the functions are left to the implementer. The ordering rules for `sendViaPaymail` and `settlePaymailPost` are given because the tests do not fix them alone.

**Type consistency.** `StatusFn`, `NetworkVerdict` (Task 5) are used in Tasks 6 and 7. `PaymailRailDeps` and `settlePaymailPost` (Task 6) are used in Task 7. `PaymailOutboxEntry` (Task 4) is used in Tasks 6 and 7. `abortNosendByTxid` (Task 5) is used in Tasks 6 and 7. `LegacyPaymailClient`, `PostBeefResult` (Task 3) are used in Tasks 6 and 7. `isLegacyCapabilityUrl` (Task 2) is used in Task 3. `CapabilityDiscovery` (Task 1) is used in Tasks 2 and 3.

**Review Focus.** All eight lines have a test: 1 and 2 in Task 6, 3 in Task 3, 4 in Task 6, 5 in Task 4, 6 in Task 1 and Task 2, 7 in Tasks 5 to 7, 8 in Tasks 5 and 6.

**Known limit (say it in the PR).** `getStatusForTxids` never says "confirmed absent". `unknown` only means "not found yet". The spec accepts the abort on that basis. The two checks with a delay reduce, but do not remove, the chance of a wrong abort when a receiver accepts and then errors. Both the first send and an explicit Cancel use the two checks. A background retry never aborts.
