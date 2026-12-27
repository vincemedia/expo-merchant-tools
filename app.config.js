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
      NSBluetoothAlwaysUsageDescription: 'Receive local customer payments.',
      NSLocalNetworkUsageDescription: 'Connect to your store and nearby wallets.',
      NSBonjourServices: ['_bsvpay._tcp']
    }
  },
  android: {
    package: id,
    allowBackup: false,
    permissions: ['android.permission.CAMERA', 'android.permission.INTERNET']
  },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-sqlite',
    'expo-localization',
    'expo-font',
    [
      'expo-image-picker',
      {
        photosPermission: 'Choose product and shop photos.',
        microphonePermission: false,
        cameraPermission: 'Take product photos and scan codes.'
      }
    ],
    './plugins/withSharedNativePods',
    ['expo-camera', { recordAudioAndroid: false, cameraPermission: 'Scan items, invitations and payments.' }],
    ['expo-build-properties', { ios: { deploymentTarget: '16.4', useFrameworks: 'static' } }]
  ]
}
