// "Is anything stuck?", answered on the home screen.
//
// Which payments count, and the words for each, are src/activity/stuck.ts.
// This is only the surface: a band under the balance when there is something
// to say and nothing at all when there isn't, opening a sheet that lists them
// with the way out named on each row. The repairs themselves are not
// reimplemented here — every row opens that payment's own detail screen,
// where "Send it again", "Show the payment code again" and "Check payment
// status" already live (app/activity/[id].tsx, src/activity/paymentHelp.ts).
// Taking a wrong turn with someone's money because it was convenient to put
// a button here is not a trade worth making; the hunting is what was wrong,
// and the hunting is what this removes.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { ChevronRight, TriangleAlert } from 'lucide-react-native'
import type { Stuck } from '../activity/stuck'
import { stuckSummary } from '../activity/stuck'
import { useAppT } from '../i18n'
import { CHROME_SCALE, font, radii, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'
import { Face } from '../ui/Face'

export function NeedsYou({ stuck }: { stuck: Stuck[] }) {
  const palette = usePalette()
  const router = useRouter()
  const t = useAppT()
  const [open, setOpen] = useState(false)
  const summary = stuckSummary(stuck)
  if (!summary) return null

  const go = (id: string) => {
    setOpen(false)
    router.push({ pathname: '/activity/[id]', params: { id } })
  }

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${summary.title}. ${summary.body}`}
        style={({ pressed }) => [
          styles.band,
          { backgroundColor: pressed ? palette.accent : palette.secondary, borderColor: palette.border }
        ]}
      >
        <View style={[styles.mark, { backgroundColor: palette.destructive + '1f' }]}>
          <TriangleAlert size={16} color={palette.destructive} />
        </View>
        <View style={styles.bandText}>
          <Text maxFontSizeMultiplier={CHROME_SCALE} style={[font(600), styles.title, { color: palette.foreground }]}>
            {summary.title}
          </Text>
          <Text style={[font(400), styles.body, { color: palette.mutedForeground }]}>{summary.body}</Text>
        </View>
        <ChevronRight size={18} color={palette.mutedForeground} />
      </Pressable>

      <BottomSheet open={open} onOpenChange={setOpen} title={t('stuck.sheet.title')}>
        <BalancedText style={[font(400), styles.body, styles.lead, { color: palette.mutedForeground }]}>
          {t('stuck.sheet.lead')}
        </BalancedText>
        <View style={styles.list}>
          {stuck.map(s => (
            <Pressable
              key={s.item.id}
              onPress={() => go(s.item.id)}
              accessibilityRole="button"
              accessibilityLabel={`${s.item.title}. ${s.what}. ${s.fix}`}
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: pressed ? palette.accent : palette.card, borderColor: palette.border }
              ]}
            >
              {s.item.counterparty ? (
                <Face counterparty={s.item.counterparty} size={40} />
              ) : (
                <View style={[styles.mark, styles.rowMark, { backgroundColor: palette.secondary }]}>
                  <TriangleAlert size={16} color={palette.mutedForeground} />
                </View>
              )}
              <View style={styles.rowText}>
                <Text numberOfLines={1} style={[font(600), styles.title, { color: palette.foreground }]}>
                  {s.item.title}
                </Text>
                <Text numberOfLines={2} style={[font(400), styles.body, { color: palette.mutedForeground }]}>
                  {s.what}
                </Text>
              </View>
              <Text style={[font(600), styles.fix, { color: palette.goldDeep }]}>{s.fix}</Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
    </>
  )
}

const styles = StyleSheet.create({
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radii['2xl'],
    borderWidth: 1
  },
  mark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  rowMark: { width: 40, height: 40, borderRadius: 20 },
  bandText: { flex: 1, minWidth: 0, gap: 1 },
  lead: { textAlign: 'center' },
  list: { gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.xl,
    borderWidth: 1
  },
  rowText: { flex: 1, minWidth: 0, gap: 1 },
  title: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 12, lineHeight: 16 },
  // what to do, on the right: it wraps in its own share of the row rather
  // than squeezing the title to nothing
  fix: { flexShrink: 1, maxWidth: '35%', textAlign: 'right', fontSize: 12, lineHeight: 16 }
})
