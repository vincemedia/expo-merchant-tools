// The way to the Post-quantum vault on a phone that holds both kinds (an earlier version let one wallet set up two).
// Nothing at all on every other phone: there, Vault itself shows the vault it has.
import React from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { ChevronRight, ShieldCheck } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { bsvFigure } from '../activity/format'
import { usePrefs } from '../state/prefs'
import { useAppT } from '../i18n'
import { usePqcVault } from './usePqcVault'

export function PqcCard() {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const prefs = usePrefs()
  const { stored, balance, holds } = usePqcVault()
  if (!stored || !holds) return null
  const line =
    stored.kind === 'damaged'
      ? t('vaultPqc.card.problem')
      : prefs.privacy
        ? t('vaultPqc.card.hidden')
        : t('vaultPqc.card.holds', { amount: balance === null ? '…' : bsvFigure(balance) })
  return (
    <Pressable
      onPress={() => router.push('/vault/pq')}
      accessibilityRole="button"
      accessibilityLabel={`${t('vaultPqc.title')}. ${line}`}
      style={({ pressed }) => [styles.card, { backgroundColor: palette.secondary }, pressed && styles.pressed]}
    >
      <ShieldCheck size={22} color={palette.foreground} />
      <View style={styles.words}>
        <Text style={[font(600), styles.title, { color: palette.foreground }]}>{t('vaultPqc.title')}</Text>
        <Text style={[font(400), styles.line, { color: palette.mutedForeground }]}>{line}</Text>
      </View>
      <ChevronRight size={18} color={palette.mutedForeground} />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, padding: 14 },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontSize: 15, lineHeight: 20 },
  line: { fontSize: 13, lineHeight: 18 }
})
