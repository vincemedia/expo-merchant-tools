# WhatsOnChain request pacing

`index.js` installs `src/net/wocFetch.ts` before loading any dependency. The SDK captures `window.fetch` or
`globalThis.fetch` when it creates an HTTP client, so installation must stay before SDK, toolbox and router imports.
Installation is idempotent and keeps the existing queue if bootstrap runs again.

The wrapper applies only to these API origins:

- `https://api.whatsonchain.com` (mainnet and testnet share one queue)
- `https://api.woc-ttn.bsvblockchain.tech` (its own queue)

All keys and anonymous requests share the origin's budget. Request starts are at least 400 ms apart
(2.5 requests/second). The first request on an idle queue starts immediately. Responses may overlap, so a slow
request does not hold up the queue. A single timer checks the next permitted start when it wakes; overdue
requests remain spaced if the app was suspended. The clock is monotonic where the runtime provides it.

This is the final gate for both the toolbox's existing paced calls and the lower-level wallet `Services` calls:
raw transactions, UTXO status, transaction status, script history, header fallbacks and internal exchange-rate
refreshes. Direct WoC fetches and retries use the same gate. The toolbox's feature-level pacing remains in place;
it can delay a request further but cannot increase the final send rate. No dependency patch is needed.

A 429 delays all requests still queued for that origin by at least 1.5 seconds. A longer `Retry-After` value
(seconds or an HTTP date) takes precedence. A later 429 can extend the cooldown. Requests already sent cannot
be recalled. The wrapper returns the original response and never retries: existing callers retain their retry
policies, and a transaction POST is never replayed by this wrapper.

Arguments, headers, bodies and signals pass through unchanged. A request cancelled while queued rejects and is
removed without being sent. Caller deadlines still include time spent in this queue; a busy scan may therefore
cause another caller to time out before it sends. After dispatch, fetch owns cancellation as usual.

ARC, Chaintracks, explorer links and other origins are unaffected. This cap is per JavaScript runtime, not a
shared quota across devices, app processes or external browser pages. A future custom transport that bypasses
fetch, or a new WoC API origin, must be integrated explicitly. The limiter does not use API keys as queue identifiers.

## Verification

`npm test -- --runInBand __tests__/wocFetch.test.ts` checks concurrent mixed traffic, origin matching, response
overlap, transport errors, cooldown extensions, server retry hints, suspension, cancellation, POST behavior,
bootstrap ordering and idempotence. Integration cases use actual `@bsv/wallet-toolbox-mobile` Services and the
toolbox fetch helper against a mocked transport; they do not send transactions or contact the live API.
