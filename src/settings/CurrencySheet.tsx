// The display currency, picked from a sheet: Settings → Display currency
// (app/settings.tsx), and the one question an export asks before it writes a
// figure in money (src/settings/ExportSheet.tsx, app/activity/[id].tsx).
//
// One list in one place, because the two uses must not drift: what someone
// picks here is the wallet's own setting either way, not a per-document
// choice. `asking` only changes what is said above it — a question about this
// document rather than a settings row — and puts the phone's own currency at
// the top, which is the answer nine times in ten.
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { font, radii, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BsvMark } from '../ui/BsvMark'
import { CoinName } from '../ui/CoinName'
import { Flag } from '../ui/Flag'
import { SelectedTick } from './Rows'
import { showToast } from '../ui/Toast'
import { useDisplayCurrency } from '../state/displayCurrency'
import { currencyOrder, phoneCurrency } from '../state/currencies'
import { useAppT } from '../i18n'

export function CurrencySheet({
  open,
  onOpenChange,
  asking = false,
  onChosen,
  footer
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  /** opened by an export, which needs an answer before it can write anything */
  asking?: boolean
  onChosen?: (code: string) => void
  /** the way out of the question: bitcoin only, on the export's own terms */
  footer?: React.ReactNode
}) {
  const palette = usePalette()
  const t = useAppT()
  const display = useDisplayCurrency()
  const suggested = asking ? phoneCurrency() : null
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={asking ? t('prefs.currency.titleAsking') : t('prefs.currency.title')}
      description={asking ? t('prefs.currency.descriptionAsking') : t('prefs.currency.description')}
      fullScreen
    >
      <View style={styles.list}>
        {currencyOrder(asking, suggested).map(c => {
          const on = c.code === display.currency.code && display.picked
          return (
            <Pressable
              key={c.code}
              onPress={() => {
                onOpenChange(false)
                void display.set(c.code).then(() => {
                  showToast(t('prefs.currency.toast', { code: c.code }), { type: 'success' })
                  onChosen?.(c.code)
                })
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={t('prefs.currency.rowLabel', { name: c.name, code: c.code })}
              style={({ pressed }) => [styles.currency, pressed && { backgroundColor: palette.secondary + '99' }]}
            >
              {c.flag ? <Flag country={c.flag} size={34} /> : <BsvMark size={34} />}
              <CoinName name={c.name} style={[font(500), styles.small, styles.flex, { color: palette.foreground }]} />
              {c.code === suggested ? (
                <Text style={[font(400), styles.xs, styles.note, { color: palette.mutedForeground }]}>
                  {t('prefs.currency.thisPhone', { code: c.code })}
                </Text>
              ) : (
                <Text style={[font(400), styles.xs, styles.note, { color: palette.mutedForeground }]}>{c.code}</Text>
              )}
              {on && <SelectedTick />}
            </Pressable>
          )
        })}
      </View>
      {footer}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  list: { gap: 2 },
  flex: { flex: 1, minWidth: 0 },
  // the hint beside a name gives way to it, and wraps instead of running off
  note: { flexShrink: 1, maxWidth: '40%', textAlign: 'right' },
  small: { fontSize: 15, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  currency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii['2xl'],
    paddingHorizontal: 12,
    paddingVertical: 10
  }
})
