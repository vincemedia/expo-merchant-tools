# Release notes for testers

The text for a build goes to the testers with that build. Keep it under 500 characters, the limit in Play.

Paste it by hand after the upload. `eas submit` sends notes to TestFlight only on the Expo Enterprise plan, and never to Play.

- TestFlight: App Store Connect, TestFlight, the build, "What to Test".
- Play internal test: Play Console, Internal testing, the release, "Release notes".

Write the next build's text under "Next build", above the last one. After the upload, rename that heading to the version and the date.

## Next build (1.1.2)

```text
iPhone: do not use an ECDSA Vault with 1.1.0 or 1.1.1. Setup crashed at the first key, and taking money out could crash too. 1.1.2 fixes this. Your money and your YubiKeys are not changed by the crash.

WARNING: before you reset a YubiKey, take all money out of every Vault that uses it, in every wallet and on every phone. A reset, or "Replace existing key", destroys the key for good. Money that needs it is lost.
```

## 1.1.1 (2026-12-24)

```text
WARNING: before you reset a YubiKey, take all money out of every Vault that uses it, in every wallet and on every phone. A reset, or "Replace existing key", destroys the key for good. Money that needs it is lost.

The update itself does not change your Vaults.

New:
- A YubiKey that already holds a Vault key can take one more.
- Setup shows which kind of Vault you make.
- Only the first wallet on the phone can set up a Vault. The others now say so.
```
