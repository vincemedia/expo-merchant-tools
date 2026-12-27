import fs from 'fs'
import path from 'path'

jest.mock('@bsv/expo-wallet-toolbox/core/services/secrets', () => ({ hasSecret: jest.fn() }))
jest.mock('@bsv/expo-wallet-toolbox/core/services/vault/walletKind', () => ({ canSetUpVault: jest.fn() }))

import { hasSecret } from '@bsv/expo-wallet-toolbox/core/services/secrets'
import { canSetUpVault } from '@bsv/expo-wallet-toolbox/core/services/vault/walletKind'
import { vaultEligibility } from '../src/vault/vaultEligibility'

type Name = 'mnemonic' | 'recoveredKey'
const stored = (...names: Name[]) => ({ hasSecret: async (n: Name) => names.includes(n) })
const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')

describe('vaultEligibility', () => {
  beforeEach(() => {
    ;(canSetUpVault as jest.Mock).mockReset().mockResolvedValue({ ok: true })
  })

  test('ok when a mnemonic is stored', async () => {
    expect(await vaultEligibility(stored('mnemonic'))).toBe('ok')
  })

  test('no-mnemonic when only a recovered key is stored', async () => {
    expect(await vaultEligibility(stored('recoveredKey'))).toBe('no-mnemonic')
  })

  test('unknown when neither is stored', async () => {
    expect(await vaultEligibility(stored())).toBe('unknown')
  })

  test('unknown when the read throws', async () => {
    const deps = {
      hasSecret: async () => {
        throw new Error('keychain locked')
      }
    }
    expect(await vaultEligibility(deps)).toBe('unknown')
  })

  test('the toolbox’s refusal comes first: no-mnemonic even when a mnemonic is stored', async () => {
    const deps = { hasSecret: async () => true, canSetUp: async () => ({ ok: false as const, reason: 'no-mnemonic' }) }
    expect(await vaultEligibility(deps)).toBe('no-mnemonic')
  })

  test('unknown when the toolbox cannot read the wallet', async () => {
    const deps = {
      hasSecret: async () => true,
      canSetUp: async () => {
        throw new Error('keychain locked')
      }
    }
    expect(await vaultEligibility(deps)).toBe('unknown')
  })

  test('the default dependencies ask the toolbox as well', async () => {
    ;(hasSecret as jest.Mock).mockResolvedValue(true)
    ;(canSetUpVault as jest.Mock).mockResolvedValue({ ok: false, reason: 'no-mnemonic' })
    expect(await vaultEligibility()).toBe('no-mnemonic')
    expect(canSetUpVault).toHaveBeenCalled()
  })

  test('the default dependency calls hasSecret with strict true', async () => {
    ;(hasSecret as jest.Mock).mockResolvedValue(true)
    expect(await vaultEligibility()).toBe('ok')
    expect(hasSecret).toHaveBeenCalledWith('mnemonic', { strict: true })
  })
})

describe('the Vault routes', () => {
  test('setup.tsx refuses on the route itself', () => {
    expect(read('wallet-routes/vault/setup.tsx')).toContain('useVaultEligibility')
  })

  test('index.tsx checks before it pushes to setup', () => {
    const src = read('wallet-routes/vault/index.tsx')
    const check = src.indexOf('vaultEligibility()')
    const push = src.indexOf("router.push('/vault/setup')")
    expect(check).toBeGreaterThan(-1)
    expect(push).toBeGreaterThan(check)
  })

  test('manage.tsx stays open for an existing Vault', () => {
    expect(read('wallet-routes/vault/manage.tsx')).not.toContain('vaultEligibility')
  })

  test('the Vault page scans the chain only on a tap, and always offers Restore', () => {
    const src = read('wallet-routes/vault/index.tsx')
    expect(src).toContain('useVaultScan')
    // no scan starts by itself: the one scan.scan() is in startScan, and startScan runs only on a press
    expect(src.match(/scan\.scan\(\)/g)).toHaveLength(1)
    expect(src).not.toMatch(/useEffect\(\(\) => \{[^}]*startScan/)
    expect(src.match(/startScan/g)).toHaveLength(1 + (src.match(/onPress(: |=\{)startScan/g)?.length ?? 0))
    // a vault on this phone drops the scan report from before it; an old report asks before Set up
    expect(src).toContain('if (enrolled) void dropKeptScan()')
    expect(src).toContain('if (!view.confirmSetup && !oldReport) return void setUp()')
    expect(src).toContain('setupView(scan.state)')
    expect(src).toContain("router.push('/vault/restore')")
    expect(src).toContain('{!view.showRestore && (')
    expect(src).not.toContain("router.push('/vault/manage')")
  })
})
