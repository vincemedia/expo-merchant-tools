// What the three Post-quantum Vault screens stand on: this app's header and one column that scrolls.
import React from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { usePalette } from '../theme'
import { ColumnEdges } from '../ui/ColumnEdges'
import { PageHeader } from '../ui/PageHeader'
import { column } from '../ui/layout'

export function PqcPage({
  title,
  onBack,
  action,
  children
}: {
  title: string
  onBack?: () => void
  action?: React.ReactNode
  children?: React.ReactNode
}) {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  return (
    <View style={[pq.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      <ColumnEdges />
      <View style={pq.header}>
        <PageHeader title={title} onBack={onBack} action={action} />
      </View>
      <ScrollView
        contentContainerStyle={[pq.content, { paddingBottom: insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  )
}

export const pq = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: 16 },
  content: { ...column, flexGrow: 1, paddingHorizontal: 16, paddingTop: 8, gap: 20 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 24 },
  footer: { marginTop: 'auto', gap: 8 },
  h1: { fontSize: 24, lineHeight: 32, letterSpacing: -0.5, textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  eyebrow: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  center: { textAlign: 'center' },
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  link: { alignItems: 'center', paddingVertical: 12 },
  underline: { textDecorationLine: 'underline' }
})
