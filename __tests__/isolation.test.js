/**
 * @jest-environment node
 */
/**
 * Guards for the identity takeover: the BSV Wallet app ships under the
 * existing BSV Wallet's installed identity (bundle ID / package, EAS project,
 * Firebase, URL schemes, store submit identity), declares no entitlement that
 * would share wallet storage with other apps, and keeps the release gates
 * decided for it. legacy-app.json is BSV Wallet's app.json identity, copied
 * when this app left the bsv-wallet repository.
 */
const fs = require('fs')
const path = require('path')
const { compileModsAsync } = require('expo/config-plugins')
const { getConfig } = require('expo/config')

// Each resolveConfig runs every config plugin's mods. On a cold Jest cache the first one
// takes longer than the 5 s default.
jest.setTimeout(30000)

const appDir = path.resolve(__dirname, '..')
const existing = require(path.join(appDir, 'legacy-app.json')).expo
const eas = require(path.join(appDir, 'eas.json'))

const loadConfig = () => {
  delete require.cache[require.resolve(path.join(appDir, 'app.config.js'))]
  return require(path.join(appDir, 'app.config.js'))()
}

const asArray = v => (Array.isArray(v) ? v : v ? [v] : [])

const BUNDLE_ID = 'org.bsvblockchain.wallet'
const BRIDGE_SCHEME = BUNDLE_ID
const HOST_KEYCHAIN_GROUP = `$(AppIdentifierPrefix)${BUNDLE_ID}`
const BRIDGE_KEYCHAIN_GROUP = `$(AppIdentifierPrefix)${BUNDLE_ID}.bridge`

/**
 * The config as the build sees it: app.config.js with every config plugin's mods run (introspection, no
 * files written under ios/), because the Safari bridge plugin adds the groups, the URL type and the
 * extension target. `config.ios.entitlements` alone is only what app.config.js states by itself.
 * `linkDomain` stands in for EXPO_PUBLIC_LINK_DOMAIN, which turns on the associated-domains entitlement.
 */
async function resolveConfig({ linkDomain } = {}) {
  const before = process.env.EXPO_PUBLIC_LINK_DOMAIN
  if (linkDomain) process.env.EXPO_PUBLIC_LINK_DOMAIN = linkDomain
  else delete process.env.EXPO_PUBLIC_LINK_DOMAIN
  try {
    // getConfig applies the config plugins (the bridge plugin among them); compileModsAsync then runs their mods.
    // The module registry is reset so app.config.js reads the environment set above.
    jest.resetModules()
    const { exp } = getConfig(appDir, { skipSDKVersionRequirement: true, isModdedConfig: true })
    const resolved = await compileModsAsync(exp, {
      projectRoot: appDir,
      platforms: ['ios'],
      introspect: true,
      assertMissingModProviders: false
    })
    // the extension target's settings (entitlements included), written by the plugin for apple-targets
    const target = JSON.parse(
      fs.readFileSync(path.join(appDir, '.expo', 'safari-bridge', 'SafariBridge', 'bridge-target.json'), 'utf8')
    )
    return { resolved, target }
  } finally {
    if (before === undefined) delete process.env.EXPO_PUBLIC_LINK_DOMAIN
    else process.env.EXPO_PUBLIC_LINK_DOMAIN = before
  }
}

describe('installed identity', () => {
  const config = loadConfig()

  test('bundle id, package, slug and owner are the existing app’s', () => {
    expect(config.ios.bundleIdentifier).toBe('org.bsvblockchain.wallet')
    expect(config.android.package).toBe('org.bsvblockchain.wallet')
    expect(config.ios.bundleIdentifier).toBe(existing.ios.bundleIdentifier)
    expect(config.android.package).toBe(existing.android.package)
    expect(config.slug).toBe(existing.slug)
    expect(config.owner).toBe(existing.owner)
  })

  // The Safari bridge plugin adds one more URL type, the handoff doorbell (`<bundle id>://bridge…`), named
  // `<bundle id>.bridge` so the existing types are untouched. It is the only scheme added.
  test('registers exactly the existing URL schemes plus the bridge scheme as a named exception', async () => {
    const { resolved } = await resolveConfig()
    const types = resolved.ios.infoPlist.CFBundleURLTypes
    const iosSchemes = new Set(types.flatMap(t => t.CFBundleURLSchemes))
    const added = types.filter(t => t.CFBundleURLName === `${BUNDLE_ID}.bridge`)
    expect(added).toEqual([{ CFBundleURLName: `${BUNDLE_ID}.bridge`, CFBundleURLSchemes: [BRIDGE_SCHEME] }])
    // the existing app's types are unchanged by the plugin
    expect(types.filter(t => t.CFBundleURLName !== `${BUNDLE_ID}.bridge`)).toEqual(
      config.ios.infoPlist.CFBundleURLTypes
    )
    const existingIos = new Set((config.ios.infoPlist.CFBundleURLTypes ?? []).flatMap(t => t.CFBundleURLSchemes))
    expect([...iosSchemes].sort()).toEqual([...existingIos, BRIDGE_SCHEME].sort())
    // the bridge scheme is iOS only: Android registers exactly what the existing app did
    const androidSchemes = c =>
      new Set([...asArray(c.scheme), ...(c.android.intentFilters ?? []).flatMap(f => f.data.map(d => d.scheme))])
    expect([...androidSchemes(config)].sort()).toEqual([...androidSchemes(existing)].sort())
    expect(androidSchemes(config).has(BRIDGE_SCHEME)).toBe(false)
  })

  test('the iOS schemes other than the bridge are the existing app’s', () => {
    const iosSchemes = c =>
      new Set(
        c.ios.infoPlist.CFBundleURLTypes
          ? c.ios.infoPlist.CFBundleURLTypes.flatMap(t => t.CFBundleURLSchemes)
          : asArray(c.scheme)
      )
    expect([...iosSchemes(config)].sort()).toEqual([...iosSchemes(existing)].sort())
  })

  // The bridge scheme is a doorbell: +native-intent does not route it (see nativeIntent.test.ts).
  test('the link adapter resolves every wallet scheme except the bridge doorbell', () => {
    jest.isolateModules(() => {
      jest.doMock('../src/links/linkDomain', () => ({ LINK_DOMAIN: '' }))
      const { walletSchemes } = require('../wallet-routes/+native-intent')
      expect([...walletSchemes].sort()).toEqual([...asArray(config.scheme)].sort())
      expect(walletSchemes).not.toContain(BRIDGE_SCHEME)
    })
  })

  test('uses the existing app’s EAS project and Firebase registrations', () => {
    expect(config.extra.eas.projectId).toBe(existing.extra.eas.projectId)
    expect(config.extra.eas.projectId).toBe('a80072a4-4e70-46ab-b0d9-d240ba123e25')
    expect(path.resolve(appDir, config.ios.googleServicesFile)).toBe(path.join(appDir, 'GoogleService-Info.plist'))
    expect(path.resolve(appDir, config.android.googleServicesFile)).toBe(path.join(appDir, 'google-services.json'))
  })
})

describe('no shared persisted state', () => {
  const config = loadConfig()

  // Exact values, read from the resolved config: the Safari bridge plugin adds these, so the test of
  // app.config.js's own entitlements would pass without seeing them. Only the bridge groups, shared with
  // the app's own extension and with no other app.
  test('app groups equal exactly the bridge App Group', async () => {
    const { resolved } = await resolveConfig()
    expect(resolved.ios.entitlements['com.apple.security.application-groups']).toEqual([`group.${BUNDLE_ID}`])
  })

  test('keychain groups equal exactly the host group then the bridge group', async () => {
    const { resolved } = await resolveConfig()
    expect(resolved.ios.entitlements['keychain-access-groups']).toEqual([HOST_KEYCHAIN_GROUP, BRIDGE_KEYCHAIN_GROUP])
  })

  test('the extension sees the same App Group and only the bridge keychain group', async () => {
    const { target } = await resolveConfig()
    expect(target.bundleIdentifier).toBe(`${BUNDLE_ID}.safari`)
    expect(target.entitlements['com.apple.security.application-groups']).toEqual([`group.${BUNDLE_ID}`])
    expect(target.entitlements['keychain-access-groups']).toEqual([BRIDGE_KEYCHAIN_GROUP])
    // No default-data-protection key: the kit's BsvBridgeQueue sets the protection class on its files itself.
    expect(Object.keys(target.entitlements).sort()).toEqual([
      'com.apple.security.application-groups',
      'keychain-access-groups'
    ])
  })

  test('no entitlement names any other bundle id', async () => {
    const { resolved, target } = await resolveConfig({ linkDomain: 'bitcoinsv.example' })
    const mine = new RegExp(`^(group\\.|\\$\\(AppIdentifierPrefix\\))${BUNDLE_ID.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\.[a-z]+)?$`)
    for (const entitlements of [resolved.ios.entitlements, target.entitlements]) {
      for (const key of ['com.apple.security.application-groups', 'keychain-access-groups']) {
        for (const value of entitlements[key] ?? []) expect(value).toMatch(mine)
      }
    }
    const everything = JSON.stringify([resolved.ios.entitlements, target.entitlements])
    for (const id of everything.match(/org\.[a-z]+\.[a-z.]+/g) ?? []) expect(id.startsWith(BUNDLE_ID)).toBe(true)
  })

  test('push and associated domains are still present, and nothing else is shared', async () => {
    const { resolved } = await resolveConfig({ linkDomain: 'bitcoinsv.example' })
    const entitlements = resolved.ios.entitlements
    expect(entitlements['aps-environment']).toBeDefined()
    expect(entitlements['com.apple.developer.associated-domains']).toEqual([
      'applinks:bitcoinsv.example',
      'applinks:www.bitcoinsv.example'
    ])
    const allowed = new Set([
      'aps-environment',
      'com.apple.developer.associated-domains',
      'com.apple.developer.nfc.readersession.formats',
      'com.apple.security.application-groups',
      'keychain-access-groups'
    ])
    for (const key of Object.keys(entitlements)) expect(allowed.has(key)).toBe(true)
  })

  test('app.config.js itself still declares no sharing entitlement (the plugin adds the bridge groups)', () => {
    const allowed = new Set(['aps-environment', 'com.apple.developer.associated-domains'])
    for (const key of Object.keys(config.ios.entitlements ?? {})) expect(allowed.has(key)).toBe(true)
  })

  test('no Android shared user id and no OS cloud backup', () => {
    expect(config.android.sharedUserId).toBeUndefined()
    expect(config.android.allowBackup).toBe(false)
  })
})

describe('release gates', () => {
  const env = name => {
    // Resolve `extends` chains the way EAS does (child env overrides parent).
    const profile = eas.build[name]
    const parent = profile.extends ? env(profile.extends) : {}
    return { ...parent, ...(profile.env ?? {}) }
  }

  // Decision 2026-10-13: Vault on in production too, from build 61.
  test('Vault is on in every profile', () => {
    for (const p of Object.keys(eas.build).filter(p => p !== 'base')) {
      expect(env(p).EXPO_PUBLIC_VAULT_ENABLED).toBe('true')
    }
  })

  // Decision 13 (2026-10-09): production push via MessageBox. It only wires in
  // once this app's own Firebase registration exists (app.config.js).
  test('push is enabled in every profile', () => {
    for (const p of Object.keys(eas.build).filter(p => p !== 'base')) {
      expect(env(p).EXPO_PUBLIC_PUSH_ENABLED).toBe('true')
    }
  })

  // Decision 7: handles are on bitcoinsv.com (the app writes them "@name"), at
  // the MessageBox host's registry URL. That registry accepts only bitcoinsv.com:
  // a claim on any other domain is refused (ERR_WRONG_DOMAIN) and the wallet is
  // left with no handle, so every profile uses it, not only production.
  test('every profile claims handles on bitcoinsv.com, on the MessageBox registry', () => {
    for (const p of Object.keys(eas.build).filter(p => p !== 'base')) {
      expect(env(p).EXPO_PUBLIC_HANDLE_REGISTRY_DOMAIN).toBe('bitcoinsv.com')
      expect(env(p).EXPO_PUBLIC_TEST_HANDLE_REGISTRY_DOMAIN).toBe('bitcoinsv.com')
      expect(env(p).EXPO_PUBLIC_HANDLE_REGISTRY_URL).toBe('https://messagebox.bsvblockchain.tech')
    }
  })

  test('submits to the existing app’s App Store listing', () => {
    expect(eas.submit.production.ios).toMatchObject({ ascAppId: '6805775325', appleTeamId: 'SV8SWTHA2H' })
  })
})

// The Android bridge kit (@bsv/expo-android-wallet-bridge) adds one plugin entry. These run its manifest mod alone
// (the Safari plugin needs @bacons/apple-targets, which a full config load would pull in) and check what it may not do.
describe('Android bridge kit', () => {
  const BRIDGE_ANDROID_SCHEME = 'bsv-wallet-bridge'
  const config = loadConfig()
  const entry = asArray(config.plugins).find(p => asArray(p)[0] === '@bsv/expo-android-wallet-bridge')

  test('the resolved config contains the plugin entry and the bridge scheme is not one of the host’s other schemes', () => {
    expect(entry).toEqual(['@bsv/expo-android-wallet-bridge', { scheme: BRIDGE_ANDROID_SCHEME }])
    const hostSchemes = [
      ...asArray(config.scheme),
      ...(config.android.intentFilters ?? []).flatMap(f => f.data.map(d => d.scheme)),
      BUNDLE_ID
    ]
    expect(hostSchemes).not.toContain(BRIDGE_ANDROID_SCHEME)
    expect(existing.scheme ? asArray(existing.scheme) : []).not.toContain(BRIDGE_ANDROID_SCHEME)
    // the plugin itself refuses a clash with the host's schemes
    const { resolveScheme } = require('@bsv/expo-android-wallet-bridge/plugin')
    expect(resolveScheme(config, entry[1])).toBe(BRIDGE_ANDROID_SCHEME)
  })

  async function androidResolved() {
    jest.resetModules()
    const { withAndroidWalletBridge } = require('@bsv/expo-android-wallet-bridge/plugin')
    const { compileModsAsync } = require('expo/config-plugins')
    const { plugins, ...rest } = loadConfig()
    const before = JSON.parse(JSON.stringify(rest))
    const modded = withAndroidWalletBridge({ ...rest, android: { ...rest.android } }, entry[1])
    const resolved = await compileModsAsync(modded, {
      projectRoot: appDir,
      platforms: ['android'],
      introspect: true,
      assertMissingModProviders: false
    })
    return { before, resolved }
  }

  test('isolation: no sharedUserId, app groups or keychain access groups added by the Android kit', async () => {
    const { before, resolved } = await androidResolved()
    const manifest = resolved.modResults?.manifest ?? resolved.android?.manifest ?? null
    const text = JSON.stringify(resolved)
    expect(text).not.toMatch(/sharedUserId/)
    expect(text).not.toMatch(/application-groups|keychain-access-groups/)
    // the kit touches nothing in the host's config: iOS entitlements and Android settings are as app.config.js states them
    expect(resolved.ios).toEqual(before.ios)
    expect(resolved.android.sharedUserId).toBeUndefined()
    expect(manifest === null || manifest.$?.['android:sharedUserId'] === undefined).toBe(true)
  })

  test('blockedPermissions still contains SYSTEM_ALERT_WINDOW and allowBackup is false', async () => {
    const { resolved } = await androidResolved()
    expect(resolved.android.blockedPermissions).toContain('android.permission.SYSTEM_ALERT_WINDOW')
    expect(resolved.android.allowBackup).toBe(false)
    expect(config.android.blockedPermissions).toContain('android.permission.SYSTEM_ALERT_WINDOW')
  })
})
