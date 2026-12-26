# Post-quantum Vault, Plan 3: app screens

Design: `docs/superpowers/specs/2026-12-07-vault-wots-pqc-design.md` (PR 80). Toolbox API: `core/services/vaultPqc`
(bsv-wallet PR 129). Goal: app v1.1.0.

## Rules

- **Toolbox 2.0.0 locks to the old script.** Its Post-quantum API has the same names and types as the new one, so this
  branch compiles and tests against it. No build profile may set `EXPO_PUBLIC_VAULT_PQC_ENABLED` until
  `package.json` asks for a newer toolbox. A test holds this.
- **No real deposit before the owner's hardware run.** The simulator check uses the software keys, and moves no money.
- R1Comb screens, storage and basket do not change. The Vault page gets one card, and its Recent moves leaves out
  Post-quantum moves (they carry the `vault-deposit` label too).
- With the switch off, nothing shows. One exception: a phone that already holds a Post-quantum Vault still gets the
  card, to take everything out or forget it. The toolbox keeps those paths open for the same reason.

## What the toolbox makes the app do

- No shared key sheet shows for a Post-quantum tap. iOS draws its NFC sheet. For Android and USB the screens show
  "Hold your key to the phone" themselves. There is no PIN.
- Setup needs two taps per key: one to read it, one to write it. A key whose OTP slot 2 is in use needs its own yes.
- `pqc-funds-at-risk` leads to Restore. "Set up anyway" says that the old funds are lost.
- `pqc-pool-empty` on a deposit: one tap makes more locks, then the deposit runs.
- `action-pending`: a "Finish it" button runs both held-transaction resolvers. Nothing else calls them.
- A restored Vault knows only the key that restored it. The screen says so, and how to use another key.
- There is no balance function: the app sums the `admin vault pqc` basket.

## Files

| File | Holds |
|---|---|
| `src/vaultPqc/pqcVault.ts` | availability, stored state, balance, held-transaction resolver |
| `src/vaultPqc/usePqcVault.ts` | the same as a hook, read again on focus |
| `src/vaultPqc/usePqcSetup.ts` | setup steps, one gate before each tap |
| `src/vaultPqc/PqcMoveSheet.tsx` | money in and out |
| `src/vaultPqc/PqcCard.tsx` | the card on the Vault page |
| `app/vault/pq.tsx`, `pq-setup.tsx`, `pq-restore.tsx` | the three screens |
| `src/i18n/en/vaultPqc.ts` and 13 locales | the words |

## Checks

Jest for each file above, `npm run typecheck`, the full suite, then setup and navigation on a simulator.

## Before v1.1.0

1. `@bsv/templates` with `WotsPlusRfc8391`, then the toolbox release; move the app to it.
2. The owner sets the switch per profile.
3. Hardware run on an iPhone and an Android phone, then one small main-chain deposit and withdrawal.
