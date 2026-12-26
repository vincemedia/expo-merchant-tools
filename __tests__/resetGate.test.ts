import type { VaultCardFunds, VaultResetClearance } from '@bsv/expo-wallet-toolbox'
import {
  RESET_COPY,
  plainResetOpen,
  resetArgs,
  resetGateView,
  restoreOffered,
  retryOffered
} from '../src/vault/resetGate'

const clearance = Object.freeze({ serial: '10001', storageKey: 's', issuedAt: 1 }) as VaultResetClearance
const clear: VaultCardFunds = { kind: 'clear', serial: '10001', clearance }
const funds: VaultCardFunds = { kind: 'funds', serial: '10001', deposits: 2, satoshis: 250_000, vaults: [] }
const unknown: VaultCardFunds = { kind: 'unknown', serial: '10001', reason: 'rate-limited', problems: 1 }

describe('the affirmation', () => {
  test('keeps the owner’s sentence', () => {
    expect(RESET_COPY.affirm).toBe('Any funds in a vault that uses this key are lost for good if you reset it.')
  })
})

describe('what the screen may offer', () => {
  test('before the check there is nothing to reset with', () => {
    expect(resetGateView(null)).toEqual({ kind: 'checking' })
    expect(plainResetOpen(null)).toBe(false)
    expect(resetArgs(null, true)).toBeNull()
  })

  test('clear opens the plain path only', () => {
    expect(resetGateView(clear)).toEqual({ kind: 'clear' })
    expect(plainResetOpen(clear)).toBe(true)
    expect(restoreOffered(clear)).toBe(false)
    expect(retryOffered(clear)).toBe(false)
  })

  test('funds closes the plain path and offers the restore', () => {
    expect(resetGateView(funds)).toEqual({ kind: 'funds', deposits: 2, satoshis: 250_000 })
    expect(plainResetOpen(funds)).toBe(false)
    expect(restoreOffered(funds)).toBe(true)
  })

  test('unknown closes the plain path and offers Try again, never "no funds"', () => {
    expect(resetGateView(unknown)).toEqual({ kind: 'unknown', reason: 'rate-limited' })
    expect(plainResetOpen(unknown)).toBe(false)
    expect(retryOffered(unknown)).toBe(true)
    expect(restoreOffered(unknown)).toBe(false)
  })
})

describe('resetArgs', () => {
  test('clear passes the clearance, with or without the checkbox', () => {
    expect(resetArgs(clear, false)).toEqual({ fundsClearance: clearance })
    expect(resetArgs(clear, true)).toEqual({ fundsClearance: clearance })
  })

  test('funds and unknown pass nothing until the person affirms', () => {
    expect(resetArgs(funds, false)).toBeNull()
    expect(resetArgs(unknown, false)).toBeNull()
  })

  test('after the affirmation they pass the acknowledgement, never a clearance', () => {
    expect(resetArgs(funds, true)).toEqual({ acknowledgeFundsLoss: true })
    expect(resetArgs(unknown, true)).toEqual({ acknowledgeFundsLoss: true })
  })
})

describe('copy', () => {
  test('says how much the key opens', () => {
    expect(RESET_COPY.fundsBody(1, '0.001 BSV')).toBe(
      '1 deposit (0.001 BSV) can be opened with this key. Restore the vault instead of resetting the key.'
    )
    expect(RESET_COPY.fundsBody(3, '0.5 BSV')).toContain('3 deposits (0.5 BSV)')
  })
})
