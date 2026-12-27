import React, { useEffect, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  css,
  useSharedValue,
  useAnimatedProps,
  withDelay,
  withTiming,
  withSequence,
  cancelAnimation
} from 'react-native-reanimated'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg'
import { useReducedMotion } from '../ui/motion'
import { dark, useColors } from './theme'

export type Scene =
  'basket' | 'held' | 'receipts' | 'search' | 'requests' | 'stock' | 'stockOk' | 'report' | 'bsv' | 'team' | 'reward'

// Animate the moving parts once, on the UI thread. The illustrations are also
// composed for their resting pose so they can be used without motion.
const lift = css.keyframes({
  '0%, 100%': { transform: [{ translateY: 0 }, { rotate: '0deg' }] },
  '32%': { transform: [{ translateY: '-5%' }, { rotate: '-4deg' }] },
  '62%': { transform: [{ translateY: '1%' }, { rotate: '2deg' }] }
})
const open = css.keyframes({
  '0%, 18%, 100%': { transform: [{ translateY: 0 }, { rotate: '0deg' }] },
  '44%, 54%': { transform: [{ translateY: '-9%' }, { rotate: '-7deg' }] },
  '74%': { transform: [{ translateY: '1%' }, { rotate: '2deg' }] }
})
const feed = css.keyframes({
  '0%, 12%, 100%': { transform: [{ translateY: 0 }] },
  '39%, 48%': { transform: [{ translateY: '20%' }] },
  '57%, 62%': { transform: [{ translateY: '12%' }] },
  '71%, 76%': { transform: [{ translateY: '6%' }] },
  '86%': { transform: [{ translateY: 0 }] }
})
const sweep = css.keyframes({
  '0%, 100%': { transform: [{ translateX: 0 }, { translateY: 0 }, { rotate: '0deg' }] },
  '31%': { transform: [{ translateX: '-18%' }, { translateY: '-10%' }, { rotate: '-9deg' }] },
  '55%': { transform: [{ translateX: '-14%' }, { translateY: '7%' }, { rotate: '-5deg' }] },
  '82%': { transform: [{ translateX: '2%' }, { translateY: 0 }, { rotate: '4deg' }] }
})
const steam = css.keyframes({
  '0%, 100%': { opacity: 1, transform: [{ translateY: 0 }, { translateX: 0 }] },
  '48%': { opacity: 0, transform: [{ translateY: '-10%' }, { translateX: 5 }] },
  '51%': { opacity: 0, transform: [{ translateY: '4%' }, { translateX: -3 }] }
})
const sparkle = css.keyframes({
  '0%, 100%': { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '38%': { opacity: 0.1, transform: [{ scale: 0.45 }, { rotate: '-25deg' }] },
  '65%': { opacity: 1, transform: [{ scale: 1.15 }, { rotate: '8deg' }] }
})
const stamp = css.keyframes({
  '0%, 100%': { transform: [{ scale: 1 }, { rotate: '0deg' }] },
  '28%': { transform: [{ scale: 0.8 }, { rotate: '-11deg' }] },
  '53%': { transform: [{ scale: 1.14 }, { rotate: '5deg' }] },
  '75%': { transform: [{ scale: 0.97 }, { rotate: '-2deg' }] }
})
const coin = css.keyframes({
  '0%, 100%': { transform: [{ scaleX: 1 }, { translateY: 0 }, { rotate: '0deg' }] },
  '33%': { transform: [{ scaleX: 0.8 }, { translateY: '-7%' }, { rotate: '-12deg' }] },
  '60%': { transform: [{ scaleX: 1.05 }, { translateY: '1%' }, { rotate: '6deg' }] }
})

const gold = 'url(#gold)',
  ink = 'url(#ink)',
  paper = 'url(#paper)',
  honey = 'url(#honey)'
const rim = { stroke: '#74430a', strokeOpacity: 0.18, strokeWidth: 1 }
const shine = { stroke: '#fff', strokeOpacity: 0.7, strokeWidth: 2, fill: 'none' }
const finish = {
  gold: ['#ffec94', '#ffbd18', '#ed8500'],
  honey: ['#ffbd12', '#e28500', '#a65000'],
  ink: ['#595960', '#303035', '#17171a'],
  paper: ['#ffffff', '#fffaf0', '#ded5c6']
}
type Motion = ReturnType<typeof css.keyframes>
function Layer({
  children,
  motion,
  delay = 0,
  origin = '50% 50%'
}: {
  children: ReactNode
  motion?: Motion
  delay?: number
  origin?: string
}) {
  return (
    <Animated.View
      style={[
        StyleSheet.absoluteFill,
        motion && {
          transformOrigin: origin,
          animationName: motion,
          animationDuration: motion === stamp ? 1300 : motion === sparkle ? 2050 : 2900,
          animationDelay: delay,
          animationTimingFunction: 'ease-in-out'
        }
      ]}
    >
      <Svg width="100%" height="100%" viewBox="0 0 220 154">
        <Defs>
          {Object.entries(finish).map(([id, colors]) => (
            <LinearGradient key={id} id={id} x1="20%" y1="0%" x2="70%" y2="100%">
              {colors.map((color, i) => (
                <Stop key={color} offset={i / 2} stopColor={color} />
              ))}
            </LinearGradient>
          ))}
        </Defs>
        <G strokeLinecap="round" strokeLinejoin="round" fill="#2d2d31">
          {children}
        </G>
      </Svg>
    </Animated.View>
  )
}

function Ground() {
  const night = useColors() === dark
  return (
    <Layer>
      <Defs>
        <RadialGradient id="halo">
          <Stop stopColor="#ffba19" stopOpacity={night ? 0.27 : 0.35} />
          <Stop offset="1" stopColor="#ffb209" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="shadow">
          <Stop stopColor={night ? '#000' : '#72440f'} stopOpacity={night ? 0.92 : 0.34} />
          <Stop offset="1" stopColor={night ? '#000' : '#72440f'} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse cx={110} cy={76} rx={110} ry={76} fill="url(#halo)" />
      <Ellipse cx={110} cy={135} rx={76} ry={11} fill="url(#shadow)" />
      <Path
        d="M37 106Q11 86 41 59M176 100q31-13 12-39"
        fill="none"
        stroke="#e6a433"
        strokeWidth={1.6}
        strokeDasharray="2 6"
        opacity={0.55}
      />
      <Circle cx={39} cy={105} r={3.5} fill={gold} />
      <Circle cx={181} cy={80} r={2.2} fill="#ffb000" />
      <Circle cx={53} cy={26} r={2.5} fill="#f3a500" />
    </Layer>
  )
}

function Spark({ x, y, r, delay, still }: { x: number; y: number; r: number; delay: number; still: boolean }) {
  return (
    <Layer motion={still ? undefined : sparkle} delay={delay} origin={x < 110 ? '18% 30%' : '82% 24%'}>
      <G translateX={x} translateY={y} scale={r / 10}>
        <Path d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12Z" fill={gold} />
        <Path d="M0-6L1 0 0 5-1 0Z" fill="#fff5c3" />
      </G>
    </Layer>
  )
}

type Seal = 'plus' | 'check' | 'heart' | 'pause' | 'return'
function Badge({ kind, still }: { kind: Seal; still: boolean }) {
  const symbol = {
    plus: 'M-8 0h16M0-8V8',
    check: 'M-9 0l6 6L9-6',
    heart: 'M0 9L-8 1C-14-6-5-12 0-5C5-12 14-6 8 1Z',
    pause: 'M-4-6V6M4-6V6',
    return: 'M-3 -8l-6 6 6 6M-8 -2h11q7 0 7 8v2'
  }[kind]
  return (
    <Layer motion={still ? undefined : stamp} origin="71% 71%" delay={1350}>
      <G translateX={157} translateY={110}>
        <Circle cy={4} r={23} opacity={0.22} fill="#412800" />
        <Circle cy={2} r={22} fill="#a86700" />
        <Circle r={22} fill={kind === 'check' ? '#21ad6a' : gold} stroke="#fff9e6" strokeWidth={2.5} />
        <Path d="M-15-6q4-11 17-11" {...shine} strokeOpacity={0.55} />
        <Path
          d={symbol}
          stroke={kind === 'check' ? 'white' : '#302515'}
          strokeWidth={kind === 'pause' ? 5 : 3.5}
          fill={kind === 'heart' ? '#302515' : 'none'}
        />
      </G>
    </Layer>
  )
}

function Slip() {
  return (
    <>
      <Path d="M76 93V22l7 4 7-4 7 4 7-4 7 4 7-4 7 4 7-4 7 4 7-4v71Z" fill={paper} {...rim} />
      <Path d="M87 38h20" stroke="#2d2d31" strokeWidth={5} />
      <Path d="M87 51h23m16 0h9M87 60h18m21 0h9M87 69h28m11 0h9" stroke="#948879" strokeWidth={3} opacity={0.65} />
      <Path d="M127 38l3 3 6-7" stroke="#d08200" strokeWidth={3} fill="none" />
    </>
  )
}

// Scale in SVG coordinates. Scaling the entire native layer can displace the
// bars on Android when the display density or illustration width changes.
const Bar = Animated.createAnimatedComponent(Rect)
function ReportBar({ height, index, still }: { height: number; index: number; still: boolean }) {
  const progress = useSharedValue(1)
  useEffect(() => {
    if (still) {
      progress.value = 1
      return
    }
    progress.value = withDelay(
      index * 150,
      withSequence(
        withTiming(0.35, { duration: 430 }),
        withTiming(1.05, { duration: 640 }),
        withTiming(1, { duration: 230 })
      )
    )
    return () => cancelAnimation(progress)
  }, [progress, index, still])
  const props = useAnimatedProps(() => {
    const h = height * progress.value
    return { y: 104 - h, height: h }
  })
  return (
    <Bar
      x={68 + 22 * index}
      y={104 - height}
      width={16}
      height={height}
      rx={5}
      fill={index === 3 ? gold : paper}
      opacity={index === 3 ? 1 : 0.44 + index * 0.18}
      animatedProps={props}
    />
  )
}

function Drawing({ scene, still }: { scene: Scene; still: boolean }) {
  const move = (motion: Motion) => (still ? undefined : motion)
  switch (scene) {
    case 'basket':
      return (
        <>
          <Layer motion={move(lift)}>
            <G rotation={-7} origin="110,85">
              <Path d="M73 56l10-10h68l9 12 7 55-16 13-84-5Z" fill={honey} />
              <Path d="M92 57V46a21 21 0 0 1 42 0v11" stroke="#a5620c" strokeWidth={5} fill="none" />
              <Path d="M75 53l12-5h61l9 7-14 3Z" fill="#74390c" />
              <Path d="M141 58l16-3 10 58-15 13Z" fill={honey} />
              <Path d="M153 61l4 47-8 14m8-14 8 6" stroke="#ad5800" strokeWidth={1.6} fill="none" />
              <Path
                d="M65 55Q65 52 69 52H140Q145 52 145 57L151 122Q151 127 146 127H63Q57 127 58 121Z"
                fill={gold}
                {...rim}
              />
              <Path d="M68 56h73M63 115l4-52" {...shine} strokeOpacity={0.52} />
              <Circle cx={83} cy={66} r={5} fill="#c77400" />
              <Circle cx={125} cy={66} r={5} fill="#c77400" />
              <Path d="M83 66V51a21 21 0 0 1 42 0v15" stroke="#302820" strokeWidth={6} fill="none" />
              <Path d="M82 52q0-17 16-22" stroke="#938475" strokeWidth={1.5} fill="none" />
              <Path d="M85 82q0-4 4-4h30q4 0 4 4v30l-6-3-7 4-6-4-6 4-7-4-6 3Z" fill={ink} />
              <Path d="M96 94l6 6 11-12" fill="none" stroke="#ffbf27" strokeWidth={4} />
            </G>
          </Layer>
          <Badge kind="plus" still={still} />
        </>
      )
    case 'held':
      return (
        <>
          {[-1, 0, 1].map(i => (
            <Layer key={i} motion={move(steam)} delay={(i + 1) * 360}>
              <Path
                d={i === 0 ? 'M105 40c-14-12 12-17 0-30' : 'M' + (105 + i * 17) + ' 43c-12-10 10-13 0-22'}
                fill="none"
                stroke="#f4ab29"
                strokeWidth={3.5}
                opacity={0.84}
              />
            </Layer>
          ))}
          <Layer>
            <Ellipse cx={108} cy={126} rx={67} ry={10} fill={honey} />
            <Ellipse cx={108} cy={122} rx={70} ry={11} fill={gold} />
            <Ellipse cx={106} cy={121} rx={51} ry={8} fill="#914300" opacity={0.45} />
            <Path d="M147 73c37-16 34 31-8 30" stroke="#a25e01" strokeWidth={12} fill="none" />
            <Path d="M148 70c37-13 32 30-7 30" stroke="#ffbf22" strokeWidth={9} fill="none" />
            <Path d="M58 62v9q3 52 47 52t47-52v-9Z" fill={ink} stroke="#847560" strokeWidth={1} />
            <Ellipse cx={105} cy={62} rx={47} ry={16} fill={gold} />
            <Ellipse cx={105} cy={62} rx={42} ry={13} fill="#68310f" />
            <Ellipse cx={105} cy={64} rx={40} ry={10.5} fill="#c87d39" />
            <Path d="M105 72Q68 63 87 58q10-2 18 3 8-5 18-3 19 5-18 14Z" fill="#ffefcb" />
            <Path d="M92 62q13 8 26 0-13 12-26 0" fill="#c87d39" />
            <Path d="M67 79q2 16 11 23" {...shine} strokeWidth={4} strokeOpacity={0.42} />
            <Path d="M105 85q1 10 11 12-10 1-11 12-2-10-11-12 10-2 11-12" fill={gold} />
          </Layer>
          <Badge kind="pause" still={still} />
        </>
      )
    case 'receipts':
    case 'requests':
      return (
        <>
          <Layer>
            <Rect x={51} y={57} width={118} height={67} rx={18} fill={ink} />
            <Rect x={63} y={66} width={94} height={14} rx={7} fill="#0c0c0e" />
          </Layer>
          <Layer motion={move(feed)}>
            <Slip />
          </Layer>
          <Layer>
            <Rect x={51} y={81} width={118} height={50} rx={14} fill={honey} />
            <Rect x={51} y={78} width={118} height={47} rx={14} fill={gold} {...rim} />
            <Path d="M57 86q3-5 10-5h85" {...shine} />
            <Rect x={65} y={90} width={28} height={10} rx={5} fill={ink} />
            <Circle cx={72} cy={95} r={2.5} fill="#52eb98" />
            <Circle cx={82} cy={95} r={2.5} fill="#ffcd55" />
            <Path d="M145 91h9m-9 5h9" stroke="#985000" strokeWidth={2.5} />
            <Rect x={65} y={108} width={90} height={9} rx={4.5} fill={ink} />
            <Path d="M75 112h70" stroke="#090807" strokeWidth={3} />
          </Layer>
          {scene === 'requests' && <Badge kind="return" still={still} />}
        </>
      )
    case 'bsv':
      return (
        <>
          <Layer>
            <G rotation={10} origin="130,92">
              <Rect x={84} y={51} width={90} height={72} rx={14} fill={ink} stroke="#746556" strokeWidth={1} />
              <Path d="M92 68h74" stroke="#111115" strokeWidth={9} />
              <Path d="M144 105h18m-10 6h10" stroke="#f8eaca" strokeWidth={3} opacity={0.75} />
            </G>
          </Layer>
          <Layer motion={move(coin)}>
            <G rotation={-13} origin="98,77">
              <Ellipse cx={103} cy={78} rx={45} ry={54} fill={honey} />
              {[44, 54, 64, 74, 84, 94, 104, 114].map(y => (
                <Path key={y} d={'M' + (141 - (y - 78) ** 2 / 103) + ' ' + y + 'h5'} stroke="#a96204" strokeWidth={2} />
              ))}
              <Ellipse cx={95} cy={77} rx={45} ry={54} fill={gold} stroke="#ffdc67" strokeWidth={2} />
              <Ellipse cx={95} cy={77} rx={38} ry={46} fill={honey} stroke="#ffdf61" strokeWidth={2} />
              <Ellipse cx={96} cy={79} rx={36} ry={43} fill={gold} />
              <Path d="M64 63q7-24 26-26" {...shine} strokeWidth={3} />
              <Path
                d="M78 56h20c19 0 19 21 0 21H86m12 0c22 0 22 22 0 22H78m8-43v43m5-51v8m10-8v8M91 99v8m10-8v8"
                fill="none"
                stroke="#392b1b"
                strokeWidth={6}
              />
            </G>
          </Layer>
        </>
      )
    case 'stock':
    case 'stockOk':
      return (
        <>
          <Layer motion={move(lift)}>
            <Path d="M55 51l54-26 56 26v54l-56 26-54-26Z" fill={honey} {...rim} />
            <Path d="M55 51l54 24v56l-54-26Z" fill={gold} />
            <Path d="M55 51l54 24 56-24-56-26Z" fill={paper} {...rim} />
            <Path d="M109 77v50M59 55l46 21" {...shine} strokeOpacity={0.56} />
            <Path d="M73 42l56 24 18-8-56-25Z" fill={ink} />
            <Path d="M129 66l18-8v27l-5-1-5 5-4-1-4 5Z" fill="#26262a" />
            <Path d="M65 76l30 13v19L65 95Z" fill={paper} />
            {[0, 4, 8, 11, 15, 20].map((x, i) => (
              <Path
                key={x}
                d={'M' + (70 + x) + ' ' + (83 + x * 0.43) + 'v9'}
                stroke="#2d2d31"
                strokeWidth={i % 2 === 0 ? 2.2 : 1}
              />
            ))}
          </Layer>
          <Badge kind={scene === 'stockOk' ? 'check' : 'plus'} still={still} />
        </>
      )
    case 'search':
      return (
        <>
          <Layer>
            <G rotation={-9} origin="104,80">
              <Rect x={46} y={33} width={115} height={92} rx={15} fill="#b9a98b" />
              <Rect x={46} y={30} width={115} height={91} rx={15} fill={paper} {...rim} />
              <Path d="M46 48q0-18 17-18h81q17 0 17 18v6H46Z" fill={ink} />
              {[59, 69, 79].map(x => (
                <Circle key={x} cx={x} cy={42} r={2.8} fill={gold} />
              ))}
              {[69, 87, 105].map((y, i) => (
                <G key={y}>
                  <Rect x={59} y={y - 5} width={10} height={10} rx={3} fill={i === 1 ? gold : ink} />
                  <Path d={'M79 ' + y + 'h' + (58 - 9 * i)} stroke="#bdb3a3" strokeWidth={5} />
                </G>
              ))}
            </G>
          </Layer>
          <Layer motion={move(sweep)}>
            <Path d="M150 97l22 24" stroke="#19191d" strokeWidth={16} />
            <Path d="M153 99l19 20" stroke={gold} strokeWidth={14} />
            <Path d="M156 99l16 16" {...shine} strokeOpacity={0.44} />
            <Circle cx={132} cy={78} r={34} fill="#362400" opacity={0.2} />
            <Circle cx={132} cy={74} r={34} fill={ink} stroke="#8c8069" strokeWidth={1} />
            <Circle cx={132} cy={74} r={27} fill={paper} stroke="#ffbd27" strokeWidth={3} />
            <Path d="M110 76q4-22 23-22" stroke="white" fill="none" strokeWidth={5} />
            <Path d="M124 74h16" stroke="#6b5b40" strokeWidth={4} />
          </Layer>
        </>
      )
    case 'team':
      return (
        <>
          <Layer>
            <G rotation={13} origin="122,76">
              <Rect x={71} y={32} width={103} height={74} rx={13} fill={ink} stroke="#766752" strokeWidth={1} />
              <Path d="M84 48h76" stroke="#ffcf4b" strokeWidth={6} />
            </G>
          </Layer>
          <Layer motion={move(lift)}>
            <G rotation={-9} origin="102,82">
              <Rect x={46} y={50} width={108} height={75} rx={14} fill={honey} />
              <Rect x={46} y={47} width={108} height={74} rx={14} fill={gold} {...rim} />
              <Circle cx={74} cy={81} r={11} fill={ink} />
              <Path d="M55 108q3-15 19-15t19 15Z" fill={ink} />
              <Path d="M102 80h37m-37 12h24" stroke="#673606" strokeWidth={5} opacity={0.75} />
              <Path d="M87 59h26" stroke="#733f00" strokeWidth={6} />
              <Rect x={94} y={27} width={12} height={33} rx={5} fill={paper} {...rim} />
              <Circle cx={100} cy={36} r={3.5} fill={ink} />
            </G>
          </Layer>
          <Badge kind="plus" still={still} />
        </>
      )
    case 'reward':
      return (
        <>
          <Layer>
            <Rect x={61} y={68} width={98} height={61} rx={11} fill={ink} stroke="#80735c" strokeWidth={1} />
            <Path d="M101 69h18v60h-18Z" fill={gold} />
            <Path d="M62 69h96v16H62Z" fill="#130900" opacity={0.24} />
            <Path d="M67 93v22" {...shine} strokeOpacity={0.24} />
          </Layer>
          <Layer motion={move(open)} origin="50% 40%">
            <Path
              d="M110 53C64 55 74 15 96 30q12 9 14 23C156 55 146 15 124 30q-12 9-14 23Z"
              fill="none"
              stroke="#e18900"
              strokeWidth={9}
            />
            <Path d="M82 42q-3-15 12-10m29 2q10-9 16-2" {...shine} strokeWidth={3} />
            <Rect x={54} y={51} width={112} height={26} rx={7} fill={gold} {...rim} />
            <Path d="M61 55h96" {...shine} />
            <Rect x={98} y={51} width={24} height={26} fill={honey} />
            <Rect x={103} y={48} width={14} height={29} rx={4} fill={gold} />
          </Layer>
          <Badge kind="heart" still={still} />
        </>
      )
    case 'report':
      return (
        <>
          <Layer>
            <Rect x={46} y={32} width={128} height={96} rx={18} fill="#a8967f" />
            <Rect x={46} y={28} width={128} height={96} rx={18} fill={paper} {...rim} />
            <Rect x={53} y={35} width={114} height={82} rx={13} fill={ink} />
            <Path d="M64 104h92M64 87h92M64 70h92" stroke="#fff" opacity={0.15} strokeWidth={1.5} />
            <Path d="M67 49h22" stroke="#fff" opacity={0.75} strokeWidth={4} />
            <Circle cx={154} cy={48} r={3.5} fill="#49d994" />
            {[21, 40, 30, 51].map((h, i) => (
              <ReportBar key={h} height={h} index={i} still={still} />
            ))}
          </Layer>
        </>
      )
  }
}

export function EmptyArt({ scene, compact }: { scene: Scene; compact?: boolean }) {
  const still = useReducedMotion(true)
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: compact ? 120 : 220,
        maxWidth: compact ? '32%' : '100%',
        aspectRatio: 220 / 154,
        alignSelf: 'center'
      }}
    >
      <Ground />
      <Drawing key={scene} scene={scene} still={still} />
      <Spark x={36} y={42} r={9} delay={240} still={still} />
      <Spark x={179} y={33} r={8} delay={660} still={still} />
    </View>
  )
}
