import React from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg'
import { Box } from '../ui'
import { finishName, loyaltyColors, metalV1 } from './finish'

export function MetalCard({ name, children, compact }: { name: string; children: React.ReactNode; compact?: boolean }) {
  const id = 'metal' + React.useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <Box
      style={{
        overflow: 'hidden',
        backgroundColor: loyaltyColors[finishName(name)],
        borderWidth: 1,
        borderColor: '#ffffff27',
        padding: 0
      }}
    >
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg height="100%" width="100%" accessible={false}>
          <Defs>
            <LinearGradient id={id} x1="0%" y1="0%" x2="100%" y2="35%">
              {metalV1.map(([offset, opacity]) => (
                <Stop key={offset} offset={offset} stopColor="#fff" stopOpacity={opacity} />
              ))}
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={'url(#' + id + ')'} />
        </Svg>
      </View>
      <View style={{ padding: compact ? 16 : 22, gap: compact ? 6 : 16 }}>{children}</View>
    </Box>
  )
}
