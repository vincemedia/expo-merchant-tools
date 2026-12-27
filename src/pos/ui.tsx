import { menuBounds, optionIndex, type Anchor } from './menu'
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
import { Search, Check, ChevronDown, ChevronUp, X, type LucideIcon } from 'lucide-react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { haptics } from '../ui/haptics'
import { typeStyle, useColors } from './theme'
export { light, dark, useColors } from './theme'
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
          ...typeStyle(size, bold || heading, script),
          fontVariant: ['tabular-nums'],
          color: color ?? (muted ? c.muted : c.ink),
          textAlign: center ? 'center' : 'auto'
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
export function Page({ children, style, fit, onTouch }: Kids & { fit?: boolean; onTouch?: () => void }) {
  const scroll = useRef<ScrollView>(null)
  return (
    <FormScroll.Provider value={scroll}>
      <ScrollView
        onTouchStart={onTouch}
        ref={scroll}
        style={fit ? { flexGrow: 0 } : undefined}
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
    fg = alert ? c.red : soft || quiet ? c.ink : c.onGold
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
          backgroundColor: quiet ? 'transparent' : soft ? c.well : alert ? c.card : pressed ? c.goldHover : c.gold,
          opacity: disabled ? 0.4 : 1
        },
        style,
        {
          outlineWidth: focus ? 2 : 0,
          outlineColor: c.ring,
          boxShadow: quiet || pressed ? 'none' : '2px 3px 0px ' + (soft || alert ? c.edge : c.shade),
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
  currency,
  search,
  placeholder
}: {
  label: string
  value: string
  set: (x: string) => void
  numeric?: boolean
  secret?: boolean
  currency?: string
  search?: boolean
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
            <T size={14} color={c.accentText} bold>
              Done
            </T>
          </Pressable>
        )}
      </Row>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 6,
          backgroundColor: c.well,
          borderRadius: 15,
          borderWidth: 2,
          borderColor: focus ? c.ring : 'transparent',
          paddingHorizontal: search || currency ? 10 : 0
        }}
      >
        {!!currency && (
          <T muted bold>
            {currency}
          </T>
        )}
        {search && <Search color={c.muted} size={18} />}
        <TextInput
          ref={input}
          returnKeyType={search ? 'search' : undefined}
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
            flex: 1,
            paddingVertical: 11,
            paddingHorizontal: search ? 0 : 13,
            minHeight: 50,
            fontFamily: 'Nunito',
            fontWeight: '500',
            fontSize: currency ? 24 : 17,
            ...(currency && { textAlign: 'right', fontVariant: ['tabular-nums'] }),
            color: c.ink
          }}
        />
        {search && !!value && (
          <B
            quiet
            label={copy('clear')}
            on={() => {
              set('')
              input.current?.focus()
            }}
            style={{ padding: 4, minWidth: 44, minHeight: 44 }}
          >
            <X size={18} color={c.ink} />
          </B>
        )}
      </View>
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
  const list = useRef<ScrollView>(null)
  const offsets = useRef<number[]>([])
  const [anchor, show] = useState<Anchor>(),
    [active, focus] = useState(0),
    [ring, setRing] = useState(false)
  const selected = values.indexOf(value)
  const first = selected >= 0 && !disabled.includes(value) ? selected : optionIndex(values, disabled, 0, 'Home')
  const measure = () =>
    trigger.current?.measureInWindow((x, y, w, h) => {
      if (w && h) show({ x, y, w, h })
    })
  const place = () => {
    if (first < 0) return
    Keyboard.dismiss()
    focus(first)
    measure()
  }
  useEffect(() => {
    if (!anchor) return
    const frame = requestAnimationFrame(measure)
    const hide = Keyboard.addListener('keyboardDidHide', measure)
    return () => {
      cancelAnimationFrame(frame)
      hide.remove()
    }
  }, [!!anchor, width, height, safe.top, safe.bottom, safe.left, safe.right])
  const reveal = (i: number) => {
    const row = opts.current[i],
      container = list.current?.getNativeScrollRef()
    if (!row || !container) return
    container.measureInWindow((_, top, _width, h) =>
      row.measureInWindow((_x, y, _w, height) => {
        if (y >= top && y + height <= top + h) return
        const offset = offsets.current[i]
        if (offset !== undefined) list.current?.scrollTo({ y: Math.max(0, offset - (h - height) / 2), animated: false })
      })
    )
  }
  const move = (i: number) => {
    if (i < 0) return
    focus(i)
    opts.current[i]?.focus()
    reveal(i)
  }
  function close() {
    show(undefined)
    requestAnimationFrame(() => {
      trigger.current?.focus()
      const handle = findNodeHandle(trigger.current)
      if (handle && Platform.OS !== 'web') AccessibilityInfo.setAccessibilityFocus(handle)
    })
  }
  const choose = (i: number) => {
    if (i >= 0 && i < values.length && !disabled.includes(values[i])) {
      set(values[i])
      close()
    }
  }
  function keys(e: { nativeEvent: { key: string }; preventDefault?: () => void; stopPropagation?: () => void }) {
    const k = e.nativeEvent.key
    if (!['Escape', 'Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(k)) return
    e.preventDefault?.()
    e.stopPropagation?.()
    if (k === 'Escape') return close()
    if (k === 'Enter' || k === ' ') return choose(active)
    move(optionIndex(values, disabled, active, k))
  }
  const adorn = (v: string) =>
    mark?.(v) ??
    (colors[v] ? (
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          backgroundColor: colors[v],
          borderColor: c.input,
          borderWidth: 1
        }}
      />
    ) : null)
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
        disabled={first < 0}
        accessibilityState={{ expanded: !!anchor, disabled: first < 0 }}
        accessibilityLabel={label + ', ' + value}
        ref={trigger}
        onPress={place}
        {...{
          onKeyDown: (e: { nativeEvent: { key: string }; preventDefault?: () => void }) => {
            if (!anchor && ['ArrowDown', 'ArrowUp'].includes(e.nativeEvent.key)) {
              e.preventDefault?.()
              place()
            }
          }
        }}
        onFocus={() => setRing(true)}
        onBlur={() => setRing(false)}
        style={{
          backgroundColor: c.well,
          padding: 14,
          borderRadius: 18,
          opacity: first < 0 ? 0.55 : 1,
          outlineWidth: ring || anchor ? 2 : 0,
          outlineColor: c.ring
        }}
      >
        <Row>
          {adorn(value)}
          <T bold style={{ flex: 1 }}>
            {value}
          </T>
          {anchor ? <ChevronUp size={18} color={c.ink} /> : <ChevronDown size={18} color={c.ink} />}
        </Row>
      </Pressable>
      {anchor && (
        <Modal transparent onRequestClose={close} visible onShow={() => move(first)}>
          <Pressable
            accessibilityLabel={copy('posCloseOptions')}
            onPress={close}
            style={{ position: 'absolute', inset: 0 }}
          />
          <View
            accessibilityRole="menu"
            accessibilityViewIsModal
            onAccessibilityEscape={close}
            style={{
              position: 'absolute',
              ...menuBounds(anchor, { width, height }, safe, values.length * (mark ? 64 : 48) + 14),
              borderRadius: 20,
              borderWidth: 1,
              borderColor: c.edge,
              backgroundColor: c.popover,
              boxShadow: '0px 8px 26px #0003',
              padding: 6
            }}
          >
            <ScrollView ref={list} keyboardShouldPersistTaps="always" onLayout={() => reveal(active)}>
              {values.map((v, i) => (
                <Pressable
                  key={v}
                  ref={el => {
                    opts.current[i] = el
                  }}
                  onLayout={e => {
                    offsets.current[i] = e.nativeEvent.layout.y
                    if (active === i) reveal(i)
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: v === value, disabled: disabled.includes(v) }}
                  focusable={!disabled.includes(v)}
                  disabled={disabled.includes(v)}
                  {...{ onKeyDown: keys }}
                  onFocus={() => {
                    focus(i)
                    reveal(i)
                  }}
                  onPress={() => choose(i)}
                  style={{
                    opacity: disabled.includes(v) ? 0.35 : 1,
                    backgroundColor: v === value ? c.wash : c.popover,
                    borderWidth: 1.5,
                    borderColor: active === i ? c.accentText : 'transparent',
                    borderRadius: 14,
                    minHeight: 48,
                    padding: 10
                  }}
                >
                  <Row>
                    {adorn(v)}
                    <T bold={v === value} style={{ flex: 1 }}>
                      {v}
                    </T>
                    {v === value && <Check size={18} color={c.accentText} />}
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
