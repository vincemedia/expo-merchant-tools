// What a vault looks like once it is set up: the same page for both kinds. What differs is said in `protectedBy`,
// and in what `children` adds.
import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowDownToLine, ArrowUpFromLine, KeyRound, ShieldCheck, Vault as VaultIcon } from 'lucide-react-native'
import { TxRow } from '../activity/TxRow'
import { useAppT } from '../i18n'
import { useDisplayCurrency } from '../state/displayCurrency'
import { usePrefs } from '../state/prefs'
import { font, usePalette } from '../theme'
import { BsvMark } from '../ui/BsvMark'
import { CoinName } from '../ui/CoinName'
import { ColumnEdges } from '../ui/ColumnEdges'
import { GlassButton } from '../ui/GlassButton'
import { HeroMoney, Money } from '../ui/Money'
import { PageHeader } from '../ui/PageHeader'
import { ViewInfo } from '../ui/ViewInfo'
import { column } from '../ui/layout'

const SATS_PER_BSV = 100_000_000

export function VaultShell({ info, children }: { info: string; children: React.ReactNode }) {
  const palette = usePalette()
  const t = useAppT()
  const insets = useSafeAreaInsets()
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.headerPad}>
        <PageHeader title={t('vault.title')} action={<ViewInfo about={t('vault.title')} text={info} />} />
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  )
}

export function VaultSummary({
  info,
  sats,
  protectedBy,
  moves,
  onKeys,
  onMoveIn,
  onTakeOut,
  takeOutOff = false,
  children,
  below
}: {
  info: string
  /** null: not known yet, which is never shown as 0 */
  sats: number | null
  protectedBy: string
  moves: React.ComponentProps<typeof TxRow>['tx'][]
  onKeys: () => void
  /** absent: this vault takes no deposit now */
  onMoveIn?: () => void
  onTakeOut?: () => void
  takeOutOff?: boolean
  /** between what is inside and the last moves */
  children?: React.ReactNode
  /** under the buttons */
  below?: React.ReactNode
}) {
  const palette = usePalette()
  const t = useAppT()
  const prefs = usePrefs()
  const { fromSats } = useDisplayCurrency()
  return (
    <VaultShell info={info}>
      <View style={styles.hero}>
        <View style={styles.eyebrow}>
          <VaultIcon size={14} color={palette.mutedForeground} />
          <Text style={[font(600), styles.eyebrowText, styles.shrink, { color: palette.mutedForeground }]}>
            {t('vault.page.inYourVault')}
          </Text>
        </View>
        {sats === null ? (
          <Text style={[font(800), styles.amount, { color: palette.foreground }]}>…</Text>
        ) : (
          <View
            accessible
            accessibilityLabel={
              prefs.privacy
                ? t('vault.page.inYourVaultHidden')
                : t('vault.page.inYourVaultAmount', { amount: sats / SATS_PER_BSV })
            }
          >
            <HeroMoney
              amount={fromSats(sats) ?? 0}
              unit="usd"
              privacy={prefs.privacy}
              style={{ ...font(800), ...styles.amount, color: palette.foreground }}
            />
          </View>
        )}
        <View style={styles.protected}>
          <ShieldCheck size={16} color={palette.positive} />
          <Text style={[font(400), styles.body, styles.shrink, { color: palette.mutedForeground }]}>{protectedBy}</Text>
        </View>
      </View>

      {/* what's inside: BitcoinSV only */}
      {sats !== null && (
        <View style={styles.asset}>
          <BsvMark size={36} />
          <CoinName name="BitcoinSV" style={[font(500), styles.body, styles.flex, { color: palette.foreground }]} />
          <Money
            amount={sats / SATS_PER_BSV}
            unit="bsv"
            privacy={prefs.privacy}
            style={[font(600), styles.body, { color: palette.foreground }]}
          />
        </View>
      )}

      {children}

      {moves.length > 0 && (
        <View>
          <Text style={[font(600), styles.eyebrowText, styles.movesHeading, { color: palette.mutedForeground }]}>
            {t('vault.page.recentMoves')}
          </Text>
          <View style={styles.moves}>
            {moves.map(tx => (
              <TxRow key={tx.id} tx={tx} />
            ))}
          </View>
        </View>
      )}

      <Pressable onPress={onKeys} accessibilityRole="button" style={styles.manage}>
        <KeyRound size={16} color={palette.foreground} />
        <Text style={[font(600), styles.body, styles.shrink, { color: palette.foreground }]}>
          {t('vault.page.keysAndRecovery')}
        </Text>
      </Pressable>

      <View style={styles.footer}>
        {onMoveIn && (
          <GlassButton
            size="lg"
            label={t('vault.page.moveIn')}
            icon={<ArrowDownToLine size={18} color={palette.goldForeground} />}
            onPress={onMoveIn}
          />
        )}
        {onTakeOut && (
          <GlassButton
            size="lg"
            variant="outline"
            label={t('vault.page.takeOut')}
            icon={<ArrowUpFromLine size={18} color={palette.foreground} />}
            disabled={takeOutOff}
            onPress={onTakeOut}
          />
        )}
        {below}
      </View>
    </VaultShell>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // the other pages' px-4 around their header
  headerPad: { paddingHorizontal: 16 },
  content: { ...column, flexGrow: 1, paddingHorizontal: 16, gap: 24, paddingTop: 8 },
  body: { fontSize: 14, lineHeight: 22 },
  amount: { fontSize: 48, lineHeight: 48, letterSpacing: -1.2 },
  footer: { marginTop: 'auto', gap: 8, ...column },
  hero: { alignItems: 'center', gap: 4, paddingTop: 8 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  // text-[11px] tracking-widest
  movesHeading: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 4, paddingLeft: 4 },
  moves: { marginHorizontal: -8 },
  // text-xs tracking-widest (0.1em)
  eyebrowText: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  protected: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 8 },
  asset: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4, paddingVertical: 10 },
  flex: { flex: 1 },
  // beside an icon: wraps rather than running off the edge
  shrink: { flexShrink: 1 },
  manage: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8 }
})
