// The app switcher shows a card, not the balance.
//
// Android snapshots an activity as it leaves the foreground and shows that
// snapshot in Recents, so a wallet's balance, handle and payments sit in the
// switcher for anyone who picks the phone up. Every bank app hides it.
//
// `setRecentsScreenshotEnabled(false)` (Android 12 / API 31) turns off that
// one snapshot and nothing else: the system draws the app's icon and title in
// its place. The usual shortcut for this, FLAG_SECURE (expo-screen-capture's
// preventScreenCaptureAsync), would also block screenshots everywhere --
// which this app does not want, since it deliberately lets people copy their
// own recovery phrase (src/backup/BackupSheet). So: the narrow API, not the
// blunt one.
//
// android/ is generated, so this is a config plugin rather than an edit.
const { withMainActivity } = require('@expo/config-plugins')

const MARK = 'setRecentsScreenshotEnabled'
const LINE = `
    // The app switcher gets a card, not the balance (plugins/withRecentsPrivacy.js).
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) setRecentsScreenshotEnabled(false)`

module.exports = config =>
  withMainActivity(config, mod => {
    const { contents, language } = mod.modResults
    if (language !== 'kt') throw new Error(`withRecentsPrivacy: MainActivity is ${language}, expected kt`)
    if (contents.includes(MARK)) return mod
    // after the generated splash-screen block's super.onCreate
    const anchor = 'super.onCreate(null)'
    if (!contents.includes(anchor)) throw new Error('withRecentsPrivacy: no super.onCreate(null) in MainActivity')
    mod.modResults.contents = contents.replace(anchor, anchor + LINE)
    return mod
  })
