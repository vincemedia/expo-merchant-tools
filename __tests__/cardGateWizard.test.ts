// The toolbox 0.26.0 EnrollWizard runs the chain check before a reset or a
// replace, and its words are the same as the app's RESET_COPY. These are source guards plus a copy check: the
// wizard needs a phone to render.
import fs from 'fs'
import path from 'path'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { RESET_COPY } from '../src/vault/resetGate'

const wizard = fs.readFileSync(
  path.join(__dirname, '..', 'node_modules/@bsv/expo-wallet-toolbox/ui/components/vault/EnrollWizard.tsx'),
  'utf8'
)
const t = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string

describe('the wizard checks the chain before it destroys a key', () => {
  test('runReset passes the gate’s arguments and returns early without them', () => {
    const run = wizard.slice(wizard.indexOf('const runReset = useCallback'))
    const gate = run.indexOf('const gate = gateArgs')
    const early = run.indexOf('if (!gate) return')
    const call = run.indexOf('await resetPivApplication({')
    expect(gate).toBeGreaterThan(0)
    expect(early).toBeGreaterThan(gate)
    expect(call).toBeGreaterThan(early)
    expect(run.slice(call, call + 900)).toContain('...gate,')
  })

  test('replacing an occupied Vault slot is gated the same way', () => {
    expect(wizard).toContain('if (replaceOccupiedVaultSlot && gateArgs === null) return')
    expect(wizard).toContain('enabled={gateArgs !== null}')
  })

  test('with no cardGate prop a reset can only go ahead on the person’s affirmation', () => {
    expect(wizard).toContain('cardCheck && lossAck')
    expect(wizard).toContain('{ acknowledgeFundsLoss: true }')
    expect(wizard).toContain("unknown('no-check')")
  })

  test('a clearance that ran out is a refusal before any erase: check again, with its own words', () => {
    expect(wizard).toContain("'chain-check-required'\n])")
    expect(wizard).toContain("if (err?.code === 'chain-check-required') {")
    expect(wizard).toContain('setCheckRound(round => round + 1)')
  })

  test('the reset button also waits for the gate', () => {
    expect(wizard).toContain('!resetting && gateArgs !== null')
  })

  const tap = wizard.slice(wizard.indexOf('const runTap = useCallback'))
  const call = tap.indexOf('await enrollKey({')

  test('Replace passes the gate’s arguments to enrollKey', () => {
    expect(call).toBeGreaterThan(0)
    expect(tap.slice(call, call + 2600)).toContain('...(replaceOccupiedVaultSlot && gateArgs ? gateArgs : {})')
  })

  test('a plain enrollment passes no gate argument', () => {
    const args = tap.slice(call, call + 2600)
    expect(args).toContain('replaceOccupiedVaultSlot &&')
    expect(args).not.toContain('acknowledgeFundsLoss: true')
  })

  test('a refusal from the toolbox on Replace returns to the Replace page with a new check', () => {
    const at = tap.indexOf("replaceOccupiedVaultSlot && err?.code === 'chain-check-required'")
    expect(at).toBeGreaterThan(0)
    expect(tap).toContain("code: 'slot-occupied'")
    const block = tap.slice(at, tap.indexOf('return', at))
    expect(block).toContain('setCheckRound(round => round + 1)')
    expect(block).toContain("setSub('error')")
  })

  test('runTap depends on gateSerial', () => {
    expect(tap.slice(0, tap.indexOf('const resumeDraft = useCallback'))).toContain('gateArgs,\n      gateSerial')
  })

  test('the toolbox’s own VaultScreen says Vault found for a needsKey result', () => {
    const vaultScreen = fs.readFileSync(
      path.join(__dirname, '..', 'node_modules/@bsv/expo-wallet-toolbox/ui/screens/VaultScreen.tsx'),
      'utf8'
    )
    const at = vaultScreen.indexOf('result.needsKey')
    expect(at).toBeGreaterThan(0)
    expect(vaultScreen.slice(at, at + 400)).toContain("t('vault_restore_needs_key')")
    expect(vaultScreen.indexOf('result.needsKey')).toBeLessThan(vaultScreen.indexOf("t('vault_restore_none_found')"))
    expect(t('vault_restore_needs_key')).toBe('Vault found. Tap one of its keys to restore it.')
  })
})

describe('the wizard’s words match the app’s', () => {
  test('the affirmation, the unknown line and the restore button', () => {
    expect(t('vault_card_loss_ack')).toBe(RESET_COPY.affirm)
    expect(t('vault_card_checking')).toBe(RESET_COPY.checking)
    expect(t('vault_card_funds_title')).toBe(RESET_COPY.fundsTitle)
    expect(t('vault_card_restore')).toBe(RESET_COPY.restore)
    expect(t('vault_card_unknown_title')).toBe(RESET_COPY.unknownTitle)
    expect(t('vault_card_unknown_body')).toBe(RESET_COPY.unknownBody)
    expect(t('vault_card_retry')).toBe(RESET_COPY.retry)
  })

  test('the funds line says how many deposits and how much', () => {
    expect(t('vault_card_funds_body', { count: 1, amount: '0.001 BSV' })).toBe(RESET_COPY.fundsBody(1, '0.001 BSV'))
    expect(t('vault_card_funds_body', { count: 3, amount: '0.5 BSV' })).toBe(RESET_COPY.fundsBody(3, '0.5 BSV'))
  })
})

describe('a check that is new or old never leaves the way open', () => {
  test('a new check clears the ticked sentence', () => {
    const effect = wizard.slice(wizard.indexOf('const gateSerial ='))
    const clearCheck = effect.indexOf('setCardCheck(null)')
    const clearAck = effect.indexOf('setLossAck(false)')
    const start = effect.indexOf('if (!gateSerial) return')
    expect(clearCheck).toBeGreaterThan(0)
    expect(clearAck).toBeGreaterThan(clearCheck)
    expect(start).toBeGreaterThan(clearAck)
  })

  test('a replace on a clearance older than ten minutes checks the chain again before the card is opened', () => {
    const tap = wizard.slice(wizard.indexOf('const runTap = useCallback'))
    const stale = tap.indexOf('Date.now() - gateArgs.fundsClearance.issuedAt > VAULT_RESET_CLEARANCE_MS')
    const again = tap.indexOf('setCheckRound(round => round + 1)', stale)
    const inFlight = tap.indexOf('tapInFlight.current = true')
    expect(stale).toBeGreaterThan(0)
    expect(again).toBeGreaterThan(stale)
    expect(inFlight).toBeGreaterThan(again)
    expect(wizard).toContain('VAULT_RESET_CLEARANCE_MS\n} from')
  })
})

describe('the check can be skipped and shows how far it is', () => {
  test('the wizard hands the check a progress callback and an abort signal', () => {
    expect(wizard).toContain('onProgress: progress => run.live && setCardProgress(progress.fraction)')
    expect(wizard).toContain('signal: controller.signal')
  })

  test('a new check or a closed page stops the old scan', () => {
    const at = wizard.indexOf('const controller = new AbortController()')
    const cleanup = wizard.slice(at, wizard.indexOf('}, [gateSerial, cardGate, checkRound])', at))
    expect(cleanup).toContain('run.live = false')
    expect(cleanup).toContain('run.stop()')
  })

  test('a skip is an unknown answer, never clear, so the reset still needs the loss sentence', () => {
    const skip = wizard.slice(wizard.indexOf('const skipCardCheck = () => {'))
    expect(skip.slice(0, 400)).toContain("{ kind: 'unknown', serial: gateSerial, reason: 'skipped', problems: 0 }")
    expect(skip.slice(0, 400)).not.toContain("'clear'")
  })

  test('the checking state shows a bar with a percent and a skip button', () => {
    const block = wizard.slice(wizard.indexOf('const cardGateBlock = ('))
    const checking = block.slice(0, block.indexOf("cardCheck?.kind === 'funds'"))
    expect(checking).toContain('accessibilityRole="progressbar"')
    expect(checking).toContain("t('vault_card_progress', { percent })")
    expect(checking).toContain("label={t('vault_card_skip')}")
  })

  test('the new words exist in every language', () => {
    const keys = [
      'vault_card_progress',
      'vault_card_skip',
      'vault_card_skipped_title',
      'vault_card_skipped_body',
      'vault_card_check',
      'vault_card_reason'
    ]
    const languages = ['en', 'zh', 'hi', 'es', 'fr', 'ar', 'pt', 'bn', 'ru', 'id', 'ja', 'pl', 'de', 'is']
    for (const lng of languages) {
      for (const key of keys) expect(i18n.exists(key, { lng, fallbackLng: false })).toBe(true)
    }
    expect(t('vault_card_progress', { percent: 40 })).toBe('40% checked')
    expect(t('vault_card_reason', { reason: 'address history: rate-limited' })).toBe(
      'Reason: address history: rate-limited'
    )
  })
})
