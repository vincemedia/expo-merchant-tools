// Static weights let Android and iOS select the same face without a runtime font download.
function family(fontFamily, weights) {
  const pkg = '@expo-google-fonts/' + fontFamily.toLowerCase()
  const fontDefinitions = Object.entries(weights).map(([weight, name]) => ({
    path: './node_modules/' + pkg + '/' + weight + name + '/' + fontFamily + '_' + weight + name + '.ttf',
    weight: Number(weight)
  }))
  return { fontFamily, fontDefinitions }
}
const fonts = [
  family('Nunito', { 400: 'Regular', 500: 'Medium', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold' }),
  family('Caveat', { 600: 'SemiBold', 700: 'Bold' })
]

const id = 'com.vincemedia.merchanttools'
const network = process.env.BSV_NETWORK || 'testnet'
if (!['mainnet', 'testnet'].includes(network)) throw Error('Invalid BSV_NETWORK')
module.exports = {
  name: 'Merchant Tools',
  slug: 'expo-merchant-tools',
  icon: './assets/merchant-tools.png',
  scheme: 'merchanttools',
  version: '0.1.0',
  userInterfaceStyle: 'automatic',
  orientation: 'default',
  extra: { network, ...(process.env.EAS_PROJECT_ID ? { eas: { projectId: process.env.EAS_PROJECT_ID } } : {}) },
  ios: {
    bundleIdentifier: id,
    supportsTablet: true,
    infoPlist: {
      NSFaceIDUsageDescription: 'Unlock a merchant shift.',
      NSCameraUsageDescription: 'Scan items, invitations and payments.',
      NSLocalNetworkUsageDescription: 'Connect to a store service on your local network.'
    }
  },
  android: {
    package: id,
    adaptiveIcon: {
      backgroundImage: './assets/icon-background.png',
      foregroundImage: './assets/icon-foreground.png',
      monochromeImage: './assets/icon-monochrome.png'
    },
    allowBackup: false,
    blockedPermissions: [
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'READ_MEDIA_IMAGES',
      'RECORD_AUDIO',
      'ACCESS_COARSE_LOCATION',
      'ACCESS_FINE_LOCATION',
      'BLUETOOTH',
      'BLUETOOTH_ADMIN',
      'BLUETOOTH_ADVERTISE',
      'BLUETOOTH_CONNECT',
      'BLUETOOTH_SCAN',
      'NEARBY_WIFI_DEVICES',
      'CHANGE_WIFI_STATE',
      'CHANGE_WIFI_MULTICAST_STATE',
      'MODIFY_AUDIO_SETTINGS',
      'NFC'
    ].map(name => 'android.permission.' + name),
    permissions: ['android.permission.CAMERA', 'android.permission.INTERNET']
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-sqlite',
    'expo-localization',
    [
      'expo-font',
      {
        ios: { fonts: fonts.flatMap(f => f.fontDefinitions.map(d => d.path)) },
        android: { fonts }
      }
    ],
    [
      'expo-image-picker',
      {
        photosPermission: 'Choose product and shop photos.',
        microphonePermission: false,
        cameraPermission: 'Take product photos and scan codes.'
      }
    ],
    './plugins/withSharedNativePods',
    './plugins/withShiftWidget',
    [
      'expo-camera',
      {
        microphonePermission: false,
        recordAudioAndroid: false,
        cameraPermission: 'Scan items, invitations and payments.'
      }
    ],
    ['expo-build-properties', { ios: { deploymentTarget: '16.4', useFrameworks: 'static' } }]
  ]
}
