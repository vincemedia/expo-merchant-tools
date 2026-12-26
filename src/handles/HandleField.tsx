// Picking a handle (the prototype's CreateWalletSheet field), for a new wallet
// and for Profile's Get / Change handle: a free generated handle
// (<adjective><animal><2 digits>, rerollable twice) or your own, a store
// subscription priced by length. Clearing the field goes back to the
// generated handle. The registry is asked whether a handle is free.
import React, { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Check, Dices } from 'lucide-react-native'
import { TextInput } from '../ui/TextInput'
import { FieldBox } from '../ui/FieldBox'
import { useSheetFocus } from '../ui/useSheetFocus'
import { font, radii, usePalette } from '../theme'
import { useFocusRing } from '../ui/focusRing'
import { enter, useReducedMotion } from '../ui/motion'
import { generateHandle, type GeneratedHandle } from './generator'
import { checkHandle, cleanHandleInput, suggestFor, type HandleCheck } from './rules'
import { STORE_NAME } from './store'
import { PAID_HANDLES } from './flags'
import { appT, useAppRich, useAppT } from '../i18n'

const REROLLS = 2

type Availability = 'idle' | 'checking' | 'available' | 'taken' | 'failed'

/** What the registry's reason says to a person, read when it is needed and not when this file loads. */
const UNAVAILABLE: Record<string, () => string> = {
  taken: () => appT('home.handles.field.taken'),
  too_similar: () => appT('home.handles.field.tooSimilar'),
  reserved: () => appT('home.handles.rules.reserved'),
  invalid: () => appT('home.handles.rules.notAllowed'),
  cooldown: () => appT('home.handles.field.cooldown')
}

export type CheckAvailability = (handle: string) => Promise<{ kind: string; reason?: string } | null>

export interface HandlePicker {
  gen: GeneratedHandle
  rollsLeft: number
  text: string
  setText: (t: string) => void
  /** what's in the field, or the generated handle when it's empty */
  handle: string
  check: HandleCheck
  availability: { handle: string; state: Availability; reason?: string; suggestion?: string }
  /** the wallet's own handle is in the field: nothing to claim */
  isCurrent: boolean
  /** allowed here, free at the registry, and not the wallet's own */
  ready: boolean
  reroll: () => void
}

/**
 * The field's state. `current` is the handle the wallet has now (bare), which
 * can't be picked again; `onReroll` hears each new generated handle.
 */
export function useHandlePicker({
  checkAvailability,
  current = null,
  onReroll,
  paidHandles = PAID_HANDLES
}: {
  checkAvailability: CheckAvailability
  current?: string | null
  onReroll?: (next: GeneratedHandle) => void
  /** a custom (paid) handle can be picked; off, only a generated one is ready (./flags) */
  paidHandles?: boolean
}): HandlePicker {
  const [gen, setGen] = useState<GeneratedHandle>(() => generateHandle(current ? [current] : []))
  const [rollsLeft, setRollsLeft] = useState(REROLLS)
  const [text, setText] = useState(gen.handle)
  const [availability, setAvailability] = useState<HandlePicker['availability']>({ handle: '', state: 'idle' })

  // an empty field means the generated handle
  const handle = text.trim() || gen.handle
  const check = checkHandle(handle, { generated: gen.handle })
  const isCurrent = !!current && handle === current.toLowerCase()

  // ask the registry, after a short pause in typing
  const asked = useRef(0)
  useEffect(() => {
    if (!check.ok || isCurrent) return
    const n = ++asked.current
    setAvailability({ handle, state: 'checking' })
    const t = setTimeout(async () => {
      const r: { kind: string; reason?: string } | null = await checkAvailability(handle).catch(() => ({
        kind: 'failed'
      }))
      if (n !== asked.current) return
      if (r == null) setAvailability({ handle, state: 'available' })
      else if (r.kind === 'available') setAvailability({ handle, state: 'available' })
      else if (r.kind === 'unavailable')
        setAvailability({
          handle,
          state: 'taken',
          reason: UNAVAILABLE[r.reason ?? '']?.() ?? appT('home.handles.field.notAvailable'),
          // a nearby name for a taken one; it's checked like any other once tapped. Always a custom
          // name, so none while paid handles are held back (./flags): the dice give another
          suggestion: paidHandles && r.reason === 'taken' ? suggestFor(handle, { generated: gen.handle }) : undefined
        })
      else setAvailability({ handle, state: 'failed' })
    }, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle, check.ok, isCurrent])

  const reroll = () => {
    if (rollsLeft === 0) return
    const next = generateHandle([gen.handle, ...(current ? [current] : [])])
    setGen(next)
    setRollsLeft(r => r - 1)
    setText(next.handle)
    onReroll?.(next)
  }

  const free = availability.handle === handle && availability.state !== 'taken'
  const ready =
    check.ok && (check.kind === 'generated' || paidHandles) && !isCurrent && free && availability.state !== 'checking'
  return { gen, rollsLeft, text, setText, handle, check, availability, isCurrent, ready, reroll }
}

/** The HANDLE field: @, the input, the dice; then free, paid, or what's wrong. */
export function HandleField({
  picker,
  onSubmit,
  /** open with the field focused, so the keyboard is already up (New wallet) */
  autoFocus = false
}: {
  picker: HandlePicker
  onSubmit: () => void
  autoFocus?: boolean
}) {
  const palette = usePalette()
  const t = useAppT()
  const rich = useAppRich()
  const still = useReducedMotion()
  // focus-within:border-ring ring-3 ring-ring/50, over the field's own 1px border
  const focusRing = useFocusRing(palette)
  const { gen, rollsLeft, text, setText, handle, check, availability, isCurrent, reroll } = picker

  // typing a handle is held back with paid handles (./flags): the dice are the
  // only way to change one, so there is nothing to focus and no keyboard to raise
  const editable = PAID_HANDLES
  const input = useRef<TextInput>(null)
  // the keyboard up with the sheet, which `autoFocus` cannot manage inside a
  // Modal (src/ui/useSheetFocus.ts)
  useSheetFocus(input, autoFocus && editable)

  const status = (() => {
    if (!check.ok) return <Text style={[styles.note, { color: palette.destructive }]}>{check.error}</Text>
    if (isCurrent)
      return <Text style={[styles.note, { color: palette.mutedForeground }]}>{t('home.handles.field.current')}</Text>
    if (availability.handle === handle && availability.state === 'taken') {
      const suggestion = availability.suggestion
      return (
        <Text style={[styles.note, { color: palette.destructive }]}>
          {availability.reason}
          {suggestion && (
            <>
              {' · '}
              <Text
                onPress={() => setText(suggestion)}
                accessibilityRole="button"
                style={[font(600), { textDecorationLine: 'underline' }]}
              >
                {t('home.handles.field.suggest', { suggestion })}
              </Text>
            </>
          )}
        </Text>
      )
    }
    if (availability.handle === handle && availability.state === 'checking')
      return <Text style={[styles.note, { color: palette.mutedForeground }]}>{t('home.handles.field.checking')}</Text>
    if (check.kind === 'generated')
      return (
        <View style={styles.noteRow}>
          <Check size={14} color={palette.positive} strokeWidth={3} />
          <Text style={[styles.note, { color: palette.mutedForeground }]}>
            {PAID_HANDLES
              ? rollsLeft === 0
                ? t('home.handles.field.freeOrOwnNoRerolls')
                : t('home.handles.field.freeOrOwn')
              : rollsLeft === 0
                ? t('home.handles.field.noRerolls')
                : t('home.handles.field.tapDice')}
          </Text>
        </View>
      )
    // a typed name: only while paid handles are offered (./flags)
    if (!PAID_HANDLES) return null
    return (
      <Text style={[styles.note, { color: palette.mutedForeground }]}>
        {/* the price is the store's, in their currency: shown at checkout */}
        {rich(
          'home.handles.field.paid',
          { b: c => <Text style={[font(600), { color: palette.foreground }]}>{c}</Text> },
          { store: STORE_NAME }
        )}
      </Text>
    )
  })()

  return (
    <View style={styles.field}>
      <Text style={[font(600), styles.label, { color: palette.mutedForeground }]}>{t('home.handles.field.label')}</Text>
      <FieldBox style={[styles.input, { backgroundColor: palette.card }, focusRing.style]}>
        <Text style={[font(400), styles.at, { color: palette.mutedForeground }]}>@</Text>
        <TextInput
          ref={input}
          // paid handles off: only the dice change it (./flags)
          editable={editable}
          // the field opens on a generated handle nobody asked for, so a tap
          // means "replace this", not "edit it": taking it whole saves the
          // person clearing fourteen characters before they can type their own
          selectTextOnFocus
          value={text}
          onChangeText={v => setText(cleanHandleInput(v))}
          // cleared and left: back to the generated handle
          onFocus={focusRing.handlers.onFocus}
          onBlur={() => {
            focusRing.handlers.onBlur()
            if (!text.trim()) setText(gen.handle)
          }}
          onSubmitEditing={onSubmit}
          placeholder={gen.handle}
          placeholderTextColor={palette.mutedForeground + '99'}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          returnKeyType="done"
          accessibilityLabel={t('home.handles.field.input')}
          style={[font(700), styles.handle, { color: palette.foreground }]}
        />
        {/* no domain after it: a handle is written "@name" (the registry's domain is this wallet's own) */}
        <View style={styles.suffix} />
        {/* a new free handle; twice at most */}
        <Pressable
          onPress={reroll}
          disabled={rollsLeft === 0}
          accessibilityRole="button"
          accessibilityLabel={
            rollsLeft
              ? t(PAID_HANDLES ? 'home.handles.field.rerollFree' : 'home.handles.field.reroll', { left: rollsLeft })
              : t('home.handles.field.noRerolls')
          }
          style={[styles.dice, rollsLeft === 0 && { opacity: 0.35 }]}
        >
          {/* animate-in spin-in-90 duration-300, again on every reroll. How many
              are left is in the label and in the dice going dim, not a count on it */}
          <Animated.View key={rollsLeft} style={still ? null : enter({ opacity: 1, rotate: 90, duration: 300 })}>
            <Dices size={20} color={palette.foreground} />
          </Animated.View>
        </Pressable>
      </FieldBox>
      {/* free, the price, or what's wrong */}
      <View style={styles.status}>{status}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  input: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii['2xl'],
    paddingLeft: 16,
    paddingRight: 6
  },
  at: { fontSize: 14 },
  handle: { fontSize: 14, paddingVertical: 0, minWidth: 40, flexShrink: 1 },
  suffix: { flex: 1 },
  dice: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  status: { minHeight: 20, paddingLeft: 4 },
  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
  // flexShrink: beside the tick it wraps instead of running off the edge
  note: { flexShrink: 1, fontSize: 12, lineHeight: 16 }
})
