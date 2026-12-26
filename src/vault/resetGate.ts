// Before a YubiKey is reset or its Vault slot replaced, the chain is checked for a vault this key opens.
// The toolbox's checkVaultCardFunds answers clear / funds / unknown; this module turns the answer into what the
// screen may offer, and into the arguments resetPivApplication takes:
//  - clear: the plain reset is open, with the toolbox's clearance;
//  - funds: the key opens a vault. The plain reset is closed. The person is offered "Restore this vault"
//    (adopt the key that is on the card); a reset stays possible only after the affirmation below;
//  - unknown: the scan could not finish. Never read as "no funds". The plain reset is closed; "Try again" is
//    offered; a reset stays possible only after the affirmation below.
// Without a check result nothing can be passed: the toolbox refuses with `chain-check-required`.
import type { VaultCardFunds, VaultResetClearance } from '@bsv/expo-wallet-toolbox'
import { appT } from '../i18n'

// Read when asked, never at import: a constant here would be fixed in the start-up language.
export const RESET_COPY = {
  /** The sentence the checkbox carries. The owner's words, kept whole. */
  get affirm() {
    return appT('vault.reset.affirm')
  },
  get checking() {
    return appT('vault.reset.checking')
  },
  get fundsTitle() {
    return appT('vault.reset.fundsTitle')
  },
  fundsBody: (deposits: number, amount: string) => appT('vault.reset.fundsBody', { count: deposits, amount }),
  get restore() {
    return appT('vault.reset.restore')
  },
  get unknownTitle() {
    return appT('vault.reset.unknownTitle')
  },
  get unknownBody() {
    return appT('vault.reset.unknownBody')
  },
  get retry() {
    return appT('common.tryAgain')
  },
  get resetAnyway() {
    return appT('vault.reset.resetAnyway')
  }
}

export type ResetGateView =
  | { kind: 'checking' }
  | { kind: 'clear' }
  | { kind: 'funds'; deposits: number; satoshis: number }
  | { kind: 'unknown'; reason: string }

export function resetGateView(result: VaultCardFunds | null): ResetGateView {
  if (!result) return { kind: 'checking' }
  if (result.kind === 'clear') return { kind: 'clear' }
  if (result.kind === 'funds') return { kind: 'funds', deposits: result.deposits, satoshis: result.satoshis }
  return { kind: 'unknown', reason: result.reason }
}

/** The plain path (no affirmation) is open only for a complete scan that found nothing. */
export const plainResetOpen = (result: VaultCardFunds | null): boolean => result?.kind === 'clear'

/** "Restore this vault" is offered when the key opens a vault. */
export const restoreOffered = (result: VaultCardFunds | null): boolean => result?.kind === 'funds'

/** "Try again" is offered when the check could not finish. */
export const retryOffered = (result: VaultCardFunds | null): boolean => result?.kind === 'unknown'

export type ResetArgs = { fundsClearance: VaultResetClearance } | { acknowledgeFundsLoss: true }

/**
 * What to pass to resetPivApplication, or null when it must not be called yet.
 * `affirmed` is the checkbox with RESET_COPY.affirm. A clear result needs no affirmation. A funds or unknown
 * result needs it, and then the reset goes ahead on the person's own word, never on a clearance.
 */
export function resetArgs(result: VaultCardFunds | null, affirmed: boolean): ResetArgs | null {
  if (!result) return null
  if (result.kind === 'clear') return { fundsClearance: result.clearance }
  return affirmed ? { acknowledgeFundsLoss: true } : null
}
