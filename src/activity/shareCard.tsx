// Sharing a payment as a picture: the card (src/activity/PaymentCard.tsx)
// drawn out of sight at the image's own size, captured to a PNG
// (react-native-view-shot, as the printer's labels are made in
// src/print/LabelPrinterPanel.tsx) and handed to the phone's share sheet.
//
// `useShareCard` hands back the action, whether it's working, and the view to
// put in the screen's tree — the card can't be captured until it's drawn, and
// it's never meant to be seen on screen.
//
// The image is no secret (no phrase, no key), so it's left in the cache under
// a name that says what it is, as the PDF receipts are (src/ui/sharePdf.ts).
import React, { useEffect, useRef, useState } from 'react'
import { Image, PixelRatio, StyleSheet, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'
import { showToast } from '../ui/Toast'
import { appT } from '../i18n'
import { PaymentCard, type PaymentCardProps } from './PaymentCard'
import type { ActivityItem } from './items'

/** The captured image's width and height: square, big enough to send. */
const PNG_W = 1080
/** How wide the card is drawn: in points, exactly the image's pixels at this screen's scale. */
const drawWidth = () => PNG_W / PixelRatio.get()

/**
 * The picture's file name. `unique` keeps two pictures of the same payment (or
 * of two payments the same day: the Send done screen's row has no txid, and its
 * id's first characters are the same all day) from sharing one path.
 */
export const cardFileName = (tx: ActivityItem, unique?: string) =>
  `bitcoinsv-payment-${(tx.createdAt ?? new Date().toISOString()).slice(0, 10)}-${(tx.txid ?? tx.id).slice(0, 8)}${unique ? `-${unique}` : ''}.png`

/** How many times the capture is tried before the person is told. */
const CAPTURE_TRIES = 3
/** The pause between tries, and the longest wait for the card's layout. */
const RETRY_MS = 200
const LAYOUT_WAIT_MS = 1500
/**
 * What the card draws from files (the avatar, the coin and brand marks) is
 * decoded after the layout, and the capture draws what the layers hold at that
 * instant: so a floor after the paint frame (the old fixed 400 ms covered this
 * by accident), and the avatar fetched first, with a cap so a slow network
 * never holds the share up.
 */
const ASSET_FLOOR_MS = 300
const ASSET_CAP_MS = 2500

const pause = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))
/** One paint frame: the second callback runs after the frame that holds the layout. */
const paintFrame = () =>
  new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

/** The card's images are in: the avatar is fetched (capped), and a floor for the local marks to decode. */
const assetsReady = (avatarUrl?: string) =>
  Promise.race([
    Promise.all([
      pause(ASSET_FLOOR_MS),
      avatarUrl ? Promise.resolve(Image.prefetch(avatarUrl)).catch(() => false) : Promise.resolve(true)
    ]),
    pause(ASSET_CAP_MS)
  ])

export function useShareCard() {
  // the card, drawn only while it's being captured
  const [drawing, setDrawing] = useState<PaymentCardProps | null>(null)
  // the card has been laid out at its own size
  const [laidOut, setLaidOut] = useState(false)
  const [sharing, setSharing] = useState(false)
  const view = useRef<View | null>(null)
  // the capture for this card has started (the layout can report after the fallback wait)
  const started = useRef(false)
  // the last picture left in the cache, put away when the next one is made
  const last = useRef<string | null>(null)

  const share = (card: PaymentCardProps) => {
    if (sharing) return
    setSharing(true)
    setLaidOut(false)
    started.current = false
    setDrawing(card)
  }

  // once it's drawn and laid out (or, if the layout never reports, after a
  // wait): to a PNG, named for the payment, then the share sheet
  useEffect(() => {
    if (!drawing || started.current) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const run = async () => {
      if (started.current) return
      started.current = true
      try {
        /* eslint-disable @typescript-eslint/no-require-imports */
        const { File, Paths } = require('expo-file-system') as typeof import('expo-file-system')
        const { shareAsync } = require('expo-sharing') as typeof import('expo-sharing')
        /* eslint-enable @typescript-eslint/no-require-imports */
        let named: InstanceType<typeof File> | null = null
        for (let attempt = 1; !named; attempt++) {
          try {
            if (!view.current) throw new Error('the card was not drawn')
            // drawn at the image's own size, and from the view's own layers (iOS),
            // so the clipped window it sits in doesn't matter
            const tmp = await captureRef(view.current, { format: 'png', result: 'tmpfile', useRenderInContext: true })
            // a name no earlier picture has, so there's nothing at the path to clear
            const target = new File(Paths.cache, cardFileName(drawing.tx, `${Date.now().toString(36)}${attempt}`))
            // moveSync: `move` is async in expo-file-system 57, so awaiting nothing
            // left the share sheet a path the file might not be at yet
            new File(tmp).moveSync(target)
            named = target
          } catch (e) {
            console.warn(`share card: capture ${attempt} of ${CAPTURE_TRIES} failed`, e)
            if (attempt >= CAPTURE_TRIES) throw e
            await pause(RETRY_MS)
          }
        }
        if (last.current && last.current !== named.uri) {
          try {
            new File(last.current).delete()
          } catch {
            /* already gone */
          }
        }
        last.current = named.uri
        await shareAsync(named.uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: named.name })
      } catch (e) {
        console.warn('share card: the picture could not be made or shared', e)
        showToast(appT('activity.card.failed'), { type: 'error' })
      } finally {
        setDrawing(null)
        setSharing(false)
      }
    }
    if (laidOut) {
      // the layout is in: wait for it to be painted
      void paintFrame()
        .then(() => assetsReady(drawing.avatarUrl))
        .then(() => {
          if (alive) void run()
        })
    } else {
      timer = setTimeout(() => void run(), LAYOUT_WAIT_MS)
    }
    return () => {
      alive = false
      if (timer) clearTimeout(timer)
    }
  }, [drawing, laidOut])

  const offstage = drawing ? (
    <View
      pointerEvents="none"
      style={styles.offstage}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {/* the captured view carries the card's own size: Android draws the ref'd
          view at its measured bounds, so without this it takes the 1-point
          window's width and the picture comes out a sliver (iOS hides the
          fault, drawing the layer tree whatever clips it) */}
      <View
        ref={v => void (view.current = v)}
        collapsable={false}
        onLayout={e => e.nativeEvent.layout.width > 0 && setLaidOut(true)}
        style={{ width: drawWidth(), height: drawWidth() }}
      >
        <PaymentCard {...drawing} width={drawWidth()} />
      </View>
    </View>
  ) : null

  return { share, sharing, offstage }
}

const styles = StyleSheet.create({
  // drawn but not seen: a 1-point window, out of the way (the capture draws the whole view)
  offstage: { position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'hidden' }
})
