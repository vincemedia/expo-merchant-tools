// A scan's result in words, with its buttons: "Scan again" when a place could not be checked, the address to look
// up in a block explorer and the transaction-ID field when an address was too busy to read, and the vaults set
// apart when more than one fits (each with a button the screen decides what to do with).
import React, { useState } from 'react'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { CircleAlert } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { BalancedText } from '../ui/BalancedText'
import { GlassButton } from '../ui/GlassButton'
import { TextInput } from '../ui/TextInput'
import { useAppT } from '../i18n'
import { RESTORE_COPY } from './restoreCopy'
import { SCAN_COPY, type GroupView, type ScanView } from './scanView'
import { TXID_COPY, explorerUrl } from './txidInput'

export function ScanResultView({
  view,
  scanning,
  onScanAgain,
  onRestoreTxids,
  onRestoreWithKey,
  txidError,
  groupAction
}: {
  view: ScanView
  scanning: boolean
  onScanAgain: () => void
  /** Given when the screen can restore from transaction IDs. Shown only when an address was unknown. */
  onRestoreTxids?: (text: string) => void
  /** Given when the screen can open the key restore. Shown for a vault that needs a key, a conflict, and an address too busy to read when this screen has no transaction-ID field of its own. */
  onRestoreWithKey?: () => void
  txidError?: string | null
  /** A button on each set-apart vault, e.g. "Use this one" (the tapped restore). */
  groupAction?: { label: string; onPress: (group: GroupView) => void }
}) {
  const palette = usePalette()
  const t = useAppT()
  const [txids, setTxids] = useState('')
  return (
    <View style={styles.wrap} testID="scan-result">
      <View style={[styles.card, { backgroundColor: palette.secondary }]}>
        <Text style={[font(600), styles.title, { color: palette.foreground }]}>{view.title}</Text>
        <BalancedText style={[font(400), styles.body, { color: palette.mutedForeground }]}>{view.body}</BalancedText>
        {view.incompleteLine && (
          <View style={styles.warnRow}>
            <CircleAlert size={16} color={palette.warning} />
            <Text style={[font(500), styles.small, styles.shrink, { color: palette.warning }]}>{view.incompleteLine}</Text>
          </View>
        )}
        {view.notes.map(n => (
          <Text key={n} style={[font(400), styles.small, { color: palette.mutedForeground }]}>
            {n}
          </Text>
        ))}
      </View>

      {view.groupsHeading && (
        <Text style={[font(600), styles.small, { color: palette.foreground }]}>{view.groupsHeading}</Text>
      )}
      {view.groups.map(g => (
        <View key={g.id} style={[styles.card, { backgroundColor: palette.secondary }]}>
          <Text style={[font(600), styles.small, { color: palette.foreground }]}>{g.amount}</Text>
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
            {t('vault.scan.groupDeposits', { count: g.deposits, created: g.created })}
          </Text>
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
            {t('vault.scan.groupKeys', { names: g.keyNames.join(', ') })}
          </Text>
          {groupAction && (
            <GlassButton variant="outline" label={groupAction.label} onPress={() => groupAction.onPress(g)} />
          )}
        </View>
      ))}

      {onRestoreWithKey &&
        (view.kind === 'needs-key' || view.kind === 'conflict' || (view.offerTxidRestore && !onRestoreTxids)) && (
          <GlassButton size="lg" label={RESTORE_COPY.withKey} onPress={onRestoreWithKey} />
        )}

      {view.canScanAgain && (
        <GlassButton variant="outline" label={SCAN_COPY.again} loading={scanning} onPress={onScanAgain} />
      )}

      {view.offerTxidRestore && onRestoreTxids && (
        <View style={[styles.card, { backgroundColor: palette.secondary }]}>
          <Text style={[font(600), styles.small, { color: palette.foreground }]}>{TXID_COPY.title}</Text>
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{TXID_COPY.body}</Text>
          {view.markerAddresses.map(a => {
            const url = explorerUrl(a)
            return (
              <Text
                key={a}
                selectable
                accessibilityRole={url ? 'link' : undefined}
                onPress={url ? () => void Linking.openURL(url) : undefined}
                style={[font(500), styles.small, { color: palette.foreground }]}
              >
                {a}
              </Text>
            )
          })}
          <TextInput
            value={txids}
            onChangeText={setTxids}
            placeholder={TXID_COPY.placeholder}
            placeholderTextColor={palette.mutedForeground}
            accessibilityLabel={TXID_COPY.label}
            autoCapitalize="none"
            autoCorrect={false}
            multiline
            style={[font(400), styles.input, { color: palette.foreground, backgroundColor: palette.background }]}
          />
          {txidError && <Text style={[font(500), styles.small, { color: palette.destructive }]}>{txidError}</Text>}
          <GlassButton
            variant="outline"
            label={TXID_COPY.button}
            loading={scanning}
            onPress={() => onRestoreTxids(txids)}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  card: { borderRadius: 16, padding: 14, gap: 8 },
  title: { fontSize: 16, lineHeight: 22 },
  body: { fontSize: 14, lineHeight: 20 },
  small: { fontSize: 13, lineHeight: 18 },
  shrink: { flexShrink: 1 },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 13, minHeight: 72 }
})
