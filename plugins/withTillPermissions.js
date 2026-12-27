const { withAndroidManifest } = require('@expo/config-plugins')

// The wallet can ship with a YubiKey vault. A QR-only till must not intercept
// NFC tag scans while it is in the foreground, even when the SDK is installed.
module.exports = config =>
  withAndroidManifest(config, mod => {
    const manifest = mod.modResults.manifest
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools'
    const application = manifest.application[0]
    const installer = 'com.margelo.nitro.yubikeypiv.NfcLinkGuardInstaller'
    application.provider = [
      ...(application.provider || []).filter(p => p.$['android:name'] !== installer),
      { $: { 'android:name': installer, 'tools:node': 'remove' } }
    ]
    return mod
  })
