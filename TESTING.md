# Testing

Unit tests (`npm test`) guard identity, payments and the handle rules. End-to-end tests drive the installed app with [Maestro](https://maestro.mobile.dev).

## Why Maestro

The native projects are generated (`expo prebuild`) and are not committed. The app is Expo SDK 57 with the New Architecture, a dev client, and a release binary. Maestro drives that binary the way a person does: YAML flows, Android emulators and iOS simulators, no in-app test instrumentation.

Detox was the other option. It wants a debug build with its own native test runner, and that runner has lagged the New Architecture. It would also be a second style next to the flows already in `e2e/`. The same shape (Maestro, an `e2e` build profile, journeys under `e2e/ci`) is what the sibling apps should use.

## Two suites

| | CI (`e2e/ci`) | Development client (`e2e/*.yaml`) |
|---|---|---|
| Binary | Release, JS embedded, no Metro | Dev client, Metro on port 8081 |
| Network | Testnet. A fresh install is born there | Whatever the wallet is already on |
| Payments | Recorded in the app. Nothing is broadcast | Real rails. `requests-pay.yaml` spends testnet coins |
| Where | GitHub Actions, and locally | A Mac with a simulator or emulator you have already prepared |

`npm run e2e` runs the CI journeys against whatever device is already booted. It does not build the app.

A third suite walks every screen on a local iPhone simulator and Android emulator, and pays between the two with faucet coins: [e2e/sim/README.md](e2e/sim/README.md).

## What the CI journeys cover

`e2e/ci/create-journey.yaml` (fresh install, new wallet):

- Welcome, then create
- Home balance and the set-up card
- Receive, including the daily testnet address
- Send of 0.0001 BSV, recorded by the test broadcaster (the done screen says nothing was published)
- Empty activity
- Settings: dark mode, Testnet, the push simulator, Forget cancelled
- Camera permission from Scan to sign in
- The Scan & pay explanation of Bluetooth and Wi-Fi, then Not now
- Deep links `bsv-wallet://settings` and `peerpay:`
- A second launch opens the wallet, not Welcome

`e2e/ci/restore-journey.yaml`:

- Restore of the public BIP39 test phrase (`abandon … about`), already in `e2e/restore.yaml`
- Acknowledgement to stop using the recovery phrase on every other device before restoring
- Backup of that phrase: briefing, hold to reveal, writing mode, the three-word check

`e2e/ci/activity-sample.yaml`:

- The sample history rows (Ana Silva and the rest) via `bsv-wallet://dev-art?activity=1`, with no wallet and no network

## What CI does not cover

- **Browser bridge.** Not on `main`. Safari is pull request #2, Android is pull request #3. Add a journey when those land.
- **Vault enrolment.** Vault is mainnet-only. CI never selects mainnet. `e2e/vault.yaml` is the local flow, on a development build.
- **A second phone.** `e2e/requests-ask.yaml`, `requests-decline.yaml` and `requests-pay.yaml` need two devices. The pay one spends testnet coins between wallets you already funded. Do not point it at mainnet.
- **A real broadcast.** The E2E binary cannot call the pay rails. Proving a transaction on chain is a manual testnet run, not CI.
- **Store purchases.** No store sandbox runs in CI. Subscriptions, renewals, lapses and the handle hold are checked by hand on a physical device. See [Store purchases](#store-purchases).
- **Face ID.** Emulators and simulators in CI have no screen lock, so the backup device check passes on its own. A simulator with Face ID enrolled still needs the `xcrun simctl` match described in `e2e/README.md`.

## Safety

- CI creates a new wallet or restores the published BIP39 test vector. It does not embed any other phrase.
- Send goes to `mwDHHfx5jWAsVMqedkMA5sK4FKB53tptoj`, a testnet address whose key was discarded. The mock returns before any rail, and only when the wallet is on testnet.
- Failure screenshots of the restore journey can show the public test phrase. They must not show a generated one: the create journey never opens its phrase.
- Do not install the E2E binary over a phone that holds a mainnet wallet. A stored profile that is still on mainnet is switched to testnet once it opens.

## Running locally

Install Maestro and Java 17. `maestro` must be on `PATH` (`curl -fsSL https://get.maestro.mobile.dev | bash`).

### Android

`ANDROID_HOME` set, an emulator running (Apple silicon images are `arm64-v8a`; the Linux CI image is `x86_64`). The script turns minify off after prebuild: R8 runs out of heap on a GitHub-hosted runner. The binary is still a release build. Store builds keep minify, because EAS does not run this script.

```bash
npm ci
npm run e2e:android
```

`E2E_ANDROID_ARCH` overrides the ABI. With no device attached the script still writes the APK and exits 2:

`android/app/build/outputs/apk/release/app-release.apk`

Then:

```bash
adb install -r android/app/build/outputs/apk/release/app-release.apk
bash scripts/e2e/prepare-device.sh
npm run e2e
```

### iOS (macOS, Xcode)

```bash
npm ci
npm run e2e:ios
```

The script picks an available iPhone simulator (iPhone 16 when that runtime exists). `E2E_IOS_UDID` pins one. `E2E_IOS_ERASE=1` wipes it first, which is what CI does so the keychain cannot keep a previous wallet.

The Rust xcframeworks are not in git. Without them, this script drops `react-native-engine-native` and `react-native-secp-native` from autolinking for the duration of the build, and the app uses the pure-JS crypto path it already falls back to. Copy the frameworks in as the README describes and the same script links them. `package.json` is restored when the script exits.

### One journey

```bash
maestro test e2e/ci/create-journey.yaml
```

The binary must be the E2E release build. A dev client will not have the test broadcaster, the testnet default, or the quiz ids.

## Adding a flow

1. Put a journey in `e2e/ci/` and list it in `e2e/ci/config.yaml`. Shared steps go in `e2e/ci/sub/` and are pulled in with `runFlow`. `npm run e2e` passes the journey files explicitly, so a helper is not run on its own.
2. Prefer `testID` (`id:` in Maestro) when the visible text is shared or includes a placeholder. `home-action-pay`, `home-settings`, `welcome-next`, `e2e-network-test`, `e2e-mock-balance` and `scanner-close` are the ids this suite added.
3. Assert the test broadcaster's sentence if the step pays anyone: `Recorded by the test broadcaster. Nothing was published.`
4. Do not put a mnemonic in a new file. Restore stays on the public test vector.
5. Development-client flows stay in `e2e/` and are documented in `e2e/README.md`. CI does not run them.

## How the binary is different

`eas.json` profile `e2e`, and `scripts/e2e/env.sh` for local Gradle and Xcode. Expo inlines `EXPO_PUBLIC_*` at bundle time, so the flags have to be set before the build, not only at launch.

- `EXPO_PUBLIC_E2E=1` turns the hooks on. `index.js` sets `globalThis.__BSV_E2E_CHAIN` so a fresh profile is testnet. That read lives in the `@bsv/expo-wallet-toolbox` patch (`defaultProfilesState`). Production does not set the global.
- `EXPO_PUBLIC_E2E_MOCK_BROADCAST=1` makes Send offer 0.001 BSV when the wallet is empty, and `useSendPayment` returns without calling a rail.
- Off testnet, or with the mock off, an E2E build refuses the payment.
- `EXPO_PUBLIC_PUSH_SIMULATE=true` plays pushes in the app. `EXPO_PUBLIC_DIRECT_PAY_ENABLED=false` skips the live-payment attempt.
- Briefing buttons do not make you wait four seconds, and the hold-to-reveal is shorter. Quiz options keep their `quiz-<index>-right` / `quiz-<index>-wrong` ids.
- `dev-art` and the push simulator stay reachable. Production redirects them.

Vault and push stay enabled in the profile so the release-gate tests keep passing. Vault still does not appear on testnet.

## Debugging

Maestro writes a hierarchy and screenshots to `e2e/artifacts/` (`--debug-output`). That directory is gitignored.

```bash
maestro hierarchy
maestro studio
```

Android:

```bash
adb logcat -d | tail -n 200
adb shell settings put global animator_duration_scale 0
```

iOS, after a failed run, `e2e/artifacts/simulator.log` is the last few minutes from the simulator. A stuck dev menu means the binary was a debug build. Rebuild with `scripts/e2e/ios.sh` (Release).

A create that sits on "Creating…" is the wallet build talking to testnet Chaintracks (`EXPO_PUBLIC_TEST_CHAINTRACKS_URL`). The journeys allow three minutes. A registry that never answers is given eight seconds, then the generated handle is treated as free.

## CI

| Workflow | Runner | What it does |
|---|---|---|
| `.github/workflows/e2e-android.yml` | `ubuntu-24.04` | Release APK, API 34 emulator, Maestro |
| `.github/workflows/e2e-ios.yml` | `macos-26` (Xcode 26, Swift 6.2) | Release simulator build, Maestro |

Neither job runs on an ordinary pull request or on a push to `main`. Each one runs when:

- the pull request has the **`release`** label (the workflow listens for `labeled`, and for `synchronize` while that label is still on the PR);
- a version tag `v*` is pushed;
- someone starts the workflow by hand (`workflow_dispatch`).

The repository labels are the GitHub defaults. There is no older release or version label to reuse, so the name is `release`. Create that label in the repository settings if it is not there yet, then add it to the pull request that should be gated.

An E2E build skips the backup device-owner prompt. The CI simulator reports a lock and then the system sheet stalls the accessibility server, so the reveal screen never becomes readable. A phone with no screen lock still skips that prompt in production. The iOS job uses `macos-26` and the newest Xcode 26 on that image. `expo-modules-jsi` declares `swift-tools-version: 6.2`. A `macos-15` runner stops at Xcode 16.4 / Swift 6.1, and `xcodebuild` exits 65 with `Could not resolve package dependencies` before the suite starts. The generated scheme's `LastUpgradeVersion` is already `2640`. CI builds with `--device generic` and installs that `.app` on the simulator. `expo run:ios --device <udid>` opens the dev-client Metro URL and then waits, even when the Release bundle is already embedded.

The Android job deletes unused preinstalled toolchains and system images before Gradle. A default `ubuntu-24.04` disk fills during the native compile, and the emulator image then fails to download. NDK `27.1.12297006` is kept. Minify stays off for this APK only, because R8 runs out of heap on the runner. `/dev/kvm` is present, but the runner user cannot open it until the job runs `chmod 666 /dev/kvm`. Without that, the emulator never boots. The emulator action runs its script with `dash`, so that script cannot use bash syntax. The AVD profile is Nexus 6. The action's default skin is 320×640 and clips the home checklist.

A new commit on a labeled pull request cancels the previous device run.

Artifacts (`e2e/artifacts`, and the APK on Android) upload when a job fails.

### Cost

GitHub bills macOS minutes on a private repository at about ten times the Linux rate. The iOS job is a native compile plus a simulator, often 30–60 minutes of runner time, so one iOS run can cost as much as many Android runs. Keeping both jobs off ordinary pull requests is why they wait for the `release` label: the suite gates a release, and day-to-day review does not spend the minutes.

## Store purchases

A paid handle is tested with a real store purchase. Simulators and `EXPO_PUBLIC_STORE_STUB` do not reach a store, so they cannot check a subscription.

Use a `dev-physical` build, or a TestFlight or internal-track build. Both must be signed for the store account you test with.

**App Store (sandbox).** Sign in to the sandbox account on the device. Subscriptions renew on a shortened schedule: 1 month is 5 minutes, 1 year is 1 hour, up to 12 renewals. TestFlight builds renew daily. Check the renewal rates against App Store Connect Help before use, because Apple can change them.

**Google Play (license testers).** Add the account as a license tester. Test purchases use test instruments. Subscriptions renew on a shortened schedule: 1 month is 5 minutes, 1 year is 30 minutes, at most 6 renewals. A purchase that is not acknowledged is refunded after 3 minutes, so acknowledge it in the app before that. Use Play Billing Lab to force the grace period and account hold.

**Registry settings for a test.** Run the registry with `APPLE_ENVIRONMENTS` set to `Sandbox`, `HANDLE_GRACE=10m` and `HANDLE_LAPSE_HOLD=10m`. Without the short values a lapse takes weeks to finish.

**Check list.** Run these in order on the test build:

1. Buy a one-letter handle.
2. Claim the same handle without a purchase. It is refused.
3. Let the subscription renew, and check that the handle stays active.
4. Cancel the subscription. A `started` notification arrives.
5. Wait for the release. The handle moves to the fallback handle, and a `released` notification arrives.
6. Buy the original handle back inside the hold. It succeeds.
7. Try the handle from a second account inside the hold. It is refused.
8. Save a paid handle as a contact on the first phone. Then make the handle belong to a second phone with a different key. Send to the contact from the first phone. The changed-key warning appears before the payment.

## Decisions still open

1. **When to apply `release`.** The device jobs stay off until that label is on the pull request, a `v*` tag is pushed, or someone starts the workflow by hand.
2. **Native crypto on the iOS E2E build.** CI uses pure JS until the xcframeworks are available to the runner (a cached artifact, or committing them). Say if the suite must link the Rust engines.
3. **Browser-bridge journeys** once pull requests #2 and #3 merge.
4. **Whether a funded testnet send** should ever run in CI. It is slower, it needs coins, and it can spend them. The recorded send is the CI gate.
