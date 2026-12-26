// The welcome screens' illustration, never bigger than the room it is given.
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { enter } from './motion'

/**
 * How small the illustration may be drawn before it stops giving room back.
 *
 * It is set low on purpose. The art is decoration and the words are the point,
 * so on a cramped screen the picture should surrender its height long before a
 * headline is pushed under the dots. Below roughly this much the eggs stop
 * reading as eggs, which is the only reason there is a floor at all.
 */
export const ART_FLOOR = 0.42

/**
 * Every illustration is a fixed-size box -- EggsArt is 288x224 -- with pieces
 * pinned to its edges: the "Paid with Bitcoin SV" pill sits on its bottom edge.
 * The slot above the words is flexible, so on a short screen (or on the fees
 * screen, where the fee card wants the same column) that slot is shorter than
 * the box asks for. A fixed-height child does not shrink, so the box spills
 * past its slot, bottom edge and all, and the pill is drawn over the title.
 *
 * Scaling keeps the illustration whole -- its internal spacing, its depth, the
 * pill's place on the box -- and only ever makes it smaller, so a screen with
 * room to spare looks exactly as it did. A transform does not change layout,
 * so the slot it is measured against cannot move underneath it.
 *
 * The floor matters as much as the scaling. The slot is the only part of the
 * column that gives, so without one it surrenders every pixel the fee card
 * asks for and the art collapses to a thumbnail. Holding the slot open at
 * ART_FLOOR keeps the picture legible and lets the surplus become scroll.
 */
export function FitArt({ still, children }: { still: boolean; children: React.ReactNode }) {
  const [slot, setSlot] = useState(0)
  const [natural, setNatural] = useState(0)
  const scale = slot > 0 && natural > 0 ? Math.min(1, Math.max(ART_FLOOR, slot / natural)) : 1
  return (
    <Animated.View
      style={[
        styles.art,
        natural > 0 && { minHeight: natural * ART_FLOOR },
        still ? null : enter({ scale: 0.95, duration: 500 })
      ]}
      onLayout={e => setSlot(e.nativeEvent.layout.height)}
    >
      <View onLayout={e => setNatural(e.nativeEvent.layout.height)} style={scale < 1 ? { transform: [{ scale }] } : null}>
        {children}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  // grows into spare room, gives room back when the column is tight, and is
  // measured from the art's own height rather than from zero -- a flexBasis of
  // 0 would let the slot vanish before the art had a say
  art: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', alignItems: 'center', justifyContent: 'center' }
})
