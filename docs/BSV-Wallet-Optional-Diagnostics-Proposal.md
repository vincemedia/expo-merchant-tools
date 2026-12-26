# BSV Wallet proposal for optional app diagnostics

**For review · 26 December 2026 · iOS and Android**

**Decision requested** — Approve a pilot that answers five questions about bugs and usability. Make the feature available on both platforms through a build flag. Keep sharing off until someone explicitly agrees. Approve production rollout separately, after testing the privacy controls and updating the disclosures.

The pilot would help us spot problems such as a tour video that fails more often after an Android release. It would also let us distinguish a playback error from someone choosing to close the video. We can make that decision using grouped counts without linking actions to a person or wallet.

## What we would measure

Each report would contain one predefined answer, the platform, the public app version and a format version. The phone would send at most one answer per question per day. Collection would start only after consent. Earlier activity would stay out of the reports.

| Question | Possible answers | What we would do with the result |
|---|---|---|
| Does the interface stall while Settings is visible? | Longest delay in a five-second sample, grouped as under 250 ms, 250–999 ms or at least one second | Investigate a release that introduced long pauses. |
| How quickly does Settings open from Home? | Under 0.5 seconds, 0.5 to under 2 seconds, 2 to under 5 seconds or timed out at 5 seconds | Find slow navigation or rendering. Exclude time spent unlocking. |
| Does the guided tour work? | Skipped, reached the video or could not find any elements to highlight | Investigate broken layouts or test a shorter tour. |
| What happens when the tour video opens? | Finished, closed early or player error | Separate playback bugs from questions about the content. |
| Do people open a quick answer in Help? | Opened at least one answer or closed Help without opening one | Test whether the answers are easy to find. The topic stays private. |

These are samples from volunteers. They cannot establish how many people use the wallet, what proportion opted in, or how often everyone completes onboarding. Opening a help answer also tells us nothing about whether it solved the problem.

### What stays private

- **Wallet activity** — No payment attempts, amounts, addresses, balances, transaction IDs, contacts, handles, backup status, recovery activity, Sync or Vault use.
- **Personal and device information** — No account, wallet, installation, device or session identifiers. No precise event times, location, language, device model or OS version in reports.
- **Content** — No typed text, search terms, QR contents, clipboard data, screenshots, recordings, raw error messages or crash logs.

Use the reports only to find bugs and improve usability. Prohibit advertising, profiling and matching reports to website visits, support submissions, service logs or blockchain activity.

## How people would choose

Add one optional card at the end of both Home onboarding stacks, after the safety prompts. It would never affect setup progress or access to wallet features. The app chooses the card size based on payment history, so even the card size must stay on the phone.

**Large card**

> **Help improve BSV Wallet?**
>
> Share optional reports to help us find bugs and make the app easier to use. They never include your balances, payments or recovery phrase.
>
> **See what’s shared** · **No thanks**

**Small card**

> **Help improve the app?**
>
> Optional bug and usability reports. No wallet details.
>
> **Review** · **Dismiss**

Both cards open the same review screen. Opening it leaves sharing off.

> **Share app diagnostics?**
>
> Your wallet works the same either way. If you agree, we’ll use these reports only to find bugs and make the app easier to use.
>
> Reports tell us things like whether the tour video played and how quickly Settings opened. They include your app version and whether you use iOS or Android. They never include payment details, recovery words, typed text or screen recordings.
>
> Our server sees your IP address when you connect. We combine answers before sending totals to Coralogix in the EU. You can turn sharing off at any time in **Settings → Data → App diagnostics**.
>
> **See all five report types and an example** · **Privacy policy**
>
> **Share diagnostics** · **No thanks**

Give both choices equal prominence. Dismissing the card or choosing **No thanks** removes the prompt without reminders. People can inspect and discard pending reports in Settings. Turning sharing off stops collection and clears unsent reports immediately. Previously combined totals cannot be separated by person.

The choice applies to this installation across wallets. It does not transfer to a new phone. Expanding the scope would require fresh consent.

## How reports would reach Coralogix

The website already uses Coralogix. The app would reuse its dashboard conventions and the practice of keeping credentials on the server. It would have a separate data path and a stricter consent model. We would leave out automatic mobile monitoring because [Coralogix’s React Native SDK](https://coralogix.com/docs/user-guides/rum/sdk-installation/react-native/react-native-plugin/configuration/options/) supports much broader collection than these five questions require.

1. **On the phone**, delay each answer by a random interval and send it separately while the app is in use, away from sensitive screens. Discard unsent answers after 48 hours.
2. **At a dedicated BSV Association server in the EU**, accept only approved fields and values. Count each answer immediately and keep no individual request record. Verify that hosting, security and logging systems do not retain IP addresses, request headers or bodies.
3. **At the end of each week**, send Coralogix the outcome counts only for groups with at least 20 reports for the same question, platform and release. Discard smaller groups. Delete working counters within eight days and exported totals within 30 days, including archives.

**Example using fictional data.** If 100 iOS video reports for one release include 80 completions, 14 early closes and six errors, Coralogix receives three totals. Engineers see a 6% error rate. If only 19 reports arrive, the server withholds that group and the dashboard leaves the result blank.

The threshold counts reports, and one person can contribute on several days. It reduces exposure from small samples but cannot guarantee anonymity. The pilot should test whether enough reports arrive to support decisions without weakening the threshold.

## Proposed dashboards

| Dashboard | What the team would see |
|---|---|
| **App reliability** | Interface delays, slow Settings opens and video errors by release and platform, with sample sizes. |
| **Tour and help** | Tour outcomes, video completion and early exits, and how often a quick answer was opened. Each measure stands alone. |
| **Diagnostics health** | Delivery checks, rejected reports, suppressed groups, failed exports and ingestion costs. A separate service check distinguishes missing data from a broken connection. |

Create separate staging and production applications in Coralogix EU2, with dedicated server-side credentials that can only send data. Limit read access to approved staff and editing to dashboard maintainers. Start without automated alerts about user behavior.

## What informed the proposal

These public policies and source files illustrate design choices. Source code alone cannot establish what every deployed build collects.

| Product | Lesson for BSV Wallet |
|---|---|
| [Trezor Suite](https://docs.trezor.io/trezor-suite/analytics/) and its [mobile event catalog](https://github.com/trezor/trezor-suite/tree/7d39a7ec1e60cce915e73f9fcc2512ef267ef28a/suite-native/analytics/src/events) | Make permission reversible and publish the exact list of measurements. Leave out device and wallet characteristics. |
| [Blockstream Green](https://github.com/Blockstream/green_android/blob/8ca18d28540e7816dc119b541fbdfc960343b0c0/data/src/commonMain/kotlin/com/blockstream/data/CountlyBase.kt) and [Proton VPN](https://github.com/ProtonVPN/android-app/blob/c27fe28ca9218b251dd3940a3cafaf58bc9b0ab8/app/src/main/java/com/protonvpn/android/telemetry/VpnConnectionTelemetry.kt) | Timings and distinct outcomes help diagnose failures. Apply them only to ordinary interface tasks. |
| [BlueWallet](https://github.com/BlueWallet/BlueWallet/blob/aa6a8f6b5d4843f6894040618ca2473878bc8583/blue_modules/analytics.ts) and [Signal](https://support.signal.org/hc/en-us/articles/360007318591-Debug-Logs-and-Crash-Reports) | Crash tooling can introduce identifiers and free text. Keep detailed troubleshooting separate and user-initiated. |
| [MetaMask](https://metamask.io/news/updating-metamask-analytics) and [BitBoxApp](https://support.bitbox.swiss/en_US/bitboxapp-data-sharing) | Define firm limits on linking app actions to public blockchain data. Preserve full wallet functionality with diagnostics off. |
| [Brave](https://brave.com/blog/privacy-preserving-product-analytics-p3a/) | Ask independent multiple-choice questions and delay delivery to reduce the ability to reconstruct a sequence of actions. |

## What needs approval

| Decision | Recommended starting point |
|---|---|
| Scope | Approve the five interface questions. Exclude even broad payment, backup and Vault outcomes. |
| Hosting and ownership | Assign a team to operate a dedicated EU endpoint and verify the logging controls across all providers. |
| Retention and access | Approve the 20-report threshold and the eight-day and 30-day limits. Name the people who may view aggregates. |
| Crash reports | Use existing Apple and Google diagnostics under their own platform controls. Consider a separate, user-reviewed bug report later. |
| Alerts | Start with dashboard checks. Decide who should receive service failure alerts before enabling them. |

## Pilot and release criteria

**The current wallet privacy policy explicitly rules out analytics and crash-reporting software.** Before production, reconcile the app and website policy copies, publish the approved wording and review [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/) and [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) disclosures against actual network traffic.

1. Test the cards and Settings controls on iOS and Android in all supported languages, including large text and screen readers.
2. Use synthetic data to verify the dashboards, small-group suppression, access restrictions and deletion deadlines. Confirm that diagnostics cannot slow or block the wallet.
3. Verify zero diagnostics traffic or queued samples before opt-in and after withdrawal, including across restarts. Check that sensitive test values never appear in reports or infrastructure logs.
4. Run an internal pilot with consenting testers. After four complete weeks, identify the fixes or design decisions each measurement informed. Retire measurements that proved unhelpful and review the evidence before production approval.
