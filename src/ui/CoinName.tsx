// A coin's name, written out. Every name but one is just its text; BitcoinSV
// carries its own lockup, the "SV" set small and lifted off the baseline the
// way a superscript sits, as the brand writes it.
//
// It takes the same `style` a <Text> would and reads the size it needs from it
// (src/ui/Handle.tsx does the same for a handle's mark), so callers keep their
// own type and colour. A caller's box rules go to the row rather than to the
// two words inside it: a list that gives the name `flex: 1` to push the ticker
// to the far edge still gets that.
import React from 'react'
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native'

/**
 * The names that aren't written plainly: the coin's own
 * (src/state/useAssets.ts, src/state/displayCurrency.ts) and the app icon
 * named after it (src/settings/appIcons.ts), which carries a space.
 *
 * Whole names only, so "BSV Wallet" -- the app, not the coin -- is left
 * alone wherever it is written.
 */
const BSV = 'BitcoinSV'
const BSV_NAMES = [BSV, 'Bitcoin SV']

export function CoinName({ name, style, numberOfLines }: { name: string; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  if (!BSV_NAMES.includes(name)) {
    return (
      <Text numberOfLines={numberOfLines} style={style}>
        {name}
      </Text>
    )
  }
  const { flex, flexGrow, flexShrink, minWidth, maxWidth, ...type } = StyleSheet.flatten(style) ?? {}
  const size = (type.fontSize as number | undefined) ?? 14
  // a little over half the height, lifted by a third of the full size: enough
  // to read as raised at 12pt, not so much that it leaves the line at 28
  const small = size * 0.58
  const rise = size * 0.3
  // two steps heavier than the word it rides on: one of them only buys back
  // what the smaller size optically takes away, the second is the bit of extra
  // weight the mark wants (Nunito ships every step: src/theme/index.ts)
  const weight = String(Math.min(900, Number(type.fontWeight ?? 400) + 200)) as TextStyle['fontWeight']
  return (
    <View style={[styles.row, { flex, flexGrow, flexShrink, minWidth, maxWidth }]} accessible accessibilityLabel={BSV}>
      <Text numberOfLines={numberOfLines} style={[type, styles.fixed]}>
        Bitcoin
      </Text>
      <Text style={[type, styles.fixed, { fontSize: small, lineHeight: small * 1.2, fontWeight: weight, transform: [{ translateY: -rise }] }]}>
        SV
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  // on the baseline, so the lift is measured from where the word actually sits
  row: { flexDirection: 'row', alignItems: 'baseline' },
  fixed: { flexShrink: 0 }
})
