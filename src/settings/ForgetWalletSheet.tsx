// Settings → Forget wallet (the prototype's components/forget-wallets-sheet.tsx,
// its "Are you sure?" step): what forgetting costs, a warning when the wallet
// isn't backed up, a last check, then the shared core's logout, which erases
// every wallet on this phone (they share one recovery phrase) and returns to
// Welcome. So there's no choosing which, and with several it says all.
import React, { useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { AlertTriangle, Check, KeyRound, type LucideIcon } from 'lucide-react-native'
import { liveProfiles, useProfiles, useWallet } from '@bsv/expo-wallet-toolbox'
import { showToast } from '../ui/Toast'
import { font, radii, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'
import { setPref } from '../state/prefs'
import { clearForgetPending, clearWalletPrefs, markForgetPending } from './forgetWallet'
import { useAppT } from '../i18n'

// each id is a key under `prefs.forget.points`
const POINTS: { Icon: LucideIcon; id: string }[] = [
  { Icon: Check, id: 'safe' },
  { Icon: KeyRound, id: 'phrase' },
  { Icon: AlertTriangle, id: 'startOver' }
]

export function ForgetWalletSheet({
  open,
  onOpenChange,
  backedUp,
  onBackUp
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  backedUp: boolean
  onBackUp: () => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const { logout } = useWallet()
  const profiles = useProfiles()
  const count = liveProfiles(profiles).length
  const all = count > 1
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (open) setConfirmed(false)
  }, [open])

  const forget = async () => {
    setBusy(true)
    // On disk first: if the app dies before the core erases the phrase (its
    // last step), the next launch finishes the forget (src/settings/forgetWallet).
    await markForgetPending(profiles.profiles[0]?.identityKey).catch(() => {})
    // to Welcome from the start, as on a new phone, once the core lets go of the wallet
    clearWalletPrefs()
    const erased = await logout().catch(() => false)
    await clearForgetPending()
    setBusy(false)
    if (erased) {
      onOpenChange(false)
      showToast(all ? t('prefs.forget.toastAll') : t('prefs.forget.toastOne'), {
        type: 'success',
        description: all ? t('prefs.forget.toastAllBody') : t('prefs.forget.toastOneBody')
      })
    } else {
      setPref('onboarded', true)
      showToast(t('prefs.forget.failed'), { type: 'error' })
    }
  }

  return (
    <BottomSheet open={open} onOpenChange={o => !busy && onOpenChange(o)} title={t('prefs.forget.title')} fullScreen>
      <View style={styles.head}>
        <View style={[styles.emblem, { backgroundColor: palette.destructive + '1f' }]}>
          <AlertTriangle size={28} color={palette.destructive} />
        </View>
        <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
          {all ? t('prefs.forget.questionAll', { total: count }) : t('prefs.forget.questionOne')}
        </BalancedText>
      </View>

      <View style={styles.points}>
        {POINTS.map(({ Icon, id }) => (
          <View key={id} style={styles.point}>
            <View style={[styles.ring, { borderColor: palette.foreground + '33' }]}>
              <Icon size={14} color={palette.foreground} />
            </View>
            <View style={styles.flex}>
              <Text style={[font(600), styles.small, { color: palette.foreground }]}>
                {t(`prefs.forget.points.${id}.title`)}
              </Text>
              <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
                {t(`prefs.forget.points.${id}.body`)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {!backedUp && (
        <View
          style={[
            styles.warn,
            { backgroundColor: palette.warning + '1a', boxShadow: `0 0 0 1px ${palette.warning}40` }
          ]}
        >
          <AlertTriangle size={20} color={palette.warning} />
          <Text style={[font(400), styles.small, { color: palette.foreground }]}>
            <Text style={font(600)}>
              {t('prefs.forget.notBackedUp')}
              {'\n'}
            </Text>
            {t('prefs.forget.notBackedUpBody')}
          </Text>
          <Pressable
            onPress={onBackUp}
            accessibilityRole="button"
            style={[
              styles.backUp,
              { backgroundColor: palette.card, boxShadow: `0 1px 2px rgba(0,0,0,0.05), 0 0 0 1px ${palette.border}` }
            ]}
          >
            <Text style={[font(600), styles.small, { color: palette.foreground }]}>{t('prefs.forget.backUpNow')}</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.footer}>
        <Pressable
          onPress={() => setConfirmed(c => !c)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: confirmed }}
          style={[
            styles.check,
            { boxShadow: `0 0 0 1px ${palette.border}` },
            confirmed && { backgroundColor: palette.secondary + '99' }
          ]}
        >
          <View
            style={[
              styles.box,
              { borderColor: confirmed ? palette.ink : palette.foreground + '4d' },
              confirmed && { backgroundColor: palette.ink }
            ]}
          >
            {confirmed && <Check size={14} color={palette.inkForeground} strokeWidth={3} />}
          </View>
          <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>
            {all ? t('prefs.forget.confirmAll') : t('prefs.forget.confirmOne')}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => void forget()}
          disabled={!confirmed || busy}
          accessibilityRole="button"
          style={[styles.destructive, { backgroundColor: palette.destructive, opacity: confirmed ? 1 : 0.5 }]}
        >
          {busy ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={[font(600), styles.btnText]}>
              {all ? t('prefs.forget.buttonAll') : t('prefs.forget.buttonOne')}
            </Text>
          )}
        </Pressable>
        <Pressable onPress={() => onOpenChange(false)} accessibilityRole="button" style={styles.cancel}>
          <Text style={[font(600), styles.small, { color: palette.mutedForeground }]}>{t('common.cancel')}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: 12, paddingTop: 8 },
  emblem: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  h2: { fontSize: 20, lineHeight: 28, textAlign: 'center', letterSpacing: -0.5 },
  points: { gap: 12 },
  point: { flexDirection: 'row', gap: 12 },
  ring: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2
  },
  flex: { flex: 1 },
  small: { fontSize: 14, lineHeight: 20 },
  warn: { gap: 8, borderRadius: radii['2xl'], padding: 16 },
  backUp: {
    alignSelf: 'flex-start',
    minHeight: 36,
    borderRadius: 999,
    paddingHorizontal: 16,
    justifyContent: 'center'
  },
  footer: { marginTop: 'auto', gap: 8, paddingTop: 8 },
  check: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderRadius: radii['2xl'], padding: 12 },
  box: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  destructive: { minHeight: 48, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20 },
  cancel: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  btnText: { color: '#ffffff', fontSize: 16, lineHeight: 22, textAlign: 'center', flexShrink: 1 }
})
