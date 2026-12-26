// Home's balance hero: "Total balance" with the privacy eye, and the total in
// big extra-bold figures. Tapping the figure flips between the display
// currency (Settings) and bitcoin; showing bitcoin, the label above gives the
// same total in the display currency. On testnet there is no price to show, so
// the flip is between the two ways of writing the one amount — BSV and
// satoshis. While the wallet opens (or its balance is still being read) a
// pulsing bar holds the figure's place; the figure fades in over it.
import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { Eye, EyeOff } from 'lucide-react-native'
import { CHROME_SCALE, font, radii, useIsDark, usePalette } from '../theme'
import Animated from 'react-native-reanimated'
import { PressScale } from '../ui/PressScale'
import { SkeletonBar } from '../ui/Skeleton'
import { enter, useReducedMotion } from '../ui/motion'
import { HeroMoney, Money, formatMoney, isBtc, type Unit } from '../ui/Money'
import { satsOf } from '../ui/moneyFormat'
import { currentDisplayCurrency, useDisplayCurrency } from '../state/displayCurrency'
import { currentDenomination, useDenomination } from '../state/denomination'
import { isE2E } from '../e2e/flags'
import { appT, useAppT } from '../i18n'

const currentIsBsv = () => currentDisplayCurrency().code === 'BSV'

/** What a unit is called out loud, and in the hint under the tap. */
const nameOf = (unit: Unit): string =>
  unit === 'bsv'
    ? 'BSV'
    : unit === 'sats'
      ? 'satoshis'
      : unit === 'dollars'
        ? appT('home.balance.usDollars')
        : currentDisplayCurrency().code

/**
 * "£12.50", "0.0015 BSV", "12,313 satoshis": a figure as a screen reader says
 * it. Satoshis are spelled out in full here — "12.3k" is for the eye, and a
 * shortened figure read aloud is worse than a long one.
 */
export const spoken = (amount: number, unit: Unit) => {
  if (!isBtc(unit) && !(unit === 'usd' && currentIsBsv())) return formatMoney(amount, unit)
  const written: Unit = currentDenomination() === 'sats' ? 'sats' : 'bsv'
  return `${formatMoney(amount, written, true)} ${nameOf(written)}`
}

export function BalanceHero({
  bsv,
  usd,
  privacy,
  loading = false,
  onTogglePrivacy
}: {
  bsv: number
  usd: number
  privacy: boolean
  /** no figure yet: a placeholder in its place */
  loading?: boolean
  onTogglePrivacy: () => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const still = useReducedMotion()
  // the figure fades in only after a wait for it, not every time Home mounts
  const [waited, setWaited] = useState(loading)
  if (loading && !waited) setWaited(true)
  const dark = useIsDark()
  const [showAlt, setShowAlt] = useState(false)
  const { currency, dollarsOf } = useDisplayCurrency()
  const { sats } = useDenomination()
  // The display currency first, its other face bitcoin — written in whichever
  // denomination is set (Settings → Denomination). With BitcoinSV as the
  // display currency bitcoin comes first, and its other face is US dollars;
  // on testnet there are none (those coins have no price), so the flip there
  // is between the two ways of writing the same amount, BSV and satoshis.
  const btc: Unit = sats ? 'sats' : 'bsv'
  const bsvFirst = currency.code === 'BSV'
  const dollars = bsvFirst ? dollarsOf(satsOf(bsv)) : null
  const primary: Unit = bsvFirst ? btc : 'usd'
  const other: Unit | null = bsvFirst ? (dollars != null ? 'dollars' : sats ? 'bsv' : 'sats') : btc
  const shown: Unit = showAlt && other ? other : primary
  // both bitcoin units take the amount in BSV; Money writes it (src/ui/Money.tsx)
  const amountIn = (u: Unit) => (u === 'bsv' || u === 'sats' ? bsv : u === 'dollars' ? (dollars ?? 0) : usd)
  // bitcoin up big: the label above gives the same total in money you know,
  // when there is a price for it — on testnet there isn't, and it says what
  // the figure is instead
  const labelUnit: Unit | null = isBtc(shown) ? (bsvFirst ? (dollars != null ? 'dollars' : null) : 'usd') : null
  // what a tap would show next, for the hint under it
  const next: Unit | null = other ? (shown === primary ? other : primary) : null
  const EyeIcon = privacy ? EyeOff : Eye
  // .hero-glow (a single text shadow is all React Native draws)
  const glow = dark
    ? { textShadowColor: 'rgba(4,7,13,0.85)', textShadowRadius: 18 }
    : { textShadowColor: 'rgba(255,255,255,0.9)', textShadowRadius: 18 }
  return (
    <View style={styles.hero}>
      <Pressable
        onPress={onTogglePrivacy}
        accessibilityRole="button"
        accessibilityLabel={privacy ? t('home.balance.show') : t('home.balance.hide')}
        style={styles.label}
      >
        {labelUnit ? (
          <Money
            amount={amountIn(labelUnit)}
            unit={labelUnit}
            privacy={privacy}
            style={[font(600), styles.labelFiat, { color: palette.mutedForeground }, glow]}
          />
        ) : (
          <Text
            maxFontSizeMultiplier={CHROME_SCALE}
            style={[font(600), styles.labelText, { color: palette.mutedForeground }, glow]}
          >
            {t('home.balance.label')}
          </Text>
        )}
        <EyeIcon size={14} color={palette.mutedForeground} />
      </Pressable>
      {loading ? (
        <SkeletonBar style={styles.placeholder} />
      ) : (
        <Animated.View style={waited && !still ? enter({ duration: 300 }) : null}>
          {/* rounded-xl transition-transform active:scale-[0.98] */}
          <PressScale
            onPress={() => other && setShowAlt(v => !v)}
            testID={isE2E ? 'home-total-balance' : undefined}
            accessibilityRole="button"
            accessibilityLabel={
              privacy
                ? t('home.balance.spokenHidden')
                : t('home.balance.spoken', { amount: spoken(amountIn(shown), shown) })
            }
            accessibilityHint={next ? t('home.balance.hint', { unit: nameOf(next) }) : undefined}
            scale={0.98}
            style={{ borderRadius: radii.xl }}
          >
            <HeroMoney
              amount={amountIn(shown)}
              unit={shown}
              privacy={privacy}
              maxFontSizeMultiplier={CHROME_SCALE}
              style={{ ...font(800), ...styles.figure, color: palette.foreground, ...glow }}
            />
          </PressScale>
        </Animated.View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  // the figure's line is as tall as its type (48/48), so it ends all but on
  // its own baseline: the room under it is this, not the line's own leading
  hero: { alignItems: 'center', gap: 4, paddingTop: 4, paddingBottom: 8 },
  label: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  labelText: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  labelFiat: { fontSize: 13, lineHeight: 16 },
  // the figure's line, as wide as a typical balance
  placeholder: { width: 168, height: 40, marginVertical: 4, borderRadius: radii.xl },
  figure: { fontSize: 48, lineHeight: 48, letterSpacing: -1.2, fontVariant: ['tabular-nums', 'lining-nums'] }
})
