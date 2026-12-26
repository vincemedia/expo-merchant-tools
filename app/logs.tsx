// The debugging log, in the app's own design language: the monitor's tasks as
// pills along the top, their output as cards under them, newest last. Reached
// from Settings → Advanced → Debugging.
//
// Unlike the other core developer screens (app/trust.tsx, app/wallet-check.tsx),
// this one is app-local: everything it does is four calls on the core's
// wallet — the monitor's task names, running one, the UTXO spendability check
// and the stuck-reservation release — so there is no shared logic to copy, and
// the screen is free to look like the rest of the app.
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { Check, Copy, Eraser, Play, Terminal } from 'lucide-react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { font, radii, text, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { PageHeader } from '../src/ui/PageHeader'
import { Spinner } from '../src/ui/Spinner'
import { showToast } from '../src/ui/Toast'
import { ColumnEdges } from '../src/ui/ColumnEdges'

/** The monitor's own code font: the output is aligned, so it stays monospace. */
const MONO = Platform.OS === 'ios' ? 'Menlo' : 'monospace'

type Entry = { id: string; task: string; at: string; output: string }

export default function Logs() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const { runMonitorTask, getMonitorTaskNames, checkUtxoSpendability, releaseStuckReservations } = useWallet()

  const [tasks, setTasks] = useState<string[]>([])
  const [entries, setEntries] = useState<Entry[]>([])
  const [running, setRunning] = useState<string | null>(null)
  // Run all is its own busy state: the pill that was pressed should be the one
  // that spins, and during a full pass `running` is whichever task is in flight.
  const [runningAll, setRunningAll] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const scroller = useRef<ScrollView>(null)

  useEffect(() => {
    setTasks(getMonitorTaskNames())
  }, [getMonitorTaskNames])

  /** One run, whatever it is: its output lands as a card either way. */
  const run = useCallback(async (task: string, work: () => Promise<string>) => {
    setRunning(task)
    try {
      const output = await work()
      setEntries(prev => [...prev, { id: `${Date.now()}_${task}`, task, at: new Date().toISOString(), output: output || '(no output)' }])
    } catch (e) {
      const message = e instanceof Error ? e.message : 'unknown'
      setEntries(prev => [...prev, { id: `${Date.now()}_${task}`, task, at: new Date().toISOString(), output: `Error: ${message}` }])
    } finally {
      setRunning(null)
      setTimeout(() => scroller.current?.scrollToEnd({ animated: true }), 100)
    }
  }, [])

  const runAll = useCallback(async () => {
    setRunningAll(true)
    try {
      for (const task of tasks) await run(task, () => runMonitorTask(task))
    } finally {
      setRunningAll(false)
    }
  }, [tasks, run, runMonitorTask])

  const copyEntry = useCallback(async (entry: Entry) => {
    await Clipboard.setStringAsync(`[${entry.at}] ${entry.task}\n${entry.output}`)
    setCopied(entry.id)
    setTimeout(() => setCopied(null), 1500)
  }, [])

  const copyAll = useCallback(async () => {
    await Clipboard.setStringAsync(entries.map(e => `[${e.at}] ${e.task}\n${e.output}`).join('\n\n'))
    showToast('Log copied', { type: 'success', description: `${entries.length} run${entries.length === 1 ? '' : 's'} on the clipboard.` })
  }, [entries])

  // Run all, then the monitor's own tasks, then the two repair passes.
  const pills: { label: string; task: string; work: () => Promise<string> }[] = [
    ...tasks.map(name => ({ label: name, task: name, work: () => runMonitorTask(name) })),
    { label: 'Check coins', task: 'CheckUTXOs', work: checkUtxoSpendability },
    { label: 'Release stuck', task: 'ReleaseStuck', work: releaseStuckReservations }
  ]
  const busy = running !== null || runningAll

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader
          title="Debugging"
          action={
            entries.length > 0 ? (
              <View style={styles.headerActions}>
                <RoundAction label="Copy the log" onPress={copyAll}>
                  <Copy size={16} color={palette.foreground} />
                </RoundAction>
                <RoundAction label="Clear the log" onPress={() => setEntries([])}>
                  <Eraser size={16} color={palette.foreground} />
                </RoundAction>
              </View>
            ) : (
              <View style={styles.round} />
            )
          }
        />
      </View>

      {/* The tasks. Run all leads in gold; the rest are quiet until they run. */}
      {/* A horizontal ScrollView in a flex column grows to fill it unless it is
          told not to, which would push the output below the fold. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.pillBar}
        contentContainerStyle={styles.pills}
      >
        <Pill
          label="Run all"
          icon={<Play size={13} color={palette.goldForeground} fill={palette.goldForeground} />}
          gold
          busy={runningAll}
          disabled={busy}
          onPress={runAll}
        />
        {pills.map(p => (
          <Pill
            key={p.task}
            label={p.label}
            busy={running === p.task}
            disabled={busy}
            onPress={() => void run(p.task, p.work)}
          />
        ))}
      </ScrollView>

      <ScrollView
        ref={scroller}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {entries.length === 0 ? (
          <View style={styles.empty}>
            <View style={[styles.emptyMark, { backgroundColor: palette.secondary }]}>
              <Terminal size={22} color={palette.mutedForeground} />
            </View>
            <Text style={[font(600), text.base, styles.centre, { color: palette.foreground }]}>Nothing has run yet</Text>
            <Text style={[font(400), text.sm, styles.centre, { color: palette.mutedForeground }]}>
              Tap a task above. What it prints shows up here, and a tap on any card copies it.
            </Text>
          </View>
        ) : (
          entries.map(entry => (
            <Pressable
              key={entry.id}
              onPress={() => void copyEntry(entry)}
              accessibilityRole="button"
              accessibilityLabel={`${entry.task}, copy this output`}
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: palette.surfaceRaised, borderColor: palette.border },
                pressed && { backgroundColor: palette.secondary }
              ]}
            >
              <View style={styles.cardHead}>
                <Text numberOfLines={1} style={[font(700), text.sm, styles.flex, { color: palette.goldDeep }]}>
                  {entry.task}
                </Text>
                <Text style={[font(400), text.xs, { color: palette.mutedForeground }]}>
                  {new Date(entry.at).toLocaleTimeString()}
                </Text>
                {copied === entry.id ? (
                  <Check size={14} color={palette.positive} />
                ) : (
                  <Copy size={14} color={palette.mutedForeground} />
                )}
              </View>
              <Text selectable style={[styles.output, { color: palette.foreground }]}>
                {entry.output}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>
    </View>
  )
}

/** A header button in the prototype's round slot, as PageHeader's own back is. */
function RoundAction({ label, onPress, children }: { label: string; onPress: () => void; children: React.ReactNode }) {
  const palette = usePalette()
  return (
    <View style={styles.round}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={4}
        style={({ pressed }) => [styles.roundInner, { backgroundColor: palette.secondary }, pressed && styles.down]}
      >
        {children}
      </Pressable>
    </View>
  )
}

/** A task: a pill, gold for the one that runs everything, and a spinner while it does. */
function Pill({
  label,
  icon,
  gold = false,
  busy = false,
  disabled = false,
  onPress
}: {
  label: string
  icon?: React.ReactNode
  gold?: boolean
  busy?: boolean
  disabled?: boolean
  onPress: () => void
}) {
  const palette = usePalette()
  const ink = gold ? palette.goldForeground : palette.foreground
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy }}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: gold ? palette.gold : palette.secondary, opacity: disabled && !busy ? 0.45 : 1 },
        pressed && styles.down
      ]}
    >
      {busy ? <Spinner size={13} strokeWidth={2.5} color={ink} /> : icon}
      <Text numberOfLines={1} style={[font(gold ? 700 : 600), text.sm, { color: ink }]}>
        {label}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  flex: { flex: 1, minWidth: 0 },
  centre: { textAlign: 'center' },
  headerActions: { flexDirection: 'row' },
  round: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  roundInner: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  down: { transform: [{ translateY: 1 }] },
  pillBar: { flexGrow: 0, flexShrink: 0 },
  pills: { paddingHorizontal: 16, paddingVertical: 8, gap: 8, alignItems: 'center' },
  pill: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, borderRadius: 999 },
  content: { ...column, flexGrow: 1, paddingHorizontal: 16, paddingTop: 8, gap: 10 },
  card: { borderRadius: radii.xl, borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 6 },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  output: { fontFamily: MONO, fontSize: 12, lineHeight: 18 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 48, paddingHorizontal: 24 },
  emptyMark: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }
})
