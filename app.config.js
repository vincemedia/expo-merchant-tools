// Expo config for the BSV Wallet app (Now mode).
//
// This app takes over the existing BSV Wallet's installed identity: same
// bundle ID / package, EAS project, Firebase registrations and URL schemes, so
// it ships as an update to the same App Store / Play listing. Installed over
// the existing app, it inherits that app's keychain, SQLite, AsyncStorage and
// secure store. That identity is ./legacy-app.json, copied from BSV Wallet's
// app.json (bsv-blockchain/bsv-wallet) when this app moved to its own
// repository; __tests__/isolation.test.js pins it.
//
// Never add an Android sharedUserId, and never add ios.entitlements
// keychain-access-groups or com.apple.security.application-groups here: those
// would expose wallet storage to other apps. The only groups are the Safari
// bridge's, added by its config plugin: only the bridge groups, shared with the
// app's own extension, never with other apps (__tests__/isolation.test.js pins
// the exact values).
const fs = require('fs')
const path = require('path')

const legacyApp = require('./legacy-app.json').expo

// The native build settings (deployment target, static frameworks, ProGuard
// keep rules for Nitro / quick-crypto / expo-sqlite) the existing app shipped
// with, kept beside its identity in legacy-app.json.
const legacyPlugin = name => {
  const entry = legacyApp.plugins.find(p => (Array.isArray(p) ? p[0] : p) === name)
  if (!entry) throw new Error(`app.config.js: legacy-app.json has no ${name} plugin entry`)
  return entry
}

// The existing app's identity (legacy-app.json). The URL schemes are the existing app's: bsv-wallet,
// bsv-browser, and peerpay through CFBundleURLTypes / intentFilters.
const legacySchemes = Array.isArray(legacyApp.scheme) ? legacyApp.scheme : [legacyApp.scheme]
const IDENTITY = {
  name: 'BSV Wallet',
  slug: legacyApp.slug,
  owner: legacyApp.owner,
  scheme: legacySchemes,
  bundleIdentifier: legacyApp.ios.bundleIdentifier,
  package: legacyApp.android.package,
  easProjectId: legacyApp.extra.eas.projectId
}

// Firebase (payment push): the existing app's registrations for the shared
// bundle ID / package.
const iosFirebase = path.join(__dirname, legacyApp.ios.googleServicesFile)
const androidFirebase = path.join(__dirname, legacyApp.android.googleServicesFile)
const hasFirebase = fs.existsSync(iosFirebase) && fs.existsSync(androidFirebase)
const iosFirebaseFile = path.relative(__dirname, iosFirebase)
const androidFirebaseFile = path.relative(__dirname, androidFirebase)

// Website links (src/links/webLinks.ts): with EXPO_PUBLIC_LINK_DOMAIN set (e.g.
// bitcoinsv.com), the phone hands https://<domain>/pay/… and /@… links to the
// app once BSVA hosts web/.well-known/ there (iOS universal links, Android
// verified app links). Unset, builds are as before.
// read off a plain object: babel-preset-expo rewrites `process.env.EXPO_PUBLIC_*`
// into an ES import, which Jest can't load when the tests read this config
const buildEnv = process.env
const linkDomain = (buildEnv.EXPO_PUBLIC_LINK_DOMAIN || '').trim().toLowerCase()
const linkHosts = linkDomain ? [linkDomain, `www.${linkDomain}`] : []

// Release builds set APS_ENVIRONMENT=production; everything else registers
// against the APNs sandbox.
const apsEnvironment = process.env.APS_ENVIRONMENT === 'production' ? 'production' : 'development'

// The Safari bridge extension's build profile: 'development' for local prebuilds and EAS development builds
// (it also accepts http://localhost pages, for the demo page), 'release' for every other EAS profile.
const bridgeProfile = ['development', 'dev-physical', undefined].includes(buildEnv.EAS_BUILD_PROFILE)
  ? 'development'
  : 'release'

// Brand colours from the prototype's tokens (src/theme/tokens.ts is generated
// from the same source). Native config cannot import the TS module.
const BRAND_GOLD = '#ffaf00'
const PAPER = '#f4f3f0'
const NIGHT = '#0b0b0d'

// The prototype's typefaces, embedded at build time (no runtime loading, so
// text never flashes in a fallback face): Nunito for everything, Caveat for
// the Home tour's handwriting. Static instances, one file per weight the
// prototype uses, because Android does not apply variable-font weights.
const fontFile = (pkg, file) =>
  path.relative(__dirname, path.join(path.dirname(require.resolve(`${pkg}/package.json`)), file))
const FONT_FAMILIES = [
  {
    fontFamily: 'Nunito',
    pkg: '@expo-google-fonts/nunito',
    weights: { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold', 900: 'Black' }
  },
  { fontFamily: 'Caveat', pkg: '@expo-google-fonts/caveat', weights: { 600: 'SemiBold', 700: 'Bold' } }
].map(({ fontFamily, pkg, weights }) => ({
  fontFamily,
  fontDefinitions: Object.entries(weights).map(([weight, name]) => ({
    path: fontFile(pkg, `${weight}${name}/${fontFamily}_${weight}${name}.ttf`),
    weight: Number(weight)
  }))
}))
// Live payments' WebRTC framework links the audio APIs, so App Store processing
// requires a microphone string (ITMS-90683). It grants nothing: the app never
// asks for the microphone. Set through expo-camera, which removes the key
// when its microphonePermission is false.
const MICROPHONE_USAGE =
  'BSV Wallet does not record audio. Live payments use a connection that can carry it, so iOS asks apps that include it to say so.'

const FONT_PLUGIN = [
  'expo-font',
  {
    ios: { fonts: FONT_FAMILIES.flatMap(f => f.fontDefinitions.map(d => d.path)) },
    android: { fonts: FONT_FAMILIES }
  }
]

module.exports = () => ({
  name: IDENTITY.name,
  slug: IDENTITY.slug,
  owner: IDENTITY.owner,
  scheme: IDENTITY.scheme,
  // continues the existing app's store version line
  version: legacyApp.version,
  // phones stay portrait; an iPad turns any way (ios.infoPlist below)
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  userInterfaceStyle: 'automatic',
  plugins: [
    // the icon aliases open the app's links too (before the icons: mods run in reverse)
    './plugins/withIconAliasLinks',
    // phones portrait, tablets free (Android; the iPad's is ios.infoPlist below)
    './plugins/withTabletOrientation',
    './plugins/withLaunchWindowBackground',
    './plugins/withHomeLaunchScreen',
    './plugins/withSceneLifecycle',
    // Settings → App icon (the prototype's): the default is the Bitcoin SV mark
    // (icon.png, built by scripts/app-icons.mjs); these are the others, iOS's
    // alternate icons and Android's activity aliases. The background is what
    // Android shows behind the foreground its mask doesn't crop -- gold for the
    // dragon, which fills its square, white for Satoshi's coin, which sits on it.
    [
      'expo-alternate-app-icons',
      [
        { name: 'Dragon', background: '#EAB300' },
        { name: 'Satoshi', background: '#FFFFFF' }
      ].map(({ name, background }) => ({
        name,
        ios: `./assets/images/app-icons/${name.toLowerCase()}.png`,
        android: {
          foregroundImage: `./assets/images/app-icons/${name.toLowerCase()}-foreground.png`,
          backgroundColor: background
        }
      }))
    ],
    // the app switcher gets a card, not the balance
    './plugins/withRecentsPrivacy',
    // long-press the icon: Pay, Get paid, Activity, Scan to sign in
    ['./plugins/withAppShortcuts', { scheme: 'bsv-wallet' }],
    './plugins/withNfcReaderEntitlement',
    ['./plugins/withXcodeLastUpgradeVersion', { version: '2640' }],
    './plugins/withSharedNativePods',
    './plugins/withSpaceSafeBundlePhase',
    'expo-router',
    // Safari bridge (@bsv/expo-safari-wallet-bridge): the Safari Web Extension, the App Group and the bridge
    // keychain group. The team id is eas.json's submit profile. The development profile also lets the
    // extension talk to http://localhost pages; EAS preview and production builds never get it.
    [
      '@bsv/expo-safari-wallet-bridge/app.plugin',
      { appleTeamId: 'SV8SWTHA2H', extensionName: 'BSV Wallet', profile: bridgeProfile }
    ],
    // Android bridge (@bsv/expo-android-wallet-bridge): the launch trampoline's one intent filter, for the
    // bsv-wallet-bridge:// scheme a page in Chrome opens. A plain plugin (like the Safari one), not legacyPlugin.
    ['@bsv/expo-android-wallet-bridge', { scheme: 'bsv-wallet-bridge' }],
    [
      'expo-splash-screen',
      {
        // The ground only. iOS's launch screen is Home's top as it first draws
        // (plugins/withHomeLaunchScreen.js replaces this storyboard); Android
        // 12+ crops splash images to a circle, so it's the plain ground, then
        // Home (app/index.tsx).
        image: './assets/images/splash-blank.png',
        imageWidth: 8,
        resizeMode: 'contain',
        backgroundColor: PAPER,
        dark: { image: './assets/images/splash-blank.png', backgroundColor: NIGHT }
      }
    ],
    'expo-secure-store',
    legacyPlugin('expo-build-properties'),
    'expo-sqlite',
    'expo-localization',
    ['expo-camera', { microphonePermission: MICROPHONE_USAGE, recordAudioAndroid: false }],
    FONT_PLUGIN,
    'expo-image',
    'expo-sharing',
    legacyPlugin('expo-audio'),
    'expo-asset',
    // custom handles: App Store and Google Play subscriptions (src/handles/useHandleStore.ts)
    'expo-iap',
    ...(hasFirebase
      ? [
          '@react-native-firebase/app',
          [
            '@react-native-firebase/messaging',
            {
              android: {
                notificationIcon: './assets/images/notification-icon/notification_icon-xxxhdpi.png',
                notificationColor: BRAND_GOLD
              }
            }
          ],
          ['./plugins/withAndroidNotificationIcon', { color: BRAND_GOLD }]
        ]
      : [])
  ],
  // Typed routes stay off: the shared toolbox screens navigate by string to the
  // existing app's routes (/pay, /vault, /auth/mnemonic, ...), which this app
  // does not have yet, so they cannot type-check against this app's route list.
  // Any toolbox screen reused here must have its routes provided or replaced.
  experiments: { typedRoutes: false },
  extra: {
    router: {},
    eas: { projectId: IDENTITY.easProjectId },
    pushConfigured: hasFirebase
  },
  android: {
    package: IDENTITY.package,
    ...(hasFirebase ? { googleServicesFile: androidFirebaseFile } : {}),
    // Same as the existing app: no OS cloud backup of wallet storage.
    allowBackup: false,
    adaptiveIcon: { foregroundImage: './assets/images/adaptive-icon.png', backgroundColor: '#EAB300' },
    permissions: [
      'android.permission.INTERNET',
      'android.permission.CAMERA',
      'android.permission.ACCESS_COARSE_LOCATION',
      'android.permission.ACCESS_FINE_LOCATION',
      'android.permission.BLUETOOTH_ADVERTISE',
      'android.permission.BLUETOOTH_CONNECT',
      'android.permission.BLUETOOTH_SCAN',
      'android.permission.NEARBY_WIFI_DEVICES',
      'android.permission.ACCESS_WIFI_STATE',
      'android.permission.CHANGE_WIFI_STATE',
      'android.permission.POST_NOTIFICATIONS'
    ],
    blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.SYSTEM_ALERT_WINDOW'],
    intentFilters: [
      ...legacyApp.android.intentFilters,
      ...(linkDomain
        ? [
            {
              action: 'VIEW',
              autoVerify: true,
              data: linkHosts.flatMap(host => [
                { scheme: 'https', host, pathPrefix: '/pay/' },
                { scheme: 'https', host, pathPattern: '/@.*' }
              ]),
              category: ['BROWSABLE', 'DEFAULT']
            }
          ]
        : [])
    ]
  },
  ios: {
    // a real iPad app, as the existing app on this listing was: the App Store
    // won't take an update that drops iPad support
    supportsTablet: true,
    bundleIdentifier: IDENTITY.bundleIdentifier,
    ...(hasFirebase ? { googleServicesFile: iosFirebaseFile } : {}),
    entitlements: {
      ...(hasFirebase ? { 'aps-environment': apsEnvironment } : {}),
      ...(linkDomain ? { 'com.apple.developer.associated-domains': linkHosts.map(h => `applinks:${h}`) } : {})
    },
    infoPlist: {
      ...(hasFirebase ? { UIBackgroundModes: ['remote-notification'] } : {}),
      // iPad only: every orientation (iPhone keeps `orientation` above)
      'UISupportedInterfaceOrientations~ipad': [
        'UIInterfaceOrientationPortrait',
        'UIInterfaceOrientationPortraitUpsideDown',
        'UIInterfaceOrientationLandscapeLeft',
        'UIInterfaceOrientationLandscapeRight'
      ],
      // peerpay plus the existing app's own schemes (with CFBundleURLTypes set,
      // Expo ignores `scheme` on iOS)
      CFBundleURLTypes: legacyApp.ios.infoPlist.CFBundleURLTypes,
      NSCameraUsageDescription: 'BSV Wallet uses the camera to scan payment and recovery QR codes.',
      NSPhotoLibraryAddUsageDescription:
        'BSV Wallet saves QR codes and receipts to your photo library when you ask it to.',
      NSFaceIDUsageDescription: 'BSV Wallet uses Face ID to protect your wallet and recovery phrase.',
      ITSAppUsesNonExemptEncryption: false,
      NSLocationWhenInUseUsageDescription:
        'BSV Wallet may use your location to find nearby phones when you pay or get paid in person. It is only used while the app is open.',
      // Wire-protocol constant shared with the existing app so the two can pay each other.
      NSBonjourServices: legacyApp.ios.infoPlist.NSBonjourServices,
      NSLocalNetworkUsageDescription: 'BSV Wallet uses the local network to pay and get paid by nearby phones.',
      NSBluetoothAlwaysUsageDescription: 'BSV Wallet uses Bluetooth to pay and get paid by nearby phones.',
      NSBluetoothPeripheralUsageDescription: 'BSV Wallet uses Bluetooth to pay and get paid by nearby phones.',
      NFCReaderUsageDescription:
        'BSV Wallet uses NFC to unlock your vault with your YubiKey. Hold the key to the top of your phone when asked.',
      // The YubiKey PIV applet AIDs, as the shared react-native-yubikey module needs them.
      'com.apple.developer.nfc.readersession.iso7816.select-identifiers':
        legacyApp.ios.infoPlist['com.apple.developer.nfc.readersession.iso7816.select-identifiers']
    }
  }
})
