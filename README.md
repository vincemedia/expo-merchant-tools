# BSV Wallet

The BSV Wallet app for iOS and Android. It brings the designer's prototype ([vincemedia/bitcoinsv-wallet-proto](https://github.com/vincemedia/bitcoinsv-wallet-proto)) to iOS and Android, starting with the prototype's Now features. Scope, boundaries and the feature matrix:

- [docs/superpowers/2026-10-09-now-app-handover.md](docs/2026-10-09-now-app-handover.md)
- [docs/superpowers/2026-10-09-now-app-matrix.md](docs/2026-10-09-now-app-matrix.md)

## How it fits together

- **One wallet implementation.** All wallet behaviour comes from [`@bsv/expo-wallet-toolbox`](https://www.npmjs.com/package/@bsv/expo-wallet-toolbox) (developed in [bsv-blockchain/bsv-wallet](https://github.com/bsv-blockchain/bsv-wallet) under `packages/expo-wallet-toolbox`), which BSV Browser also uses. This app adds screens and an app-local theme. It does not add wallet services.
- **Vendored native modules.** `packages/react-native-engine-native`, `react-native-secp-native` and `react-native-yubikey` are private native modules copied from bsv-wallet, as BSV Browser does. Change them there first and copy them back.
- **Patches.** `patches/` is applied by `patch-package` on install. Each patch is pinned to the exact version it was written for; a dependency bump that moves one of those versions must regenerate the patch. The `react-native-quick-crypto` patch is a security fix (AES-GCM tag check) and must stay. The app has no `@bsv/expo-wallet-toolbox` patch: toolbox 0.26.0, 0.29.0, 0.30.0, 1.0.0 and 2.0.0 contain what the app used to patch in. The app needs toolbox 2.0.0 or newer: read [docs/vault-toolbox.md](docs/vault-toolbox.md).
- **Native projects are generated.** `ios/` and `android/` are produced by `expo prebuild` from `app.config.js` and are not committed.
- **The app's own copy.** Strings the app writes itself live in `src/i18n/en.ts` and are read with `appT` / `useAppT`, so they can be translated alongside the toolbox's twelve locales. The migration is partial and guarded by a ratchet: read [docs/app-strings.md](docs/app-strings.md) before adding a screen.

- **WhatsOnChain pacing.** A fetch gate installed at startup shares one request budget across the app and wallet SDK. See [docs/woc-rate-limiting.md](docs/woc-rate-limiting.md) for coverage, cooldowns and scope.

## Identity: takes over the existing app

This app ships under the existing BSV Wallet's installed identity, as an update to the same store listings. `app.config.js` reads each value from `legacy-app.json`, a copy of the existing app's `app.json` identity:

| | Value |
|---|---|
| Bundle ID / package | `org.bsvblockchain.wallet` |
| URL schemes | `bsv-wallet`, `bsv-browser`, `peerpay` |
| EAS project, Firebase registrations, App Store app | the existing app's |

Installed over the existing app, it inherits that installation's keychain items, SQLite databases, AsyncStorage and secure store (the shared core uses the same internal key and service names), so it opens on the same wallet. The two apps cannot be installed side by side. Neither declares keychain access groups, app groups or an Android shared user ID. `__tests__/isolation.test.js` fails if any of this changes.

## Release gates

| Profile (`eas.json`) | Vault | Push |
|---|---|---|
| `development`, `dev-physical`, `preview`, `preview-apk` | on | on |
| `production` | on (from build 61) | on (via MessageBox) |

Push uses the existing app's Firebase registrations (`GoogleService-Info.plist`, `google-services.json`). Without them the app builds and runs with push unavailable.

Every profile uses the handle registry on the MessageBox host (`https://messagebox.bsvblockchain.tech`). Every profile's handle domain is `bitcoinsv.com` (`EXPO_PUBLIC_HANDLE_REGISTRY_DOMAIN` and the `TEST_` one). The registry accepts only that domain: it refuses a claim on `deggen.com` with `ERR_WRONG_DOMAIN`, and the wallet is then left with no handle. A different registry URL needs a new build. The app writes a handle in its own domain as `@name`, never with the domain.

## Design

Colours, corner radii and type come from the prototype, so the app should look identical:

- `src/theme/tokens.ts` is **generated** from the prototype's `app/globals.css`. Regenerate it after the designer changes tokens, and commit it together with the prototype revision named in its header:
  ```bash
  node scripts/sync-design-tokens.mjs ../bitcoinsv-wallet-proto
  ```
- Fonts: Nunito (400–900) for everything and Caveat (600/700) for the Home tour's handwriting. Both are embedded at build time. Use `font(weight)` / `handwriting()` from `src/theme`.
- `src/theme` is app-local. The shared toolbox theme and the existing app's look are unchanged.

## Running

### Toolchain (macOS, Apple silicon)

- Xcode selected with `sudo xcode-select -s /Applications/Xcode.app`, plus an iOS simulator runtime.
- From the arm64 Homebrew (`/opt/homebrew`): `brew install cocoapods openjdk@17 watchman`.
- Rust (rustup) with `aarch64-apple-ios`, `aarch64-apple-ios-sim` and `x86_64-apple-ios`.
- Android SDK with command-line tools, `platforms;android-36`, `ndk;27.1.12297006` and `cmake;3.22.1`.
- `JAVA_HOME=/opt/homebrew/opt/openjdk@17` and `ANDROID_HOME=~/Library/Android/sdk`.

### iOS native frameworks (once, and after any Rust change)

The tx engine and secp256k1 modules are Rust xcframeworks that are not committed. They are built in [bsv-blockchain/bsv-wallet](https://github.com/bsv-blockchain/bsv-wallet) (`native-secp-poc`, `native-engine-ffi`); see that repository's README. Copy the results here:

```bash
BSV_WALLET=../bsv-wallet   # your bsv-wallet checkout
cp -R $BSV_WALLET/packages/react-native-engine-native/ios/EngineNative.xcframework packages/react-native-engine-native/ios/
cp -R $BSV_WALLET/packages/react-native-secp-native/ios/SecpNative.xcframework packages/react-native-secp-native/ios/
```

`.easignore` keeps them in the EAS build archive. Android does not use these modules.

### Build and run

`npm ci` once, then:

```bash
npm run prebuild          # generate ios/ and android/
npm run ios               # or: npm run android
npm start                 # Metro for an installed development build (never with CI=1: it disables file watching)
npm test                  # this app's guard tests
npm run e2e:android       # release E2E APK and the Maestro suite (TESTING.md)
eas build --profile development --platform ios   # the existing app's EAS project
```

## License

The code in this repository is licensed under the [Apache License 2.0](LICENSE). The [PATENTS](PATENTS) file states the patent position of BSV Association.
