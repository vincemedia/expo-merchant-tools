// Setting up a vault, before any key: the terms both kinds share, then which kind it is. The choice is two big
// buttons with one line each; what they mean in full is in a sheet each, for the person who wants to weigh it up.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import {
  Atom,
  ChevronRight,
  KeyRound,
  MapPin,
  Square,
  SquareCheckBig,
  CloudUpload,
  type LucideIcon
} from 'lucide-react-native'
import core from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { useAppT } from '../i18n'
import { font, usePalette } from '../theme'
import { BalancedText } from '../ui/BalancedText'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { PqcPage as Page, pq } from '../vaultPqc/PqcPage'

export type VaultKind = 'ecdsa' | 'pqc'

/** The core's own words for the terms, so both kinds of vault are agreed to in the same ones. */
const c = (key: string) => core.t(key) as string

export function VaultTerms({
  accepted,
  onAccepted,
  onNext
}: {
  accepted: boolean
  onAccepted: (yes: boolean) => void
  onNext: () => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const point = (Icon: LucideIcon, words: string) => (
    <View style={pq.row}>
      <Icon size={18} color={palette.foreground} />
      <Text style={[font(400), pq.body, pq.flex, { color: palette.foreground }]}>{words}</Text>
    </View>
  )
  const Tick = accepted ? SquareCheckBig : Square
  return (
    <Page title={t('vault.page.setUp')}>
      <BalancedText style={[font(400), pq.body, { color: palette.mutedForeground }]}>
        {t('vault.choose.terms')}
      </BalancedText>
      <View>
        {point(KeyRound, c('vault_intro_two_keys'))}
        {point(MapPin, c('vault_intro_apart'))}
        {point(CloudUpload, c('vault_intro_backup'))}
      </View>
      <Pressable
        onPress={() => onAccepted(!accepted)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: accepted }}
        style={[styles.ack, { borderColor: accepted ? palette.foreground : palette.border }]}
      >
        <Tick size={20} color={accepted ? palette.foreground : palette.mutedForeground} />
        <Text style={[font(500), pq.body, pq.flex, { color: palette.foreground }]}>{c('vault_intro_ack')}</Text>
      </Pressable>
      <View style={pq.footer}>
        <GlassButton size="lg" label={c('vault_continue')} disabled={!accepted} onPress={onNext} />
      </View>
    </Page>
  )
}

export function ChooseKind({ onBack, onChoose }: { onBack: () => void; onChoose: (kind: VaultKind) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const [about, setAbout] = useState<VaultKind | null>(null)
  // the sheet keeps its words while it slides away
  const [last, setLast] = useState<VaultKind>('ecdsa')
  const tell = (kind: VaultKind) => {
    setLast(kind)
    setAbout(kind)
  }
  const choice = (kind: VaultKind, Icon: LucideIcon) => (
    <View key={kind} style={styles.choice}>
      <Pressable
        onPress={() => onChoose(kind)}
        accessibilityRole="button"
        accessibilityLabel={`${t(`vault.choose.${kind}.name`)}. ${t(`vault.choose.${kind}.line`)}`}
        style={({ pressed }) => [styles.card, { backgroundColor: palette.secondary }, pressed && styles.pressed]}
      >
        <View style={[styles.icon, { backgroundColor: kind === 'pqc' ? palette.ink : palette.gold }]}>
          <Icon size={26} color={kind === 'pqc' ? palette.inkForeground : palette.goldForeground} />
        </View>
        <View style={[pq.flex, styles.words]}>
          <Text style={[font(700), styles.name, { color: palette.foreground }]}>{t(`vault.choose.${kind}.name`)}</Text>
          <Text style={[font(400), pq.body, { color: palette.mutedForeground }]}>{t(`vault.choose.${kind}.line`)}</Text>
        </View>
        <ChevronRight size={20} color={palette.mutedForeground} />
      </Pressable>
      <Pressable onPress={() => tell(kind)} accessibilityRole="button" hitSlop={4} style={styles.more}>
        <Text style={[font(600), pq.small, pq.underline, { color: palette.mutedForeground }]}>
          {t(`vault.choose.${kind}.what`)}
        </Text>
      </Pressable>
    </View>
  )
  return (
    <Page title={t('vault.page.setUp')} onBack={onBack}>
      <View style={pq.middle}>
        <Text style={[font(700), pq.h1, { color: palette.foreground }]}>{t('vault.choose.title')}</Text>
        <BalancedText style={[font(400), pq.body, pq.center, { color: palette.mutedForeground }]}>
          {t('vault.choose.body')}
        </BalancedText>
        <View style={styles.choices}>
          {choice('ecdsa', KeyRound)}
          {choice('pqc', Atom)}
        </View>
      </View>
      <BottomSheet
        open={about !== null}
        onOpenChange={o => !o && setAbout(null)}
        title={t(`vault.choose.${last}.what`)}
      >
        <View style={styles.about}>
          {(['how', 'limit', 'use', 'pick'] as const).map(part => (
            <View key={part}>
              <Text style={[font(600), pq.body, { color: palette.foreground }]}>{t(`vault.choose.${part}`)}</Text>
              <Text style={[font(400), pq.body, styles.part, { color: palette.mutedForeground }]}>
                {t(`vault.choose.${last}.${part}`)}
              </Text>
            </View>
          ))}
        </View>
      </BottomSheet>
    </Page>
  )
}

const styles = StyleSheet.create({
  ack: { flexDirection: 'row', gap: 12, borderWidth: 1, borderRadius: 16, padding: 14 },
  choices: { alignSelf: 'stretch', gap: 16, paddingTop: 8 },
  choice: { gap: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 22
  },
  pressed: { opacity: 0.7 },
  icon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  words: { gap: 2 },
  name: { fontSize: 18, lineHeight: 24 },
  more: { alignSelf: 'center', paddingVertical: 8, paddingHorizontal: 12 },
  about: { gap: 20 },
  part: { paddingTop: 4 }
})
