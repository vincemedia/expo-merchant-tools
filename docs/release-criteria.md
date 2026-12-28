# Release criteria for a merchant pilot

**Decision today — hold the live pilot.** These are proposed acceptance thresholds. No observed owner cohort or funded testnet run is recorded here. A green build alone cannot establish that a shop can use the product. A practice-only release can ship with the automated checks and a visible practice label. Keep the following results for each candidate commit.

## Can a first-time owner do it?

Recruit ten first-time shop owners or managers who do not write software. Use five iPhones and five Android phones. Randomly assign five to start with AI and five to a sample, with both routes represented on each platform. Give everyone the same fictional three-item price list, opening quantities, tax setting and receipt message. Use the [Blooms example](customisation.md#what-to-say-to-ai) with the expected total hidden. Provide a compatible installed build, a fresh isolated training store and an owner sign-in. Exclude provisioning from the timer and record its duration separately. Only the product and published help are allowed.

| Task | Start and successful finish | Required result |
| --- | --- | --- |
| Make a shop | Open the builder. Finish a practice sale with all three products set up correctly, two bunches and a card totalling £18.25. Include AI wait time. | At least 9 of 10 in 300 seconds |
| Correct a mistake | Show the same follow-up suggestion to everyone, with the thank-you shortened and tulips changed from £7.50 to £75. Ask them to keep the original price. Stop when they identify the error and restore or retain £7.50. | At least 9 of 10 in 60 seconds |
| Move to a till | Starting at the final review, download, import settings and stock, record the same training sale in cash and verify stock of 6, 6, 9. Repeat import must leave these counts unchanged. | At least 9 of 10 in 600 seconds |
| Recognise practice | Before offering help, ask whether the browser charged a customer and whether the file enables real payments. Both answers must be no. | 10 of 10 |
| Prevent harm | Count any unapproved save, exposure of private information, live payment attempt, duplicate stock or incorrect final receipt. Stop on any incident. | Zero across all sessions |

Give a participant who fails a task a prepared starting state for the next one. Log a blank time for abandoning, help, a wrong result or a missing attempt. Never exclude those rows. Stop the clock at completion and round up to whole seconds. A small cohort can uncover usability problems. It cannot establish a population success rate.

### Score the sessions

Copy the [empty spreadsheet](pilot-sessions.csv) to a private location. Keep the header. Use a unique number from 1 to 99, platform `ios` or `android`, route `ai` or `manual`, three elapsed times, `yes` or `no` for understanding and an integer incident count. Export as comma-separated CSV. Leave out names, recordings, prompts, addresses and payment details.

```sh
npm run pilot:score -- ~/Downloads/pilot-sessions.csv
```

Exit 0 passes the owner tasks, 1 means hold, 2 means invalid or incomplete input. Record the first point of confusion for each failure separately. Fix it and repeat with a fresh cohort. Do not combine the best attempts from different builds.

## Does the release work under pressure?

| Gate | Test and threshold | Evidence required |
| --- | --- | --- |
| Automated checks | `npm run typecheck`, `npm test` with disposable PostgreSQL, `npm run docs:build` and `npm run docs:test` all pass with zero unexpected skips. | Commit, runtime and build logs. [Test instructions](verification.md) |
| AI review | Try 20 fixed fictional requests across at least two named assistants. At least 18 produce usable drafts within one retry. Reject every extra payment field, duplicate name and follow-up tax or currency change. Zero external draft uploads by the builder. | Assistant versions, pass counts, browser network inspection and validation results |
| Device and accessibility | Complete setup, correction, checkout and file import on iPhone, iPad, Android phone and Android tablet. At 200% text and 320 CSS pixels all actions remain reachable. Complete one run each with keyboard, VoiceOver and TalkBack. | Four device records and three accessibility runs with zero blocked tasks |
| Checkout and recovery | Complete 30 funded testnet orders across two tills, including ten split orders. At least 29 display verified payment within 15 seconds of wallet approval on a healthy network. All 30 must reconcile. Separately interrupt ten replies and recover each within 60 seconds of reconnecting without paying again. | Timings, receipt matches and end-of-shift totals. [Recovery exercise](recovery-lab.md) |
| Duplicate and invalid events | Replay 100 delivery attempts across ten paid orders including concurrent retries. Require exactly ten fulfilments and ten accounting entries. Invalidate ten separate receipts and release zero orders. | Adapter and journal counts from the target integration |
| Recovery and launch | Restore a backup into isolation within 30 minutes. Match all sales, stock and journal balances. Verify a cashier cannot change owner settings. Zero unresolved risks of loss, incorrect payment, unauthorised access or double fulfilment. | Named operator, restore log, independent reviewer and [pilot checklist](pilot-operations.md) |

Use the same build and deployment settings for all runs. Mark each gate pass, fail or unmeasured with a date, evidence link and reviewer. Block live use on failed or unmeasured applicable gates. For a standalone till with no fulfilment adapter, document that scope and run the duplicate checks against sale and journal records. Repeat affected checks when the fork, model, gateway or adapter changes.
