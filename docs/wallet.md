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

## Changing a dependency

Use the lockfile with Node 22 and `npm ci`. Keep lifecycle scripts enabled. The [templates compatibility patch](../patches/@bsv+templates+2.4.0.patch) supplies the WotsPlusRfc8391 export required by the toolbox’s static imports. Vault functionality remains disabled. Remove this patch and its installer together once an upstream release supplies the export and the unpatched app passes type checking, native startup and both exports.

Expo Router 57 imports named parse and stringify functions. [The Metro adapter](../metro-shims/query-string.js) maps those to the maintained query-string default export. Review this adapter and the scoped package overrides whenever updating Expo or SVG. Run `npx expo install --check` and the [verification suite](../TESTING.md). Check a fresh test identity, recovery on a replacement device and a signed gateway exchange before deploying the change.

The two optional sibling projects used for compatibility tests are development fixtures only. Neither ships with the till.
