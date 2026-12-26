// An action in a top bar, right of the title: a bare glyph that tints a circle
// under itself while pressed. Only the back button is drawn filled -- it is on
// every screen and is the one control reached for without looking -- so the
// actions beside it stay quiet and the title leads.
//
// Its own module, so both PageHeader and ViewInfo can use it without one
// importing the other.
import React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { usePalette } from '../theme'

export function HeaderButton({
  onPress,
  accessibilityLabel,
  children
}: {
  onPress: () => void
  accessibilityLabel: string
  children: React.ReactNode
}) {
  const palette = usePalette()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={6}
      style={({ pressed }) => [styles.action, pressed && { backgroundColor: palette.secondary }]}
    >
      {children}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  action: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }
})
