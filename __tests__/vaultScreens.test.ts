// Source guards for the Vault screens' wiring (the screens need a phone to render). Each describe is one change.
import fs from 'fs'
import path from 'path'
import { inlineEnglish } from './support/inlineEnglish'

const read = (rel: string) => inlineEnglish(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8'))
const keys = () => read('wallet-routes/vault/keys.tsx')

describe('scan on the Keys and recovery screen', () => {
  test('a permanent "Scan the blockchain for deposits" row sits in the Recovery section', () => {
    const src = keys()
    const recovery = src.indexOf('<Section title="Recovery">')
    const row = src.indexOf('label={SCAN_COPY.button}')
    const end = src.indexOf('</Section>', recovery)
    expect(recovery).toBeGreaterThan(-1)
    expect(row).toBeGreaterThan(recovery)
    expect(row).toBeLessThan(end)
    expect(src).toContain('useVaultScan')
    expect(src).toContain('<ScanResultView')
  })

  test('a failed read says so and offers Scan again', () => {
    expect(keys()).toContain("scan.state.phase === 'failed'")
  })
})

describe('restore', () => {
  test('the old route leads to the new screen and never checks eligibility', () => {
    const src = read('wallet-routes/vault/manage.tsx')
    expect(src).toContain('<Redirect href="/vault/restore" />')
    expect(src).not.toContain('VaultScreen')
    expect(src).not.toContain('vaultEligibility')
  })

  test('the core’s transfer screen is not mounted: old links lead to the Move money sheet on Vault', () => {
    const src = read('wallet-routes/vault-transfer.tsx')
    expect(src).toContain('<Redirect href="/vault" />')
    expect(src).not.toContain('VaultTransferScreen')
  })

  test('Keys and recovery can forget the local setup, after asking', () => {
    const src = keys()
    expect(src).toContain('RESTORE_COPY.forgetBody')
    expect(src).toContain('restore.forgetSetup()')
  })
})

describe('checked keys on the Keys and recovery screen', () => {
  test('every key row says Checked or Not checked and opens the key’s choices', () => {
    const src = keys()
    expect(src).toContain('KEY_COPY.checked')
    expect(src).toContain('KEY_COPY.notChecked')
    expect(src).toContain('onPress={() => void v.keyActions(k)}')
    expect(src).toContain('v.uncheckedNotice')
  })

  test('the re-lock sheet only lists checked keys, and says so when there are none', () => {
    const src = keys()
    expect(src).toContain('v.relockCandidates.map')
    expect(src).toContain('KEY_COPY.checkOneFirst')
  })
})

describe('adding a key', () => {
  test('a staged key has its own row, "Not active yet", and an activation sheet', () => {
    const src = keys()
    expect(src).toContain('v.stagedKey')
    expect(src).toContain('KEY_COPY.stagedStatus')
    expect(src).toContain('Activate the new key')
    expect(src).toContain('KEY_COPY.activateEmpty')
  })
})

describe('a refusal on the re-lock sheet', () => {
  test('shows the buttons that go with it', () => {
    const src = keys()
    expect(src).toContain('v.relockFailureActions.map')
    expect(src).toContain('FAILURE_LABEL[action]')
  })
})

describe('tap-only restore', () => {
  test('Keys and recovery has no transaction-ID field and routes to the key restore', () => {
    const src = keys()
    expect(src).not.toContain('restoreFromTxids')
    expect(src).not.toContain('onRestoreTxids')
    expect(src).toContain("onRestoreWithKey={() => router.push('/vault/restore')}")
  })

  test('the restore screen has no "without a key" path', () => {
    const src = read('wallet-routes/vault/restore.tsx')
    expect(src).not.toContain('restoreWithoutKey')
    expect(src).not.toContain('withoutKey')
    expect(src).toContain('restore.restoreFromTxids(')
    expect(src).toContain('restore.restoreWithKey(')
  })

  test('no screen or hook calls the no-tap restore', () => {
    const files = [
      'wallet-routes/vault/restore.tsx',
      'wallet-routes/vault/keys.tsx',
      'wallet-routes/vault/index.tsx',
      'src/vault/useVaultRestore.ts',
      'src/vault/useVaultScan.ts',
      'src/vault/useCardGate.ts'
    ]
    for (const file of files) {
      const src = read(file)
      expect(src).not.toContain('recoverVaultFromChain')
      expect(src).not.toContain('recoverVaultFromTxids(')
    }
  })

  test('the Vault page offers the restore, never Set up, for a vault it found', () => {
    const src = read('wallet-routes/vault/index.tsx')
    expect(src).toContain('view.showRestore')
    expect(src).toContain('view.showSetup')
  })
})
