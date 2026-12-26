// Home's card for a paid handle that needs attention: its subscription is
// ending or has a payment problem (the handle, the date it is released, and
// the store's subscription page), or it is paid for but this wallet holds no
// handle for it (a store can collect a late payment after the release).
import React from 'react'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { AlertTriangle } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { GlassButton } from '../ui/GlassButton'
import { MANAGE_URL, STORE_NAME } from './store'
import { dayOf, type HandlePhase, type HandleStatus } from './status'
import { useAppT } from '../i18n'

export function LapseCard({
  status,
  phase,
  onClaimAgain
}: {
  status: HandleStatus | null
  phase: HandlePhase | null
  /** buy the lapsed handle back (the subscription already pays for it) */
  onClaimAgain: (handle: string) => void
}) {
  const palette = usePalette()
  const t = useAppT()
  if (!status || !phase || !(phase === 'ending' || phase === 'payment-problem' || phase === 'paid-no-handle'))
    return null
  const handle = status.handle ?? status.lapsed?.handle ?? ''
  const date = status.subscription ? dayOf(status.subscription.releaseAt) : ''

  let title: string
  let body: string
  let action: { label: string; press: () => void }
  if (phase === 'paid-no-handle') {
    const old = status.lapsed?.handle
    title = t('home.handles.lapseCard.noHandle.title')
    body = old
      ? t('home.handles.lapseCard.noHandle.bodyOld', { old, store: STORE_NAME })
      : t('home.handles.lapseCard.noHandle.bodyNone', { store: STORE_NAME })
    action = old
      ? { label: t('home.handles.lapseCard.noHandle.claimAgain', { old }), press: () => onClaimAgain(old) }
      : { label: t('home.handles.lapseCard.noHandle.manage'), press: () => void Linking.openURL(MANAGE_URL) }
  } else if (phase === 'payment-problem') {
    const fallback = status.fallback
    title = t('home.handles.lapseCard.problem.title', { handle })
    body = date
      ? fallback
        ? t('home.handles.lapseCard.problem.bodyDateFallback', { store: STORE_NAME, date, fallback })
        : t('home.handles.lapseCard.problem.bodyDate', { store: STORE_NAME, date })
      : fallback
        ? t('home.handles.lapseCard.problem.bodyFallback', { store: STORE_NAME, fallback })
        : t('home.handles.lapseCard.problem.body', { store: STORE_NAME })
    action = { label: t('home.handles.lapseCard.problem.action'), press: () => void Linking.openURL(MANAGE_URL) }
  } else {
    title = date
      ? t('home.handles.lapseCard.ending.titleDate', { handle, date })
      : t('home.handles.lapseCard.ending.titleSoon', { handle })
    body = status.fallback
      ? t('home.handles.lapseCard.ending.bodyFallback', { store: STORE_NAME, fallback: status.fallback })
      : t('home.handles.lapseCard.ending.body', { store: STORE_NAME })
    action = { label: t('home.handles.lapseCard.ending.action'), press: () => void Linking.openURL(MANAGE_URL) }
  }

  return (
    <View testID="lapse-card" style={[styles.card, { backgroundColor: palette.secondary }]}>
      <View style={styles.head}>
        <AlertTriangle size={18} color={palette.foreground} />
        <Text accessibilityRole="header" style={[font(700), styles.title, { color: palette.foreground }]}>
          {title}
        </Text>
      </View>
      <Text style={[font(400), styles.body, { color: palette.mutedForeground }]}>{body}</Text>
      <GlassButton size="sm" variant="outline" label={action.label} onPress={action.press} />
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 10, borderRadius: radii.xl, padding: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontSize: 15, lineHeight: 21 },
  body: { fontSize: 14, lineHeight: 20 }
})
