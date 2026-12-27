/** @jest-environment node */
const config = require('../app.config.js')
const pkg = require('../package.json')
const eas = require('../eas.json')

test('Merchant Tools cannot replace an installed consumer wallet', () => {
  const id = 'com.vincemedia.merchanttools'
  expect(config.ios.bundleIdentifier).toBe(id)
  expect(config.android.package).toBe(id)
  expect(config.slug).toBe('expo-merchant-tools')
  expect(config.scheme).toBe('merchanttools')
  expect(config.extra.eas?.projectId).toBeUndefined()
  expect(eas.submit).toBeUndefined()
})

test('the merchant app does not inherit consumer keychain, bridge or push identities', () => {
  expect(config.ios.entitlements).toBeUndefined()
  expect(config.ios.googleServicesFile).toBeUndefined()
  expect(config.android.googleServicesFile).toBeUndefined()
  expect(config.android.allowBackup).toBe(false)
  expect(pkg.expo.autolinking.exclude).toEqual(
    expect.arrayContaining([
      '@bsv/expo-android-wallet-bridge',
      '@bsv/expo-safari-wallet-bridge',
      '@react-native-firebase/app',
      '@react-native-firebase/messaging'
    ])
  )
  expect(JSON.stringify(config)).not.toContain('org.bsvblockchain.wallet')
})
