/**
 * The native app must look like the designer's prototype: colours come from
 * the generated tokens (scripts/sync-design-tokens.mjs) and the prototype's
 * typefaces are embedded. Native config cannot import the TS tokens, so these
 * checks keep its copies in step.
 */
import fs from 'fs'
import path from 'path'
import { dark, light } from '../src/theme/tokens'

const appDir = path.resolve(__dirname, '..')
// eslint-disable-next-line @typescript-eslint/no-require-imports
const config = require('../app.config.js')()
const plugin = (name: string) => config.plugins.find((p: unknown) => (Array.isArray(p) ? p[0] : p) === name)

test('splash backgrounds are the prototype page backgrounds', () => {
  const [, splash] = plugin('expo-splash-screen')
  expect(splash.backgroundColor).toBe(light.background)
  expect(splash.dark.backgroundColor).toBe(dark.background)
})

/**
 * The toolbox's own type ramps name the app's family too, so a screen the app
 * mounts from that package does not render in San Francisco inside an app
 * that renders in Nunito (in the toolbox since 0.26.0). If a version bump
 * ever drops that, this is what says so -- the
 * seam is easy to miss by eye on a screen that is mostly chrome.
 */
test('the toolbox type ramps name Nunito, at weights the build embeds', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { typography } = require('@bsv/expo-wallet-toolbox/core/theme/tokens')
  const [, fonts] = plugin('expo-font')
  const embedded = new Set<string>(
    fonts.android.fonts
      .find((f: { fontFamily: string }) => f.fontFamily === 'Nunito')
      .fontDefinitions.map((d: { weight: number }) => String(d.weight))
  )
  const ramps = Object.entries(typography as Record<string, { fontFamily?: string; fontWeight?: string }>)
  expect(ramps.length).toBeGreaterThan(0)
  for (const [name, style] of ramps) {
    expect([name, style.fontFamily]).toEqual([name, 'Nunito'])
    expect([name, embedded.has(String(style.fontWeight))]).toEqual([name, true])
  }
})

test('Nunito (400–900) and Caveat (600, 700) are embedded and present', () => {
  const [, fonts] = plugin('expo-font')
  const families = Object.fromEntries(
    fonts.android.fonts.map((f: { fontFamily: string; fontDefinitions: { weight: number }[] }) => [
      f.fontFamily,
      f.fontDefinitions.map(d => d.weight)
    ])
  )
  expect(families).toEqual({ Nunito: [400, 500, 600, 700, 800, 900], Caveat: [600, 700] })
  for (const file of fonts.ios.fonts) expect(fs.existsSync(path.join(appDir, file))).toBe(true)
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
    'ui/components/ui/AlertCard.tsx', 'ui/components/ui/ErrorBoundary.tsx',
    'ui/components/ui/PermissionSheet.tsx', 'ui/components/ui/Toast.tsx',
    'ui/components/vault/VaultCeremonySheet.tsx', 'ui/components/vault/EnrollWizard.tsx',
    'ui/components/pay/NearbyAdvisoryModal.tsx', 'ui/components/pay/NearbyFlow.tsx',
    'ui/components/pay/PaymentQrDisplay.tsx', 'ui/components/QRScanner.tsx',
    'ui/screens/VaultScreen.tsx', 'ui/screens/VaultTransferScreen.tsx',
    'ui/screens/WalletCheckScreen.tsx', 'ui/screens/WalletConfigScreen.tsx',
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
