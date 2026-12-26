// The note about the toolbox version the Vault code needs must exist and say the facts.
import fs from 'fs'
import path from 'path'

const read = (rel: string) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')

describe('the toolbox note', () => {
  const doc = read('docs/vault-toolbox.md')
  /**
   * Read, never written down. The toolbox went to 0.28.0 in c5e32a2 while the
   * patch and this file stayed on 0.27.0 — a test whose name is "for the
   * version installed" has to ask what that is, or it guards nothing.
   */
  const version = JSON.parse(read('package.json')).dependencies['@bsv/expo-wallet-toolbox']

  test('names the version, the lockfile, and how to make a patch', () => {
    expect(doc).toContain(version)
    expect(doc).toContain('package-lock.json')
    expect(doc).toContain('bash scripts/regen-toolbox-patch.sh')
  })

  test('there is no toolbox patch: 2.0.0 holds the fixed address, and the note names it', () => {
    const patches = fs
      .readdirSync(path.join(__dirname, '..', 'patches'))
      .filter(f => f.startsWith('@bsv+expo-wallet-toolbox+'))
    expect(patches).toEqual([])
    expect(read('node_modules/@bsv/expo-wallet-toolbox/core/pay/rails/address.ts')).toContain('FIXED_ADDRESS_KEY_ID')
    expect(doc).toContain('bGVnYWN5 YWRkcmVzcw==')
    for (const name of ['renderFailed', 'explainRadio', 'WALLET_LOOK_KEY', 'skipCardCheck', 'loggingOutRef'])
      expect(doc).toContain(name)
  })

  test('the parts the app reads are in the installed toolbox', () => {
    const tb = (rel: string) => read(`node_modules/@bsv/expo-wallet-toolbox/${rel}`)
    expect(tb('ui/components/pay/NearbyFlow.tsx')).toContain('renderFailed?:')
    expect(tb('ui/components/pay/NearbyFlow.tsx')).toContain('explainRadio?:')
    expect(tb('core/backup/appData.ts')).toContain("WALLET_LOOK_KEY = 'wallet_look'")
    expect(tb('ui/components/vault/EnrollWizard.tsx')).toContain('const skipCardCheck = () => {')
    expect(tb('ui/index.ts')).toContain('type NearbyFailed')
  })

  test('the local build route is gone', () => {
    expect(doc).not.toContain('use-local-toolbox')
    expect(fs.existsSync(path.join(__dirname, '..', 'scripts/use-local-toolbox.sh'))).toBe(false)
    expect(read('package.json')).toMatch(/"@bsv\/expo-wallet-toolbox": "\d+\.\d+\.\d+"/)
  })

  test('says what the tap-only restore changed', () => {
    expect(doc).toContain('tap-only restore')
    expect(doc).toContain('Vault found. Tap one of its keys to restore it.')
    expect(doc).toContain('replaceOccupiedVaultSlot')
  })

  test('the README points to it', () => {
    const readme = read('README.md')
    expect(readme).toContain('docs/vault-toolbox.md')
    expect(readme).not.toContain('use-local-toolbox')
  })
})
