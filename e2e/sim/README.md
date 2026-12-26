# Simulator suite (iOS and Android)

The CI journeys in `e2e/ci` prove three paths. This suite walks the rest of
the app on a local Mac: every screen and sheet a simulator can reach, on the
newest iPhone simulator and an API 36 Pixel emulator, then payments between
the two with coins from the faucet.

Tools: Maestro (`brew tap mobile-dev-inc/tap && brew install maestro`),
Xcode, the Android SDK with one AVD to copy, Java 17.

## Run it

Every script reads its folders from the environment. A build needs about
40 GB, so point `SIM_WORK_DIR` at a volume with room. Nothing is built in
the checkout.

```bash
export SIM_WORK_DIR=<folder with room>      # the copy, node_modules, native builds
export SIM_OUTPUT_DIR=<folder for results>  # binaries, logs, screenshots

eval "$(bash scripts/sim/devices.sh)"       # makes and boots the two devices
bash scripts/sim/build.sh ios mock
bash scripts/sim/build.sh android mock      # one build at a time
bash scripts/sim/run.sh ios mock
bash scripts/sim/run.sh android mock
```

`run.sh` installs the binary, runs each flow on its own, and then searches
the device log for crashes and JavaScript errors. Read three things after a
run, under `SIM_OUTPUT_DIR/sim-results/<platform>-<mode>/`:

1. The list of failed flows that the script prints.
2. `log-findings.txt`. A flow can pass while the app logs an error.
3. The screenshots (`<flow>/.../takeScreenshot/`). A green flow does not see
   a clipped label or a wrong figure.

`python3 scripts/sim/contact-sheet.py <results folder>` puts the screenshots
on a few sheets (it needs Pillow), so one look covers a whole run.

The emulator's adb link can drop for a moment. `run.sh` gives such a flow
one more run and prints "adb link dropped: second run".

`bash scripts/sim/labels.sh <device id>` prints what a flow can match on the
screen that is open. Use it to repair a flow after a label changes.

The suite owns two devices, "BSV E2E iPhone" and "BSV_E2E_Pixel_9". It
clears this app's storage on those two only. It never touches another
simulator or emulator.

## The flows

| Flow | Screens |
|---|---|
| `e2e/ci/*` | Fresh wallet, restore, backup, mock payment, camera permission, deep links |
| `01-home` | Top bar, balance, wallet switcher, import sheet, new-wallet sheet, help, feedback, tour, coin page |
| `02-receive` | Amount, note, sticker sheet, pay code, share-request sheet, legacy address, Nearby |
| `03-send` | Who to pay, paste, bad input, amount, unit, pay-from sheet, not enough balance |
| `04-activity` | Chips, filter sheet, search, menu, export sheet |
| `05-contacts` | Tabs, add contact, my code, handle search |
| `06-settings` | Every row above Advanced |
| `07-profile` | Picture sheet, handle sheet, pay code, backup, export, forget (cancelled) |
| `08-advanced` | Network, ARC, message box, auto-spend, trust, wallet check, storage, logs |
| `09-links` | Every route by deep link, the redirects, Vault routes on testnet, an unknown route |
| `live/*` | Network choice, website sign-in, faucet balance, a broadcast payment |

## What a simulator cannot do

| Not covered | Why |
|---|---|
| Camera scans (pay code, sign-in code, key slices, contact code) | No camera. The code's link is opened on the device instead (below). |
| Nearby pay, live payments | No Bluetooth or Wi-Fi Direct between a simulator and an emulator. |
| Vault setup, keys, moves | A release build needs a real YubiKey. Vault is mainnet-only, and this suite never selects mainnet. |
| Paid handles, restore purchases | No store sandbox. |
| Face ID on backup reveal | The E2E binary skips the device check. |
| Server push | The in-app push simulator plays the same routing. |
| Share sheets, printers, the document picker | System UI outside the app. |
| The generated recovery phrase | Never shown, so no screenshot can hold it. Backup runs on the public test phrase in `e2e/ci/restore-journey.yaml`. |

## Coins and two devices

The `live` binary is the E2E binary with the pay rails open on testnet and
teratestnet only (`e2eRailsAllowed` in `src/e2e/flags.ts`). On mainnet it
refuses, and its Network sheet has no Mainnet row.

```bash
bash scripts/sim/build.sh ios live
bash scripts/sim/build.sh android live
# a fresh install: run e2e/onboarding.yaml first
SIM_FLOW_ENV="NETWORK=Teratest" bash scripts/sim/run.sh ios live e2e/sim/live/01-network.yaml
```

`SIM_FLOW_ENV` holds `KEY=value` pairs, with a space between them. `run.sh`
gives each one to Maestro as `-e`.

### The faucet's QR code

https://bsvblockchain.com/faucet shows a sign-in QR code for a phone wallet
after its "Verify you are human" check. A person does that check. A
simulator has no camera to scan the code with, so:

1. Open the wallet on Home on the device.
2. On the Mac, pass the check so the QR code is on screen.
3. `bash scripts/sim/connect-qr.sh ios` (or `android`, or `both`).

The script captures the Mac's screen, reads the QR code with CoreImage,
checks that it is a `bsv-wallet://pair` link, and opens it on the device as
the phone's camera app would. A saved image or the link itself can be the
second argument. The code expires in a few minutes.

4. `bash scripts/sim/run.sh ios live e2e/sim/live/02-sign-in.yaml`, then claim on the page.
5. `e2e/sim/live/03-balance.yaml` waits for the coins.
6. Pay the other device:
   `SIM_FLOW_ENV="TO=@theirhandle AMOUNT=0.0001" bash scripts/sim/run.sh ios live e2e/sim/live/04-pay.yaml`,
   then `03-balance.yaml` on the receiver. Repeat in the other direction.

The faucet pays on the network picked on its page. The wallet must be on
the same one (`01-network.yaml`). The page shows each treasury: on
3 December 2026 the Testnet treasury was empty and only Teratestnet paid.
The build reads `EXPO_PUBLIC_TERATEST_ARC_URL` and
`EXPO_PUBLIC_TERATEST_CHAINTRACKS_URL`. A broadcast on Teratestnet with
both empty is not proven yet.
