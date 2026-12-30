import React from 'react'
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { Bitcoin } from 'lucide-react-native'
import type { Tender } from './store'

// Large, decorative counterparts to the small TenderMark used in receipts and lists.
export function TenderArt({ tender }: { tender: Tender }) {
  const id = 'tender' + React.useId().replace(/[^a-zA-Z0-9]/g, '')
  const fill = 'url(#' + id + ')'
  const [light, mid, deep] = {
    BSV: ['#ffec93', '#ffbc21', '#f09404'],
    Cash: ['#9deab5', '#55c68c', '#22a267'],
    Card: ['#b2a1ff', '#8667dd', '#5a3ea6']
  }[tender]
  return (
    <Svg width={64} height={52} viewBox="0 0 64 52" accessible={false} pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="20%" y1="0%" x2="75%" y2="100%">
          <Stop offset="0" stopColor={light} />
          <Stop offset={0.54} stopColor={mid} />
          <Stop offset="1" stopColor={deep} />
        </LinearGradient>
      </Defs>
      <Ellipse cx="32" cy="47" rx="21" ry="2.5" fill="#130f09" opacity={0.09} />
      {tender === 'BSV' ? (
        <G rotation={-10} origin="32,25">
          <Circle cx="32" cy="27" r="20.5" fill="#b76305" />
          <Circle cx="32" cy="24" r="20.5" fill={fill} stroke="#db8400" strokeWidth="1.2" />
          <Circle cx="32" cy="24" r="17" stroke="#fff1a7" strokeWidth="1.5" fill="none" />
          <Path d="M17 15Q29 0 45 12" stroke="#fff6c1" strokeWidth="2" fill="none" strokeLinecap="round" />
          <G x={19} y={11}>
            <Bitcoin size={26} color="#643504" strokeWidth={2.6} />
          </G>
        </G>
      ) : tender === 'Cash' ? (
        <G>
          <Rect x="7" y="13" width="50" height="30" rx="5" rotation={7} origin="32,28" fill="#136841" />
          <Rect x="7" y="11" width="50" height="30" rx="5" fill="#20875a" stroke="#bce9c7" />
          <G rotation={-10} origin="32,23">
            <Rect x="6" y="7" width="52" height="31" rx="5" fill={fill} stroke="#1b8754" strokeWidth="1.2" />
            <Path
              d="M16 11H48Q48 16 54 16V29Q48 29 48 34H16Q16 29 10 29V16Q16 16 16 11Z"
              fill="none"
              stroke="#daffdf"
              strokeWidth="1.4"
            />
            <Circle cx="32" cy="22.5" r="7.5" fill="#136844" />
            <Circle cx="32" cy="22.5" r="5" fill="#72dda3" />
            <Circle cx="18" cy="22.5" r="1.8" fill="#176741" />
            <Circle cx="46" cy="22.5" r="1.8" fill="#176741" />
          </G>
        </G>
      ) : (
        <G rotation={-9} origin="32,25">
          <Rect x="6" y="10" width="52" height="34" rx="6" fill="#422c80" />
          <Rect x="6" y="7.5" width="52" height="34" rx="6" fill={fill} stroke="#6344b6" />
          <Path d="M32 41.5L49 7.5H52Q58 7.5 58 13.5L44 41.5Z" fill="#fff" opacity={0.12} />
          <Rect x="13" y="16" width="11" height="9" rx="2" fill="#ffe090" />
          <Path d="M13 20.5H24M18.5 16V25" stroke="#b77c33" />
          <Path
            d="M44 19Q46 21 44 23M47 17Q51 21 47 25M50 15Q56 21 50 27"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinecap="round"
            fill="none"
          />
          <Path d="M14 33H21M26 33H33M38 33H45" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        </G>
      )}
    </Svg>
  )
}
