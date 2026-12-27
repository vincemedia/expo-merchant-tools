import { copy } from '../i18n/merchant'
import React, { createContext, useContext, useRef, useState, useEffect, type ReactNode } from 'react'
import {
  Text,
  View,
  ScrollView,
  TextInput,
  Pressable,
  Modal,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  useWindowDimensions,
  AccessibilityInfo,
  findNodeHandle,
  type ViewStyle,
  type TextStyle
} from 'react-native'
import { Check, ChevronDown, ChevronUp, X, type LucideIcon } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { haptics } from '../ui/haptics'
export const light = {
  bg: '#f6f6f7',
  card: '#fff',
  well: '#eeeef0',
  edge: '#dddde0',
  ink: '#19191c',
  muted: '#666871',
  primary: '#27272a',
  inverse: '#fff',
  shade: '#09090b',
  blue: '#0666eb',
  wash: '#e4ecfc',
  green: '#117744',
  red: '#b52a25'
}
export const dark = {
  bg: '#0a0a0c',
  card: '#1b1b1e',
  well: '#252529',
  edge: '#36363a',
  ink: '#f6f6f7',
  muted: '#acacb4',
  primary: '#fff',
  inverse: '#151517',
  shade: '#aaaab0',
  blue: '#78aeff',
  wash: '#172c49',
  green: '#64da9e',
  red: '#ff9385'
}
export const Palette = createContext(light)
export const useColors = () => useContext(Palette)
type Kids = { children?: ReactNode; style?: ViewStyle }
export function T({
  children,
  lines,
  heading,
  size = 16,
  bold,
  muted,
  center,
  script,
  color,
  style
}: {
  children?: ReactNode
  heading?: boolean
  lines?: number
  size?: number
  bold?: boolean
  muted?: boolean
  center?: boolean
  script?: boolean
  color?: string
  style?: TextStyle
}) {
  const c = useColors()
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      allowFontScaling
      numberOfLines={lines}
      maxFontSizeMultiplier={1.5}
      style={[
        {
          fontFamily: script ? 'Story' : bold ? 'Strong' : 'Geist',
          fontSize: size,
          color: color ?? (muted ? c.muted : c.ink),
          textAlign: center ? 'center' : 'auto',
          letterSpacing: script ? 0 : -size * 0.019,
          fontVariant: ['tabular-nums']
        },
        style
      ]}
    >
      {children}
    </Text>
  )
}
export function Row({ children, style }: Kids) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>
}
export function Box({ children, style }: Kids) {
  return (
    <View style={[{ padding: 16, borderRadius: 24, gap: 12, backgroundColor: useColors().card }, style]}>
      {children}
    </View>
  )
}
const FormScroll = createContext<React.RefObject<ScrollView | null> | null>(null)
export function Page({ children, style }: Kids) {
  const scroll = useRef<ScrollView>(null)
  return (
    <FormScroll.Provider value={scroll}>
      <ScrollView
        ref={scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 16, padding: 16, paddingBottom: 56 },
          style
        ]}
      >
        {children}
      </ScrollView>
    </FormScroll.Provider>
  )
}
export function B({
  label,
  hint,
  icon: Icon,
  on,
  soft,
  quiet,
  disabled,
  style,
  children,
  selected,
  expanded,
  alert
}: {
  label: string
  hint?: string
  icon?: LucideIcon
  on: () => void
  soft?: boolean
  quiet?: boolean
  disabled?: boolean
  selected?: boolean
  expanded?: boolean
  alert?: boolean
} & Kids) {
  const c = useColors(),
    [focus, set] = useState(false),
    fg = alert ? c.red : soft || quiet ? c.ink : c.inverse
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled, selected, expanded }}
      disabled={disabled}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onPress={() => {
        haptics.tap()
        on()
      }}
      style={({ pressed }) => [
        {
          minHeight: 48,
          minWidth: 46,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          gap: 7,
          paddingHorizontal: 12,
          paddingVertical: 10,
          borderRadius: 28,
          backgroundColor: quiet ? 'transparent' : soft ? c.well : c.primary,
          opacity: disabled ? 0.4 : 1
        },
        style,
        {
          outlineWidth: focus ? 2 : 0,
          outlineColor: c.blue,
          boxShadow: quiet || pressed ? 'none' : '2px 3px 0px ' + (soft ? c.edge : c.shade),
          transform: [{ translateY: pressed ? 2 : 0 }]
        }
      ]}
    >
      {children ?? (
        <>
          {Icon && <Icon color={fg} size={20} />}
          <T size={16} color={fg} bold center style={{ flexShrink: 1 }}>
            {label}
          </T>
        </>
      )}
    </Pressable>
  )
}
export function Disclosure({ label, children }: { label: string; children: ReactNode }) {
  const [open, toggle] = useState(false)
  const c = useColors()
  const Icon = open ? ChevronUp : ChevronDown
  return (
    <View style={{ gap: open ? 12 : 0 }}>
      <B
        quiet
        label={label}
        expanded={open}
        on={() => toggle(!open)}
        style={{ backgroundColor: c.well, paddingHorizontal: 16 }}
      >
        <T bold style={{ flex: 1 }}>
          {label}
        </T>
        <Icon size={20} color={c.ink} />
      </B>
      {open && children}
    </View>
  )
}
export function Field({
  label,
  value,
  set,
  numeric,
  secret,
  placeholder
}: {
  label: string
  value: string
  set: (x: string) => void
  numeric?: boolean
  secret?: boolean
  placeholder?: string
}) {
  const c = useColors(),
    [focus, f] = useState(false)
  const input = React.useRef<TextInput>(null)
  const scroll = useContext(FormScroll)
  useEffect(() => {
    if (!focus) return
    const reveal = () => {
      const field = input.current
      const form = scroll?.current
      const keyboard = Keyboard.metrics()?.screenY
      if (!field?.isFocused() || !form || !keyboard) return
      form.getNativeScrollRef()?.measureInWindow((_, top, _width, height) => {
        if (!height || !field.isFocused()) return
        // A sheet's header and fixed footer both reduce the space available
        // to the form. The native responder assumes a full-screen viewport.
        const bottom = Math.min(keyboard, top + height)
        field.measureInWindow((_x, y, _w, h) => {
          if (!field.isFocused() || y + h + 12 <= bottom) return
          const offset = keyboard - (bottom - top) + 12
          form.getScrollResponder()?.scrollResponderScrollNativeHandleToKeyboard(field, offset, true)
        })
      })
    }
    const timer = setTimeout(reveal, 350)
    const listener = Keyboard.addListener('keyboardDidShow', () => {
      clearTimeout(timer)
      requestAnimationFrame(reveal)
    })
    return () => {
      clearTimeout(timer)
      listener.remove()
    }
  }, [focus, scroll])
  return (
    <View style={{ gap: 6 }}>
      <Row>
        <Pressable style={{ flex: 1 }} accessible={false} onPress={() => input.current?.focus()}>
          <T size={14} muted>
            {label}
          </T>
        </Pressable>
        {focus && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copy('posDoneEditing')}
            hitSlop={9}
            onPress={() => input.current?.blur()}
          >
            <T size={14} color={c.blue} bold>
              Done
            </T>
          </Pressable>
        )}
      </Row>
      <TextInput
        ref={input}
        testID={'input-' + label}
        selectTextOnFocus={numeric}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry={secret}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        value={value}
        onChangeText={set}
        onFocus={() => f(true)}
        onBlur={() => f(false)}
        style={{
          backgroundColor: c.well,
          borderRadius: 15,
          padding: 13,
          minHeight: 50,
          fontFamily: 'Geist',
          fontSize: 17,
          color: c.ink,
          borderWidth: 2,
          borderColor: focus ? c.blue : 'transparent'
        }}
      />
    </View>
  )
}
export function Seg({ values, value, set }: { values: string[]; value: string; set: (v: string) => void }) {
  const c = useColors()
  return (
    <Row style={{ gap: 2, padding: 4, borderRadius: 32, backgroundColor: c.well }}>
      {values.map(v => (
        <B
          key={v}
          label={v}
          quiet
          selected={v === value}
          style={{
            flex: 1,
            paddingHorizontal: 4,
            minHeight: 44,
            backgroundColor: v === value ? c.primary : 'transparent'
          }}
          on={() => set(v)}
        >
          <T size={15} bold color={v === value ? c.inverse : c.muted}>
            {v}
          </T>
        </B>
      ))}
    </Row>
  )
}
export function Sheet({
  title,
  close,
  children,
  footer
}: { title: string; close: () => void; footer?: React.ReactNode } & Kids) {
  const c = useColors(),
    safe = useSafeAreaInsets(),
    scroll = useRef<ScrollView>(null)
  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{
          flex: 1,
          justifyContent: 'center',
          paddingHorizontal: 12,
          paddingTop: safe.top + 12,
          paddingBottom: safe.bottom + 12,
          backgroundColor: '#0007'
        }}
      >
        <Pressable accessibilityLabel={copy('posDismiss')} onPress={close} style={{ position: 'absolute', inset: 0 }} />
        <Box style={{ maxHeight: '100%', width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: c.bg }}>
          <Row>
            <T bold size={21} style={{ flex: 1 }}>
              {title}
            </T>
            <B quiet label={copy('posClose')} on={close}>
              <X color={c.ink} />
            </B>
          </Row>
          <FormScroll.Provider value={scroll}>
            <ScrollView
              ref={scroll}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 14, padding: 4, paddingBottom: 14 }}
            >
              {children}
            </ScrollView>
          </FormScroll.Provider>
          {footer}
        </Box>
      </KeyboardAvoidingView>
    </Modal>
  )
}
export function Pick({
  label,
  value,
  values,
  set,
  disabled = [],
  mark,
  colors = {}
}: {
  label: string
  value: string
  values: string[]
  set: (v: string) => void
  disabled?: string[]
  mark?: (value: string) => ReactNode
  colors?: Record<string, string>
}) {
  const c = useColors(),
    trigger = useRef<View>(null),
    opts = useRef<(View | null)[]>([]),
    safe = useSafeAreaInsets(),
    { width, height } = useWindowDimensions()
  const [anchor, show] = useState<{ x: number; y: number; w: number; h: number }>(),
    [active, focus] = useState(0),
    [ring, setRing] = useState(false)
  const place = () => {
    Keyboard.dismiss()
    trigger.current?.measureInWindow((x, y, w, h) => show({ x, y, w, h }))
  }
  useEffect(() => {
    if (anchor) place()
  }, [width, height])
  const move = (i: number) => {
    focus(i)
    setTimeout(() => opts.current[i]?.focus(), 50)
  }
  function close() {
    show(undefined)
    setTimeout(() => {
      trigger.current?.focus()
      const handle = findNodeHandle(trigger.current)
      if (handle && Platform.OS !== 'web') AccessibilityInfo.setAccessibilityFocus(handle)
    }, 100)
  }
  const choose = (i: number) => {
    if (values[i] && !disabled.includes(values[i])) {
      set(values[i])
      close()
    }
  }
  function keys(e: any) {
    const k = e.nativeEvent.key
    if (k === 'Escape') close()
    if (k === 'Enter' || k === ' ') choose(active)
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(k)) {
      e.preventDefault?.()
      let j = k === 'Home' ? -1 : k === 'End' ? 0 : active
      for (let n = 0; n < values.length; n++) {
        j = (j + (k === 'ArrowUp' || k === 'End' ? -1 : 1) + values.length) % values.length
        if (!disabled.includes(values[j])) {
          move(j)
          break
        }
      }
    }
  }
  const w = Math.min(width - 24, Math.max(anchor?.w ?? 0, 200)),
    bottom = (anchor?.y ?? 0) + (anchor?.h ?? 0) + 6,
    above = (anchor?.y ?? 0) - safe.top - 18,
    below = height - safe.bottom - bottom - 12
  const flip = below < values.length * (mark ? 64 : 50) + 16 && above > below
  return (
    <View style={{ gap: 6 }}>
      <Pressable accessible={false} onPress={place}>
        <T muted size={14}>
          {label}
        </T>
      </Pressable>
      <Pressable
        testID={'pick-' + label}
        accessibilityRole="button"
        accessibilityState={{ expanded: !!anchor }}
        accessibilityLabel={label + ', ' + value}
        ref={trigger}
        onPress={() => {
          place()
          move(Math.max(0, values.indexOf(value)))
        }}
        onFocus={() => setRing(true)}
        onBlur={() => setRing(false)}
        style={{
          backgroundColor: c.well,
          padding: 14,
          borderRadius: 18,
          outlineWidth: ring ? 2 : 0,
          outlineColor: c.blue
        }}
      >
        <Row>
          {mark?.(value)}
          <T bold style={{ flex: 1 }}>
            {value}
          </T>
          <ChevronDown size={18} color={c.ink} />
        </Row>
      </Pressable>
      {anchor && (
        <Modal transparent onRequestClose={close} visible>
          <Pressable
            accessibilityLabel={copy('posCloseOptions')}
            onPress={close}
            style={{ position: 'absolute', inset: 0 }}
          />
          <View
            accessibilityRole="menu"
            style={{
              position: 'absolute',
              width: w,
              left: Math.max(12, Math.min(anchor.x, width - w - 12)),
              ...(flip ? { bottom: height - anchor.y + 6 } : { top: bottom }),
              maxHeight: Math.max(60, flip ? above : below),
              borderRadius: 20,
              backgroundColor: c.card,
              boxShadow: '0px 6px 24px #0003',
              padding: 6
            }}
          >
            <ScrollView keyboardShouldPersistTaps="always">
              {values.map((v, i) => (
                <Pressable
                  key={v}
                  ref={el => {
                    opts.current[i] = el
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: v === value, disabled: disabled.includes(v) }}
                  focusable={!disabled.includes(v)}
                  disabled={disabled.includes(v)}
                  {...({ onKeyDown: keys } as any)}
                  onFocus={() => focus(i)}
                  onPress={() => choose(i)}
                  style={{
                    opacity: disabled.includes(v) ? 0.35 : 1,
                    backgroundColor: active === i ? c.wash : c.card,
                    borderRadius: 14,
                    minHeight: 48,
                    padding: 12
                  }}
                >
                  <Row>
                    {mark?.(v)}
                    {colors[v] && (
                      <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: colors[v] }} />
                    )}
                    <T style={{ flex: 1 }}>{v}</T>
                    {v === value && <Check size={18} color={c.blue} />}
                  </Row>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  )
}
