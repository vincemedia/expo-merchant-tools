// The BitcoinSV mark, as the prototype's components/brand/bsv-logo.tsx
// (BsvMark): gold disc with a white ₿ for coins and hero figures, or set in
// ink beside amounts at text size (dark disc on paper, white disc in dark).
//
// With another app icon chosen (Settings → App icon), that icon's coin takes
// the mark's place everywhere; DefaultBsvMark is always the Bitcoin SV one,
// which is also the app's own icon, so the default draws the mark rather than
// photographing it.
import React from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { font, useIsDark } from '../theme'
import { DISC, GLYPH } from './bsvMarkPaths'
import { COIN_IMAGES, useAppIcon } from '../settings/appIcons'


export function BsvMark({ size, ink = false }: { size: number; ink?: boolean }) {
  const icon = useAppIcon()
  if (icon !== 'classic')
    return <Image source={COIN_IMAGES[icon]} style={{ width: size, height: size }} accessibilityLabel="BitcoinSV" />
  return <DefaultBsvMark size={size} ink={ink} />
}

/**
 * The same coin wearing an S: satoshis, beside the ₿ that is BSV itself
 * (Settings → Denomination offers the one amount written both ways).
 *
 * Always the gold disc, never the chosen app icon: that icon stands for this
 * wallet's bitcoin, and this mark is here precisely to be the other one.
 */
export function SatsMark({ size }: { size: number }) {
  return (
    <View
      accessibilityLabel="Satoshis"
      style={[styles.sats, { width: size, height: size, borderRadius: size / 2 }]}
    >
      {/* sized off the disc, as the ₿ is: the glyph sits a little above centre
          on its own line box, so the line is given the room to put it back */}
      <Text style={[font(800), { fontSize: size * 0.58, lineHeight: size * 0.74, color: '#FFFFFF' }]}>S</Text>
    </View>
  )
}

export function DefaultBsvMark({ size, ink = false }: { size: number; ink?: boolean }) {
  // ink: #1D1D1F disc / white glyph on paper, reversed in dark mode
  const darkMode = useIsDark()
  const disc = ink ? (darkMode ? '#FFFFFF' : '#1D1D1F') : '#EAB300'
  const glyph = ink ? (darkMode ? '#1D1D1F' : '#FFFFFF') : '#FFFFFF'
  return (
    <Svg width={size} height={size} viewBox="0 0 2500 2500" accessibilityLabel="BitcoinSV">
      <Path fill={disc} d={DISC} />
      <Path fill={glyph} d={GLYPH} />
    </Svg>
  )
}

const styles = StyleSheet.create({
  sats: { backgroundColor: '#EAB300', alignItems: 'center', justifyContent: 'center' }
})
