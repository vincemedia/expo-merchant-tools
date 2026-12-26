// Settings → Why BSV Wallet (the prototype's components/about-sheet.tsx):
// the case in three numbers against what people pay with today, then the
// reasons, then the small print.
import React from 'react'
import { Image, Linking, StyleSheet, Text, View } from 'react-native'
import { AtSign, Bell, KeyRound, Lock, PiggyBank, Zap, type LucideIcon } from 'lucide-react-native'
import Constants from 'expo-constants'
import { font, radii, useLargeText, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'
import { ICON_IMAGES, useAppIcon } from './appIcons'
import { useAppT } from '../i18n'

// each is a key under `prefs.about` (src/i18n/en/prefs.ts), read where it is drawn
const VERSUS = ['cost', 'speed', 'details'] as const

const REASONS: { Icon: LucideIcon; id: string }[] = [
  { Icon: Zap, id: 'instant' },
  { Icon: PiggyBank, id: 'cheap' },
  { Icon: AtSign, id: 'handle' },
  { Icon: KeyRound, id: 'yours' },
  // this app has no passcode of its own: the phone's lock guards the keys
  { Icon: Lock, id: 'locked' },
  { Icon: Bell, id: 'alerts' }
]

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0'

export function AboutSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const palette = usePalette()
  const t = useAppT()
  // three boxes side by side run out of width at large text, so they stack
  const large = useLargeText()
  // the icon as your home screen shows it (Settings → App icon)
  const icon = useAppIcon()
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={t('prefs.about.title')} hideHeader>
      <View style={styles.head}>
        <View style={[styles.icon, { boxShadow: '0 10px 28px -10px rgba(234,179,0,0.6), 0 0 0 1px rgba(0,0,0,0.05)' }]}>
          <Image source={ICON_IMAGES[icon]} style={styles.iconImage} />
        </View>
        <BalancedText style={[font(700), styles.title, { color: palette.foreground }]}>
          {t('prefs.about.heading')}
        </BalancedText>
        <BalancedText style={[font(400), styles.sub, { color: palette.mutedForeground }]}>
          {t('prefs.about.sub')}
        </BalancedText>
      </View>

      <View style={[styles.versus, large && styles.versusStacked]}>
        {VERSUS.map(v => (
          <View key={v} style={[styles.box, large && styles.boxStacked, { backgroundColor: palette.gold + '26' }]}>
            <Text style={[font(800), styles.big, { color: palette.foreground }]}>
              {t(`prefs.about.versus.${v}.value`)}
            </Text>
            <Text style={[font(600), styles.boxLabel, { color: palette.foreground }]}>
              {t(`prefs.about.versus.${v}.label`)}
            </Text>
            <Text style={[font(400), styles.them, { color: palette.mutedForeground }]}>
              {t(`prefs.about.versus.${v}.rival`)}
              {'\n'}
              {t(`prefs.about.versus.${v}.rivalValue`)}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.reasons}>
        {REASONS.map(({ Icon, id }) => (
          <View key={id} style={styles.reason}>
            <View style={[styles.ring, { borderColor: palette.border }]}>
              <Icon size={16} color={palette.foreground} />
            </View>
            <View style={styles.flex}>
              <Text style={[font(600), styles.reasonTitle, { color: palette.foreground }]}>
                {t(`prefs.about.reasons.${id}.title`)}
              </Text>
              <Text style={[font(400), styles.reasonBody, { color: palette.mutedForeground }]}>
                {t(`prefs.about.reasons.${id}.body`)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
        BSV Wallet {APP_VERSION}
        {'\n'}
        {t('prefs.about.foundOdd')}{' '}
        <Text
          accessibilityRole="link"
          onPress={() => void Linking.openURL('mailto:security@bitcoinsv.com')}
          style={[font(500), { color: palette.foreground, textDecorationLine: 'underline' }]}
        >
          security@bitcoinsv.com
        </Text>
      </Text>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: 12, paddingTop: 16, paddingBottom: 4 },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden'
  },
  iconImage: { width: 64, height: 64 },
  title: { fontSize: 18, lineHeight: 24, textAlign: 'center', letterSpacing: -0.3 },
  sub: { fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: -4 },
  versus: { flexDirection: 'row', gap: 8 },
  versusStacked: { flexDirection: 'column' },
  boxStacked: { flex: 0, alignSelf: 'stretch' },
  box: { flex: 1, alignItems: 'center', borderRadius: radii['2xl'], paddingHorizontal: 8, paddingVertical: 12 },
  big: { fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  boxLabel: { fontSize: 11, lineHeight: 13, textAlign: 'center' },
  them: { fontSize: 10, lineHeight: 13, textAlign: 'center', paddingTop: 6 },
  reasons: { gap: 16, paddingVertical: 4 },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ring: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  reasonTitle: { fontSize: 14, lineHeight: 20 },
  reasonBody: { fontSize: 12, lineHeight: 19, paddingTop: 2 },
  small: { fontSize: 12, lineHeight: 18, textAlign: 'center', paddingBottom: 4 }
})
