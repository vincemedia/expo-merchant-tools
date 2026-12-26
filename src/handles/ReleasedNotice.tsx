// Said once after a paid handle is released: what happened, the handle this
// wallet goes by now, how long only this wallet can buy the old one back, and
// a button to do so. Shown once per release (prefs.lapseSeen holds the
// releasedAt of each one read).
import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Info } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { GlassButton } from '../ui/GlassButton'
import { setPref, usePrefs } from '../state/prefs'
import { dayOf, type HandlePhase, type HandleStatus } from './status'
import { useAppT } from '../i18n'

/** How many read releases are remembered. */
const KEEP = 20

export function ReleasedNotice({
  status,
  phase,
  onBuyBack
}: {
  status: HandleStatus | null
  phase: HandlePhase | null
  /** starts the purchase of the released handle */
  onBuyBack: (handle: string) => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const prefs = usePrefs()
  const lapsed = status?.lapsed
  if (!status || !lapsed || phase !== 'released' || prefs.lapseSeen.includes(lapsed.releasedAt)) return null
  const until = dayOf(lapsed.heldUntil)
  const now = status.handle ?? status.fallback
  const seen = () => setPref('lapseSeen', [...prefs.lapseSeen, lapsed.releasedAt].slice(-KEEP))

  return (
    <View testID="released-notice" style={[styles.card, { backgroundColor: palette.secondary }]}>
      <View style={styles.head}>
        <Info size={18} color={palette.foreground} />
        <Text accessibilityRole="header" style={[font(700), styles.title, { color: palette.foreground }]}>
          {t('home.handles.released.title', { handle: lapsed.handle })}
        </Text>
      </View>
      <Text style={[font(400), styles.body, { color: palette.mutedForeground }]}>
        {now
          ? until
            ? t('home.handles.released.bodyNowUntil', { now, until, handle: lapsed.handle })
            : t('home.handles.released.bodyNow', { now, handle: lapsed.handle })
          : until
            ? t('home.handles.released.bodyUntil', { until, handle: lapsed.handle })
            : t('home.handles.released.body', { handle: lapsed.handle })}
      </Text>
      <GlassButton
        size="sm"
        label={t('home.handles.released.buyBack', { handle: lapsed.handle })}
        onPress={() => {
          seen()
          onBuyBack(lapsed.handle)
        }}
      />
      <GlassButton size="sm" variant="outline" label={t('home.handles.released.gotIt')} onPress={seen} />
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 10, borderRadius: radii.xl, padding: 16 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { flex: 1, fontSize: 15, lineHeight: 21 },
  body: { fontSize: 14, lineHeight: 20 }
})
