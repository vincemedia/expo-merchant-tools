# Optional diagnostics for BSV Wallet on iOS and Android

Decision draft · 26 December 2026 · `app-analytics` from `c5968a7` (1.1.1)

**Offer the choice on both platforms. Collect nothing for analytics until someone says yes.** Start with five questions about interface reliability and usability. Let people inspect the exact answers their phone can send. Give engineers grouped counts by release and platform in Coralogix. Keep payment, recovery and security activity completely outside this system.

The test for every new measurement is simple. What would we change in the app if this number went up? If there is no decision, remove the measurement. The purpose is limited to finding bugs and making the app easier to use. No acquisition, advertising, profiling, personalization, ratings targeting or attribution.

## What exists today

- [The website implementation](https://github.com/bsv-blockchain/bsv-wallet-landing/pull/9) (repository access required, reviewed locally on `site-analytics` at `3fab4b6`) has two paths. Its first-party endpoint counts visitors before consent and adds country. A separate optional browser monitoring path supports replay. Reuse the server-side secret, strict field vocabulary and dashboard generation **patterns**. Give the app its own endpoint, key and schema. Do not copy either site's consent behavior, country lookup, error strings, visit summaries, attribution or browser SDK.
- In the signed-in `bsva-apps` EU2 workspace I found [overview](https://bsva-apps.app.eu2.coralogix.com/dashboards/fzOTGMG1IIdo51Lto3vGa), [download funnel](https://bsva-apps.app.eu2.coralogix.com/dashboards/0O4Bja8DQtuFcoyA0cuBb), [content](https://bsva-apps.app.eu2.coralogix.com/dashboards/3UyUkVUBprh5QCoe8reR2) and [site health](https://bsva-apps.app.eu2.coralogix.com/dashboards/A7lJdrs1Y3YaIoOSKnsDz). No native wallet dashboard appeared in the visible list. Key provisioning, retention, archive, access and working ingestion for mobile remain unverified. An empty panel cannot establish why data is absent.
- [Home](../../../app/index.tsx) chooses large or small cards using recent payment history. Reporting the card size, stack position, visible cards or checklist progress would reveal wallet state. Keep them local. The prompt appears after Welcome, so there is no valid install-to-onboarding funnel here.
- The [privacy policy](../../privacy.html) and its [English source](../../i18n/en/privacy.json) explicitly exclude analytics and crash reporting. The website legal source repeats that statement. The [checkout link](../../../src/handles/store.ts) defaults to a [different published copy](https://bsv-blockchain.github.io/bsv-wallet/privacy.html) dated 16 October, while this repo's copy is dated 30 November. Establish the canonical document, overrides and store links before launch.
- [Voluntary feedback](../../../src/feedback/feedback.ts) has its own prompt, notes, delivery queue and review rules. Keep this separate. Never import feedback text, IDs, trigger reasons or counters into analytics. Website consent, Sync, push permission and the existing Hide balances preference are unrelated.

## What comparable open-source products actually measure

The code links below pin the implementations inspected. An event definition demonstrates what a build can emit. It cannot establish a particular deployment's settings, data volume or server-side retention.

| Product and primary evidence | What it measures or allows | What it means for this wallet |
|---|---|---|
| [Trezor Suite policy](https://docs.trezor.io/trezor-suite/analytics/) and [mobile event definitions](https://github.com/trezor/trezor-suite/tree/7d39a7ec1e60cce915e73f9fcc2512ef267ef28a/suite-native/analytics/src/events) | The policy describes permission, withdrawal, usage and error reporting. Native events cover setup, receive actions, backup checks and firmware failures. The [app-ready schema](https://github.com/trezor/trezor-suite/blob/7d39a7ec1e60cce915e73f9fcc2512ef267ef28a/suite-native/analytics/src/events/appReadyEvent.ts) also defines display dimensions, language, currency, biometrics and wallet counts. | Copy the public, typed event catalog and reversible choice. Combinations of individually ordinary attributes can identify small groups. Omit the device profile and even the fact that someone declined. |
| [Blockstream Green shared code](https://github.com/Blockstream/green_android/blob/8ca18d28540e7816dc119b541fbdfc960343b0c0/data/src/commonMain/kotlin/com/blockstream/data/CountlyBase.kt) and [Android variants](https://github.com/Blockstream/green_android/tree/8ca18d28540e7816dc119b541fbdfc960343b0c0/androidApp/src/main/java/com/blockstream/green/data) | Consent handling, screen events, timed operations, send attempts and outcomes, receive copy/share, QR scanning and failures. Some events carry account or network context. There is also a no-op implementation. | Timed outcomes are useful. Apply them to ordinary UI tasks. Even a bare send event at a known time can narrow a search of public transactions. Keep a genuinely inert disabled implementation. |
| [BlueWallet React Native module](https://github.com/BlueWallet/BlueWallet/blob/aa6a8f6b5d4843f6894040618ca2473878bc8583/blue_modules/analytics.ts) | The generic event function is empty. The module configures Bugsnag, checks Do Not Track, assigns a device identifier when permitted, and can report errors made from strings. Its comments describe earlier native initialization. | Inspect both native startup and JavaScript. An empty event function alone proves little. Avoid SDK startup, unique IDs and arbitrary exception text. |
| [MetaMask's analytics disclosure](https://metamask.io/news/updating-metamask-analytics) and [mobile event catalog](https://github.com/MetaMask/metamask-mobile/blob/f2b2ad28312eaa2076b13f7a6cd120bdf9cebdfa/app/core/Analytics/MetaMetrics.events.ts) | Optional analytics with settings controls. The app defines events for send starts and completions, DApp cancellations and backup skips. Its disclosure permits associating app actions with public addresses and on-chain activity. | An opt-in choice alone does not set a useful privacy boundary. Explicitly prohibit joining app data to blockchain, service or website records, including via hashed addresses. |
| [BitBoxApp data sharing](https://support.bitbox.swiss/en_US/bitboxapp-data-sharing) | Documents necessary backend communication, local QR handling and the absence of third-party analytics embedded in the app. | Treat a working wallet with analytics off as a supported product. Explain the difference between optional diagnostics and requests required to operate the wallet. |
| [Brave's original P3A design](https://brave.com/blog/privacy-preserving-product-analytics-p3a/) and [Proton VPN Android telemetry](https://github.com/ProtonVPN/android-app/blob/c27fe28ca9218b251dd3940a3cafaf58bc9b0ab8/app/src/main/java/com/protonvpn/android/telemetry/VpnConnectionTelemetry.kt) | Brave describes independent, delayed multiple-choice answers. Proton separates success, failure and cancellation and also defines infrastructure dimensions such as ISP and server. | Use coarse answers and distinguish explicit exits from defects. Drop all network context. Our proposed relay does not provide differential privacy or cryptographic unlinkability. |
| [Signal support](https://support.signal.org/hc/en-us/articles/360007318591-Debug-Logs-and-Crash-Reports) | People deliberately submit a diagnostic report to troubleshoot a specific issue. | For rare bugs, ask for a reproducible example through the existing support channel. A future review-before-send bug report would need its own design and consent. |

**Why skip the mobile RUM SDK?** [Coralogix's React Native options](https://coralogix.com/docs/user-guides/rum/sdk-installation/react-native/react-native-plugin/configuration/options/) describe default instrumentation for network activity, interactions, errors, lifecycle and performance. A future SDK update or a missed native initialization path could broaden what leaves the phone. Five explicitly typed measurements need none of that. No session replay, heatmaps, autocapture, network interception, breadcrumbs or raw crash uploads. Use [Apple crash reporting](https://developer.apple.com/documentation/analytics-reports/app-crashes) and [Android vitals](https://developer.android.com/google/play/vitals) separately under their own platform controls. Do not join those reports to these counts.

## The choice people see

Put a final, optional card after the existing first steps in [HomeCards](../../../src/home/HomeCards.tsx) and [SmallCards](../../../src/home/SmallCards.tsx). Use the existing [CardStack](../../../src/home/CardStack.tsx), a simple shield illustration and the matching Lucide shield icon. Keep backup and recovery prompts ahead of this card. Never count the choice toward setup progress. No modal on launch, repeat reminders, rewards, badge or reduced functionality.

**Large card**

> **Help improve BSV Wallet?**\
> Share optional reports to help us find bugs and make the app easier to use. They never include your balances, payments or recovery phrase.\
> **See what’s shared** · **No thanks**

**Small card**

> **Help improve the app?**\
> Optional bug and usability reports. No wallet details.\
> **Review** · **Dismiss**

Allow the small body to wrap beyond its current one-line limit. Give the existing × a spoken label of “Dismiss and keep sharing off”. Tapping the card opens the same [bottom sheet](../../../src/ui/BottomSheet.tsx) in both layouts. It never grants permission. Swiping through the stack only navigates.

**Review sheet, shown before enabling**

> **Share app diagnostics?**\
> Sharing is off. Your wallet works the same either way.\
>
> If you turn it on, we’ll use these reports only to find bugs and make the app easier to use. They tell us things like whether the tour video played and how quickly Settings opened. Each report includes your app version and whether you use iOS or Android.\
>
> No wallet or device ID, balance, payment details, recovery words, typed text or screen recordings. No advertising.\
>
> Our server sees your IP address when you connect. We combine answers before sending totals to Coralogix in the EU. You can turn sharing off at any time in Settings → Data → App diagnostics.\
>
> **See all report types and an example** · **Privacy policy**\
> **Share diagnostics** · **No thanks**

Show both choices with equal prominence and no preselection. Expand the list locally without a network request. Show actual retention and IP handling once verified. Include a local “Waiting to send” view of the exact pending answers with a “Discard pending reports” action. No permanent report history. Avoid promises of complete anonymity.

| Action | Local effect |
|---|---|
| No choice, sheet Back, swipe down or outside dismiss | Off. Closing the sheet leaves the card available. Never infer consent from continued use. |
| No thanks or explicit card dismissal | Persist off, remove both cards and never ask again automatically. |
| Share diagnostics | After a successful local write, start with empty counters. Remove both cards. Never reconstruct earlier activity. |
| Settings → Data → App diagnostics | Searchable row with On/Off status. Turning on opens the same review. Turning off is immediate, cancels unsent work and removes pending samples. Explain that already delivered totals cannot be isolated by person. |
| Upgrade, switch wallet or restore | One choice per installation across wallets. No transfer via wallet sync or OS restore. A fresh install or full wallet reset starts off. A material scope change suspends previous grants and requires fresh permission. Preserve refusals. |

Use the [Settings catalog](../../../src/settings/catalog.ts) and [Settings screen](../../../app/settings.tsx). Keep withdrawal reachable even when collection is disabled. Localize the two cards, sheet, examples, statuses and accessibility text in all 14 app languages. Verify large type, RTL, VoiceOver, TalkBack, focus return after card removal, Android Back and a transition from large to small while reviewing.

## The five proposed measurements

One answer per question at most per installation per UTC day. Take the first eligible completed observation for each question. Only start an observation with current consent. Discard in-progress work on background, withdrawal or loss of eligibility. Do not infer a failure from the app disappearing.

| Question and key | Allowed answers and trigger | Decision |
|---|---|---|
| Does the UI stall? `ui_tick` | On a previously opted-in launch take one 5-second foreground sample after consent loads, while Settings is visible, excluding the diagnostics sheet. Classify the largest timer delay as `under_250ms`, `250_999ms` or `1s_plus`. Discard interrupted windows. | Investigate a release-specific increase in long JS stalls. This does not measure native hangs or frame rate. |
| Does Settings open promptly? `settings_open` | Start at the actual Home-to-Settings navigation after any unlock wait. Stop on first Settings layout. Use `under_500ms`, `500_1999ms`, `2s_plus` or `timeout_5s` if still foreground and waiting. Cancel on unrelated navigation. | Profile navigation or heavy rendering. Exclude automatic redirects, consent controls and search results. |
| Does the guided tour work? `tour` | `skipped`, `reached_video` or `no_targets` if measurement completes with no usable steps. Classify once in [HomeTour](../../../src/tour/HomeTour.tsx). | Reproduce broken layouts or test a shorter tour. Never use `tourDone` as completion. Skip and close also set it. |
| Does playback work? `tour_video` | First terminal outcome of an explicitly opened [video](../../../src/tour/TourVideo.tsx) is `ended`, `closed_early` or `player_error`. Ignore minimized playback, repeat callbacks and later close after end. | Fix player regressions separately from editing the content. No video position, URL, language or error text. |
| Can people find a quick answer? `help` | On closing [Help](../../../src/settings/HelpSheet.tsx), `expanded_answer` or `no_expansion`. Record no topic, link, reason, note or feedback action. | Test whether the questions are discoverable. Expansion does not establish that the answer helped. |

**What stays out even after consent.** No wallet creation, import, recovery, backup, Sync, Vault, biometric or hardware-key state. No payment attempts, transaction IDs, addresses, amounts, balances, contacts, handles, QR contents, clipboard, browser usage, search terms or search outcomes. [Activity search](../../../src/activity/ActivityExtras.tsx) mixes contacts, wallets and settings. Even a match count could reveal private information. No arbitrary routes, parameters, strings, stack traces, attachments, exact event times, OS versions, device models, geography, locale, tokens, advertising IDs, install/session IDs or hashes of them.

**Low-volume rule.** A new release may never collect 20 tour outcomes on one platform in one week. Start with the narrow schema. If two complete weeks yield no useful samples, preselect a coarser grouping for future weeks, for example omit release for tour and help. Do not recover suppressed groups by subtraction or start collecting more detail.

**Limits worth accepting.** No opt-in rate, unique wallets, retention, conversion funnel, individual timelines or crash-free users. People who decline are invisible. Earlier first-run actions are unknowable. Tour data skews toward later starts and replays. Missing, delayed, dropped and infrequent reports bias results. Use usability sessions and synthetic wallet tests for first-run, payment and recovery questions. A future coarse wallet-operation measure would require a separate decision and revised disclosure.

## Delivery and privacy controls

1. **Build availability.** Add `EXPO_PUBLIC_APP_ANALYTICS_ENABLED` and an allowlisted HTTPS origin in [EAS profiles](../../../eas.json) and the environment example. Exact `true` plus iOS or Android plus a valid environment is required. Preview and preview-apk point only at staging. Development uses a local sink, E2E uses a fake transport and web stays off. Production is enabled for both platforms only after the release checks. Test inherited profiles and update bundles. [Expo public variables are embedded](https://docs.expo.dev/guides/environment-variables/), so no credentials belong there.
2. **Consent guard.** Add an isolated, versioned, installation-local store in `src/analytics`. Verify backup exclusion on both platforms. Default to off during hydration, read errors, invalid versions and pending full forget. Serialize changes and reject stale callbacks using an in-memory generation counter. Gate observation, enqueue and dispatch independently. Do not rely on [generic preferences](../../../src/state/prefs.ts) silently swallowing write errors. On failed revocation persistence stay off in memory, clear the grant durably before claiming success, surface a retry and test force-quit recovery.
3. **Small explicit API.** Use five typed functions with enum arguments and independent runtime validation. Allow only the specific surfaces named in the table. Suppress sampling and dispatch on sensitive screens and while the choice is open. No generic event payloads, SDK, console or wallet provider hooks. Retain only bounded categorical answers and local expiry data, excluded from backup. Send one answer at a time after a randomized delay, for example 30–120 minutes, on the next eligible foreground opportunity. Space sends apart. Expire after 48 hours, drop on version change, and do not retry an uncertain submission. No background jobs or fetch at consent time. Keep wallet rendering and actions independent of delivery.
4. **Dedicated BSVA relay.** A separate EU-hosted origin accepts only small unauthenticated HTTPS POSTs on `/v1/app-diagnostics`. No cookies, wallet authorization, trace propagation, query parameters, redirects or shared web session. Enforce a 512-byte limit, fixed field set, supported platform, release allowlist and matching question/answer enum. Reject the entire invalid input. Rate-limit abuse without a durable per-device identity, cap volume and use uniform empty responses. A public app secret would not authenticate a client.
5. **Aggregate before export.** Immediately increment a counter by server receipt week (UTC), platform, approved public release, question and answer. Keep no individual request records. At week close publish only groups of at least 20 answers per platform, release and question. Drop smaller groups, never expose overlapping totals that recover them, and expire working counters within eight days. This threshold counts reports, not distinct people. It reduces sparse reporting but does not guarantee anonymity. Never silently lower it for low traffic.
6. **Eliminate indirect collection.** Check CDN, WAF, load balancer, function, APM, error, audit, archive and backup defaults, including malformed requests. Strip headers at ingress. No request-body capture, IP retention, geolocation, per-request traces or forwarding of original timestamps, user agents or headers. Document any unavoidable processor handling before consent. If the host cannot meet the promise, change the host or narrow the promise and seek review before launch.

Example phone payload, also rendered in plain language in the sheet

```json
{"v":1,"platform":"ios","release":"1.1.1","metric":"tour_video","answer":"player_error"}
```

Example synthetic weekly Coralogix row, one of three outcome totals in an eligible group

```json
{"v":1,"week":"2026-12-14","platform":"ios","release":"1.1.1","metric":"tour_video","answer":"player_error","reports":6}
```

Only the relay creates `week` and `reports`. Use a fixed week-close timestamp, export each closed group once, and protect against duplicate export on restart. Test ambiguous delivery and flag gaps for reconciliation. Never use the phone's clock as the reporting week. A first-party relay still sees a network connection and could correlate traffic if misconfigured. This design deliberately makes a weaker, testable promise than “untraceable”.

## Coralogix setup

| Owner | Work before sending production data |
|---|---|
| Workspace administrator | In `bsva-apps` EU2 reserve application `bsvwallet-native` with subsystems `counts` and `pipeline`. Use `bsvwallet-native-staging` and a separate credential for synthetic checks. Keep website and mobile queries separate. If existing access policies cannot isolate these applications, provision a separate team. |
| Platform engineer | Create a dedicated [ingestion-only key](https://coralogix.com/docs/user-guides/account-management/api-keys/api-keys/) per environment. Store in the relay's secret manager, document ownership, rotation and revocation. Use [the logs API](https://coralogix.com/docs/developer-portal/apis/log-ingestion/coralogix-rest-api-singles/) at `https://ingress.eu2.coralogix.com/logs/v1/singles`. Fix application, subsystem, severity and timestamp on the server. No RUM key or mobile app registration is required for these dashboards. |
| Privacy and operations | Propose 30 days maximum for exported counts and operational summaries. Verify searchable, archived, replicated and backed-up copies. Choose the [TCO priority](https://coralogix.com/docs/user-guides/account-management/tco-optimizer/create-and-manage-policies/) needed for the queries and explicitly validate [archive lifecycle rules](https://coralogix.com/docs/user-guides/data-flow/s3-archive/archive-retention-policy/). Priority by itself does not establish deletion. Check overrides, index mappings, cost limits and expiry with synthetic data. |
| Workspace administrator | Give product and engineering read access to approved aggregates only, with dashboard editing limited to maintainers. Test roles against Explore, exports, public links and integrations as well as dashboards. Restrict joins, external forwarding and AI access. Audit changes. |
| Release engineer | Publish daily service-only totals for validation failures by fixed reason, dropped groups, export attempts, export failures and last successful scheduled run. Send a synthetic pipeline heartbeat independent of app use. No request dimensions. A separate health check must detect broken ingestion when Coralogix itself receives nothing. |

### Dashboards to build

Keep dashboard JSON, generator, DataPrime queries, synthetic fixtures and a field dictionary under `docs/coralogix/` in this repo. Use the site generator's layout and import conventions. Use exact app and subsystem filters in **every** widget, including dropdown sources. Disable raw event drill-down. Cover the last four complete UTC weeks within retention. Label week of receipt, platform, release, denominator and coverage. Default to counts with percentages beside them.

| Dashboard | Concrete panels | How to act |
|---|---|---|
| **BSV Wallet · App reliability** | Weekly eligible samples by metric. Long JS delays / sampled windows. Slow or timed-out Settings opens / observed opens. Video errors / observed playback outcomes. Compare the last two releases separately on iOS and Android. | Reproduce sustained changes on the affected platform and check the store's independent crash and hang reports. |
| **BSV Wallet · Tour and help** | Stacked outcomes for the guide. Missing targets / tour attempts. Early closes / non-error video outcomes. Help sheets with an expansion / observed sheet closes. | Prioritize a layout fix, content edit or usability test. Show guide and video independently. There is no join between the two. |
| **BSV Wallet · Diagnostics health** | Daily heartbeat and age, rejected payloads by fixed reason, weekly run status, number of suppressed groups, export failures, aggregate rows delivered, unexpected schema versions and ingestion cost. Separate staging view for canaries. | Distinguish delayed reports, privacy suppression, no eligible samples and broken ingestion. Never infer that zero rows means zero bugs. |

Proposed DataPrime base query for the video panel, to validate in staging

```text
source logs
| filter $l.applicationname == 'bsvwallet-native' && $l.subsystemname == 'counts'
| filter $d.v == 1 && $d.metric == 'tour_video'
| groupby $d.week as period, $d.platform as platform, $d.release as release, $d.answer as outcome
  aggregate sum($d.reports) as samples
```

Use the sum of `reports` for each numerator and denominator. Row count would count categories. Never average percentages across weeks. Leave missing, suppressed or zero-denominator groups blank. Label groups below 100 answers as directional and show the sample size. Do not rank releases with different exposure windows as winners. Start without user-behavior alerts. If an operations owner opts in, route only service failures to the existing incident channel. Keep payload samples out of notifications.

## Implementation order and release checks

1. **Approve purpose and hosting.** Agree on questions, infrastructure owner, retention, authorized readers and wording. Confirm who controls the canonical policy. Give the app, relay and dashboard owners one versioned schema. Record a decision owner and removal date for each measurement.
2. **Build the disabled client first.** Implement the guard, cards, review sheet, searchable Settings row, local preview, translations and fake transport. Test new and existing installations, repeat launch, profile switch, full forget and restore. Verify no consent prompt conflicts with backup reminders or feedback and no automatic re-prompt on refusal.
3. **Prove the relay and dashboards with fake data.** Generate 6 errors, 14 early closes and 80 endings in one group. Expect 100 answers, 6% player errors and 14/94 early closes among non-errors. A second group with 19 answers must be absent everywhere. Exercise the exact threshold of 20, UTC rollover, replayed export tasks, invalid enums, oversized data, outages and key rotation. Reject attempts to set app name, totals, time or arbitrary tags from the client. Verify downstream records and expiration.
4. **Instrument only approved code paths.** Enforce module boundaries and schema tests in CI. Keep analytics dependencies out of payment, transaction, account, backup, Vault and wallet-core modules. Audit the native build for auto-initializing SDKs. Compare network captures on iOS and Android with the feature disabled, unanswered, declined, granted, revoked mid-request, offline, after restart and after a disclosure change. Assert zero analytics DNS, requests, stored samples or queued retries until permission. Simulate storage failure and late callbacks.
5. **Try to falsify the privacy promises.** Use synthetic canary values in text, URLs, contacts, exception messages and QR inputs. Confirm absence in client queues, outbound bodies and headers, edge logs, error traces, relay counters and Coralogix. Confirm neither card variant, search outcome nor a payment generates a report. Confirm no request reaches the website analytics handler or Coralogix directly from the phone. Test that a stalled relay cannot delay startup or any wallet operation.
6. **Publish consistent disclosures before release.** Counsel should review the controller, processor, network handling, sole purpose, retention, withdrawal, lack of individual lookup and store answers. Update policy originals, localized copies, website, app and store URLs. Review [Apple's App Privacy and Product Improvement Programs criteria](https://developer.apple.com/app-store/app-privacy-details/) for Product Interaction and Diagnostics. Evaluate every criterion before relying on an exception. Review [Google Play Data safety](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en) for optional App interactions, Diagnostics, provider handling and encryption. Reconcile platform declarations with actual traffic.
7. **Roll out and stop safely.** Start in internal iOS and Android builds with synthetic data, then preview with consenting testers. After sign-off enable availability for both production platforms and keep consent off by default. For an incident, disable relay acceptance, purge unsent working counters if appropriate and revoke ingestion credentials. Ship a flag-off build or approved update to stop client requests. A server rejection alone cannot prevent a connection. Confirm the withdrawal control still works. Review coverage and decisions after four complete weeks. Retire measurements that led to no action.

## Decisions for the team

- **Scope.** Recommend UI-only diagnostics. Should even broad wallet-operation outcomes stay out permanently? Including them later would expose the occurrence of a financial action even without an amount.
- **Relay.** Recommend a dedicated BSVA EU service. Which infrastructure team owns it and can verify the edge logging rules? The website deployment is an option only if it can meet the same controls independently.
- **Retention and access.** Can the team enforce eight days for working counters and 30 days for exported totals, including archives? Who should have access and own pipeline failures? Default to no external notifications until an owner is named.
