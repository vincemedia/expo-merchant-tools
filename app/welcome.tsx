// Onboarding: the prototype's app/welcome/page.tsx. Three Why screens for
// people who don't care about crypto but don't want to be left behind: you
// don't need to get it, it saves you money, it doesn't want your data.
import React, { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { goHome } from '../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowLeft, CreditCard } from 'lucide-react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { useOnline } from '@bsv/expo-wallet-toolbox/ui'
import { showToast } from '../src/ui/Toast'
import { afterSheetCloses } from '../src/ui/BottomSheet'
import { font, useIsDark, useLargeText, usePalette } from '../src/theme'
import { setPref } from '../src/state/prefs'
import { BsvMark } from '../src/ui/BsvMark'
import { GlassButton } from '../src/ui/GlassButton'
import { barFill, enter, useReducedMotion } from '../src/ui/motion'
import { BalancedText } from '../src/ui/BalancedText'
import { FitArt } from '../src/ui/FitArt'
import { cubicBezier } from 'react-native-reanimated'
import { EasyArt } from '../src/art/EasyArt'
import { EggsArt } from '../src/art/EggsArt'
import { NoDataArt } from '../src/art/NoDataArt'
import { useFirstWallet } from '../src/state/useFirstWallet'
import { CreateWalletSheet } from '../src/onboarding/CreateWalletSheet'
import { HandleCheckout } from '../src/onboarding/HandleCheckout'
import { ImportWalletSheet } from '../src/restore/ImportWalletSheet'
import { usePendingSlice } from '../src/restore/useSliceLink'
import type { AvatarChoice } from '../src/onboarding/AvatarPicker'
import { generateHandle, generatedName, type GeneratedHandle } from '../src/handles/generator'
import { CreatingWallet } from '../src/onboarding/CreatingWallet'
import { useAppRich, useAppT } from '../src/i18n'

// keys, read when drawn: never the words themselves at import, or they would be fixed in the start-up language
const SCREENS = [
  { title: 'screens.welcome.why.easy.title', body: 'screens.welcome.why.easy.body' },
  { title: 'screens.welcome.why.fees.title', body: 'screens.welcome.why.fees.body' },
  { title: 'screens.welcome.why.data.title', body: 'screens.welcome.why.data.body' }
] as const

const BAR_EASE = cubicBezier(0.22, 1, 0.36, 1)
/** transition-all's default curve, for the screen dots. */
const DOT_EASE = cubicBezier(0.4, 0, 0.2, 1)
/** A dot you are not on, in dark mode: plainly there, still clearly not the one lit. */
const DOT_OFF_DARK = '#ffffff4d'
/**
 * What the first wallet starts as. Got it makes it then and there rather than
 * handing over a form, so the name is a generated one and the face is the BSV
 * dragon; both are changed later from the profile.
 */
const FIRST_AVATAR: AvatarChoice = { portrait: 'dragon', bg: 'butter', uri: null }

export default function Welcome() {
  const large = useLargeText()
  const t = useAppT()
  const rich = useAppRich()
  const palette = usePalette()
  const dark = useIsDark()
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const still = useReducedMotion()
  // ?screen=1 opens a given screen (deep links, and stepping through on a simulator)
  const params = useLocalSearchParams<{ screen?: string; create?: string; import?: string }>()
  const [screen, setScreen] = useState(() => Math.min(SCREENS.length - 1, Math.max(0, Number(params.screen) || 0)))
  useEffect(() => {
    if (params.screen != null) setScreen(Math.min(SCREENS.length - 1, Math.max(0, Number(params.screen) || 0)))
  }, [params.screen])
  // the eggs screen loops: pay by card (an egg goes), pay with BitcoinSV (it comes back, golden)
  const [phase, setPhase] = useState<'card' | 'bsv'>('card')
  useEffect(() => {
    if (screen !== 1) return
    const t = setInterval(() => setPhase(p => (p === 'card' ? 'bsv' : 'card')), 2800)
    return () => clearInterval(t)
  }, [screen])

  // the first wallet: made at the end of the Why screens, with its handle
  const { walletBuilt } = useWallet()
  const first = useFirstWallet()
  const [createOpen, setCreateOpen] = useState(params.create === '1')
  // "Used BSV Wallet before? Sign in": bring a wallet back
  const [importing, setImporting] = useState(params.import === '1')
  // a key slice's QR code scanned with the phone's camera while this screen is up: the import sheet takes it
  // (src/restore/sliceLink.ts). Not while a wallet is being made: that one comes first.
  const sliceWaiting = usePendingSlice()
  const [checkout, setCheckout] = useState<{
    handle: string
    monthly: number
    yearly: number
    avatar: AvatarChoice
    generated: GeneratedHandle
  } | null>(null)
  const [creating, setCreating] = useState(false)
  // No signal, no first wallet: it would have no headers to check payments
  // against (src/state/useChainReady.ts). Skip is held for the same reason —
  // it makes the wallet too.
  const online = useOnline()
  // the checkout sheet shows only once New wallet has closed, and New wallet comes back only once
  // the checkout has: iOS won't present a sheet over one still closing, and the swap can leave an
  // invisible sheet over the screen (afterSheetCloses)
  const [checkoutShown, setCheckoutShown] = useState(false)
  const toCheckout = (c: NonNullable<typeof checkout>) => {
    setCheckout(c)
    afterSheetCloses(() => setCheckoutShown(true))
  }
  const leaveCheckout = () => {
    setCheckoutShown(false)
    afterSheetCloses(() => setCheckout(null))
  }
  useEffect(() => {
    if (params.create === '1') setCreateOpen(true)
  }, [params.create])
  useEffect(() => {
    if (!sliceWaiting || creating || checkout || importing) return
    if (!createOpen) return setImporting(true)
    // iOS won't present a sheet over one still closing
    setCreateOpen(false)
    afterSheetCloses(() => setImporting(true))
  }, [sliceWaiting])

  const last = screen === SCREENS.length - 1
  // swipe across the screens, the same step the dots and Back take (CardStack's
  // thresholds, so a swipe feels the same here as on Home). It stops at both
  // ends: the first screen has no Back, and leaving the last one is Got it.
  const swipe = Gesture.Pan()
    .runOnJS(true)
    .activeOffsetX([-15, 15])
    .failOffsetY([-10, 10])
    .onEnd(e => {
      if (Math.abs(e.translationX) <= 50) return
      const step = e.translationX < 0 ? 1 : -1
      setScreen(s => Math.min(SCREENS.length - 1, Math.max(0, s + step)))
    })
  const finish = () => {
    if (creating || !online) return
    setPref('onboarded', true)
    if (walletBuilt) {
      goHome(router)
      return
    }
    const generated = generateHandle()
    void createWallet(generated.handle, generatedName(generated), FIRST_AVATAR)
  }

  // Home the moment the wallet is there. The handle carries on being claimed
  // behind it: Home picks a pending one up and says so when it lands.
  useEffect(() => {
    if (creating && walletBuilt) goHome(router)
  }, [creating, walletBuilt, router])

  /** true when there's a wallet afterwards (made now, or already here) */
  const createWallet = async (handle: string, displayName: string, avatar: AvatarChoice): Promise<boolean> => {
    setCreating(true)
    setPref('avatarPortrait', avatar.portrait)
    setPref('avatarBg', avatar.bg)
    setPref('avatarUri', avatar.uri)
    const outcome = await first.create(handle, displayName)
    if (outcome.kind === 'exists') {
      // a wallet was already here: nothing new was made
      goHome(router)
      return true
    } else if (outcome.kind !== 'created') {
      setCreating(false)
      showToast(outcome.kind === 'refused' ? t('screens.welcome.error.refused') : t('screens.welcome.error.failed'), {
        type: 'error'
      })
      return false
    }
    // created: the handle is claimed next, then Home (below)
    return true
  }

  // the wallet is made and its handle settled: say how it went, then Home
  useEffect(() => {
    const c = first.claimed
    if (!c) return
    if (c.kind === 'pending')
      showToast(t('screens.welcome.claim.pending', { handle: c.handle, reason: c.reason }), { type: 'info' })
    if (c.kind === 'refused')
      showToast(t('screens.welcome.claim.refused', { handle: c.handle, reason: c.reason }), { type: 'error' })
    setCreateOpen(false)
    setCheckoutShown(false)
    setCheckout(null)
    goHome(router)
  }, [first.claimed, router])
  // fade and rise in, one after another
  const rise = (i: number, base = 150) =>
    still ? null : enter({ translateY: 8, duration: 500, delay: base + i * 110 })
  const { title, body } = SCREENS[screen]
  // the fees screen shows the card before the words, so the words are one step later
  const words = screen === 1 ? 1 : 0

  return (
    <View
      style={[
        styles.root,
        { backgroundColor: palette.background, paddingTop: insets.top + 24, paddingBottom: insets.bottom + 20 }
      ]}
    >
      {/* back on the left (after the first screen), Skip right */}
      <View style={styles.header}>
        <View style={styles.side}>
          {screen > 0 && !creating && (
            <Pressable
              onPress={() => setScreen(s => Math.max(0, s - 1))}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
              style={[styles.back, { backgroundColor: palette.secondary }]}
            >
              <ArrowLeft size={16} color={palette.foreground} />
            </Pressable>
          )}
        </View>
        <View style={[styles.side, { alignItems: 'flex-end' }]}>
          {!creating && (
            <Pressable onPress={finish} accessibilityRole="button" hitSlop={10}>
              <Text style={[font(500), styles.skip, { color: palette.mutedForeground }]}>
                {t('screens.welcome.skip')}
              </Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* the detector stays put while the screen inside it is keyed, so each
          screen still remounts and replays its entrance */}
      <GestureDetector gesture={swipe}>
        <View style={styles.swipe}>
          {creating && <CreatingWallet label={t('firstWallet.creating')} />}
          {!creating && (
            // At a large font size the words alone are taller than the room
            // between the header and the footer, so the column scrolls. At a
            // normal size it stays a fixed column: there the art gives its
            // height back to the words (FitArt), which it cannot do inside a
            // scroll, where the column has no height to give.
            <ScrollView
              key={screen}
              scrollEnabled={large}
              style={styles.fill}
              contentContainerStyle={large ? styles.bodyScroll : styles.body}
              showsVerticalScrollIndicator={false}
              bounces={false}
            >
              <FitArt still={still}>
                {screen === 0 ? <EasyArt /> : screen === 1 ? <EggsArt phase={phase} /> : <NoDataArt />}
              </FitArt>
              {/* the fees screen puts its figures first and reads out from them; the
                words rise in after the card they explain, so the stagger still runs
                down the screen rather than back up it */}
              {screen === 1 && <FeeBreakdown phase={phase} rise={rise} />}
              <Animated.View style={[styles.balanced, rise(words)]}>
                <BalancedText
                  accessibilityRole="header"
                  style={[font(700), styles.title, { color: palette.foreground }]}
                >
                  {t(title)}
                </BalancedText>
              </Animated.View>
              <Animated.View style={[styles.balanced, rise(words + 1)]}>
                <BalancedText style={[font(400), styles.text, { color: palette.mutedForeground }]}>
                  {t(body)}
                </BalancedText>
              </Animated.View>
            </ScrollView>
          )}
        </View>
      </GestureDetector>

      <ImportWalletSheet
        open={importing}
        onOpenChange={setImporting}
        onDone={() => {
          setPref('onboarded', true)
          goHome(router)
        }}
      />
      <CreateWalletSheet
        open={createOpen && !checkout}
        onOpenChange={o => !creating && setCreateOpen(o)}
        domain={first.domain}
        checkAvailability={first.checkAvailability}
        busy={creating}
        onCreate={c => void createWallet(c.handle, c.displayName, c.avatar)}
        onCustom={toCheckout}
      />
      {checkout && (
        <HandleCheckout
          open={createOpen && checkoutShown}
          onOpenChange={o => !o && leaveCheckout()}
          handle={checkout.handle}
          fallback={checkout.generated.handle}
          onPurchased={async purchase => {
            // kept with the pending handle until the registry has answered: it verifies the purchase with the store when the claim is sent
            const { raw: _raw, ...receipt } = purchase
            setPref('pendingHandlePurchase', receipt)
            setPref('pendingHandleFallback', checkout.generated.handle)
            if (!(await createWallet(checkout.handle, checkout.handle, checkout.avatar))) {
              setPref('pendingHandlePurchase', null)
              setPref('pendingHandleFallback', null)
              throw new Error(t('screens.welcome.error.notPurchased'))
            }
          }}
          onUseFree={() => {
            const c = checkout
            leaveCheckout()
            void createWallet(c.generated.handle, generatedName(c.generated), c.avatar)
          }}
        />
      )}

      <View style={styles.footer}>
        <View style={[styles.dots, creating && { opacity: 0 }]} pointerEvents={creating ? 'none' : 'auto'}>
          {SCREENS.map((_, i) => (
            <Pressable
              key={i}
              onPress={() => setScreen(i)}
              accessibilityRole="button"
              accessibilityLabel={t('screens.welcome.screenDot', { n: i + 1 })}
              hitSlop={8}
            >
              <Animated.View
                style={{
                  height: 8,
                  borderRadius: 4,
                  width: i === screen ? 24 : 8,
                  // the dots carry where you are, so the ones you are not on
                  // have to be seen: the border token is 9% white, which all but
                  // disappears on the dark background
                  backgroundColor: i === screen ? palette.ink : dark ? DOT_OFF_DARK : palette.border,
                  transitionProperty: ['width', 'backgroundColor'],
                  transitionDuration: 150,
                  transitionTimingFunction: DOT_EASE
                }}
              />
            </Pressable>
          ))}
        </View>
        {/* A wallet with no headers cannot tell a real payment from an
            invented one, so there is nothing honest to do with Got it yet.
            Said above the button rather than after tapping it: the answer is
            to go and find signal, which is not a thing to learn from a
            disabled tap. Only on the last screen, where the button is the
            one that would make the wallet — the earlier ones only page. */}
        {last && !online && !creating && (
          <BalancedText style={[font(400), styles.offline, { color: palette.mutedForeground }]}>
            {t('firstWallet.why')} {t('firstWallet.blocked')}
          </BalancedText>
        )}
        <GlassButton
          testID="welcome-next"
          size="lg"
          label={
            creating
              ? t('screens.welcome.settingUp')
              : last && !online
                ? t('firstWallet.offlineTitle')
                : last
                  ? t('screens.welcome.gotIt')
                  : t('common.continue')
          }
          loading={creating}
          disabled={last && !online}
          onPress={() => (last ? finish() : setScreen(s => Math.min(SCREENS.length - 1, s + 1)))}
        />
        {/* back on a new phone: sign in with a backup. Blocked for the same
            reason: a restored wallet needs the chain to find its coins, and
            without it the wallet looks empty, which reads as lost. */}
        {!creating && (
          <Pressable
            onPress={() => online && setImporting(true)}
            disabled={!online}
            accessibilityRole="button"
            accessibilityState={{ disabled: !online }}
            testID="welcome-sign-in"
            style={[styles.signIn, !online && styles.signInOff]}
          >
            <Text style={[font(500), styles.signInText, { color: palette.mutedForeground }]}>
              {rich('screens.welcome.signInPrompt', {
                b: c => (
                  <Text style={[font(600), { color: palette.foreground, textDecorationLine: 'underline' }]}>{c}</Text>
                )
              })}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

/**
 * The same $6 box of eggs paid two ways: two bars that grow in, the card one
 * nearly full width, the BitcoinSV one barely there, and what that fee is in eggs.
 */
function FeeBreakdown({ phase, rise }: { phase: 'card' | 'bsv'; rise: (i: number, base?: number) => object | null }) {
  const t = useAppT()
  const palette = usePalette()
  const dark = useIsDark()
  const still = useReducedMotion()
  const rows = [
    {
      label: t('screens.welcome.fees.card'),
      fee: t('screens.welcome.fees.cardFee'),
      width: '100%' as const,
      color: palette.destructive,
      tint: palette.destructive + '1a'
    },
    {
      label: t('screens.welcome.fees.bsv'),
      fee: t('screens.welcome.fees.bsvFee'),
      width: '2.5%' as const,
      color: palette.positive,
      tint: palette.positive + '1f'
    }
  ]
  return (
    <Animated.View
      style={[
        styles.fees,
        {
          backgroundColor: palette.card + 'cc',
          // no outline: the card is held by its fill and its lift alone
          boxShadow: dark ? '0 2px 26px -2px rgba(255,255,255,0.10)' : '0 2px 22px -2px rgba(20,24,40,0.16)'
        },
        rise(0)
      ]}
    >
      <Text style={[font(600), styles.feesTitle, { color: palette.mutedForeground }]}>
        {t('screens.welcome.fees.heading')}
      </Text>
      <View style={styles.feeRows}>
        {rows.map((r, i) => {
          const lit = (i === 0) === (phase === 'card')
          return (
            // the row matching the carton lights up; the other steps back
            <Animated.View
              key={i}
              style={[
                styles.feeRow,
                {
                  backgroundColor: lit ? r.tint : 'transparent',
                  opacity: lit ? 1 : 0.45,
                  transitionProperty: ['backgroundColor', 'opacity'],
                  transitionDuration: 500
                }
              ]}
            >
              <View style={styles.feeTop}>
                <View style={styles.feeLabel}>
                  {/* ink badge: black with a white icon, white with black in dark mode */}
                  {i === 0 ? (
                    <View style={[styles.badge, { backgroundColor: palette.ink }]}>
                      <CreditCard size={16} color={palette.inkForeground} />
                    </View>
                  ) : (
                    <BsvMark size={28} />
                  )}
                  <Text style={[font(600), styles.feeLabelText, { color: palette.foreground }]}>{r.label}</Text>
                </View>
                <Text style={[font(800), styles.fee, { color: r.color }]}>{r.fee}</Text>
              </View>
              {/* the bar grows in, card first */}
              <View style={[styles.track, { backgroundColor: palette.secondary }]}>
                <Animated.View
                  style={[
                    {
                      height: '100%',
                      borderRadius: 4,
                      width: r.width,
                      minWidth: 6,
                      backgroundColor: r.color,
                      transformOrigin: 'left'
                    },
                    still
                      ? null
                      : {
                          animationName: barFill,
                          animationDuration: 900,
                          animationDelay: 700 + i * 500,
                          animationTimingFunction: BAR_EASE,
                          animationFillMode: 'both'
                        }
                  ]}
                />
              </View>
            </Animated.View>
          )
        })}
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 20, overflow: 'hidden' },
  // the words below are capped at 384 and centred; this row follows them, so
  // that on a tablet Skip stays beside the text rather than out in the margin
  header: {
    width: '100%',
    maxWidth: 384,
    alignSelf: 'center',
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 10
  },
  side: { flex: 1 },
  // as PageHeader's: a 32pt circle, solid, not a translucent 36
  back: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  skip: { fontSize: 14, lineHeight: 20 },
  // what the swipe is read over: the whole screen between the header and the footer
  swipe: { flex: 1, alignSelf: 'stretch' },
  // the home screen's shape, while the wallet that fills it is being made
  fill: { flex: 1 },
  // flex: 1, not flexGrow: the column is exactly the room, so FitArt can shrink into it
  body: { flex: 1, alignItems: 'center', paddingTop: 16 },
  bodyScroll: { flexGrow: 1, alignItems: 'center', paddingTop: 16 },
  title: { maxWidth: 384, textAlign: 'center', fontSize: 30, lineHeight: 37.5, letterSpacing: -0.75 },
  text: { maxWidth: 384, marginTop: 12, textAlign: 'center', fontSize: 15, lineHeight: 24.4 },
  // what the title and text animate in: as wide as the body, the text centred in it
  balanced: { alignSelf: 'stretch', alignItems: 'center' },
  footer: { width: '100%', maxWidth: 384, alignSelf: 'center', gap: 24, paddingTop: 24 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  signIn: { marginTop: -12, alignItems: 'center' },
  signInOff: { opacity: 0.45 },
  offline: { fontSize: 13, lineHeight: 18, textAlign: 'center', paddingHorizontal: 8, paddingBottom: 2 },
  signInText: { fontSize: 14, lineHeight: 20, textAlign: 'center' },
  // the words sit under the card now, so it is spaced on both sides
  fees: { marginTop: 20, marginBottom: 20, width: '100%', maxWidth: 384, borderRadius: 16, padding: 16 },
  feesTitle: { textAlign: 'center', fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  feeRows: { gap: 16, paddingTop: 12 },
  feeRow: { marginHorizontal: -8, gap: 6, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 6 },
  // the label gives way to the fee, which is a figure and stays whole
  feeTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  feeLabel: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  badge: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  feeLabelText: { flexShrink: 1, fontSize: 14, lineHeight: 20 },
  fee: { flexShrink: 0, fontSize: 24, lineHeight: 32, fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' }
})
