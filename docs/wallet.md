# The till wallet

Merchant Tools builds from this repository with npm. Neither the Bitcoin SV Wallet checkout nor its native binary packages are required. The shop service and the receiving gateway are separate deployments.

## What signs what

| Identity | Stored by | Purpose |
| --- | --- | --- |
| Owner | Expo wallet toolbox on a trusted device | Prove shop identity, sign setup and staff decisions, issue invitations |
| Cashier | Expo wallet toolbox on that till | Sign authorised store operations and request merchant invoices |
| Customer | Customer’s wallet | Approve a purchase and prove possession of a loyalty credential |
| Receiving wallet | Merchant gateway | Receive BSV and issue signed invoices and receipts |
| Loyalty issuer | Device SecureStore, separately funded | Update loyalty state and issue one-satoshi credentials within the local limits |

A refund, withdrawal or staff payout cannot spend the shop’s funds from this app. The store needs the merchant’s public identity key. Never give it wallet recovery words or the loyalty signing key.

## Runtime dependencies

- [Bootstrap](../index.js) installs the request limiter and Quick Crypto before any wallet import. The SDK uses its published primitives and the device random source. The toolbox also uses the native crypto backend for encrypted storage.
- [App shell](../app/_layout.tsx) mounts a single set of providers from `@bsv/expo-wallet-toolbox`. [Setup](../src/pos/Setup.tsx) uses its creation and recovery operations. Keep the existing identity storage and network selection when upgrading. The app disables cloud wallet backup and vault features.
- [Gateway client](../src/pos/transport.ts) uses the toolbox POS protocol and LocalPay session and frame codecs. The LocalPay JavaScript peer stays installed for the provider’s capability checks. Expo excludes the native transport from linking on both platforms. This till exchanges QR codes.
- [Store](../server/service.ts) checks signed commands, permissions, invoice bindings and broadcaster evidence. [Loyalty](../src/pos/rewards/wallet.ts) uses the SDK and its own per-device spending policy. The [holder page](../holder/card.ts) requests a wallet proof from the current holder.
- Metro resolves the wallet-toolbox client alias to the mobile implementation. Keep both versions identical. The entry points for the toolbox contexts are pinned to the tested release. Import the specific modules used by the till so Metro does not traverse the consumer UI exports.

## Wallet identity at the counter

A [BRC-100 wallet](https://bsv.brc.dev/wallet/0100) can supply its public key with `getPublicKey({ identityKey: true })`. [The scanner](../src/pos/rewards/identity.ts) accepts a QR containing that compressed key or the exact `bsv-wallet://contact/add?identityKey=<key>` and `bsv-browser://contact/add?identityKey=<key>` links. For custom QR formats offer a plain key or adapt the parser. Never navigate arbitrary links.

Run `npm run db:migrate` against the store database, then deploy the updated service and holder page before distributing tills. The migration adds an optional membership reference and unique index to the existing receipt grants. Approved operators with an open shift can look up a shop- and network-specific digest. Treat it as pseudonymous. Anyone with the identity and shop key can calculate it. The store holds the public credential reference and derivation instructions. The issuing till also saves the link in its backed-up ledger. The balance comes from the chain. Cross-till updates still use the [issuer handoff](merchant-guide.md#use-a-card-at-a-different-till).

Each new membership starts on a paid receipt. An identical saved transaction can resume after a timeout. If another till registered the wallet first, the losing till discards its unbroadcast draft. On an inbox error, the live card works by identity and the issuer can resend the original transaction without minting another card. The scanned identity is held temporarily during checkout and in unfinished issuance data.

Identity lookup stops when the original credential moves. Use the current holder’s card QR after transfer or for cards created before identity linking. Historical receipts alone cannot establish who holds a card today.

## Redemption from a customer wallet

Deploy the [holder page](../public/card.html) and its bundled assets on the store origin before updating tills. Run `npm run build:holder` for static hosting. Serve the permission manifest and the same headers as [Vercel](../vercel.json). The page needs HTTPS for camera access. The customer can paste the till link if their wallet blocks the camera. The scanner decodes frames locally.

- [Customer screens](../holder/app.ts) separate receiving a credential, earning points and using them. Opening a link never signs. An identity-linked till request carries the mint transaction ID, issuer and key ID in its signed challenge. The wallet verifies its derived key against the unspent credential before review and again before signing. This path uses no Collectibles basket. Older and transferred cards use the wallet’s Collectibles output and transfer instructions.
- [Reward links](../src/pos/rewards/claim.ts) put the request after `/card.html#` so it stays out of HTTP requests. The page clears the fragment from history after opening. The till supplies the network, card serial, current loyalty transaction, cost, item name, deadline and a random nonce. A change to any of these changes the challenge. The name comes from the till. Compare it and the six characters in person. The characters alone cannot authorise a claim or authenticate the shop.
- [Wallet approval](../holder/wallet.ts) uses the current holder’s transfer key to sign a message covering the outpoint and challenge. No customer transaction is created. The response QR stays in page memory. Closing it cannot revoke a copy someone already scanned. For a pending request, cancel on the till or let the three minutes elapse.
- [Till validation](../src/pos/rewards/wallet.ts) checks the active request, signature, unspent output, ancestry and current issuer state. The merchant’s funded loyalty wallet pays for the balance update. An accepted update can still need stock and sale recovery. Follow the [counter procedure](merchant-guide.md#issue-earn-and-redeem).
- Older tills supply only a 32-character nonce. The customer must confirm the item and cost at the counter. Only the original till knows its actual deadline. Update both sides for the matching code and synchronised review.

## Loyalty data and integration boundaries

Upgrade the store, holder page and all tills together. Older builds understand single rewards and may drop extra products when saving a programme. Existing card outputs still use their original scripts. The first update with additional rewards includes the product names and point costs. The ledger records local times and qualifying spend. Never add contact fields to [public metadata](../src/pos/rewards/token.ts).

- [Reward choices](../src/pos/rewards/program.ts) are checked at the requesting till, by the handoff service and by the issuing wallet. The chain tracks the remaining balance. [Wallet history](../src/pos/rewards/chain.ts) derives deltas from consecutive verified states. Archived, recalled, serial-tracked or unavailable items cannot be handed out.
- The `p1` profile challenge is distinct from an `r1` redemption. Its only valid cost is zero. It cannot be used for a reward or forwarded to another till. Live profile encryption uses the operator wallet’s self key scoped to the shop, card and holder outpoint. Recheck holder possession before a write. Keep [profile preferences](../src/pos/rewards/profile.ts) separate from the public card. An email address is self-reported. A fork that connects a mailing system should verify addresses, record consent and propagate removal and opt-out before sending. Older encrypted backups may contain old preferences.
- [Product vouchers](../src/pos/rewards/Vouchers.tsx) use the signed store workflow. Only the owner issues or cancels codes. The shared store serialises use, expiry, stock and the zero-total receipt in one transaction. Codes are bearer secrets. A linked card serial narrows code use and does not prove possession. Avoid logging request bodies. These vouchers require a synced store. The loyalty history remains independently readable.
- Run the [counter walkthrough](merchant-guide.md#explore-the-loyalty-counter) in practice. The [wallet lifecycle test](../__tests__/merchantLoyaltyLifecycle.test.ts) checks transfer, holder approval, profile isolation and partial balances on a closed chain. The [PostgreSQL test](../qa/postgres.test.ts) races the same voucher on two tills.

## Changing a dependency

Use the lockfile with Node 22 and `npm ci`. Keep lifecycle scripts enabled. The [templates compatibility patch](../patches/@bsv+templates+2.4.0.patch) supplies the WotsPlusRfc8391 export required by the toolbox’s static imports. Vault functionality remains disabled. Remove this patch and its installer together once an upstream release supplies the export and the unpatched app passes type checking, native startup and both exports.

Expo Router 57 imports named parse and stringify functions. [The Metro adapter](../metro-shims/query-string.js) maps those to the maintained query-string default export. Review this adapter and the scoped package overrides whenever updating Expo or SVG. Run `npx expo install --check` and the [verification suite](../TESTING.md). Check a fresh test identity, recovery on a replacement device and a signed gateway exchange before deploying the change.

The two optional sibling projects used for compatibility tests are development fixtures only. Neither ships with the till.
