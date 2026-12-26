// From Get paid: a "BitcoinSV Accepted Here" sticker for a label printer, for
// a shop's counter or window. Its QR code opens this wallet's pay link with
// any phone camera; it holds nothing secret, so there's no device check and
// the preview is the real sticker.
//
// The size is the roll you own: the three common ones are on the row and the
// rest are behind "More sizes" (src/print/labelPlan.ts lists them). The
// preview is the sticker at that size, so picking one shows what changes.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native'
import Animated from 'react-native-reanimated'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { radii } from '../theme/tokens'
import { enter } from '../ui/motion'
import { LabelView } from './LabelView'
import { BottomSheet } from '../ui/BottomSheet'
import { LabelField } from './DesignSheet'
import { LabelPrinterPanel, SiteLink } from './LabelPrinterPanel'
import { LABEL_SIZES, acceptedLabel, labelSize, type LabelSizeId } from './labelPlan'
import { useAcceptedSticker } from './useAcceptedSticker'
import { useAppRich, useAppT } from '../i18n'

/** As tall as the preview is allowed to get: a 4 × 6 is one and a half times its own width. */
const PREVIEW_H = 300

export function StickerSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const rich = useAppRich()
  const { width: screen } = useWindowDimensions()
  const accepted = useAcceptedSticker()
  const [shop, setShop] = useState('')
  const [sizeId, setSizeId] = useState<LabelSizeId>('50x30')
  const [more, setMore] = useState(false)
  const size = labelSize(sizeId)
  // the sticker at the sheet's width, less its padding and the mat around it,
  // and never so tall that the upright one pushes everything else off screen
  const previewWidth = Math.min(screen - 32 - 32, 360, (PREVIEW_H * size.w) / size.h)
  const sticker = accepted ? acceptedLabel(accepted.sticker(shop), size) : null

  const row = LABEL_SIZES.filter(s => !s.more)
  const rest = LABEL_SIZES.filter(s => s.more)
  const picked = rest.find(s => s.id === sizeId)

  const chip = (on: boolean, text: string, onPress: () => void, icon?: React.ReactNode) => (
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
      {icon}
    </Pressable>
  )

  return (
    <BottomSheet
      open={open}
      onOpenChange={o => {
        if (!o) {
          setShop('')
          setSizeId('50x30')
          setMore(false)
        }
        onOpenChange(o)
      }}
      title={t('print.sheet.acceptedSticker')}
    >
      <View style={styles.body}>
        {/* the sticker itself, live: what you type and the roll you chose are on it */}
        {sticker && (
          <View style={[styles.mat, { backgroundColor: palette.secondary }]}>
            <View style={styles.sticker}>
              <LabelView spec={sticker.spec} width={previewWidth} size={size} />
            </View>
          </View>
        )}
        <LabelField n={null} value={shop} onChange={setShop} placeholder={t('print.sheet.shopName')} />
        <View>
          <Text style={[font(600), styles.heading, { color: palette.mutedForeground }]}>
            {t('print.sheet.sizeHeading')}
          </Text>
          <View style={styles.chips}>
            {row.map(s => chip(s.id === sizeId, s.name, () => setSizeId(s.id)))}
            {/* the rolls most people do not have, one tap away rather than on the row */}
            {chip(
              Boolean(picked),
              picked ? picked.name : t('print.sheet.moreSizes'),
              () => setMore(v => !v),
              more ? (
                <ChevronUp size={14} color={picked ? palette.inkForeground : palette.secondaryForeground} />
              ) : (
                <ChevronDown size={14} color={picked ? palette.inkForeground : palette.secondaryForeground} />
              )
            )}
          </View>
          {more && (
            <Animated.View style={[styles.chips, styles.restRow, enter({ opacity: 0, translateY: -4, duration: 200 })]}>
              {rest.map(s => chip(s.id === sizeId, s.name, () => setSizeId(s.id)))}
            </Animated.View>
          )}
        </View>
        {sticker && (
          <LabelPrinterPanel
            // a new name or a new roll: a new sticker to make
            key={`${shop}|${sizeId}`}
            previews={[sticker]}
            showPreviews={false}
            secret={false}
            size={size}
            heading={t('print.sheet.yourSticker')}
            action={t('print.sheet.makeSticker')}
            // one line: what it is made for. Where else it can be printed is
            // said again once it exists, which is when it can be acted on
            intro={rich('print.sheet.stickerIntro', { site: () => <SiteLink /> })}
            makeLabels={async () => [sticker]}
          />
        )}
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  mat: { borderRadius: radii.xl, paddingVertical: 18, alignItems: 'center' },
  sticker: { borderRadius: 6, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.18)' },
  heading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 8, paddingLeft: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  restRow: { paddingTop: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6
  },
  chipText: { fontSize: 13, lineHeight: 18 }
})
