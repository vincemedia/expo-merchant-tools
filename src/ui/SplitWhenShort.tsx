// A screen that stacks [picture] over [words and buttons] runs off the
// bottom of a tablet on its side.
//
// Landscape is not simply "wider". An iPad gives about 1366pt of height in
// portrait and around 1024 in landscape, an Android tablet rather less, and
// every screen in this app that explains something — the nearby radios, the
// backup briefing, a dead end — is a column of art, then a heading, then a
// list, then the buttons. Those columns were measured against a tall phone.
// Turn the glass and the buttons go under the fold, which on a screen whose
// whole job is "press Continue" is the one thing that must not happen.
//
// So on a window that is wide and short, the art moves to the side and the
// words take the remaining column. Above that, this renders a fragment: no
// wrapper view, no style, the same tree the screen has always produced. And
// `useShortAndWide` needs at least 600pt of width, which a phone in portrait
// never has and a phone cannot leave portrait to get.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { useShortAndWide } from './layout'

export function SplitWhenShort({ aside, children }: { aside: React.ReactNode; children: React.ReactNode }) {
  if (!useShortAndWide())
    return (
      <>
        {aside}
        {children}
      </>
    )
  return (
    <View style={styles.row}>
      <View style={styles.aside}>{aside}</View>
      <View style={styles.main}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 32 },
  // the picture takes what it needs and no more; the words get the rest
  aside: { flexShrink: 1, alignItems: 'center', justifyContent: 'center' },
  main: { flex: 1, minWidth: 0, gap: 20, justifyContent: 'center' }
})
