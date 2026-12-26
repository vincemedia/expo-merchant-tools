// How to use this wallet from a page in the phone's browser — written once,
// shown in two places: the sheet the Home card opens, and the screen the
// Settings row pushes (app/browser.tsx). Two copies of these instructions
// would be two copies to keep true.
//
// The two platforms have genuinely different answers, so this is not one page
// with a word swapped.
//
// iOS: there is something to turn on. The extension ships inside the app but
// Safari keeps it off until you say so, the switch is four levels into
// Settings, and iOS lets no app link there. So the walk is shown rather than
// described: the clip loops the journey and the words say only what the clip
// cannot -- the name to look for, and what to set once you arrive.
//
// This replaces the kit's own SafariSetupGuide, which was rendered here
// before. That card repeated the title this screen already has, spelled the
// path out in prose the clip now shows, and its second step was a sentence
// with two routes folded into it. The words now live in the app's own bundle
// (src/i18n/en/vault.ts), so they are translated with the rest of the app.
//
// Android: there is nothing to turn on. A page shows a link, Chrome hands it
// to this app, and the wallet asks before anything happens. The guide is
// there so people know the capability exists at all.
import React from 'react'
import { Linking, Platform, StyleSheet, Text, View } from 'react-native'
import { Settings } from 'lucide-react-native'
import { CHROME_SCALE, font, radii, usePalette } from '../theme'
import { GlassButton } from '../ui/GlassButton'
import { BROWSER } from './name'
import { SetupClip } from './SetupClip'
import { appT, useAppRich, useAppT } from '../i18n'

export { BROWSER_GUIDE_TITLE, browserGuideTitle } from './name'

/** The line under that title, in the language the app is in now. */
export const browserGuideBlurb = () =>
  appT(Platform.OS === 'ios' ? 'vault.browser.blurbIos' : 'vault.browser.blurbAndroid')

/**
 * What the clip cannot say. It shows the way to the extensions list; it
 * cannot show the switch being thrown, because the simulator it was recorded
 * on has no extension to throw. So step 1 names what to look for there, and
 * step 2 covers the part that happens on a different screen entirely.
 *
 * The strings iOS itself puts on screen are tagged `<ui>` in the bundle, so they are set apart from the prose
 * (bold) and can be matched against the phone rather than read as prose -- the eye finds "Always Allow" in
 * Settings faster than it finds a sentence describing it. The translator moves the tags with the words.
 */
const SAFARI_STEPS = ['vault.browser.safariStep1', 'vault.browser.safariStep2'] as const

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  const palette = usePalette()
  return (
    <View style={styles.step}>
      <View style={[styles.n, { backgroundColor: palette.secondary }]}>
        <Text maxFontSizeMultiplier={CHROME_SCALE} style={[font(700), styles.nText, { color: palette.foreground }]}>{n}</Text>
      </View>
      <Text style={[font(400), styles.stepText, { color: palette.foreground }]}>{children}</Text>
    </View>
  )
}

/**
 * Settings, as close to the right page as the OS allows.
 *
 * iOS has no public way into Safari's own extension list. The `prefs:root=`
 * scheme that reaches it is private: apps shipping it are rejected for using
 * a non-public API, and the paths that once worked no longer do from app
 * code. The public call (UIApplicationOpenSettingsURLString, which is what
 * Linking.openSettings is) only ever opens this app's own page. So the button
 * gets you into Settings and the written step carries you the last stretch --
 * which is why the label does not promise more than it delivers.
 *
 * Android has public settings intents, but the bridge needs nothing switched
 * on, so the only switch worth offering is this app's own page.
 */
const openSettings = () => {
  void Linking.openSettings().catch(() => {})
}

export function BrowserGuide() {
  const palette = usePalette()
  const t = useAppT()
  const rich = useAppRich()
  return (
    <View style={styles.body}>
      {/* the walk itself, looping, where there is a recording of it */}
      <SetupClip />
      {Platform.OS === 'ios' ? (
        <>
          {SAFARI_STEPS.map((key, i) => (
            <Step key={key} n={i + 1}>
              {rich(key, { ui: c => <Text style={font(700)}>{c}</Text> })}
            </Step>
          ))}
        </>
      ) : (
        <>
          <Text style={[font(400), styles.stepText, { color: palette.foreground }]}>
            {t('vault.browser.chromeFlow')}
          </Text>
          <Text style={[font(400), styles.note, { color: palette.mutedForeground }]}>
            {t('vault.browser.chromeNotify')}
          </Text>
          <Text style={[font(400), styles.note, { color: palette.mutedForeground }]}>
            {t('vault.browser.chromeVersion')}
          </Text>
        </>
      )}
      <GlassButton
        label={t('common.openSettings')}
        variant="outline"
        onPress={openSettings}
        icon={<Settings size={18} color={palette.foreground} />}
      />
      {/* true on both: the wallet is the thing that says yes, never the page */}
      <View style={[styles.assure, { backgroundColor: palette.secondary, borderRadius: radii.lg }]}>
        <Text style={[font(400), styles.assureText, { color: palette.mutedForeground }]}>
          {t('vault.browser.assure')}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  body: { gap: 14 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  n: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  nText: { fontSize: 13, lineHeight: 18 },
  stepText: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 22, paddingTop: 2 },
  note: { fontSize: 13, lineHeight: 20 },
  assure: { padding: 14 },
  assureText: { fontSize: 13, lineHeight: 20 }
})
