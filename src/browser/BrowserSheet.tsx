// What the Home card opens: the browser guide in a sheet, the way the other
// Home cards open theirs (Backup, Sync). Settings reaches the same guide as a
// pushed screen instead — src/browser/BrowserGuide.tsx holds the words.
import React from 'react'
import { StyleSheet, View } from 'react-native'
import { BottomSheet } from '../ui/BottomSheet'
import { useAppT } from '../i18n'
import { browserGuideBlurb, browserGuideTitle, BrowserGuide } from './BrowserGuide'

export function BrowserSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  // read for the language change: the title and blurb below are looked up fresh each render
  useAppT()
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={browserGuideTitle()} description={browserGuideBlurb()}>
      <View style={styles.pad}>
        <BrowserGuide />
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 20, paddingBottom: 12 }
})
