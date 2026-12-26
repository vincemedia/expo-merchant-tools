// Before a payment: the key behind a handle is not the one the payer saved.
// Modelled on RemoveWalletSheet and the notice in HandleSheet. It tells the
// payer to confirm the change with the person first, and offers (in this
// order) Cancel payment, Pay <name> at their new handle when the saved key
// holds one, and Use the new key. Cancel changes nothing, so the warning shows
// again on the next attempt (src/contacts/keyCheck.ts has the rules).
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { AlertTriangle } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'
import { GlassButton } from '../ui/GlassButton'
import { getHandleRegistryConfig, useWallet } from '@bsv/expo-wallet-toolbox'
import { handleLabel, ownDomains } from './handles'
import { column } from '../ui/layout'
import { useAppT } from '../i18n'

export function KeyChangedSheet({
  open,
  name,
  handle,
  ownersHandle,
  hasContact,
  busy = false,
  onCancel,
  onPayOwner,
  onUseNewKey
}: {
  open: boolean
  /** who is being paid */
  name: string
  /** the handle that now resolves to another key */
  handle: string
  /** the handle the saved key holds now (form A), or null (form B) */
  ownersHandle: string | null
  /** a saved contact: the new key also replaces their row */
  hasContact: boolean
  busy?: boolean
  onCancel: () => void
  onPayOwner: () => void
  onUseNewKey: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const { selectedNetwork } = useWallet()
  const own = ownDomains(getHandleRegistryConfig(selectedNetwork)?.domain)
  const first = name.split(' ')[0]
  const owners = ownersHandle ? handleLabel(ownersHandle, own) : null
  return (
    <BottomSheet
      open={open}
      onOpenChange={o => !o && !busy && onCancel()}
      title={t('activity.keyChanged.title', { name: first })}
    >
      <View style={styles.body}>
        <View style={[styles.emblem, { backgroundColor: palette.destructive + '1f' }]}>
          <AlertTriangle size={24} color={palette.destructive} />
        </View>
        {owners && (
          <BalancedText style={[font(600), styles.small, styles.center, { color: palette.foreground }]}>
            {t('activity.keyChanged.goesBy', { name, owner: owners })}
          </BalancedText>
        )}
        <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
          {t(hasContact ? 'activity.keyChanged.bodySaved' : 'activity.keyChanged.bodySeen', {
            handle: handleLabel(handle, own),
            name: first
          })}
        </BalancedText>
        <View style={styles.actions}>
          <GlassButton label={t('activity.keyChanged.cancel')} onPress={onCancel} disabled={busy} />
          {owners && (
            <GlassButton
              variant="outline"
              label={t('activity.keyChanged.payOwner', { name: first, owner: owners })}
              onPress={onPayOwner}
              disabled={busy}
            />
          )}
          <GlassButton
            variant="outline"
            label={t(hasContact ? 'activity.keyChanged.useAndUpdate' : 'activity.keyChanged.use')}
            onPress={onUseNewKey}
            disabled={busy}
          />
        </View>
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', gap: 12, paddingTop: 4 },
  emblem: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 14, lineHeight: 20 },
  center: { alignSelf: 'stretch', textAlign: 'center' },
  actions: { alignSelf: 'stretch', gap: 8, marginTop: 4, ...column }
})
