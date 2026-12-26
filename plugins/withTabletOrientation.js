// Phones stay portrait. Tablets turn.
//
// app.config.js sets `orientation: 'portrait'`, which Expo writes into BOTH
// platforms. iOS has an escape hatch already — `UISupportedInterfaceOrientations~ipad`
// in `ios.infoPlist` gives the iPad all four — but Android had none, so every
// Android tablet was hard-locked to portrait by
//
//     <activity android:name=".MainActivity" … android:screenOrientation="portrait">
//
// That is a problem now and a bigger one shortly. Google's large-screen app
// quality guidelines already say not to restrict orientation; from Android 16
// the system IGNORES orientation restrictions on large screens altogether. So
// a new tablet will rotate the app whatever the manifest says, into a layout
// that was never drawn for it — the worst of both: no control and no design.
//
// This takes the lock off the manifest and puts it where it can ask how big
// the screen actually is. `smallestScreenWidthDp` is the width of the shorter
// edge in dp and does not change when the device rotates, so it names the
// hardware rather than the moment: under 600 is a phone and stays portrait,
// 600 and over is a tablet and is left alone. 600 is the same boundary the
// layout uses for its first adaptive branch (src/ui/layout.ts MEDIUM_AT), so
// a device that can rotate is exactly a device that has a layout for it.
//
// android/ is generated, so this is a config plugin rather than an edit.
const { withAndroidManifest, withMainActivity } = require('@expo/config-plugins')

const MARK = 'smallestScreenWidthDp'
const IMPORT = 'import android.content.pm.ActivityInfo'
const LINE = `
    // Phones stay portrait; a tablet turns any way (plugins/withTabletOrientation.js).
    requestedOrientation =
      if (resources.configuration.smallestScreenWidthDp < 600) ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
      else ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED`

/** Take the hard lock off the activity, so the runtime decision is the only one. */
const unlockManifest = config =>
  withAndroidManifest(config, mod => {
    const app = mod.modResults.manifest.application?.[0]
    const main = app?.activity?.find(a => a.$?.['android:name'] === '.MainActivity')
    if (!main) throw new Error('withTabletOrientation: no .MainActivity in the manifest')
    main.$['android:screenOrientation'] = 'unspecified'
    return mod
  })

/** Put it back, for phones only, where the screen size is known. */
const lockPhones = config =>
  withMainActivity(config, mod => {
    const { contents, language } = mod.modResults
    if (language !== 'kt') throw new Error(`withTabletOrientation: MainActivity is ${language}, expected kt`)
    if (contents.includes(MARK)) return mod
    const anchor = 'super.onCreate(null)'
    if (!contents.includes(anchor)) throw new Error('withTabletOrientation: no super.onCreate(null) in MainActivity')
    let next = contents.replace(anchor, anchor + LINE)
    if (!next.includes(IMPORT)) next = next.replace('import android.os.Build', `${IMPORT}\nimport android.os.Build`)
    mod.modResults.contents = next
    return mod
  })

module.exports = config => lockPhones(unlockManifest(config))
