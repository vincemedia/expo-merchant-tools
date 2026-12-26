# Paymail compatibility: pay and get paid by legacy paymail wallets

Date: 2026-11-24. Status: draft for approval. A test payment to HandCash is done (see below).

## Why

Users expect to send to and receive from other paymail wallets, HandCash first.
Today the wallet can pay a `name@domain` handle only when that domain serves our
handle lookup capability (`0ace65da5987`). HandCash does not serve it, so a
payment to `deggen@handcash.io` fails at resolve. A HandCash user also cannot pay
`someone@bitcoinsv.com`, because our paymail host serves only lookup
capabilities.

## Goals

1. A user types `name@domain` in Send. The wallet reads the domain's paymail
   capabilities and picks the rail:
   - **Modern (PeerPay):** the domain serves `0ace65da5987` (handle lookup).
     Behaviour stays as it is today.
   - **Legacy paymail:** the domain does not serve `0ace65da5987`, and it
     serves both `2a40af698840` (P2P payment destination) and `5c55a7fdb7bb`
     (P2P receive BEEF). The wallet pays through those two capabilities.
   - **Neither:** the wallet shows that this address cannot receive from this
     wallet. Nothing is spent.
2. A legacy paymail wallet (HandCash) pays `handle@bitcoinsv.com` in the same
   way that it pays a `paymail-brc100-bridge` alias today. Our host serves the
   bridge's capability set: `pki`, `f12f968c92d6` (public profile),
   `2a40af698840` (P2P destination), `5f1323cddf31` (P2P raw transaction),
   `5c55a7fdb7bb` (P2P BEEF), and `6745385c3fc0: false` (no sender
   validation). The payment
   arrives in the recipient's wallet through the existing PeerPay inbox, with no
   new receive code in the app.
3. The MessageBox server broadcasts received payments through BSV Broadcaster
   (Arcade) at `https://broadcast.bsvblockchain.tech`.

## Non-goals

- The old address capability (`paymentDestination`), PIKE and ordinals on our
  host. A later change can add them.
- P2P transaction metadata signatures (paymail `metadata.signature`). The test
  payment showed that HandCash does not need them.
- Token (Mandala) payments to legacy paymail. Only BSV goes on this rail.

## Anti-goals

- A legacy send must never spend funds that the receiver did not accept. A
  refusal leaves the wallet with its funds unlocked.
- The receive routes must never put a payment in an inbox before the transaction
  is broadcast and SPV-valid.
- A legacy domain must never get a handle lookup or registry write. Foreign
  domains stay read-only, as today.

## Facts found (2026-11-24)

- `paymail capabilities handcash.io`: SRV `cloud.handcash.io:443`. It serves
  `2a40af698840`, `5c55a7fdb7bb`, `5f1323cddf31`, `pki`, `paymentDestination`,
  `a9f510c16bde`, and `f12f968c92d6`. `6745385c3fc0` is disabled. It does not
  serve `0ace65da5987`.
- `bitcoinsv.com` SRV points to `messagebox.bsvblockchain.tech:443`. Its
  `.well-known/bsvalias` serves `0ace65da5987` and `43dcf83ddc5f` only.
- The wallet resolver (`expo-wallet-toolbox`
  `core/identity/handleRegistry/resolver.ts`) already does DNSSEC SRV through
  DoH and then reads `.well-known/bsvalias`.
- `@bsv/paymail` 2.5.1 `PaymailClient` has `getCapabilities`,
  `getP2pPaymentDestination` and `sendBeefTransactionP2P`. Its `HttpClient`
  uses the Node agent only when `process.release.name === 'node'`. In React
  Native it uses global `fetch`. Its SRV lookup uses DoH (`dns.google`).
- The existing handle send (`core/pay/rails/handle.ts`) mints with `noSend`,
  then delivers, then broadcasts. The legacy rail uses the same order.
- Incoming PeerPay payments are internalized with `paymentRemittance
  { derivationPrefix, derivationSuffix, senderIdentityKey: payment.sender }` and
  `outputIndex: token.outputIndex ?? 0` (`internalizeIncoming`).
- Arcade (`~/git/arcade`, module `github.com/bsv-blockchain/broadcaster`, live
  `v0.21.7`) accepts `POST /tx` with `{"rawTx": hex}` JSON, octet-stream, or
  text hex. It parses raw, EF or BEEF bytes. It has an anonymous rate-limited
  tier, and an API key is optional. It has no `/v1/tx` route. The README's
  `broadcaster/client` package no longer exists.
- The go-sdk `transaction/broadcaster.Arc` (v1.7.8, which MessageBox already
  uses) posts to `ApiUrl + "/tx"`. With `ApiUrl =
  https://broadcast.bsvblockchain.tech` it reaches Arcade's route directly.
- go-paymail (`~/git/go-paymail/server`) implements both P2P capabilities on
  gin. MessageBox uses `net/http` `ServeMux`.
- The reference receive implementation is `~/git/paymail-brc100-bridge`
  (`app/api/paymail/destinations` and `beef`).

## Approaches considered

**Receive-side broadcast (the user decided):**
- **A, chosen:** MessageBox checks the outputs, broadcasts, checks SPV, and then
  writes the payment to `payment_inbox`. This matches the paymail spec and
  gives the sender a real txid. The user changed it to broadcast through Arcade.
- **B, rejected:** MessageBox queues the payment unbroadcast, and the wallet
  broadcasts at internalize. This breaks the spec, and the sender sees
  "accepted" before the network has the transaction.

**Receive routes (my call):** implement the routes again in MessageBox's
`net/http` handlers, with go-paymail's `p2p_payment_destination.go` and
`p2p_receive_transaction*.go` as the reference. Importing go-paymail's server
would bring in gin and its own router and config model. The user suggested
reimplementation.

**Sender rail location (my call):** a new rail in `expo-wallet-toolbox`
(`core/pay/rails/paymail.ts`), next to `handle.ts`. The resolver, the outbox
and the other rails are there. The app keeps only the routing in
`useSendPayment` and the Send screen. A rail only in the app would duplicate
the mint and outbox logic.

**Broadcaster client (the user decided, method is my call):** the go-sdk ARC
broadcaster pointed at Arcade. Arcade has no Go client package today.

## Design

### 1. Wallet: capability classification (`expo-wallet-toolbox`)

Add `classifyPaymailDomain(domain)` →
`'peerpay' | 'legacy' | 'unsupported' | 'failed'`.

- It reads capabilities through the resolver that exists, which already caches
  the well-known document. The resolver must expose the raw capability map, not
  only the lookup endpoints.
- The resolver keeps its DNSSEC (AD flag) and `isPublicHttpsUrl` checks. A
  domain whose SRV answer is not authenticated classifies as `unsupported`,
  with copy that says the domain is not secured.
- `.well-known` on our host keeps `0ace65da5987` and `43dcf83ddc5f` and adds
  the legacy pair.
- `peerpay` when `0ace65da5987` is present. This wins even if the domain also
  serves the legacy pair, because our own host will serve both after part 3.
- `legacy` when `2a40af698840` and `5c55a7fdb7bb` are both string URLs.
- `unsupported` when the document loads and has neither.
- `failed` when DNS or HTTP gives no answer. The UI shows an error and lets the
  user try again.

Our own domains (`bitcoinsv.com`, the build's registry domain) are always
`peerpay` and skip the lookup.

### 2. Wallet: legacy paymail rail

`sendViaPaymail({ wallet, adminOriginator, storage, paymail, satoshis, note })`:

1. `PaymailClient.getP2pPaymentDestination(paymail, satoshis)` returns
   `{ outputs: [{ script, satoshis }], reference }`. Check that each script is
   valid hex and each amount is a positive integer. Check that the sum equals
   the requested amount. If any check fails, stop. Nothing is spent.
2. `wallet.createAction` with those outputs, `options: { noSend: true,
   randomizeOutputs: false }`, label `paymail`, and a description from the note
   or `paymail`.
3. `PaymailClient.sendBeefTransactionP2P(paymail, beefHex, reference)`, with
   no metadata. `beefHex` is plain BEEF:
   `Transaction.fromAtomicBEEF(created.tx).toHexBEEF()`. HandCash refuses
   AtomicBEEF. Before step 3, write an outbox entry, as `sendViaHandle` does.
4. On success: `createAction({ options: { sendWith: [txid] } })` to broadcast
   from our side too. The test payment showed this works after HandCash
   accepts. Record the receiver's `txid` and `note`. Compare the
   receiver's `txid` with ours, and log a warning if they differ.
5. On refusal (see "Refusal and abort" below): abort, and the UI says that
   the recipient's wallet refused it.
6. On a timeout or network error at step 3: the result is unknown. Keep the
   outbox entry `unsent`, show `maybeSent`, and do not abort. The existing
   outbox retry and cancel UI applies. A retry sends the same BEEF and
   reference again.

Activity shows the counterparty as the paymail address. Store it on the action
with a label or description, as the handle rail does for handles.

**Discovery inside `PaymailClient` (my call).** `PaymailClient` must not do its
own unchecked discovery through `dns.google`. Construct it with
`dnsOptions.dns` set to an adapter over our resolver. The adapter returns the
SRV target only when our resolver accepted it, with `isSecure: true`. If the
adapter cannot carry a check, the rail posts to the endpoint URLs that the
classifier returned, with the toolbox's bounded fetch. It then uses
`@bsv/paymail` only for types and the capability constants.

**Outbox (my call).** Add a new outbox entry kind, `paymail`:
`{ paymail, endpoint, reference, beefHex, satoshis, txid, note }`. Its retry
posts the same BEEF and reference to the same endpoint again. Its cancel runs
the abort below. `TaskDrainOutbox` and the retry/cancel UI handle the new kind.

**Refusal and abort (my call).** "Reference" in the wallet means the wallet
action's reference. The paymail reference is `paymailReference`.
- A timeout or a network error with no HTTP answer is an unknown result. The
  entry stays `unsent` in the outbox. Nothing is aborted automatically.
- Any HTTP answer that is not 2xx is a probable refusal. HandCash sends a
  malformed-transaction refusal as 503, so the status code alone does not
  separate a refusal from a server fault. Before an abort, the wallet asks
  the network whether it knows the txid. It uses the toolbox's own services
  (`getStatusForTxids`) or WhatsOnChain, not Arcade, because Arcade knows
  only the transactions submitted to it. If the network knows the txid, the
  payment is sent and nothing is aborted. If not, the wallet aborts.
- Abort with `abortAction` on the txid. The test payment showed that this
  works on a `noSend` action. If the abort is refused, keep the entry `unsent`
  and show it in the outbox.

`@bsv/paymail` goes in as a dependency of `expo-wallet-toolbox` and the app
(peer `@bsv/sdk` `^4.0.1` matches). Construct `PaymailClient` with a bounded
`HttpClient` timeout of 15 s.

### 3. App: routing (`bitcoin-sv-wallet`)

- `SendTarget` gets a third kind: `{ kind: 'paymail'; paymail: string; name?:
  string }`.
- When the user enters `name@domain`, the Send screen classifies the domain.
  `peerpay` uses the current resolve path. `legacy` makes a `paymail` target.
  `unsupported` shows an inline error.
- `useSendPayment` sends a `paymail` target through `sendViaPaymail`. It skips
  the live (direct pay) attempt and the message-box fallback prompt.
- Contacts can save a legacy paymail as a handle, as today
  (`rosa@handcash.io`). The key check (`keyCheck.ts`) is skipped for legacy
  domains, because they have no certificate. The UI must not show a verified
  badge for them.
- Tokens: the asset picker disables tokens for a `paymail` target.

### 4. MessageBox: receive routes (`go-message-box-server`)

Config (all optional; the feature is on only when `PAYMAIL_DOMAIN` is set,
`P2P_RECEIVE_ENABLED=true`, and a broadcaster URL is set):

- `BROADCASTER_URL` (`https://broadcast.bsvblockchain.tech`)
- `BROADCASTER_API_KEY` (optional)
- `P2P_DESTINATION_TTL` (default `24h`)
- `WOC_API_KEY` (optional), for parent lookups on the raw-transaction route

`.well-known/bsvalias` keeps its two lookup capabilities and adds the bridge's
set (`app/api/paymail/route.ts` in the bridge):

- `pki`: `{PAYMAIL_HOST}/api/bsvalias/id/{alias}@{domain.tld}`
- `f12f968c92d6`: `{PAYMAIL_HOST}/api/bsvalias/public-profile/{alias}@{domain.tld}`
- `2a40af698840`: `{PAYMAIL_HOST}/api/bsvalias/p2p-payment-destination/{alias}@{domain.tld}`
- `5f1323cddf31`: `{PAYMAIL_HOST}/api/bsvalias/receive-transaction/{alias}@{domain.tld}`
- `5c55a7fdb7bb`: `{PAYMAIL_HOST}/api/bsvalias/beef/{alias}@{domain.tld}`
- `6745385c3fc0`: `false`

**`GET /api/bsvalias/id/{paymail}`** (pki): for an active handle, return
`{ "bsvalias": "1.0", "handle": paymail, "pubkey": <anyone public key> }`.
If there is no active handle, return 404. This is the bridge's answer (my call
to copy it). The `anyone` key is the sender key in every derivation below, and
the recipient's identity key stays out of the paymail routes. The bridge
answers for any alias; ours answers only for an active handle.

**`GET /api/bsvalias/public-profile/{paymail}`**: for an active handle, return
`{ "name": <handle>, "avatar": <avatar from the profile certificate, else a
fixed BSV Wallet icon URL> }`. If there is no active handle, return 404.

**`POST /api/bsvalias/p2p-payment-destination/{paymail}`**, body
`{ "satoshis": n }`:

1. Check that the domain equals `PAYMAIL_DOMAIN` and the alias is a valid
   handle. Find the active handle record, which gives the identity key. If
   there is none, return 404.
2. Check that `satoshis` is a positive integer at or under a cap.
3. Derive a BRC-29 output. The sender is the `anyone` key (private key 1). The
   protocol is `[2, "3241645161d8"]`. `derivationPrefix` and
   `derivationSuffix` are 16 random bytes each, base64. The key ID is
   `prefix + " " + suffix`, and the counterparty is the recipient's identity
   key. Lock with P2PKH. This is the bridge's method with random values in
   place of the alias and the timestamp.
4. Store `{ reference (random, 32 hex), recipient identity key, handle,
   script, satoshis, prefix, suffix, createdAt, acceptUntil, purgeAt,
   usedTxId }` in a new Mongo collection. `acceptUntil` = now + TTL ends the
   window for new payments. A TTL index on `purgeAt` deletes the record, and
   `purgeAt` is 30 days after creation or after delivery. The record is the
   only copy of the prefix and suffix, so it must outlive any payment that a
   sender broadcast itself after an error from us.
5. Return `{ "outputs": [{ "script", "satoshis" }], "reference" }`.

**`POST /api/bsvalias/beef/{paymail}`**, body
`{ "beef", "reference", "metadata"? }`:

1. Load the destination by `reference`. If it is missing, past its accept
   window, or for another handle, return 404 or 400. If it is used by another
   txid, return 409 before any broadcast.
2. Parse `beef` (hex). Accept plain BEEF V1 and V2, and AtomicBEEF, because
   senders differ. It must have exactly one subject transaction.
   Find the output whose script and amount equal the destination's. If there
   is none, return 400.
3. Verify the BEEF with go-sdk `spv.Verify` and a WhatsOnChain chain tracker
   (`chaintracker.NewWhatsOnChain`, mainnet, `WOC_API_KEY`). Do this before
   the broadcast. Arcade trusts the parent data that the sender supplies, and
   it has no wait-for option, so its intake answer alone does not prove the
   parents. Without this step, a forged parent puts a false "Payment
   received" push in any inbox. If the check fails, return 400 and do not
   broadcast.
4. Broadcast with go-sdk `broadcaster.Arc{ ApiUrl: BROADCASTER_URL, ApiKey }`.
   Accept success or "already known". The builder confirms in `~/git/arcade`
   how Arcade reports a duplicate, and adds a test for it. On any other answer, return 400 with
   Arcade's reason, and do not mark the destination used.
5. Mark the destination used, atomically, keyed by reference. A second POST
   with the same reference after success returns the same txid
   (idempotent). If two different transactions race past step 1, both are
   on the network and both pay the recipient's script, so both are delivered.
   The inbox message ID is `p2p-<txid>`.
6. Insert a message for the recipient in `payment_inbox`. The sender is the
   `anyone` identity key (`0279be…1798`), and the body is a PeerPay token:
   `{ customInstructions: { derivationPrefix, derivationSuffix }, transaction:
   AtomicBEEF bytes for the subject txid, amount, outputIndex, note:
   metadata.note, paymail: metadata.sender }`. It goes through the same
   delivery path as `sendMessage` (live socket and FCM push). Delivery fees
   and permissions do not apply, because the server is the writer.
7. Return `{ "txid", "note": "" }`.

The message body is plaintext JSON (my call). The server sees the whole
transaction already, because it broadcasts it, so encryption hides nothing
from it. Before the server work starts, a short test confirms three things.
`paymentFromMessage` must accept a plaintext body from sender `anyone`. No
app filter drops that sender. The live socket and the push path deliver it.

**`POST /api/bsvalias/receive-transaction/{paymail}`** (raw transaction),
body `{ "hex", "reference", "metadata"? }`. This follows the bridge's
`app/api/paymail/tx` route:

1. Do steps 1 and 2 of the BEEF route, with the raw transaction in place of
   the BEEF subject.
2. Build a BEEF. For each input's parent, fetch
   `https://api.whatsonchain.com/v1/bsv/main/tx/{txid}/beef` (rate-limited,
   with `WOC_API_KEY` when set). For an unmined parent that has no BEEF yet,
   fetch its raw hex (`/tx/{txid}/hex`) and repeat for its own parents, to a
   depth of 10. If a parent still cannot be fetched, return 503 and do not
   mark the destination used.
3. Continue from step 4 of the BEEF route: broadcast to Arcade, mark used,
   insert the PeerPay message, and return `{ txid }`.

The bridge broadcasts first and fetches parents after. We fetch parents
first, because Arcade validates scripts against the parents' outputs and the
inbox token needs a full BEEF anyway.

All five routes join the public lookup mux, outside auth, behind the existing
lookup rate limiter. Add them to the Swagger docs.

### 5. Wallet: receive display

`internalizeIncoming` already credits the payment (proven by plan 1 Task 0).
The activity label is not solved yet. `@bsv/message-box-client` 2.7.0
`normalizePaymentToken` keeps only `customInstructions`, `transaction`,
`amount` and `outputIndex`, so the token's `paymail` (and the existing
`note`) never reach the app. Plan 3 decides how the label reaches the app.
One way is a client change that keeps bounded `note` and `paymail` strings.
Until then, the row shows the abbreviated `anyone` key. A token must never
carry a `sender` field, because the client drops such a message.

### 6. Infra (`bsva-infra-flux`)

In `apps/base/messagebox/mainnet`, add `P2P_RECEIVE_ENABLED=true` and
`BROADCASTER_URL=https://broadcast.bsvblockchain.tech` (and the API key secret,
if one is issued). Do not change the SRV record.

## Order of work

1. MessageBox receive routes, behind the flag, with tests. Deploy with the flag
   off, then on.
2. The toolbox rail and classification, with tests against a fake paymail
   server. Release `expo-wallet-toolbox`.
3. The app routing and UI.
4. An end-to-end test with real money in small amounts: HandCash → our handle,
   and our wallet → `deggen@handcash.io`.

## Security notes

- An `anyone` sender makes the BRC-42 shared secret public. Anyone who knows
  the recipient's identity key can link these outputs to the recipient. Only
  the recipient can spend them. The bridge accepts the same trade-off. Random
  prefixes and suffixes stop an observer from reproducing a derivation without
  the stored values.
- The receive routes are public. The rate limiter, the satoshi cap, the
  destination TTL and the one-use reference limit the abuse.
- `metadata.sender` and `metadata.note` are unverified. Show them as text and
  never as an identity.

## Owner decisions (2026-11-24, after the plans)

1. No `@bsv/paymail` dependency in the toolbox. A small legacy client posts to
   the endpoints that our resolver found, with the toolbox's bounded fetch.
   `@bsv/paymail` brings `express` and `joi` into every host app, and its own
   discovery skips our DNSSEC and public-URL checks. This replaces part 2's
   "`@bsv/paymail` goes in as a dependency".
2. The send side ships on in the first release. There is no build flag.
3. A legacy paymail cannot be saved as a contact in this project. Contacts are
   keyed by identity key. A keyless contact needs its own design.
4. The HandCash label on received payments is in scope:
   `@bsv/message-box-client` 2.8.0 keeps bounded `note` and `paymail`
   strings, and toolbox 0.28.0 saves a wallet label from them.

## Test payment results (2026-11-24)

A test script (`WalletClient('auto')` to BSV Desktop, `@bsv/paymail` 2.5.1)
sent 1,000 sats to `deggen@handcash.io`.

1. `getP2pPaymentDestination` needs no sender authentication. HandCash
   returned one P2PKH output and a JWT `reference`.
2. **AtomicBEEF is refused.** HandCash answered HTTP **503** with
   `Invalid transaction - Invalid state: Invalid length while reading
   varlength buffer`. `abortAction` on the txid unlocked the funds.
3. **Plain BEEF is accepted with no `metadata`.** The hex came from
   `Transaction.fromAtomicBEEF(tx).toHexBEEF()`. HandCash returned
   `{ txid }`, and that txid was equal to ours. `sendWith` then broadcast from
   our side too. Txid
   `15bed688d2f5e7db96c3763d35fb827400cbe77a06ae865fda47e0a0b8e9867f` is on
   the network (WhatsOnChain). The recipient confirmed that the HandCash app
   showed the payment at once.
4. Arcade `GET /tx/{txid}` answered `transaction not found` for that txid.
   Arcade knows only the transactions that were submitted to it, so it cannot
   tell the wallet whether a payment reached the network.

The design below uses these results. Metadata signatures are not needed for
HandCash, so they stay out of scope.

## Left to the builder

- Exact error copy and i18n keys.
- The satoshi cap on destinations.
- Whether the Mongo collection reuses the handle store or gets its own store
  interface.
- Test structure.
