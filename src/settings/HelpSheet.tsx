// Help & support (the prototype's components/support-sheet.tsx, its quick
// answers): the common questions, each opening its answer in place. The
// prototype's scripted support chat is Later, and its answers promised things
// no one has decided (a sending limit, regulated partners, fees paid for you),
// so these answer from what the app does. Under them, a note to the team
// (src/feedback), and where to report a security issue.
import React, { useState } from 'react'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { ChevronDown, ChevronRight, MessageSquareText } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { BottomSheet, afterSheetCloses } from '../ui/BottomSheet'
import { openFeedbackForm } from '../feedback/feedback'
import { appT, useAppT } from '../i18n'

/**
 * Each question and its answer, read from the bundle when it is asked for
 * (a getter), so a change of language shows without a restart.
 */
const quick = (id: string) => ({
  get q() {
    return appT(`prefs.help.${id}.q`)
  },
  get a() {
    return appT(`prefs.help.${id}.a`)
  }
})

export const QUICK: { q: string; a: string }[] = ['payments', 'fees', 'safe', 'newPhone', 'wrongPerson', 'yubikey'].map(
  quick
)

export function HelpSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const [shown, setShown] = useState<number | null>(null)
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.help.title')}
      description={t('prefs.help.description')}
    >
      <View>
        <Text style={[font(600), styles.heading, { color: palette.mutedForeground }]}>
          {t('prefs.help.quickHeading')}
        </Text>
        <View style={styles.list}>
          {QUICK.map(({ q, a }, i) => {
            const on = shown === i
            return (
              <View key={q}>
                <Pressable
                  onPress={() => setShown(on ? null : i)}
                  accessibilityRole="button"
                  accessibilityState={{ expanded: on }}
                  style={({ pressed }) => [styles.q, pressed && { backgroundColor: palette.secondary + '99' }]}
                >
                  <Text style={[font(500), styles.small, styles.flex, { color: palette.foreground }]}>{q}</Text>
                  <ChevronDown size={16} color={palette.mutedForeground} style={on ? styles.flip : undefined} />
                </Pressable>
                {on && <Text style={[font(400), styles.small, styles.a, { color: palette.mutedForeground }]}>{a}</Text>}
              </View>
            )
          })}
        </View>
      </View>
      {/* a note to the team, once this sheet is out of the way */}
      <Pressable
        onPress={() => {
          onOpenChange(false)
          afterSheetCloses(openFeedbackForm)
        }}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.feedback,
          { backgroundColor: pressed ? palette.secondary : palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
        ]}
      >
        <MessageSquareText size={18} color={palette.foreground} />
        <View style={styles.flex}>
          <Text style={[font(600), styles.small, { color: palette.foreground }]}>{t('prefs.help.feedbackTitle')}</Text>
          <Text style={[font(400), styles.xs, styles.left, { color: palette.mutedForeground }]}>
            {t('prefs.help.feedbackBody')}
          </Text>
        </View>
        <ChevronRight size={16} color={palette.mutedForeground} />
      </Pressable>
      <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
        {t('prefs.help.foundOdd')}{' '}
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
  heading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 6, paddingLeft: 4 },
  list: { marginHorizontal: -8 },
  q: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 8,
    paddingVertical: 12
  },
  a: { paddingHorizontal: 8, paddingBottom: 12 },
  feedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  flex: { flex: 1, minWidth: 0 },
  left: { textAlign: 'left', paddingBottom: 0 },
  flip: { transform: [{ rotate: '180deg' }] },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 18, textAlign: 'center', paddingBottom: 4 }
})
