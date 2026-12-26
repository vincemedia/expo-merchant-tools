// The app's own glyphs, for the few places Lucide (lucide-react-native, which
// everything else here uses) has nothing that fits, or nothing yet at the
// version this app pins. Each takes the `size` and `color` a Lucide icon takes,
// so it drops into the same slot.
import React from 'react'
import { type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Path } from 'react-native-svg'

/** A plain numeral one, filled rather than stroked (a 256 grid, as it was drawn). */
export function NumberOne({ size = 24, color = '#000000' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 256 256" fill={color}>
      <Path d="M144,48V208a8,8,0,0,1-16,0V62.13L100.12,78.86a8,8,0,1,1-8.24-13.72l40-24A8,8,0,0,1,144,48Z" />
    </Svg>
  )
}

/**
 * Lucide's own `square-arrow-up-enter`, drawn here because it arrived in
 * lucide-react-native 1.73 and this app is pinned to 1.27 (the paths are
 * upstream's, ISC). Delete it for a plain `SquareArrowUpEnter` import from the
 * package when that pin moves.
 */
export function SquareArrowUpEnter({
  size = 24,
  color = '#000000',
  strokeWidth = 2,
  style
}: {
  size?: number
  color?: string
  strokeWidth?: number
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      <Path d="M12 21V11" />
      <Path d="m16 15-4-4-4 4" />
      <Path d="M8 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
    </Svg>
  )
}
