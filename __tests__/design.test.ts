import fs from 'fs'
import path from 'path'
const appDir = path.resolve(__dirname, '..')
const config = require('../app.config.js')

test('the merchant app uses the branded icon and both Scrip typefaces', () => {
  expect(fs.existsSync(path.resolve(appDir, config.icon))).toBe(true)
  const entry = fs.readFileSync(path.join(appDir, 'app/index.tsx'), 'utf8')
  expect(entry).toContain('Geist_400Regular')
  expect(entry).toContain('Geist_600SemiBold')
  expect(entry).toContain('StoryScript_400Regular')
  expect(config.userInterfaceStyle).toBe('automatic')
})

/**
 * Balanced centred copy is one component, written twice: a package cannot
 * import from the app that mounts it, so the toolbox carries its own copy of
 * src/ui/BalancedText.tsx (in the toolbox since 0.26.0).
 * Two copies of a layout algorithm drift silently -- the wrong one keeps
 * laying text out, just differently -- so the code below the header comment
 * has to stay identical. Fix the app's copy and this says to carry it over.
 */
test('the toolbox copy of BalancedText matches the app it was taken from', () => {
  const code = (file: string) => {
    const src = fs.readFileSync(path.join(appDir, file), 'utf8')
    const start = src.indexOf('import React')
    expect([file, start]).not.toEqual([file, -1])
    return src.slice(start)
  }
  expect(code('node_modules/@bsv/expo-wallet-toolbox/ui/components/ui/BalancedText.tsx')).toBe(
    code('src/ui/BalancedText.tsx')
  )
})

/**
 * Every glyph the app draws comes from lucide. The toolbox's rows still take
 * an Ionicons name as their prop -- that is what its call sites pass -- and
 * map each one to its lucide twin, falling back to Ionicons for a name the map
 * does not know. That fallback is a safety valve: it keeps an unmapped name
 * drawing *something*. The cost is that it fails quietly, in the one way that
 * is hard to see -- a single glyph from the wrong family, among dozens of the
 * right one. This says so instead.
 *
 * Scoped to the screens this app actually mounts, reached from the roots
 * below: the package carries plenty this app never renders (its own home,
 * settings and pay screens), and those are not ours to convert. Adding a root
 * here is what brings a newly mounted screen under the check.
 */
test('every icon name the mounted screens pass has a lucide twin', () => {
  const tb = path.join(appDir, 'node_modules/@bsv/expo-wallet-toolbox')
  const roots = [
    'ui/components/ui/AlertCard.tsx',
    'ui/components/ui/ErrorBoundary.tsx',
    'ui/components/ui/PermissionSheet.tsx',
    'ui/components/ui/Toast.tsx',
    'ui/components/vault/VaultCeremonySheet.tsx',
    'ui/components/vault/EnrollWizard.tsx',
    'ui/components/pay/NearbyAdvisoryModal.tsx',
    'ui/components/pay/NearbyFlow.tsx',
    'ui/components/pay/PaymentQrDisplay.tsx',
    'ui/components/QRScanner.tsx',
    'ui/screens/VaultScreen.tsx',
    'ui/screens/VaultTransferScreen.tsx',
    'ui/screens/WalletCheckScreen.tsx',
    'ui/screens/WalletConfigScreen.tsx',
    'ui/screens/TrustScreen.tsx'
  ]
  for (const r of roots) expect([r, fs.existsSync(path.join(tb, r))]).toEqual([r, true])

  // every module those roots reach by a relative import
  const resolve = (from: string, spec: string) => {
    if (!spec.startsWith('.')) return null
    const base = path.join(path.dirname(from), spec)
    for (const c of [base + '.tsx', base + '.ts', base + '/index.tsx', base + '/index.ts'])
      if (fs.existsSync(path.join(tb, c))) return c
    return null
  }
  const seen = new Set<string>()
  const queue = [...roots]
  while (queue.length) {
    const f = queue.pop() as string
    if (seen.has(f)) continue
    seen.add(f)
    const src = fs.readFileSync(path.join(tb, f), 'utf8')
    for (const m of src.matchAll(/from\s*'(\.[^']*)'/g)) {
      const r = resolve(f, m[1])
      if (r) queue.push(r)
    }
  }

  const mapped = new Set<string>()
  const used = new Map<string, string>()
  for (const f of seen) {
    if (!f.endsWith('.tsx')) continue
    const src = fs.readFileSync(path.join(tb, f), 'utf8')
    for (const m of src.matchAll(/Record<string, LucideIcon> = \{([\s\S]*?)\n\}/g))
      for (const k of m[1].matchAll(/^\s*'?([A-Za-z0-9-]+)'?:/gm)) mapped.add(k[1])
    for (const m of src.matchAll(/\bicon="([^"]+)"/g)) used.set(m[1], f)
  }
  expect(mapped.size).toBeGreaterThan(0)
  expect(used.size).toBeGreaterThan(0)
  for (const [name, file] of used) expect([file, name, mapped.has(name)]).toEqual([file, name, true])
})
