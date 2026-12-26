# The toolbox version

The app needs `@bsv/expo-wallet-toolbox` 2.1.2 or newer. 0.25.0 brought the Vault hardening, 0.26.0 holds the
changes this app used to patch into 0.25.1, 0.27.0 adds paymail send, 0.28.0 the paymail sender label, 0.29.0 the
nearby-payment hooks, German and Icelandic, 0.30.0 the rest of the app's last patch, 1.0.0 the Delete Wallet guard,
2.0.0 the fixed receive address and the backup log's own encryption key, and 2.1.0 the Post-quantum Vault's canonical
script. It installs the published 2.1.2 from npm: `package.json` and `package-lock.json` name it, and `npm ci` is the only install step.

## Guards

- `npm test` fails its first suite (`toolboxVersion`) if the installed toolbox is older than 2.1.2.
- `npm run release:ios` and `npm run release:android` stop at `node scripts/check-toolbox-version.cjs declared` if
  `package.json` asks for a toolbox older than 2.1.2.

## What 1.0.0 holds

0.29.0, 0.30.0 and 1.0.0 contain everything that
`patches/@bsv+expo-wallet-toolbox+0.28.0.patch` added. The app uses these parts:

- `NearbyFlowProps.renderFailed`: the app draws a nearby payment's failure itself (`src/pay/NearbyPayScreens.tsx`),
  with its own words (`src/pay/failureCopy.ts`). The core's screen printed the cause verbatim, and an
  insufficient-funds refusal is a long @bsv/sdk sentence about fees. The app picks the words from
  `NearbyFailed.cause`, not from the text of `detail`.
- `NearbyFlowProps.explainRadio`: each "radio stopped" notice has an (i) that opens `src/pay/RadioHelpSheet.tsx`.
- The identity keys on the nearby host values (`recipient.identityKey`, `recipientKey`, `payerKey`): the host screens
  draw the same face for a person as Activity does.
- `appData.walletLook` and `WALLET_LOOK_KEY`: the Sync backup carries the wallet's avatar row (`src/state/walletLooks.ts`),
  so a wallet restored from its phrase gets its own avatar back. A photo is a file on the phone only, so it is not in
  the row. `appData` rides only on a push that also carries a wallet change, so a new avatar reaches the backup with
  the next payment.
- The vault chain check before a key reset shows a bar and a percent, and has "Skip the check" (`skipCardCheck` in
  the toolbox's `EnrollWizard`). A skip is `unknown` with the reason `skipped`, never `clear`, so a reset still needs
  the loss sentence. The app's side is `src/vault/useCardGate.ts` and `src/vault/cardCheckLookup.ts`: each
  WhatsOnChain lookup has a time limit and one more try, and after a second failure every later lookup fails at once.
- The reworded payment strings. Outside Settings › Advanced, the wallet does not name the message box: the words
  say what occurred and what to do. The one row that names it is in Settings › Advanced
  (`src/settings/AdvancedSection.tsx`).
- No wallet build during Delete Wallet (1.0.0, `loggingOutRef` in `core/context/WalletContext.tsx`). `logout()`
  resets the config long before it erases the recovery phrase, and the auto-build effect could build the departing
  wallet again from the phrase still in the keychain. The guard holds every build off until `logout()` ends, then
  asks for one build. The app's half is `src/settings/forgetWallet.ts`: a marker on disk for the length of the
  forget, so a launch after a crash finishes the forget and does not show the wallet.

## The fixed receive address (2.0.0)

The app patched the fixed receive address into 1.0.0 (release 1.0.13). 2.0.0 holds every hunk of that patch, so the
patch is gone and `__tests__/toolboxDocs.test.ts` asks for no toolbox patch.

- `getFixedPaymentAddress`: one address per wallet, the same every time. BRC-29, key ID
  `base64('legacy') + ' ' + base64('address')` (`bGVnYWN5 YWRkcmVzcw==`), counterparty `'self'`. Nobody can
  compute it from the identity key. This key ID is the private key path of the money on the address: never change it.
- `sweepFixedAddress` and `watchFixedAddress`: the background sweep polls it for good once the sheet showed it, and
  the wallet check sweeps it on every run. The remittance names the wallet's own identity key as the sender.
- The dated addresses (`'anyone'`, a date in the key ID) that the app issued before stay in the watchlist and the
  wallet check, so money sent to them still arrives.
- The address history reads every page of actions, and the vault guard refuses the fixed key ID to every origin.

## Both kinds of vault (2.1.0)

- **One set-up.** `src/vault/ChooseKind.tsx` asks for the terms and the kind. `EnrollWizard` gets `termsAccepted`, so
  it does not ask for the same terms again.
- **The Post-quantum Vault locks to the `wots-plus-rfc8391` script.** 2.0.0 locked to another script that 2.1.0 cannot
  spend, so no build with 2.0.0 may turn the switch on (`__tests__/vaultPqcRelease.test.ts`). The switch is
  `EXPO_PUBLIC_VAULT_PQC_ENABLED` in `eas.json`. It is never on in the e2e profile: the toolbox refuses it there.
- **`patches/@bsv+templates+2.4.0.patch`** adds `WotsPlusRfc8391.ts` to `@bsv/templates` 2.4.0. It is the toolbox
  repository's patch, unchanged. Remove it when both repositories use a templates release that has that file.
- **A YubiKey in use may hold keys in `0x9A`, `0x9C`, `0x9D` or `0x9E`** (2.1.1, and this app's copy of
  `react-native-yubikey`). A Vault key goes into the next free retired slot, and nothing else on the YubiKey changes.
- **2.1.2 and this app's copy of `react-native-yubikey` go together.** Both pass the PIV slot as a plain number. As an
  optional number it crashed ECDSA set-up on iPhone (app 1.1.0 and 1.1.1). Take the module's files with the toolbox.

## The backup log's own key (2.0.0)

From 2.0.0 the Sync log's AES-256-GCM key comes from the seed: HKDF-SHA256 over the BIP32 child at
`m/1651209584'/n'`. It no longer comes from the primary key, whose public half is the identity key. The server
account (the auth pseudonym) still comes from the primary key, so `eraseRemoteBackup` in `src/sync/SyncSheet.tsx`
still takes the primary key. The toolbox's `WalletContext` does the push and the restore; the app calls neither.

- **A wallet with no seed has no Sync.** A wallet opened from a WIF or from legacy slices has no backup key, so
  the core neither pushes nor restores it. The app reads this from `useWallet()`: `walletBuilt && !profilesSupported`
  (`hasSeed` in `src/sync/SyncSheet.tsx`). The Sync sheet says "Not available" and has no switch, the Backup sheet
  has no "on by default" badge, Settings says "Sync not available", and Home does not ask to turn Sync on.
- **Restore.** `restoreOnImport` returns `'no-seed'` or `'other-key'`, but the core's `backupRestore` phase is
  `'no-backup'` for both. For a legacy-slices import (`secret.kind === 'wif'`), `describeHistory` says the wallet
  has no recovery phrase. The app cannot see `'other-key'` (a log under the old key only), so that case says
  "There was no Sync history". That is not quite true: the toolbox does not expose the reason yet.
- **Wallet Check** is the toolbox's screen. Its "Private backup uploaded" step reads the push cursor under the
  pseudonym, so a wallet with no seed shows it as needing attention, never as done (unless a 1.0.0 build pushed
  under the same pseudonym on this phone).
- **Native.** 2.0.0 changes `react-native-yubikey` (OTP methods, slot and `pin` arguments). The app vendors it in
  `packages/react-native-yubikey`: that copy is the 2.0.0 one plus the app's own `NfcLinkGuard` (Android). The iOS
  and Android apps need a rebuild.

## If the app needs a patch again

Put the change upstream first. If a release cannot wait, edit the package under `node_modules`, then run
`bash scripts/regen-toolbox-patch.sh`. It writes `patches/@bsv+expo-wallet-toolbox+<installed version>.patch` and
prints the files it covers. Only the files you meant to change may show there. Then update this note and
`__tests__/toolboxDocs.test.ts`, which fails while a toolbox patch exists.

## What the library changes mean for the app (tap-only restore)

From toolbox 0.25.0 a scan never restores a vault by itself. `scanVaultDeposits`, `recoverVaultFromChain` and
`recoverVaultFromTxids` only report what the chain holds (`needsKey`) on a phone that holds no vault with a checked
key; `recoverVaultWithKey` and `recoverVaultFromTxidsWithKey` restore, with one tap. The app follows this: the Vault page
says "Vault found. Tap one of its keys to restore it." and sends the person to `/vault/restore`; "Restore without a key"
is gone; the transaction-ID restore asks for the tap. `enrollKey` with `replaceOccupiedVaultSlot` needs the same chain
check as a PIV reset (`fundsClearance` or `acknowledgeFundsLoss`); the 0.26.0 wizard passes it.

## Not verified

The app tests mock the toolbox calls. Nothing was run on a phone or a YubiKey: see the device checks in the pull request.
