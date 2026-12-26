# Paymail Receive on MessageBox Implementation Plan (plan 1 of 3)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A legacy paymail wallet (HandCash) pays `handle@bitcoinsv.com`. MessageBox serves the bridge's P2P capability set, broadcasts through Arcade, and writes the payment into the recipient's `payment_inbox` as a PeerPay message.

**Architecture:** A new package `pkg/p2p` holds the pure parts: BRC-29 derivation from the `anyone` key, BEEF assembly, and the inbox token. New handlers in `pkg/handlers/p2p.go` join the existing public lookup mux. A new `storage.P2PDestinationStore` (Mongo only) keeps one-use destinations with a TTL. A `p2p.Broadcaster` interface wraps go-sdk's `broadcaster.Arc` pointed at Arcade. A `p2p.Verifier` wraps go-sdk `spv.Verify` with a WhatsOnChain chain tracker. A `p2p.ParentFetcher` interface wraps WhatsOnChain for the raw-transaction route.

**Tech Stack:** Go (module `github.com/bsv-blockchain/go-message-box-server`), `net/http` `ServeMux`, go-sdk v1.7.8 (`wallet`, `transaction`, `transaction/broadcaster`, `script`), MongoDB, testify.

**Spec:** `docs/superpowers/specs/2026-11-24-paymail-compatibility-design.md` (in the `bitcoin-sv-wallet` repo), section "4. MessageBox: receive routes" and "6. Infra".

**Repos:** tasks 1 to 9 in `~/git/go-message-box-server` (new branch `feat/paymail-p2p-receive`). Task 10 in `~/git/bsva-infra-flux`. Plans 2 (toolbox send rail) and 3 (app routing) follow.

## Global Constraints

- The feature is on only when `PAYMAIL_DOMAIN` is set, `P2P_RECEIVE_ENABLED=true`, and `BROADCASTER_URL` is set. With any of them missing, `.well-known/bsvalias` is byte-for-byte what it is today.
- `.well-known/bsvalias` keeps `0ace65da5987` and `43dcf83ddc5f`.
- Capability URLs (exact): `pki` → `{PAYMAIL_HOST}/api/bsvalias/id/{alias}@{domain.tld}`; `f12f968c92d6` → `{PAYMAIL_HOST}/api/bsvalias/public-profile/{alias}@{domain.tld}`; `2a40af698840` → `{PAYMAIL_HOST}/api/bsvalias/p2p-payment-destination/{alias}@{domain.tld}`; `5f1323cddf31` → `{PAYMAIL_HOST}/api/bsvalias/receive-transaction/{alias}@{domain.tld}`; `5c55a7fdb7bb` → `{PAYMAIL_HOST}/api/bsvalias/beef/{alias}@{domain.tld}`; `6745385c3fc0` → JSON `false`.
- Derivation: sender private key = go-sdk `wallet.AnyoneKey()` (private key 1). Protocol `{SecurityLevel: 2, Protocol: "3241645161d8"}`. `derivationPrefix` and `derivationSuffix` = base64 (std, padded) of 16 random bytes each. Key ID = `prefix + " " + suffix`. Counterparty = the recipient's identity key. Lock = P2PKH.
- Inbox message: box `payment_inbox`, sender = anyone public key hex `0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798`, body = JSON `{"message": "<token JSON as a string>"}`. Token = `{"customInstructions":{"derivationPrefix","derivationSuffix"},"transaction":[AtomicBEEF bytes as numbers],"amount":n,"outputIndex":n,"note"?:string,"paymail"?:string}`.
- The token must never contain a `sender` field. `@bsv/message-box-client` 2.7.0 `paymentFromMessage` drops any message whose token `sender` differs from the message sender. Task 0 showed that the client keeps only `customInstructions`, `transaction`, `amount` and `outputIndex`. `note` and `paymail` are still written, for a future client that keeps them.
- Destination accept window default `24h` (`P2P_DESTINATION_TTL`). Records are kept 30 days after creation or after delivery (`purgeAt`), never deleted at the end of the accept window. Satoshi cap default `1000000000` (`P2P_MAX_SATOSHIS`, my call: 10 BSV).
- Accept BEEF V1, V2 and AtomicBEEF on the BEEF route.
- SPV-verify every payment (`spv.Verify`, WhatsOnChain chain tracker) before the broadcast. Arcade trusts sender-supplied parents and has no wait-for option.
- The paying transaction is the one with an output that pays the destination's script and amount, never "the last transaction" by convention.
- Inbox message ID = `"p2p-" + txid`.
- Never mark a destination used, and never write the inbox, unless the broadcast succeeded or Arcade reported the transaction already known.
- Error bodies use the existing `writeError(w, status, code, description)` shape.

## Review Focus

1. **Replay of one reference** (a sender retries after a lost response): the second POST with the same reference and the same transaction returns 200 and the same txid, and writes no second inbox message. Test in Task 7.
2. **Two different transactions for one reference**: the second is refused with 409 and is never broadcast. Test in Task 7.
3a. **A forged parent** (a fake merkle path in the sender's BEEF): no broadcast, no message, no push. Test in Task 7.
3. **A handle released between destination and payment**: the payment still goes to the identity key stored on the destination, not to the handle's current owner. Test in Task 7.
4. **Shared rate-limit bucket**: Traefik hides client IPs, so all public routes share one `LOOKUP_RATE_PER_MIN` bucket. A HandCash payment needs 3 to 4 public calls. Task 9 adds a separate bucket for the P2P routes (`P2P_RATE_PER_MIN`, default 120) and a test that lookup traffic cannot starve it.
5. **Arcade answers "already known" for a transaction that HandCash broadcast too**: it counts as success. Test in Task 6.

---

### Task 0: Confirm the wallet accepts a server-written inbox message

No production code. This confirms the design's one untested assumption before any server work.

- [ ] **Step 1:** Run a local MessageBox (`docker-compose up`, Mongo backend). Insert one row with `storage.NewMessage{MessageID: "p2p-test", Recipient: <a test wallet identity key>, MessageBox: "payment_inbox", Sender: "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798", Body: <InboxBody of a real 1,000-sat token>}`. Make the token with `@bsv/sdk` from a funded test wallet that pays the BRC-29 script for that prefix and suffix.
- [ ] **Step 2:** Point a dev build of the app (or a Node script with `PeerPayClient` and `internalizeIncoming` from `expo-wallet-toolbox`) at the local server. Expected: `listIncomingPayments` returns the payment (its `safeParse` gets an object on this path, not a string), `internalizeIncoming` credits it, and the live socket shows no error.
- [ ] **Step 3:** Write the result in the PR description. If any part fails, stop and report. The body format in Task 3 changes first.

**Result (2026-11-24, done by hand):** PASS. A local `main` MessageBox (Mongo) held a hand-inserted `p2p-<txid>` message from the `anyone` key, with body `{"message":"<token json>"}`. `PeerPayClient.listIncomingPayments` (2.7.0) returned it. `internalizeAction` with the `internalizeIncoming` arguments answered `{"accepted":true,"satoshis":1000}` in BSV Desktop (txid `38f8f4197305862cd6c970654e58039f721ac98e586e10a41ac09ee8f47c0c60`), and `acknowledgeMessage` removed it. The client dropped `note` and `paymail` (see Global Constraints). The live socket was not tested.

### Task 1: Destination store

**Files:**
- Modify: `pkg/storage/types.go` (add `P2PDestination`)
- Create: `pkg/storage/p2p.go` (interface and errors)
- Create: `pkg/storage/mongostore/p2p.go`
- Modify: `pkg/storage/mongostore/mongostore.go` (`EnsureSchema` adds the collection indexes)
- Create: `pkg/storage/storagetest/p2p.go` (conformance suite)
- Modify: `pkg/storage/mongostore/mongostore_test.go` (run the suite under `MONGO_TEST_URI`)
- Create: `pkg/handlers/fakestore_p2p_test.go` (in-memory fake for handler tests)

**Interfaces:**
- Produces:
  ```go
  type P2PDestination struct {
      Reference        string    // 32 lowercase hex, random
      Handle           string
      IdentityKey      string    // recipient, 66 hex
      Script           string    // locking script hex
      Satoshis         uint64
      DerivationPrefix string
      DerivationSuffix string
      CreatedAt   time.Time
      AcceptUntil time.Time  // no new payment after this
      PurgeAt     time.Time  // TTL index; CreatedAt+30d, then delivery+30d
      UsedTxID    string     // "" until a payment lands
  }
  var ErrDestinationNotFound = errors.New("p2p destination not found")   // missing, or past AcceptUntil with no UsedTxID
  var ErrDestinationUsed     = errors.New("p2p destination already used by another transaction")
  type P2PDestinationStore interface {
      CreateDestination(ctx context.Context, d P2PDestination) error
      GetDestination(ctx context.Context, reference string, now time.Time) (*P2PDestination, error)
      // MarkDestinationUsed sets UsedTxID and PurgeAt = now+30d atomically when UsedTxID is "". Same txid again: nil. Other txid: ErrDestinationUsed.
      MarkDestinationUsed(ctx context.Context, reference, txid string, now time.Time) error
  }
  ```

- [ ] **Step 1: Write the conformance suite `storagetest.RunP2PDestinationTests(t, newStore func(t) storage.P2PDestinationStore)`** with these cases:
  - `create then get` returns an equal record (times compared at millisecond precision).
  - `get unknown reference` → `ErrDestinationNotFound`.
  - `get after AcceptUntil` (pass `now = AcceptUntil + 1ms`) on an unused record → `ErrDestinationNotFound`. On a used record → the record (a replay after the window still succeeds).
  - `mark used` moves `PurgeAt` to `now + 30d`.
  - `mark used once` → nil, then get shows `UsedTxID == txid`.
  - `mark used same txid twice` → nil both times.
  - `mark used other txid` → `ErrDestinationUsed`, and `UsedTxID` stays the first txid.
  - `concurrent mark used with two txids` (two goroutines) → exactly one nil and one `ErrDestinationUsed`.
- [ ] **Step 2: Run** `MONGO_TEST_URI=mongodb://localhost:27017 go test ./pkg/storage/mongostore/ -run P2P -v`. Expected: FAIL (`RunP2PDestinationTests` has no backend).
- [ ] **Step 3: Implement the Mongo store** in collection `p2p_destinations`, `_id` = reference. `EnsureSchema` adds a TTL index on `purgeAt` with `expireAfterSeconds: 0`. `MarkDestinationUsed` is one `FindOneAndUpdate` with filter `{_id, usedTxId: ""}`. On no match, read the record and return nil if `usedTxId == txid`, else `ErrDestinationUsed`.
- [ ] **Step 4: Implement the fake** (map plus mutex) in `fakestore_p2p_test.go`, and run the same suite against it in a test in that file.
- [ ] **Step 5: Run** the Step 2 command and `go test ./pkg/handlers/ -run P2PFake`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(storage): one-use p2p paymail destinations`.

### Task 2: Config

**Files:**
- Modify: `pkg/config/config.go`, `pkg/config/config_test.go`

**Interfaces:**
- Produces: `Config` fields `P2PReceiveEnabled bool`, `BroadcasterURL string` (no trailing slash), `BroadcasterAPIKey string`, `P2PDestinationTTL time.Duration`, `P2PMaxSatoshis uint64`, `WOCAPIKey string`, `PaymailAvatarURL string`, `P2PRatePerMin int`. Method `(c *Config) P2PEnabled() bool` = `c.PaymailDomain != "" && c.P2PReceiveEnabled && c.BroadcasterURL != ""`.

- [ ] **Step 1: Write the failing tests** in `config_test.go`:
  - `P2P_RECEIVE_ENABLED=true` without `PAYMAIL_DOMAIN` → load error containing `P2P_RECEIVE_ENABLED requires PAYMAIL_DOMAIN`.
  - `P2P_RECEIVE_ENABLED=true` without `BROADCASTER_URL` → error containing `P2P_RECEIVE_ENABLED requires BROADCASTER_URL`.
  - `BROADCASTER_URL=http://x` (not https, not localhost) → error.
  - Defaults: accept window `24h`, max satoshis `1000000000`, `P2P_RATE_PER_MIN` `120`.
  - `BROADCASTER_URL=https://broadcast.bsvblockchain.tech/` → stored without the slash, and `P2PEnabled()` true with the domain set.
- [ ] **Step 2: Run** `go test ./pkg/config/ -v`. Expected: FAIL.
- [ ] **Step 3: Implement** the env reads beside the `PAYMAIL_HOST` block (`config.go:203`), with the same `getEnvInt` style.
- [ ] **Step 4: Run** `go test ./pkg/config/ -v`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(config): p2p paymail receive settings`.

### Task 3: Derivation and token (`pkg/p2p`)

**Files:**
- Create: `pkg/p2p/derive.go`, `pkg/p2p/token.go`, `pkg/p2p/derive_test.go`, `pkg/p2p/token_test.go`
- Create: `pkg/p2p/testdata/vector.json` (made in Step 1)

**Interfaces:**
- Produces:
  ```go
  var Protocol = wallet.Protocol{SecurityLevel: 2, Protocol: "3241645161d8"}
  func AnyonePublicKeyHex() string
  type Derived struct{ Script, Prefix, Suffix string }
  func Derive(recipientIdentityKey string, rand io.Reader) (Derived, error)
  func DeriveWith(recipientIdentityKey, prefix, suffix string) (string /*script hex*/, error)
  type Token struct {
      CustomInstructions struct{ DerivationPrefix string `json:"derivationPrefix"`; DerivationSuffix string `json:"derivationSuffix"` } `json:"customInstructions"`
      Transaction []int  `json:"transaction"`   // bytes as JSON numbers, as PeerPay sends them
      Amount      uint64 `json:"amount"`
      OutputIndex int    `json:"outputIndex"`
      Note        string `json:"note,omitempty"`
      Paymail     string `json:"paymail,omitempty"`
  }
  func InboxBody(t Token) (string, error) // {"message":"<token json string>"}
  ```

- [ ] **Step 1: Make a cross-language vector.** In a scratch folder, with `@bsv/sdk` 4.0.1, use `KeyDeriver(new PrivateKey(1))` and `derivePublicKey([2,'3241645161d8'], prefix + ' ' + suffix, recipientPub)`. The recipient private key is `0x2a` (hex `…2a`). Prefix = base64 of 16 bytes `0x01`, suffix = base64 of 16 bytes `0x02`. Write `{recipientIdentityKey, prefix, suffix, script}` (P2PKH of the derived key's address) to `testdata/vector.json`.
- [ ] **Step 2: Write the failing tests:**
  - `TestDeriveWithMatchesTSVector`: `DeriveWith` on the vector returns the vector's script.
  - `TestRecipientCanSpend`: for a random recipient key, `Derive` gives a script. `wallet.NewKeyDeriver(recipientPriv).DerivePrivateKey(Protocol, prefix+" "+suffix, wallet.Counterparty{Type: wallet.CounterpartyTypeOther, Counterparty: anyonePub})` gives a key whose P2PKH script equals it.
  - `TestDeriveRandomness`: two calls give different prefixes, suffixes and scripts. Each prefix decodes to 16 bytes.
  - `TestDeriveRejectsBadKey`: `"02zz"` and a 33-byte non-point give an error.
  - `TestInboxBodyShape`: unmarshal the result into `{message string}`. Then unmarshal `message` into a map. It has `customInstructions.derivationPrefix`, `transaction` as an array of numbers 0 to 255, and no `note` key when `Note` is "".
- [ ] **Step 3: Run** `go test ./pkg/p2p/ -v`. Expected: FAIL.
- [ ] **Step 4: Implement** with `wallet.NewKeyDeriver(anyonePriv).DerivePublicKey(Protocol, keyID, wallet.Counterparty{Type: wallet.CounterpartyTypeOther, Counterparty: recipientPub}, false)` and go-sdk's P2PKH template.
- [ ] **Step 5: Run** `go test ./pkg/p2p/ -v`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(p2p): brc-29 destination derivation and inbox token`.

### Task 4: Capability document, PKI and public profile

**Files:**
- Modify: `pkg/handlers/lookup.go` (`WellKnown`, `LookupRoutes`)
- Create: `pkg/handlers/p2p.go` (config struct, `EnableP2P`, the GET handlers)
- Create: `pkg/handlers/p2p_test.go`

**Interfaces:**
- Consumes: Task 1 store, Task 3 `AnyonePublicKeyHex`.
- Produces:
  ```go
  type P2PConfig struct {
      DestinationTTL time.Duration; MaxSatoshis uint64; AvatarURL string
      Broadcaster p2p.Broadcaster       // Task 6
      Verifier    p2p.Verifier          // Task 6
      Parents     p2p.ParentFetcher     // Task 6
  }
  func (s *Server) EnableP2P(c P2PConfig, store storage.P2PDestinationStore)
  func (s *Server) P2PRoutes() *http.ServeMux   // all /api/bsvalias/ routes
  // shared helper, used by every p2p handler:
  func (s *Server) activeHandleFor(ctx context.Context, paymail string) (*storage.HandleRecord, int /*status*/, error)
  ```
  `activeHandleFor` splits on the last `@`. It returns 400 for a malformed address or another domain. It returns 404 when the handle is missing or not `Active()`.

- [ ] **Step 1: Write the failing tests:**
  - `TestWellKnownWithoutP2P`: lookup on, P2P off → exactly the two current capabilities.
  - `TestWellKnownWithP2P`: the six added keys with the exact URLs from Global Constraints, and `6745385c3fc0` decodes as JSON `false`.
  - `TestPKI`: active handle `rosa` → 200 `{"bsvalias":"1.0","handle":"rosa@example.com","pubkey":"0279be…1798"}`. Unknown handle → 404. Released handle → 404. `rosa@other.com` → 400.
  - `TestPublicProfile`: 200 `{"name":"rosa","avatar":"<AvatarURL>"}`. Unknown → 404.
  - `TestHandleCaseFolding`: `Rosa@Example.com` resolves the same as `rosa@example.com`. Use the handle registry's own normalisation, not a new one.
- [ ] **Step 2: Run** `go test ./pkg/handlers/ -run 'WellKnown|PKI|PublicProfile|HandleCase' -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** `WellKnown` adds the keys only when `s.p2p != nil`. `P2PRoutes` registers `GET /api/bsvalias/id/{paymail}` and `GET /api/bsvalias/public-profile/{paymail}`.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(handlers): paymail pki, profile and p2p capabilities`.

### Task 5: P2P payment destination route

**Files:**
- Modify: `pkg/handlers/p2p.go`, `pkg/handlers/p2p_test.go`

- [ ] **Step 1: Write the failing tests** for `POST /api/bsvalias/p2p-payment-destination/{paymail}`:
  - `{"satoshis":1000}` for an active handle → 200 with `outputs` of length 1, `outputs[0].satoshis == 1000`, `outputs[0].script` equal to `p2p.DeriveWith(identityKey, stored.Prefix, stored.Suffix)`, and `reference` of 32 lowercase hex. The store holds the record with `AcceptUntil = now + TTL` and `PurgeAt = now + 30d`.
  - `satoshis` `0`, `-1`, `1.5`, `"1000"`, missing, or above `MaxSatoshis` → 400 `ERR_INVALID_SATOSHIS`.
  - A body over 4 KiB → 413.
  - Unknown handle → 404, and nothing is stored.
  - Two calls → two different references and scripts.
- [ ] **Step 2: Run** `go test ./pkg/handlers/ -run P2PDestination -v`. Expected: FAIL.
- [ ] **Step 3: Implement** with `http.MaxBytesReader`, `p2p.Derive(identityKey, crypto/rand.Reader)`, and a random 16-byte reference as hex.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(handlers): p2p payment destination route`.

### Task 6: Broadcaster, verifier and parent fetcher

**Files:**
- Create: `pkg/p2p/broadcast.go`, `pkg/p2p/broadcast_test.go`, `pkg/p2p/parents.go`, `pkg/p2p/parents_test.go`, `pkg/p2p/verify.go`, `pkg/p2p/verify_test.go`

**Interfaces:**
- Produces:
  ```go
  type Broadcaster interface { Broadcast(ctx context.Context, tx *transaction.Transaction) (txid string, err error) }
  var ErrRejected = errors.New("transaction rejected") // wrap with Arcade's reason
  func NewArcade(url, apiKey string, client util.HTTPClient) Broadcaster   // go-sdk broadcaster.Arc{ApiUrl: url, ApiKey: apiKey}
  type ParentFetcher interface { Parent(ctx context.Context, txid string) (*transaction.Transaction, error) }
  // GET https://api.whatsonchain.com/v1/bsv/main/tx/{txid}/beef; on 404, GET /tx/{txid}/hex and fetch its parents the same way, depth ≤ 10. ≤ 3 req/s.
  func NewWhatsOnChain(apiKey string, client *http.Client) ParentFetcher
  var ErrInvalidProof = errors.New("transaction failed SPV verification")
  type Verifier interface { Verify(ctx context.Context, tx *transaction.Transaction) error } // nil, or wraps ErrInvalidProof; other errors = chain tracker unavailable
  func NewSPV(tracker chaintracker.ChainTracker) Verifier   // spv.Verify; mainnet chaintracker.NewWhatsOnChain(MainNet, WOC_API_KEY)
  ```

- [ ] **Step 1: Record Arcade's real answers.** Do not trust a fake written from assumptions. With a throwaway `go run` program, submit the mined test transaction `15bed688d2f5e7db96c3763d35fb827400cbe77a06ae865fda47e0a0b8e9867f` to `https://broadcast.bsvblockchain.tech` through go-sdk `broadcaster.Arc`, twice. Fetch the transaction and its parent from WhatsOnChain first, so `Arc` can send EF. Record the request body format, the HTTP status, the raw response body, and what `Broadcast` returns, as a comment at the top of `broadcast.go`. The Step 2 fakes replay exactly these bodies. If `Arc` cannot parse Arcade's answer, write a small direct client for `POST /tx` with `{"rawTx": <EF hex>}` instead, and record that decision.
- [ ] **Step 2: Write the failing tests** with an `httptest.Server` that plays Arcade:
  - A 200 `SEEN_ON_NETWORK` answer → the txid, nil.
  - The duplicate answers from Step 1 → the txid, nil.
  - A 4xx rejection with a description → `errors.Is(err, ErrRejected)`, and the description is in the message.
  - A 5xx or a timeout → an error that is not `ErrRejected`.
  - The request goes to `POST {url}/tx` with header `Authorization: Bearer <key>` when a key is set, and no `Authorization` header when it is not.
  - WhatsOnChain fake: 200 hex BEEF → a parsed transaction. 404 → error. The `woc-token` header is sent when a key is set.
- [ ] **Step 3: Run** `go test ./pkg/p2p/ -run 'Arcade|WhatsOnChain' -v`. Expected: FAIL.
- [ ] **Step 4: Implement.**
- [ ] **Step 5: Run** the Step 3 command. Expected: PASS.
- [ ] **Step 6: Commit** `feat(p2p): arcade broadcaster and whatsonchain parent fetcher`.

### Task 7: BEEF receive route and inbox delivery

**Files:**
- Modify: `pkg/handlers/p2p.go`, `pkg/handlers/p2p_test.go`
- Create: `pkg/handlers/p2p_deliver.go`

**Interfaces:**
- Consumes: Tasks 1, 3, 6.
- Produces: `func (s *Server) settleP2P(ctx context.Context, dest *storage.P2PDestination, tx *transaction.Transaction, meta p2pMetadata) (txid string, status int, err error)`. Tasks 7 and 8 share it. It does the following in order:
  1. Find the output that pays the destination's script and amount.
  2. If `dest.UsedTxID` is set to another txid, return 409. Nothing is broadcast.
  3. `Verify` (SPV).
  4. Broadcast.
  5. `MarkDestinationUsed`. `ErrDestinationUsed` here means a race. Continue, because the transaction is on the network and pays the recipient.
  6. `InsertMessage` with message ID `"p2p-" + txid`, so a replay hits `ErrDuplicateMessage` and is treated as success.
  7. Push and announce the payment as `sendMessage` does: `pushTitle("payment_inbox")` with `firebase.SendFCMNotification`, and `announceStored` with the body as a JSON string.

- [ ] **Step 1: Write the failing tests** for `POST /api/bsvalias/beef/{paymail}`, body `{"beef","reference","metadata"?}`. Build transactions with go-sdk in the test: a parent with a fake merkle path, and a child that pays the destination.
  - Plain BEEF V1, BEEF V2 and AtomicBEEF each → 200 `{"txid":<child txid>,"note":""}`. The fake broadcaster got the child. One message is in `payment_inbox` for the identity key, from `p2p.AnyonePublicKeyHex()`. Its decoded token has the stored prefix and suffix, the right `outputIndex` and `amount`, and a `transaction` that parses as AtomicBEEF with the child's txid as subject.
  - `metadata.note` "hi" and `metadata.sender` "x@handcash.io" → token `note` "hi" and `paymail` "x@handcash.io".
  - No output matches the script → 400 `ERR_NO_MATCHING_OUTPUT`, no broadcast, and the destination stays unused.
  - The right script with a wrong amount → the same 400.
  - Unknown or expired reference → 404 `ERR_UNKNOWN_REFERENCE`.
  - A reference for handle `rosa` posted to `bob@…` → 400 `ERR_REFERENCE_MISMATCH`.
  - The broadcaster returns `ErrRejected` → 400 `ERR_REJECTED` with the reason, the destination stays unused, and no message is stored.
  - Review Focus 3a: the verifier returns `ErrInvalidProof` (a parent with a forged merkle path) → 400 `ERR_INVALID_PROOF`. The broadcaster is not called, no message is stored, and no push is sent.
  - The verifier returns another error (chain tracker down) → 503 `ERR_VERIFY_UNAVAILABLE`, and the broadcaster is not called.
  - The paying transaction is not the last one in the BEEF → it is still found, by its output.
  - The broadcaster returns another error → 503 `ERR_BROADCAST_UNAVAILABLE`, the destination stays unused.
  - Review Focus 1: the same body twice → 200 both times, the same txid, and one message.
  - Review Focus 2: a second, different transaction for a used reference → 409 `ERR_REFERENCE_USED`, and the broadcaster is not called.
  - The race: the fake store reports `ErrDestinationUsed` from `MarkDestinationUsed` after a successful broadcast → 200, and the message is stored with ID `p2p-<this txid>`. Both transactions pay the recipient, so both are delivered.
  - Review Focus 3: release `rosa` and give it to another key between the destination and the payment → the message goes to the first identity key.
  - Malformed hex, or BEEF with no subject → 400 `ERR_INVALID_BEEF`.
- [ ] **Step 2: Run** `go test ./pkg/handlers/ -run P2PBeef -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** Parse with `transaction.NewBeefFromBytes` (it reads V1, V2 and AtomicBEEF). The paying transaction is the one whose outputs include the destination's script and amount. If none or more than one transaction matches, return 400.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(handlers): receive p2p beef payments into payment_inbox`.

### Task 8: Raw-transaction receive route

**Files:**
- Modify: `pkg/handlers/p2p.go`, `pkg/handlers/p2p_test.go`

- [ ] **Step 1: Write the failing tests** for `POST /api/bsvalias/receive-transaction/{paymail}`, body `{"hex","reference","metadata"?}`:
  - A raw child whose parent the fake `ParentFetcher` serves → 200 and the same inbox result as Task 7. The token's AtomicBEEF holds the parent.
  - Two inputs from one parent → the parent is fetched once.
  - An unmined parent (the fake answers 404 on `/beef` and serves `/hex`), whose own parent is mined → 200, and the token's BEEF holds both.
  - The fetcher fails for a parent → 503 `ERR_PARENT_UNAVAILABLE`, no broadcast, and the destination stays unused.
  - Malformed hex → 400 `ERR_INVALID_TX`.
  - A destination mismatch → the same 400 as Task 7.
- [ ] **Step 2: Run** `go test ./pkg/handlers/ -run P2PRaw -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** Check the destination output first, then fetch the parents with `Parent`, set `input.SourceTransaction`, and call `settleP2P`.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS.
- [ ] **Step 5: Commit** `feat(handlers): receive p2p raw transactions`.

### Task 9: Wiring, rate limit and docs

**Files:**
- Modify: `cmd/server/lookup.go`, `cmd/server/lookup_test.go`, `cmd/server/main.go:206-216`
- Modify: `docs/docs.go` (Swagger), `README.md` (env table)

- [ ] **Step 1: Write the failing tests** in `lookup_test.go`:
  - With `P2PEnabled()`, every new route answers through the root mux. `GET /api/bsvalias/id/rosa@<domain>` → 200.
  - With P2P off, `/api/bsvalias/...` → 404.
  - Review Focus 4: exhaust the lookup bucket with `/.well-known/bsvalias` calls. Then `POST /api/bsvalias/p2p-payment-destination/...` still answers 200, because it has its own `P2P_RATE_PER_MIN` bucket.
- [ ] **Step 2: Run** `go test ./cmd/server/ -v`. Expected: FAIL.
- [ ] **Step 3: Implement.** `mountLookup` also returns the P2P handler, wrapped in `handlers.NewRateLimiter(cfg.P2PRatePerMin, …)` with the same proxy settings. In `main.go`, register `rootMux.Handle("/api/bsvalias/", p2p)`. Build `p2p.NewArcade(cfg.BroadcasterURL, cfg.BroadcasterAPIKey, nil)`, `p2p.NewWhatsOnChain(cfg.WOCAPIKey, nil)` and `p2p.NewSPV(chaintracker.NewWhatsOnChain(chaintracker.MainNet, cfg.WOCAPIKey))`. Add a startup log line `paymail p2p receive enabled`.
- [ ] **Step 4: Run** `go test ./... ` and `go vet ./...`. Expected: PASS, with no vet output.
- [ ] **Step 5: Add** the five routes to Swagger and the eight env vars to the README.
- [ ] **Step 6: Commit** `feat(server): wire paymail p2p receive`. Push the branch and open a PR.

### Task 10: Infra (`~/git/bsva-infra-flux`)

**Files:**
- Modify: `apps/base/messagebox/mainnet/kustomization.yaml` (append `op: add` env entries at the end, as the paid-handle block does; never by index)

- [ ] **Step 1: Append** env vars `P2P_RECEIVE_ENABLED` = `"false"`, `BROADCASTER_URL` = `https://broadcast.bsvblockchain.tech`, `P2P_RATE_PER_MIN` = `"120"`. Leave `BROADCASTER_API_KEY` and `WOC_API_KEY` out until keys exist. They are optional.
- [ ] **Step 2: Run** `kustomize build apps/base/messagebox/mainnet | grep -A1 'P2P_RECEIVE_ENABLED\|BROADCASTER_URL'`. Expected: both names with their values.
- [ ] **Step 3: Commit** on a new branch, and open a PR that says it depends on the server PR.
- [ ] **Step 4: After the server release is deployed**, set `P2P_RECEIVE_ENABLED` to `"true"` in a second PR.

### Task 11: Live acceptance (manual, after deploy)

- [ ] **Step 1:** `paymail capabilities bitcoinsv.com` lists the six added capabilities and the two lookup capabilities.
- [ ] **Step 2:** From HandCash, send 1,000 sats to a test handle `@bitcoinsv.com`. Expected: HandCash shows it sent. The BSV Wallet app on that handle shows the payment in its inbox and credits it. The activity row names the HandCash paymail. Plan 3 adds that label. Until plan 3 ships, the row shows the abbreviated `anyone` key.
- [ ] **Step 3:** Record the txid in the PR.
