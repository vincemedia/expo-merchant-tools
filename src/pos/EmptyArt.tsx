import React, { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { useReducedMotion } from '../ui/motion'
import { dark, useColors } from './ui'

export type Scene =
  'basket' | 'held' | 'receipts' | 'search' | 'requests' | 'stock' | 'stockOk' | 'report' | 'bsv' | 'team' | 'reward'

// Only the composited layers move. Each drawing is complete at rest, including the paper above the printer slot.
// Let the till settle after one pass, even when the basket stays open all shift.
const float = css.keyframes({
  '0%, 100%': { transform: [{ translateY: 0 }] },
  '50%': { transform: [{ translateY: -5 }] }
})
const print = css.keyframes({
  '0%, 16%, 100%': { transform: [{ translateY: 0 }] },
  '38%, 50%': { transform: [{ translateY: '18%' }] },
  '61%, 65%': { transform: [{ translateY: '11%' }] },
  '76%, 80%': { transform: [{ translateY: '5%' }] },
  '91%': { transform: [{ translateY: 0 }] }
})
const sweep = css.keyframes({
  '0%, 12%, 100%': { transform: [{ translateX: 0 }, { translateY: 0 }] },
  '43%': { transform: [{ translateX: '-18%' }, { translateY: -14 }] },
  '62%': { transform: [{ translateX: '-14%' }, { translateY: 6 }] }
})
const steam = css.keyframes({
  '0%, 100%': { opacity: 1, transform: [{ translateY: 0 }] },
  '48%': { opacity: 0, transform: [{ translateY: -12 }] },
  '55%': { opacity: 0, transform: [{ translateY: 6 }] }
})
const twinkle = css.keyframes({
  '0%, 100%': { opacity: 1, transform: [{ scale: 1 }] },
  '45%': { opacity: 0.2, transform: [{ scale: 0.87 }] },
  '76%': { opacity: 1, transform: [{ scale: 1.03 }] }
})
const grow = css.keyframes({
  '0%, 35%, 100%': { transform: [{ scaleY: 1 }] },
  '62%': { transform: [{ scaleY: 0.4 }] }
})

type Motion = ReturnType<typeof css.keyframes>
function Layer({ children, motion, delay = 0 }: { children: ReactNode; motion?: Motion; delay?: number }) {
  const c = useColors()
  const night = c === dark
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        motion && {
          transformOrigin: motion === grow ? '50% 68%' : 'center',
          animationName: motion,
          animationDuration: motion === steam ? 3200 : 4300,
          animationDelay: delay,
          animationTimingFunction: 'ease-in-out'
        }
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 220 154">
        <Defs>
          <LinearGradient id="glass" x2="32%" y2="100%">
            <Stop stopColor={night ? '#616674' : '#ffffff'} />
            <Stop offset="0.5" stopColor={night ? '#393e49' : '#f2f5fc'} />
            <Stop offset="1" stopColor={night ? '#292d36' : '#d6dbe6'} />
          </LinearGradient>
          <LinearGradient id="enamel" x2="55%" y2="100%">
            <Stop stopColor={night ? '#ffffff' : '#585d69'} />
            <Stop offset="1" stopColor={night ? '#ccd4e6' : '#17181d'} />
          </LinearGradient>
        </Defs>
        <G fill={c.ink} strokeLinecap="round" strokeLinejoin="round">
          {children}
        </G>
      </Svg>
    </Animated.View>
  )
}

const glass = 'url(#glass)'
const enamel = 'url(#enamel)'
function Ground() {
  const c = useColors()
  return (
    <Layer>
      <Defs>
        <RadialGradient id="halo">
          <Stop stopColor={c.accentText} stopOpacity={0.17} />
          <Stop offset="1" stopColor={c.accentText} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="floor">
          <Stop stopColor="#0d1934" stopOpacity={c === dark ? 0.9 : 0.22} />
          <Stop offset="1" stopColor="#0d1934" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx="110" cy="79" rx="110" ry="75" fill="url(#halo)" />
      <Ellipse cx="110" cy="132" rx="76" ry="10" fill="url(#floor)" />
    </Layer>
  )
}

function Slip() {
  const c = useColors()
  return (
    <>
      <Path
        d="M75 96V23l7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5 7 5 7-5v73Z"
        fill={glass}
        stroke={c.ink}
        strokeOpacity={0.17}
        strokeWidth={1.6}
      />
      <Path d="M87 42h19" stroke={c.ink} strokeWidth={5} />
      <Path d="M87 54h24m14 0h8M87 63h18m20 0h8M87 72h21m17 0h8" stroke={c.ink} opacity={0.32} strokeWidth={3.5} />
    </>
  )
}

function Badge({ x, y, children, color = enamel }: { x: number; y: number; children: ReactNode; color?: string }) {
  const c = useColors()
  return (
    <G translateX={x} translateY={y}>
      <Circle cy={3} r={20} fill="#111827" opacity={0.18} />
      <Circle r={20} fill={color} stroke={c.card} strokeWidth={2} />
      <G stroke={color === enamel ? c.inverse : '#fff'} strokeWidth={3.5} fill="none">
        {children}
      </G>
    </G>
  )
}

function Drawing({ scene, still }: { scene: Scene; still: boolean }) {
  const c = useColors()
  const rim = { stroke: c.ink, strokeOpacity: 0.19, strokeWidth: 1.6 }
  const move = (motion: Motion) => (still ? undefined : motion)
  switch (scene) {
    case 'team':
      return (
        <>
          <Layer>
            <G rotation={10} origin="120,84">
              <Rect x={72} y={38} width={104} height={70} rx={13} fill={enamel} />
              <Path d="M92 52h60" stroke={c.inverse} opacity={0.45} strokeWidth={4} />
            </G>
          </Layer>
          <Layer motion={move(float)}>
            <G rotation={-7} origin="105,84">
              <Rect x={48} y={53} width={111} height={71} rx={13} fill={glass} {...rim} />
              <Circle cx={77} cy={81} r={10} fill={enamel} />
              <Path d="M60 106q2-13 17-13t17 13Z" fill={enamel} />
              <Path d="M105 81h36m-36 11h20" stroke={c.ink} opacity={0.5} strokeWidth={5} />
            </G>
          </Layer>
          <Layer>
            <Badge x={153} y={108}>
              <Path d="M-8 0h16M0 -8V8" />
            </Badge>
          </Layer>
        </>
      )
    case 'reward':
      return (
        <>
          <Layer>
            <Rect x={64} y={69} width={92} height={58} rx={10} fill={glass} {...rim} />
            <Path d="M102 70h16v57h-16Z" fill={enamel} />
            <Path d="M65 70h90v10H65Z" opacity={0.1} />
          </Layer>
          <Layer motion={move(float)}>
            <Path
              d="M110 52C68 56 77 19 95 30q12 7 15 22C152 56 143 19 125 30q-12 7-15 22Z"
              fill="none"
              stroke={c.ink}
              strokeWidth={5}
            />
            <Rect x={56} y={51} width={108} height={23} rx={6} fill={glass} {...rim} />
            <Rect x={100} y={51} width={20} height={23} fill={enamel} />
          </Layer>
          <Layer>
            <Badge x={151} y={106} color={c === dark ? '#346ace' : c.accentText}>
              <Path d="M0 9L-8 1C-14-6-5-12 0-5C5-12 14-6 8 1Z" strokeWidth={2.5} fill="#fff" />
            </Badge>
          </Layer>
        </>
      )
    case 'receipts':
    case 'requests':
    case 'bsv':
      return (
        <>
          <Layer>
            <Rect x={53} y={65} rx={14} width={114} height={59} fill={enamel} />
            <Path d="M68 79h84" stroke={c.inverse} strokeWidth={7} opacity={0.35} />
          </Layer>
          <Layer motion={move(print)}>
            <Slip />
          </Layer>
          <Layer>
            <Rect x={52} y={81} rx={11} width={116} height={48} fill={glass} {...rim} />
            <Path d="M60 84h100" stroke="#fff" opacity={0.55} strokeWidth={2} />
            <Path d="M72 100h22" stroke={c.ink} strokeWidth={5} opacity={0.6} />
            <Circle cx={149} cy={99} r={3.5} fill={c.green} />
            <Path d="M72 117h76" stroke={c.ink} strokeWidth={6} opacity={0.18} />
          </Layer>
          {scene !== 'receipts' && (
            <Layer motion={move(float)}>
              {scene === 'requests' ? (
                <Badge x={158} y={100}>
                  <Path d="M-3 -8l-6 6 6 6M-8 -2h11q7 0 7 8v2" />
                </Badge>
              ) : (
                <Badge x={158} y={100} color="#c88012">
                  <Path
                    strokeWidth={2.6}
                    d="M-7 -8h10c7 0 7 8 0 8h-7m7 0c8 0 8 8 0 8H-7M-4 -8V8M-2 -11v3m5 -3v3M-2 8v3m5-3v3"
                  />
                </Badge>
              )}
            </Layer>
          )}
        </>
      )
    case 'basket':
      return (
        <>
          <Layer motion={move(float)}>
            <G rotation={-7} origin="110,85">
              <Path d="M63 56h91l8 60q1 10-10 10H67q-9 0-9-10Z" fill={glass} {...rim} />
              <Path d="M64 59h87" stroke="#fff" strokeWidth={2} opacity={0.6} />
              <Path d="M145 58l-2 53-11 14h21q10 0 8-10l-8-57Z" opacity={0.1} />
              <Path d="M82 67V48a21 21 0 0 1 42 0v19" stroke={c.ink} strokeWidth={5.5} fill="none" />
              <Circle cx={82} cy={67} r={4} />
              <Circle cx={124} cy={67} r={4} />
              <Path d="M90 90q13 16 26 0" fill="none" stroke={c.ink} strokeWidth={4} />
            </G>
          </Layer>
          <Layer>
            <Badge x={152} y={107}>
              <Path d="M-8 0h16M0 -8V8" />
            </Badge>
          </Layer>
        </>
      )
    case 'held':
      return (
        <>
          <Layer motion={move(steam)}>
            <Path
              d="M89 46c-11-11 9-14 0-24m16 21c-11-11 9-14 0-27m16 30c-11-11 9-14 0-24"
              fill="none"
              stroke={c.muted}
              strokeWidth={3.5}
            />
          </Layer>
          <Layer>
            <Ellipse cx={108} cy={122} rx={65} ry={9} fill={glass} {...rim} />
            <Path d="M144 69h12c23 0 16 33-16 32" stroke={c.ink} strokeWidth={8} fill="none" />
            <Path d="M59 62v9q3 52 46 52t46-52v-9Z" fill={glass} {...rim} />
            <Ellipse cx={105} cy={62} rx={46} ry={10} fill={enamel} />
            <Ellipse cx={105} cy={64} rx={40} ry={6} fill="#9d643e" />
            <Path d="M90 65q3-4 14-4" stroke="#fbe8c6" strokeWidth={2.5} fill="none" />
            <Path d="M71 80q1 13 9 21" stroke="#fff" opacity={0.65} strokeWidth={4} fill="none" />
          </Layer>
          <Layer motion={move(float)}>
            <Badge x={146} y={110}>
              <Path d="M-4-6V6M4-6V6" strokeWidth={5} />
            </Badge>
          </Layer>
        </>
      )
    case 'stock':
    case 'stockOk':
      return (
        <>
          <Layer motion={move(float)}>
            <Path d="M60 52l50-24 50 24v54l-50 24-50-24Z" fill={glass} {...rim} />
            <Path d="M60 52l50 23 50-23-50-24Z" fill={c.card} fillOpacity={0.55} {...rim} />
            <Path d="M110 75l50-23v54l-50 24Z" opacity={0.13} />
            <Path d="M78 43l50 24v22l14-7V60L92 36Z" fill={enamel} />
            <Path d="M72 88l17 8m-17 1 11 5" stroke={c.ink} opacity={0.55} strokeWidth={3.5} />
          </Layer>
          <Layer>
            {scene === 'stockOk' ? (
              <Badge x={155} y={106} color="#148558">
                <Path d="M-8 0l6 6L9-6" />
              </Badge>
            ) : (
              <Badge x={155} y={106}>
                <Path d="M-8 0h16M0 -8V8" />
              </Badge>
            )}
          </Layer>
        </>
      )
    case 'search':
      return (
        <>
          <Layer>
            <G rotation={-7} origin="103,80">
              <Rect x={46} y={38} width={118} height={85} rx={15} fill={glass} {...rim} />
              {[60, 80, 100].map((y, i) => (
                <G key={y} opacity={0.23}>
                  <Circle cx={66} cy={y} r={5} />
                  <Rect x={80} y={y - 3} rx={3} width={62 - 10 * i} height={6} />
                </G>
              ))}
            </G>
          </Layer>
          <Layer motion={move(sweep)}>
            <Path d="M151 94l22 24" stroke={c.ink} strokeWidth={12} />
            <Circle cx={132} cy={74} r={30} fill={c.card} fillOpacity={0.74} stroke={c.ink} strokeWidth={6} />
            <Path d="M113 72q2-14 16-17" stroke={c.accentText} opacity={0.38} strokeWidth={4} fill="none" />
            <Path d="M124 74h16" stroke={c.ink} strokeWidth={4} />
          </Layer>
        </>
      )
    case 'report':
      return (
        <>
          <Layer>
            <Rect x={48} y={33} rx={16} width={124} height={91} fill={glass} {...rim} />
            <Path d="M65 107h90" stroke={c.ink} strokeWidth={2} opacity={0.3} />
            <Circle cx={63} cy={47} r={3} opacity={0.35} />
            <Path d="M73 47h21" stroke={c.ink} strokeWidth={4} opacity={0.3} />
          </Layer>
          {[23, 44, 33, 56].map((h, i) => (
            <Layer key={h} motion={move(grow)} delay={i * 210}>
              <Rect
                x={68 + 22 * i}
                y={104 - h}
                width={16}
                height={h}
                rx={5}
                fill={i === 3 ? c.accentText : enamel}
                opacity={i === 3 ? 1 : 0.45 + i * 0.2}
              />
            </Layer>
          ))}
        </>
      )
  }
}

export function EmptyArt({ scene, compact }: { scene: Scene; compact?: boolean }) {
  const still = useReducedMotion(true)
  const c = useColors()
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: compact ? 120 : 210,
        maxWidth: compact ? '32%' : '100%',
        aspectRatio: 220 / 154,
        alignSelf: 'center'
      }}
    >
      <Ground />
      <Drawing scene={scene} still={still} />
      <Layer motion={still ? undefined : twinkle}>
        <Path
          d="M43 32q1 10 10 11-9 1-10 11-1-10-10-11 9-1 10-11M178 24q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8"
          fill={c.accentText}
          opacity={0.72}
        />
        <Circle cx={32} cy={66} r={2.5} opacity={0.28} />
        <Circle cx={187} cy={61} r={3} opacity={0.28} />
      </Layer>
    </View>
  )
}
