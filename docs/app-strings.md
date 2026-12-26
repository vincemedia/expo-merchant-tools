# The app's own words

The toolbox ships twelve locales in `core/i18n/translations.tsx`, each reviewed by a native speaker. This app renders
a lot of them — and until now wrote all of its own copy as English literals in the components. A French phone
therefore got a French core inside an English app, which reads as broken rather than as untranslated.

`src/i18n/` is the fix: one `app` namespace on the same i18next instance the core already set up.

## How it works

- `src/i18n/en.ts` is the source text, nested by subject rather than by the file it is used in, so a translator
  reads a topic instead of a tour of the codebase. Its header carries the house rules the English follows: a claim
  about money is a claim and not reassurance; say what happened, then what to do; no em dashes.
- `src/i18n/index.ts` registers that table as the `app` namespace and exports two lookups.
  - `appT(key, params)` works anywhere, including pure modules and tests.
  - `useAppT()` is the same lookup inside a component, re-rendering when the language changes.

Every call passes its English as `defaultValue`, read from the same table. A missing bundle, an instance still
starting, a test that never touches i18n — each still renders the English the component used to hold. **Nothing can
render a raw key**, which is what makes it safe to migrate one area at a time.

The instance is handed to `useTranslation` explicitly, and suspense is off: this app mounts no `I18nextProvider`
(the core calls `initReactI18next` on the singleton), and a namespace that is not ready must render English rather
than throw a promise at a tree with nothing to catch it.

## What is migrated

The "what went wrong with your money" vocabulary — the words that carry the most weight, and the ones with the most
tests behind them:

`src/pay/failureCopy.ts`, `src/activity/stuck.ts`, `src/activity/paymentHelp.ts`, `src/pay/RadioHelpSheet.tsx`,
`src/home/NeedsYou.tsx`.

## What is left, and the ratchet

`node scripts/i18n-coverage.cjs` prints what is still hard-coded, worst files first. It is a heuristic, not a
parser — a label/title/placeholder prop or JSX text that looks like a sentence — but it counts the same way every
time, which is all the guard needs.

`__tests__/i18nCoverage.test.ts` holds a budget. **The count may fall, never rise**: a new screen written the old way
fails the suite. Lower `BUDGET` whenever a batch is migrated; never raise it. The test also fails if the number
drifts more than 25 below the budget, so a finished batch cannot quietly go unrecorded.

The point of the ratchet is that the hole stops growing today, even though closing it takes a while.

## Adding a string

Put it in `src/i18n/en.ts` under the subject it belongs to, then read it with `appT` or `useAppT`. Do not add the key
to the toolbox's `translations.tsx`: that file is the library's, and the app has no patch for it (see
[docs/vault-toolbox.md](vault-toolbox.md)). A word the toolbox's own screens need goes upstream, in all its locales.
