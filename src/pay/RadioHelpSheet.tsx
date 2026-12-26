// Why a nearby payment isn't using one of its radios.
//
// The core puts up a one-line notice when a radio gives up — "Wi-Fi
// unavailable. The code still works." — and, with the `explainRadio` hook
// (toolbox 0.29.0 and newer), an (i) beside it. The line has to stay short because it sits under the pairing
// code on Receive; the reason why is here instead, where there is room for it.
//
// Two things this has to get right. The radios are optional fast paths, not
// the payment: every session is bootstrapped by the payee's own code and the
// code carries the whole payment by itself (the core's raceReceivers comment:
// "Never terminal. Every radio is an optional fast path"). And the Wi-Fi this
// talks about is the hop between the two phones, not the internet — a nearby
// payment needs no internet at all, so "Wi-Fi unavailable" must never be read
// as "you are offline".
//
// A denied Local Network permission is not one of these: the core recognises
// that case itself and offers Settings instead (looksLikeLocalNetworkDenial),
// so the (i) is not shown for it and this never has to cover it.
import React, { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Bluetooth, Wifi, type LucideIcon } from 'lucide-react-native'
import type { RadioKind } from '@bsv/expo-wallet-toolbox'
import { appT, useAppT } from '../i18n'
import { font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'

/** What a screen reader announces for the (i) on the notice. */
export const RADIO_HELP_LABEL = appT('radio.helpLabel')

const HELP = {
  wifi: { icon: Wifi, name: 'radio.wifi', reasons: ['radio.wifiReasons.off', 'radio.wifiReasons.denied', 'radio.wifiReasons.range'] },
  bluetooth: {
    icon: Bluetooth,
    name: 'radio.bluetooth',
    reasons: ['radio.bluetoothReasons.off', 'radio.bluetoothReasons.denied', 'radio.bluetoothReasons.busy']
  }
} satisfies Record<'wifi' | 'bluetooth', { icon: LucideIcon; name: string; reasons: string[] }>

const groupOf = (kind: RadioKind): 'wifi' | 'bluetooth' => (kind === 'ble' ? 'bluetooth' : 'wifi')

export function RadioHelpSheet({ kind, onClose }: { kind: RadioKind | null; onClose: () => void }) {
  const palette = usePalette()
  const t = useAppT()
  // the sheet slides out over half a second, so what it says has to outlive
  // the tap that closed it
  const [shown, setShown] = useState<'wifi' | 'bluetooth'>('wifi')
  useEffect(() => {
    if (kind) setShown(groupOf(kind))
  }, [kind])
  const help = HELP[shown]
  const Icon = help.icon

  return (
    <BottomSheet
      open={!!kind}
      onOpenChange={open => !open && onClose()}
      title={t('radio.title', { radio: t(help.name) })}
    >
      <View style={styles.lead}>
        <View style={[styles.mark, { borderColor: palette.foreground + '33' }]}>
          <Icon size={18} color={palette.foreground} />
        </View>
        <BalancedText style={[font(400), styles.body, { color: palette.mutedForeground }]}>{t('radio.lead')}</BalancedText>
      </View>

      <View style={styles.reasons}>
        <Text style={[font(600), styles.label, { color: palette.mutedForeground }]}>{t('radio.reasonsLabel')}</Text>
        {help.reasons.map(r => (
          <View key={r} style={styles.reason}>
            <View style={[styles.dot, { backgroundColor: palette.mutedForeground }]} />
            <Text style={[font(400), styles.body, styles.reasonText, { color: palette.foreground }]}>{t(r)}</Text>
          </View>
        ))}
      </View>

      {/* the part that decides whether any of the above matters */}
      <View style={[styles.outcome, { backgroundColor: palette.secondary }]}>
        <BalancedText style={[font(400), styles.body, { color: palette.foreground }]}>{t('radio.outcome')}</BalancedText>
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  lead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  mark: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  body: { fontSize: 14, lineHeight: 20, flexShrink: 1 },
  reasons: { gap: 8 },
  label: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  reason: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingLeft: 2 },
  dot: { width: 4, height: 4, borderRadius: 2, marginTop: 8 },
  reasonText: { flex: 1, minWidth: 0 },
  outcome: { borderRadius: 16, padding: 14 }
})
