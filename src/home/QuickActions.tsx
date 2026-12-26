// Home's quick actions: flat squircle tiles in the CTA language, sharing the
// row (Pay, Get paid; Vault when it is on in this build).
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ArrowDownLeft, ArrowUpRight, Vault, type LucideIcon } from 'lucide-react-native'
import { CHROME_SCALE, font, useLargeText, usePalette } from '../theme'
import { PressFeedback } from '../ui/PressFeedback'
import { tourTarget } from '../tour/targets'

export interface QuickAction {
  key: string
  label: string
  icon: LucideIcon
  onPress: () => void
}

export const ACTION_ICONS = { pay: ArrowUpRight, receive: ArrowDownLeft, vault: Vault }

/**
 * `held` is a wallet that has never reached the network: it has no block
 * headers, so it cannot tell a real payment from an invented one and there is
 * nothing honest for these buttons to do yet (src/state/useChainReady.ts).
 * They stay drawn — the wallet is real and seeing it matters, especially a
 * minute after making it — but they do not answer.
 */
export function QuickActions({ actions, held = false }: { actions: QuickAction[]; held?: boolean }) {
  const palette = usePalette()
  // A label that is longer than its tile ("Bezahlt werden" in a row of three)
  // first shrinks a little to stay on one line. Past the chrome's cap the
  // person asked for big words, so shrinking would undo that: the label
  // wraps instead. Either way every tile is as tall as the tallest one, so
  // one long word does not make its tile a different shape from the others.
  const large = useLargeText()
  return (
    <View ref={tourTarget('actions')} collapsable={false} style={styles.row}>
      {actions.map(({ key, label, icon: Icon, onPress }) => (
        <View key={key} style={styles.cell}>
          <PressFeedback
            onPress={onPress}
            // PressFeedback already refuses the press, dims it and tells a
            // screen reader; nothing here needs to repeat any of that
            disabled={held}
            accessibilityLabel={label}
            testID={`home-action-${key}`}
            rippleColor={palette.foreground + '24'}
            style={[styles.tile, { backgroundColor: palette.secondary }]}
          >
            <Icon size={24} color={palette.foreground} />
            <Text
              maxFontSizeMultiplier={CHROME_SCALE}
              numberOfLines={large ? undefined : 1}
              adjustsFontSizeToFit={!large}
              minimumFontScale={0.75}
              style={[font(700), styles.label, { color: palette.foreground }]}
            >
              {label}
            </Text>
          </PressFeedback>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  // the row stretches its cells to the tallest, and each tile fills its cell
  row: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  cell: { flex: 1, minWidth: 0 },
  tile: { flexGrow: 1, borderRadius: 20, paddingTop: 16, paddingBottom: 10, paddingHorizontal: 6 },
  label: { fontSize: 15, lineHeight: 22, textAlign: 'center' }
})
