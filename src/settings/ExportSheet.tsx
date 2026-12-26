// Export for accounting (the prototype's components/export-sheet.tsx): which
// period, which payments, and as what (a CSV for a spreadsheet, or a PDF
// statement), with how many that is, then the phone's share sheet. From
// Settings, your profile and Activity's menu.
//
// Recent exports are listed under it: a tap sets that period, those payments
// and that format again, ready to export afresh.
//
// Both lead with money or with bitcoin (src/state/exportAmounts.ts), which is
// the AMOUNTS row here and holds for receipts too. Money by default — and so
// the first export asks which money, unless someone has already said: the
// wallet shows dollars until it is told otherwise, and that fallback is this
// app's, not a decision anyone made. The question is asked here rather than at
// setup because here is where it first matters, and it is asked once.
//
// Not here, unlike the prototype: Excel files (the CSV opens in Excel), and
// archiving past exports (the file is shared, not kept here).
import React, { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Check, FileSpreadsheet, FileText } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { showToast } from '../ui/Toast'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { RangeCalendar } from '../ui/RangeCalendar'
import { PERIODS, TYPES, type ExportChoice } from './exportSelect'
import { useExport, type ExportFormat } from './useExport'
import { CurrencySheet } from './CurrencySheet'
import { useDisplayCurrency } from '../state/displayCurrency'
import { needsCurrencyFirst, useExportAmounts } from '../state/exportAmounts'
import { setPref, usePrefs } from '../state/prefs'
import { useWalletList } from '../home/useWalletList'
import { whenLabel } from '../activity/format'
import { useAppT } from '../i18n'

// the words are under `prefs.export.formats.<id>`
const FORMATS: { id: ExportFormat; Icon: typeof FileText }[] = [
  { id: 'csv', Icon: FileSpreadsheet },
  { id: 'pdf', Icon: FileText }
]

const START: ExportChoice = { period: 'year', from: '', to: '', type: 'all' }

export function ExportSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const { load, count, loaded, exportFile, exporting } = useExport()
  const [choice, setChoice] = useState<ExportChoice>(START)
  const [format, setFormat] = useState<ExportFormat>('csv')
  // the one question an export asks, and only until it has an answer
  const [asking, setAsking] = useState(false)
  // an export held back by that question, which goes ahead once it is answered
  const [held, setHeld] = useState(false)
  const display = useDisplayCurrency()
  const amounts = useExportAmounts()
  const askFirst = needsCurrencyFirst({ amounts: amounts.amounts, picked: display.picked, code: display.currency.code })
  const set = (c: Partial<ExportChoice>) => setChoice(prev => ({ ...prev, ...c }))

  // the payments, read afresh each time it opens
  useEffect(() => {
    if (open) void load()
  }, [open, load])

  const n = count(choice)
  const prefs = usePrefs()
  const me = useWalletList().find(w => w.active)
  const recent = prefs.recentExports ?? []
  const label = exporting
    ? t('prefs.export.preparing')
    : !loaded
      ? t('prefs.export.counting')
      : n === 0
        ? t('prefs.export.nothing')
        : t('prefs.export.exportCount', { count: n })

  // The answer only reaches this screen on the next render: the currency is
  // the core's own setting, so an export started inside the answer's callback
  // would still be written in the currency it was asked about.
  useEffect(() => {
    if (!held || askFirst) return
    setHeld(false)
    void run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [held, askFirst])

  /** What the button does once there is nothing left to ask. */
  const run = async () => {
    if (!(await exportFile(choice, format))) return
    showToast(t('prefs.export.ready'), {
      type: 'success',
      description: t('prefs.export.saved', { count: n ?? 0, format: format === 'pdf' ? 'PDF' : 'CSV' })
    })
    setPref(
      'recentExports',
      [
        { at: new Date().toISOString(), wallet: me?.name ?? 'This wallet', ...choice, format, count: n ?? 0 },
        ...(prefs.recentExports ?? [])
      ].slice(0, 5)
    )
    onOpenChange(false)
  }

  const chip = (on: boolean, text: string, onPress: () => void) => (
    <Pressable
      key={text}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[styles.chip, { backgroundColor: on ? palette.ink : palette.secondary }]}
    >
      <Text style={[font(600), styles.chipText, { color: on ? palette.inkForeground : palette.secondaryForeground }]}>
        {text}
      </Text>
    </Pressable>
  )
  const head = (text: string) => (
    <Text style={[font(600), styles.heading, { color: palette.mutedForeground }]}>{text}</Text>
  )

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.export.title')}
      description={t('prefs.export.description')}
    >
      <View>
        {head(t('prefs.export.headingPeriod'))}
        <View style={styles.chips}>
          {PERIODS.map(p => chip(choice.period === p.id, p.label, () => set({ period: p.id })))}
        </View>
        {choice.period === 'custom' && (
          <View style={styles.calendar}>
            <RangeCalendar from={choice.from} to={choice.to} onChange={set} />
          </View>
        )}
      </View>
      <View>
        {head(t('prefs.export.headingPayments'))}
        <View style={styles.chips}>
          {TYPES.map(ty => chip(choice.type === ty.id, ty.label, () => set({ type: ty.id })))}
        </View>
      </View>
      {display.currency.code !== 'BSV' && (
        <View>
          {head(t('prefs.export.headingAmounts'))}
          <View style={styles.chips}>
            {chip(
              amounts.fiat,
              display.picked
                ? t('prefs.export.inCurrency', { code: display.currency.code })
                : t('prefs.export.inMoney'),
              () => amounts.set('fiat')
            )}
            {chip(!amounts.fiat, t('prefs.export.inBsv'), () => amounts.set('coin'))}
          </View>
        </View>
      )}
      <View>
        {head(t('prefs.export.headingFormat'))}
        <View style={styles.list}>
          {FORMATS.map(f => {
            const on = format === f.id
            return (
              <Pressable
                key={f.id}
                onPress={() => setFormat(f.id)}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.secondary + '99' }]}
              >
                <View style={[styles.icon, { backgroundColor: palette.secondary }]}>
                  <f.Icon size={18} color={palette.foreground} />
                </View>
                <View style={styles.flex}>
                  <Text style={[font(500), styles.small, { color: palette.foreground }]}>
                    {t(`prefs.export.formats.${f.id}.label`)}
                  </Text>
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                    {t(`prefs.export.formats.${f.id}.hint`)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.radio,
                    { borderColor: on ? palette.ink : palette.foreground + '4d' },
                    on && { backgroundColor: palette.ink }
                  ]}
                >
                  {on && <Check size={12} color={palette.inkForeground} strokeWidth={3} />}
                </View>
              </Pressable>
            )
          })}
        </View>
      </View>
      <GlassButton
        label={label}
        disabled={exporting || !loaded || !n}
        onPress={async () => {
          if (askFirst) {
            setAsking(true)
            return
          }
          await run()
        }}
      />
      {recent.length > 0 && (
        <View>
          {head(t('prefs.export.headingRecent'))}
          <View style={styles.list}>
            {recent.map(r => (
              <Pressable
                key={r.at}
                onPress={() => {
                  setChoice({
                    period: r.period as ExportChoice['period'],
                    from: r.from,
                    to: r.to,
                    type: r.type as ExportChoice['type']
                  })
                  setFormat(r.format as ExportFormat)
                }}
                accessibilityRole="button"
                accessibilityHint={t('prefs.export.setsAgain')}
                style={({ pressed }) => [styles.choice, pressed && { backgroundColor: palette.secondary + '99' }]}
              >
                <View style={styles.flex}>
                  <Text style={[font(500), styles.small, { color: palette.foreground }]}>
                    {[
                      r.period === 'custom'
                        ? t('prefs.export.range', {
                            from: r.from || t('prefs.export.start'),
                            to: r.to || r.from || t('prefs.export.today')
                          })
                        : PERIODS.find(p => p.id === r.period)?.label,
                      TYPES.find(ty => ty.id === r.type)?.label,
                      r.format.toUpperCase()
                    ].join(' · ')}
                  </Text>
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                    {t('prefs.export.recentLine', { wallet: r.wallet, count: r.count, when: whenLabel(r.at) })}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <CurrencySheet
        open={asking}
        onOpenChange={setAsking}
        asking
        onChosen={() => setHeld(true)}
        footer={
          <Pressable
            onPress={() => {
              amounts.set('coin')
              setAsking(false)
              setHeld(true)
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.plain, pressed && { opacity: 0.6 }]}
          >
            <Text style={[font(500), styles.small, { color: palette.mutedForeground }]}>
              {t('prefs.export.showBitcoinOnly')}
            </Text>
          </Pressable>
        }
      />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  heading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 8, paddingLeft: 4 },
  plain: { alignItems: 'center', paddingVertical: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  calendar: { paddingTop: 12 },
  list: { marginHorizontal: -8 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 8,
    paddingVertical: 8
  },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 }
})
