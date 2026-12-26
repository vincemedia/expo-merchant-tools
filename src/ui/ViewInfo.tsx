// The prototype's ViewInfo (components/view-info.tsx): the (i) beside a
// screen's title, opening a small card under it where the wallet says what
// the view does, a sentence a line. A tap anywhere puts it away. The card
// opens and closes as the prototype's popover (components/ui/popover.tsx):
// a 100ms fade and zoom from 95%, sliding 8pt down from its top right corner
// on the way in.
import React, { useEffect, useRef, useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions, type TextStyle } from 'react-native'
import Animated, { css } from 'react-native-reanimated'
import { Info } from 'lucide-react-native'
import { font, radii, usePalette } from '../theme'
import { HeaderButton } from './HeaderButton'
import { enter, useReducedMotion } from './motion'
import { useAppT } from '../i18n'

const OUT = 100

/** animate-out fade-out-0 zoom-out-95 */
const popoverOut = css.keyframes({
  from: { opacity: 1, transform: [{ scale: 1 }] },
  to: { opacity: 0, transform: [{ scale: 0.95 }] }
})

/**
 * `*starred*` words come out bold, as the explainer's titles mark them
 * (bitcoinsv-wallet-proto/video/stage.js, `titleText`).
 *
 * One or two terms a popover, naming the thing the sentence is about, so the
 * row or the screen being described can be found by eye. Deliberately
 * authored: a component guessing which words matter would bold the wrong ones,
 * and emphasis that spreads stops being emphasis.
 */
function marked(line: string, bold: TextStyle) {
  return line
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part, i) =>
      part.length > 2 && part.startsWith('*') && part.endsWith('*') ? (
        <Text key={i} style={bold}>
          {part.slice(1, -1)}
        </Text>
      ) : (
        part
      )
    )
}

/**
 * One line per sentence, as the prototype splits them.
 *
 * A full stop, then a space, then anything that is not a lower-case letter.
 * The lower case is what keeps "50 × 30 mm. black-and-white" and "e.g. this"
 * in one piece, since an abbreviation's stop is followed by the rest of its
 * own sentence. Everything else may start one: the capital the prototype
 * looked for, but also a digit, an @handle, a bracket, and quotation marks in
 * whichever of the six shapes the copy happens to use -- each of which used to
 * run silently into the line above instead.
 */
const sentences = (text: string) =>
  text
    .split(/(?<=[.!?])\s+(?![a-z])/)
    .map(s => s.trim())
    .filter(Boolean)

export function ViewInfo({ about, text }: { about: string; text: string }) {
  const palette = usePalette()
  const t = useAppT()
  const still = useReducedMotion()
  const { width: screen } = useWindowDimensions()
  const button = useRef<View>(null)
  const [at, setAt] = useState<{ top: number; right: number } | null>(null)
  const [closing, setClosing] = useState(false)
  const open = () =>
    button.current?.measureInWindow((x, y, w, h) => {
      setClosing(false)
      setAt({ top: y + h + 8, right: Math.max(16, screen - (x + w)) })
    })
  const close = () => {
    if (still) return setAt(null)
    setClosing(true)
  }
  useEffect(() => {
    if (!closing) return
    const timer = setTimeout(() => {
      setAt(null)
      setClosing(false)
    }, OUT)
    return () => clearTimeout(timer)
  }, [closing])
  return (
    <>
      <View ref={button} collapsable={false}>
        <HeaderButton onPress={open} accessibilityLabel={t('home.ui.about', { about })}>
          {/* as bright as the buttons beside it: a muted (i) reads as disabled,
            and in dark mode it all but disappears next to them */}
          <Info size={18} color={palette.foreground} />
        </HeaderButton>
      </View>
      <Modal transparent visible={!!at} animationType="none" statusBarTranslucent onRequestClose={close}>
        <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel={t('common.close')} />
        {at && (
          <Animated.View
            accessibilityViewIsModal
            style={[
              styles.card,
              {
                top: at.top,
                right: at.right,
                maxWidth: Math.min(320, screen - 32),
                backgroundColor: palette.popover,
                // shadow-md, ring-1 ring-foreground/10
                boxShadow: `0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1), 0 0 0 1px ${palette.foreground}1a`
              },
              still
                ? null
                : closing
                  ? {
                      animationName: popoverOut,
                      animationDuration: OUT,
                      animationTimingFunction: 'ease',
                      animationFillMode: 'both'
                    }
                  : enter({ opacity: 0, scale: 0.95, translateY: -8, duration: 100 })
            ]}
          >
            {sentences(text).map(line => (
              // the card is nothing but this text, so it is the content and not an aside
              <Text
                key={line}
                // Android balances the line lengths; iOS has no such strategy
                // and ignores it. (BalancedText does this too, but its iOS half
                // centres each block, which is for centred copy, not this.)
                textBreakStrategy="balanced"
                style={[font(400), styles.line, { color: palette.foreground }]}
              >
                {marked(line, font(700))}
              </Text>
            ))}
          </Animated.View>
        )}
      </Modal>
    </>
  )
}

const styles = StyleSheet.create({
  // it grows from the corner under the (i)
  card: { position: 'absolute', borderRadius: radii['3xl'], padding: 16, gap: 6, transformOrigin: 'top right' },
  // Left, not centred. One or two lines read fine centred, which is what this
  // was for; five lines of it leave a ragged left edge and nowhere for the eye
  // to return to. The sentence-per-line split above keeps the chunking.
  line: { fontSize: 13, lineHeight: 21 }
})
