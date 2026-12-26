// Import's history restore: the done-screen sentences and the persisted restorePending flag.
import fs from 'fs'
import path from 'path'
import type { RestoreOutcome } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import { getProfilesState } from '@bsv/expo-wallet-toolbox'
import { updateProfile } from '@bsv/expo-wallet-toolbox/core/profiles/profileStore'
import { HISTORY_COPY, armHistoryRestore, describeHistory, disarmHistoryRestore } from '../src/restore/historyRestore'

jest.mock('@bsv/expo-wallet-toolbox', () => ({ getProfilesState: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/profiles/profileStore', () => ({ updateProfile: jest.fn() }))

const secret = { kind: 'mnemonic', mnemonic: 'a b c' } as never
const ok = (history: 'restored' | 'no-backup' | 'skipped' | 'unknown', verified = true): RestoreOutcome => ({
  kind: 'ok',
  identityKey: 'k',
  secret,
  history,
  attested: true,
  verified
})
const failedRestore: RestoreOutcome = { kind: 'restore-failed', identityKey: 'k', secret }
const shapes: Array<[string, RestoreOutcome | null]> = [
  ['null', null],
  ['restored verified', ok('restored')],
  ['restored unverified', ok('restored', false)],
  ['no-backup', ok('no-backup')],
  ['skipped', ok('skipped')],
  ['unknown', ok('unknown')],
  ['restore-failed', failedRestore],
  ['biometric-refused', { kind: 'biometric-refused', secret }],
  ['failed', { kind: 'failed', secret, error: 'x' }]
]

describe('describeHistory', () => {
  it('restored and verified', () => {
    expect(describeHistory(ok('restored'))).toBe('Your payments and contacts came back from Sync.')
  })
  it('restored but not verified', () => {
    expect(describeHistory(ok('restored', false))).toBe(
      'Your history came back from Sync, though its newest part couldn’t be checked. It will catch up.'
    )
  })
  it('no backup', () => {
    expect(describeHistory(ok('no-backup'))).toBe('There was no Sync history for this wallet, so it starts fresh.')
  })
  it('no backup for a wallet with no seed (legacy slices): says why, not that none was found', () => {
    const wif = { kind: 'wif', wif: 'L1', identityKey: 'k' } as never
    expect(describeHistory({ ...ok('no-backup'), secret: wif })).toBe(
      'This wallet has no recovery phrase, so it has no Sync history. It starts fresh.'
    )
  })
  it('skipped', () => {
    expect(describeHistory(ok('skipped'))).toBe(HISTORY_COPY.skipped)
  })
  it('unknown', () => {
    expect(describeHistory(ok('unknown'))).toBe(
      'Its history may still be on its way. Check your balance and payments in a moment.'
    )
  })
  it('restore-failed', () => {
    expect(describeHistory(failedRestore)).toBe(HISTORY_COPY.failedBody)
  })
  it.each([
    ['null', null],
    ['biometric-refused', { kind: 'biometric-refused', secret } as RestoreOutcome],
    ['failed', { kind: 'failed', secret, error: 'x' } as RestoreOutcome]
  ])('%s gives no sentence', (_n, r) => {
    expect(describeHistory(r)).toBe('')
  })
  it.each(shapes)('no outcome contains "all there": %s', (_n, r) => {
    expect(describeHistory(r)).not.toMatch(/all there/)
  })
  it('no history copy contains "all there"', () => {
    expect(JSON.stringify(HISTORY_COPY)).not.toMatch(/all there/)
  })
})

describe('arm and disarm', () => {
  const state = (restorePending?: string[], active = 0) =>
    (getProfilesState as jest.Mock).mockReturnValue({
      active,
      profiles: [{ index: 0, network: 'main', ...(restorePending ? { restorePending } : {}) }]
    })
  beforeEach(() => (updateProfile as jest.Mock).mockReset())

  it('armHistoryRestore adds the active chain once', async () => {
    state()
    await armHistoryRestore()
    expect(updateProfile).toHaveBeenCalledWith(0, { restorePending: ['main'] })
    ;(updateProfile as jest.Mock).mockClear()
    state(['main'])
    await armHistoryRestore()
    expect(updateProfile).not.toHaveBeenCalled()
  })
  it('armHistoryRestore keeps other pending chains', async () => {
    state(['test'])
    await armHistoryRestore()
    expect(updateProfile).toHaveBeenCalledWith(0, { restorePending: ['test', 'main'] })
  })
  it('disarmHistoryRestore removes only that chain', async () => {
    state(['test', 'main'])
    await disarmHistoryRestore()
    expect(updateProfile).toHaveBeenCalledWith(0, { restorePending: ['test'] })
  })
  it('disarmHistoryRestore does nothing when not armed', async () => {
    state(['test'])
    await disarmHistoryRestore()
    expect(updateProfile).not.toHaveBeenCalled()
  })
  it('no profile record: does nothing', async () => {
    ;(getProfilesState as jest.Mock).mockReturnValue({ active: 3, profiles: [] })
    await armHistoryRestore()
    await disarmHistoryRestore()
    expect(updateProfile).not.toHaveBeenCalled()
  })
  it('lets a rejection propagate', async () => {
    state()
    ;(updateProfile as jest.Mock).mockRejectedValueOnce(new Error('disk'))
    await expect(armHistoryRestore()).rejects.toThrow('disk')
  })
})

describe('ImportWalletSheet source', () => {
  const src = fs.readFileSync(path.join(__dirname, '../src/restore/ImportWalletSheet.tsx'), 'utf8')
  it('never says "all there"', () => expect(src).not.toMatch(/all there/))
  it('arms, disarms and shows the history choice', () => {
    expect(src).toContain('armHistoryRestore')
    expect(src).toContain('disarmHistoryRestore')
    expect(src).toContain("setStep('history')")
  })
})
