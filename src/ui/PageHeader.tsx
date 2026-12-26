// The prototype's PageHeader (components/shell/page-header.tsx): a round
// back button, the title centred (or, given, something in its place), an
// optional action on the right.
//
// Every page centres its title. Activity and Contacts used to set it left and
// larger, as list pages; one header across the app is worth more than that
// distinction.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { goHome } from '../nav/home'
import { ArrowLeft } from 'lucide-react-native'
import { CHROME_SCALE, font, usePalette } from '../theme'
import { headerColumn } from './layout'
import { useAppT } from '../i18n'
export { HeaderButton } from './HeaderButton'

export function PageHeader({
  title,
  onBack,
  action,
  center,
  backRef,
  back = true
}: {
  title: string
  /** shown in the title's place (a coin's docked pill) */
  center?: React.ReactNode
  onBack?: () => void
  /**
   * Whether there is a way back out of here. False in a detail pane, which
   * is a column you never left: a back button there would leave the whole
   * screen. The slot stays, so the title keeps its place.
   */
  back?: boolean
  action?: React.ReactNode
  /** the back button, for a tap hint to point at */
  backRef?: React.Ref<View>
}) {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  // Back, and a way home when there is nothing to go back to: a screen opened
  // by a link or a notification is the first on the stack, and a plain
  // router.back() there is the "GO_BACK was not handled by any navigator"
  // warning with a button that does nothing. Pass `onBack` only to do
  // something other than this.
  const goBack = onBack ?? (() => (router.canGoBack() ? router.back() : goHome(router)))
  // A title laid out between the two sides is centred in what they leave, not
  // on the bar: a screen with two buttons on the right (Receive, Activity,
  // Contacts, Logs) pushed its title off to the left. Centred titles are drawn
  // across the whole bar instead, held clear of whichever side is wider.
  const [leftW, setLeftW] = useState(36)
  const [rightW, setRightW] = useState(36)
  const inset = Math.max(leftW, rightW) + 8
  return (
    // The bar spans the screen; the row inside it keeps to the same column as
    // the body, so on a tablet the back button is over the first line of text
    // rather than out at the edge of the glass (src/ui/layout.ts).
    <View style={styles.bar}>
      <View style={[styles.row, headerColumn]}>
        {/* size-8 (32) in the bar's 36 slot; active:translate-y-px */}
        <View style={styles.round} onLayout={e => setLeftW(e.nativeEvent.layout.width)}>
          {back && (
            <Pressable
              ref={backRef}
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              testID="page-back"
              hitSlop={4}
              style={({ pressed }) => [styles.back, { backgroundColor: palette.secondary }, pressed && styles.down]}
            >
              <ArrowLeft size={16} color={palette.foreground} />
            </Pressable>
          )}
        </View>
        <View style={styles.center}>{center}</View>
        <View onLayout={e => setRightW(e.nativeEvent.layout.width)}>{action ?? <View style={styles.round} />}</View>
        {!center && (
          // One line between two buttons: a long title ("Wiederherstellungsphrase")
          // shrinks to fit rather than losing its end to an ellipsis.
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.6}
            accessibilityRole="header"
            pointerEvents="none"
            maxFontSizeMultiplier={CHROME_SCALE}
            style={[font(700), styles.title, { left: inset, right: inset, color: palette.foreground }]}
          >
            {title}
          </Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  bar: { paddingVertical: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, position: 'relative' },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  back: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  down: { transform: [{ translateY: 1 }] },
  center: { flex: 1, alignItems: 'center' },
  // drawn over the bar, so it is centred on the screen and not on what is left
  title: { position: 'absolute', textAlign: 'center', fontSize: 20, lineHeight: 28, letterSpacing: -0.5 }
})
