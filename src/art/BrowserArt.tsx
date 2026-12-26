// The browser cards' illustrations: Safari's compass on iOS, Chrome's ring on
// Android. Both are drawn here rather than shipped as images so they take the
// card's own light, and both are built the way the other card art is — an SVG
// under Reanimated's CSS animations, still when the phone asks for less
// motion.
//
// Neither is the vendor's mark. A compass dial and a four-coloured ring are
// what those browsers look like at a glance, drawn in this app's own hand, at
// the size the card gives them; copying either icon would put a trademark on
// the card and would sit badly beside the rest of the stack.
import React from 'react'
import { Platform, View } from 'react-native'
import Animated from 'react-native-reanimated'
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg'
import { compassHunt, dialDrift, hubBreathe, spin, useReducedMotion } from '../ui/motion'
import { SoftEllipse } from '../ui/Soft'

/** The art box the big cards give their illustration. */
const BOX = 160

/** One looping CSS animation, as the other card art writes them. */
const loop = (name: typeof spin, duration: number, easing: 'linear' | 'ease-in-out' = 'linear') => ({
  animationName: name,
  animationDuration: duration,
  animationIterationCount: 'infinite' as const,
  animationTimingFunction: easing
})

/* ------------------------------------------------------------------ Safari */

/** Where the dial's ticks go: a long one at each quarter, a short one between. */
const TICKS = Array.from({ length: 24 }, (_, i) => i * 15)

/**
 * Safari's compass. The dial turns one way and the needle hunts the other, so
 * the two never look locked together — that counter-motion is what sells a
 * compass as a compass.
 */
export function SafariArt({ size = BOX }: { size?: number }) {
  const still = useReducedMotion()
  const disc = size * 0.72
  const r = disc / 2
  // the needle: two long, narrow triangles nose to tail through the centre
  const nose = r * 0.74
  const waist = r * 0.17
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* the card's light behind the glass */}
      <SoftEllipse
        frame={{ left: (size - disc) / 2, top: (size - disc) / 2, width: disc, height: disc }}
        color="#ffffff"
        opacity={0.22}
        blur={40}
      />
      <View
        style={{
          width: disc,
          height: disc,
          borderRadius: r,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255,255,255,0.14)',
          boxShadow: '0 0 44px -6px rgba(255,255,255,0.45), inset 0 0 0 1px rgba(255,255,255,0.35)'
        }}
      >
        {/* the dial, drifting slowly the other way */}
        <Animated.View
          style={[{ position: 'absolute', width: disc, height: disc }, still ? null : loop(dialDrift, 48000)]}
        >
          <Svg width={disc} height={disc}>
            {TICKS.map(deg => {
              const quarter = deg % 90 === 0
              const len = quarter ? r * 0.16 : r * 0.085
              const a = ((deg - 90) * Math.PI) / 180
              const outer = r * 0.9
              return (
                <Path
                  key={deg}
                  d={`M ${r + Math.cos(a) * outer} ${r + Math.sin(a) * outer} L ${r + Math.cos(a) * (outer - len)} ${r + Math.sin(a) * (outer - len)}`}
                  stroke="#ffffff"
                  strokeOpacity={quarter ? 0.85 : 0.4}
                  strokeWidth={quarter ? 2 : 1.25}
                  strokeLinecap="round"
                />
              )
            })}
          </Svg>
        </Animated.View>

        {/* the needle */}
        <Animated.View
          style={[
            { position: 'absolute', width: disc, height: disc },
            still ? null : loop(compassHunt, 9000, 'ease-in-out')
          ]}
        >
          <Svg width={disc} height={disc}>
            <Defs>
              <LinearGradient id="safari-needle-hot" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#ff7a59" />
                <Stop offset="1" stopColor="#f0392f" />
              </LinearGradient>
            </Defs>
            <G>
              {/* the lit half, pointing north */}
              <Path d={`M ${r} ${r - nose} L ${r + waist} ${r} L ${r - waist} ${r} Z`} fill="url(#safari-needle-hot)" />
              {/* the pale half, pointing south */}
              <Path
                d={`M ${r} ${r + nose} L ${r - waist} ${r} L ${r + waist} ${r} Z`}
                fill="#ffffff"
                fillOpacity={0.92}
              />
              {/* the pin it turns on */}
              <Circle cx={r} cy={r} r={waist * 0.42} fill="#ffffff" />
            </G>
          </Svg>
        </Animated.View>
      </View>
    </View>
  )
}

/* ------------------------------------------------------------------ Chrome */

/** The ring's four arcs, in order, with the sweep each one takes. */
const ARCS = [
  { color: '#ea4335', from: -90, to: 30 },
  { color: '#fbbc04', from: 30, to: 150 },
  { color: '#34a853', from: 150, to: 270 }
] as const

/** An annulus wedge from `a0` to `a1` degrees, centred in a box of `size`. */
function wedge(size: number, a0: number, a1: number, rOuter: number, rInner: number): string {
  const c = size / 2
  const pt = (deg: number, rad: number) => {
    const a = (deg * Math.PI) / 180
    return [c + Math.cos(a) * rad, c + Math.sin(a) * rad]
  }
  const big = Math.abs(a1 - a0) > 180 ? 1 : 0
  const [x0, y0] = pt(a0, rOuter)
  const [x1, y1] = pt(a1, rOuter)
  const [x2, y2] = pt(a1, rInner)
  const [x3, y3] = pt(a0, rInner)
  return `M ${x0} ${y0} A ${rOuter} ${rOuter} 0 ${big} 1 ${x1} ${y1} L ${x2} ${y2} A ${rInner} ${rInner} 0 ${big} 0 ${x3} ${y3} Z`
}

/**
 * Chrome's ring. The coloured arcs turn as one; the blue hub stays upright and
 * breathes, so the eye has something still to rest on while the ring moves.
 */
export function ChromeArt({ size = BOX }: { size?: number }) {
  const still = useReducedMotion()
  const disc = size * 0.72
  const rOuter = disc / 2
  // Chrome's own proportions: the blue is about 0.40 of the mark across, and
  // the colours run from just outside it to the edge. A wider hub eats the
  // band and the mark stops reading as Chrome.
  const rInner = disc * 0.235
  // the hub's white rim has to meet the arcs: any dark left between the two
  // reads as a hole rather than as the mark it is
  const hub = disc * 0.4
  const rim = Math.max(2, Math.round(disc * 0.035))
  return (
    <View
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <SoftEllipse
        frame={{ left: (size - disc) / 2, top: (size - disc) / 2, width: disc, height: disc }}
        color="#ffffff"
        opacity={0.22}
        blur={40}
      />
      {/* the arcs */}
      <Animated.View style={[{ position: 'absolute', width: disc, height: disc }, still ? null : loop(spin, 16000)]}>
        <Svg width={disc} height={disc}>
          {ARCS.map(a => (
            // a hair of overlap each side, so no seam shows where two arcs meet
            <Path key={a.color} d={wedge(disc, a.from - 0.6, a.to + 0.6, rOuter, rInner)} fill={a.color} />
          ))}
        </Svg>
      </Animated.View>
      {/* the hub */}
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: hub,
            height: hub,
            borderRadius: hub / 2,
            backgroundColor: '#4285f4',
            boxShadow: `0 0 0 ${rim}px rgba(255,255,255,0.92), 0 0 34px -6px rgba(66,133,244,0.9)`
          },
          still ? null : loop(hubBreathe, 3600, 'ease-in-out')
        ]}
      />
    </View>
  )
}

/* ------------------------------------------------------- the small cards */

/**
 * The same two marks at the small cards' 44pt, where the dial's ticks and the
 * hub's rim would be a smudge: the compass keeps its needle and loses its
 * dial, the ring keeps its colours and loses its breath. Neither animates --
 * a 44pt mark in a row of text is furniture, not illustration.
 */
export function BrowserMark({ size = 44 }: { size?: number }) {
  const r = size / 2
  if (Platform.OS === 'ios') {
    const nose = r * 0.62
    const waist = r * 0.17
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: r,
          backgroundColor: '#f6c6b4',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <Svg width={size} height={size}>
          <Path d={`M ${r} ${r - nose} L ${r + waist} ${r} L ${r - waist} ${r} Z`} fill="#e2402f" />
          <Path d={`M ${r} ${r + nose} L ${r - waist} ${r} L ${r + waist} ${r} Z`} fill="#ffffff" />
        </Svg>
      </View>
    )
  }
  // as ChromeArt: the blue is 0.40 of the disc across, the colours the rest
  const disc = size * 0.92
  const rOuter = disc / 2
  const rInner = disc * 0.235
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {ARCS.map(a => (
          <Path key={a.color} d={wedge(size, a.from - 0.6, a.to + 0.6, rOuter, rInner)} fill={a.color} />
        ))}
        <Circle cx={r} cy={r} r={disc * 0.235} fill="#ffffff" />
        <Circle cx={r} cy={r} r={disc * 0.2} fill="#4285f4" />
      </Svg>
    </View>
  )
}

/** Whichever browser this phone's card is about. */
export function BrowserArt({ size = BOX }: { size?: number }) {
  return Platform.OS === 'ios' ? <SafariArt size={size} /> : <ChromeArt size={size} />
}

export { BROWSER } from '../browser/name'
