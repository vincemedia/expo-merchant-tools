// Paying for a handle you picked (the prototype's HandleCheckout): a
// subscription from the App Store or Google Play, monthly or yearly (two
// months free, set in the store consoles), at the store's own price in your
// own currency. Apple and Google require their billing for this (App Store
// guideline 3.1.1, Play's payments policy), so there is no BitcoinSV or card
// option here.
//
// A purchase is granted first (onPurchased: the new wallet, its handle
// pending, the purchase kept with it) and only then acknowledged with the
// store, so a grant that fails is never charged for good. Where the store has
// nothing to sell (products not set up yet, a simulator, a dev build), it says
// so and offers the free handle instead.
//
// From the tap until the handle is granted (the store, then the registry),
// the sheet shows what it waits for and holds: it can't be closed, and
// nothing in it can be tapped, so nobody subscribes twice or leaves before
// the handle is theirs. Once the handle is granted it stays held until the
// caller closes it (the wallet is made, or Home opens).
import React, { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { Info } from 'lucide-react-native'
import { CHROME_SCALE, font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { showToast } from '../ui/Toast'
import {
  ACCOUNT_NAME,
  MANAGE_URL,
  PRIVACY_URL,
  STORE_NAME,
  TERMS_URL,
  yearlyDeal,
  type Billing
} from '../handles/store'
import { useHandleStore, type HandlePurchase } from '../handles/useHandleStore'
import { useAppRich, useAppT } from '../i18n'

const TERMS = (t: (key: string, params?: Record<string, unknown>) => string, handle: string, fallback: string) => [
  t('pay.checkout.terms.store', { store: STORE_NAME }),
  t('pay.checkout.terms.renews', { account: ACCOUNT_NAME }),
  t('pay.checkout.terms.lapse', { handle, fallback }),
  t('pay.checkout.terms.buyBack', { handle }),
  t('pay.checkout.terms.released'),
  t('pay.checkout.terms.move'),
  t('pay.checkout.terms.withdrawn', { store: STORE_NAME })
]

export function HandleCheckout({
  open,
  onOpenChange,
  handle,
  fallback,
  onUseFree,
  freeLabel,
  onPurchased
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  handle: string
  /** the free handle the wallet gets instead */
  fallback: string
  onUseFree: () => void
  /** the button that takes the free handle when the store has nothing to sell */
  freeLabel?: string
  /** grant a purchase: make the wallet with this handle pending. Throws when that failed (the purchase isn't finished then). */
  onPurchased: (purchase: HandlePurchase) => Promise<void>
}) {
  const t = useAppT()
  const rich = useAppRich()
  const palette = usePalette()
  const store = useHandleStore(handle, open)
  const [billing, setBilling] = useState<Billing>('yearly')
  const [view, setView] = useState<'pay' | 'terms'>('pay')
  const [error, setError] = useState<string | null>(null)
  // what the sheet waits for: the store's purchase sheet, a restore, or the registry granting the handle
  const [step, setStep] = useState<'buying' | 'restoring' | 'granting' | null>(null)
  // the grant follows a purchase made just now (not a subscription the account already had)
  const [bought, setBought] = useState(false)
  // the same, read at once: a second tap can come before the first one's render
  const running = useRef(false)
  const busy = step !== null || store.buying
  const plans = store.state.kind === 'ready' ? store.state.plans : {}
  const plan = plans[billing] ?? plans.yearly ?? plans.monthly
  // the yearly plan's badge and monthly cost, from the store's prices in this currency
  const deal = yearlyDeal(plans.monthly, plans.yearly)

  /**
   * Run one of the sheet's steps, once at a time: a tap while one runs does
   * nothing. A step that granted the handle (true) keeps the sheet held until
   * the caller closes it; any other end lets it go.
   */
  const hold = async (first: 'buying' | 'restoring' | 'granting', run: () => Promise<boolean>) => {
    if (running.current) return
    running.current = true
    setBought(false)
    setStep(first)
    setError(null)
    let granted = false
    try {
      granted = await run()
    } finally {
      if (!granted) {
        running.current = false
        setStep(null)
      }
    }
  }
  // closed by the caller: a later opening starts free
  useEffect(() => {
    if (open) return
    running.current = false
    setStep(null)
  }, [open])

  // granted first, then acknowledged: a grant that failed leaves it unfinished
  const grant = async (purchase: HandlePurchase) => {
    setStep('granting')
    await onPurchased(purchase)
    await store.finish(purchase).catch(e => console.warn('[handles] Could not finish the purchase:', e))
    return true
  }

  const subscribe = () =>
    hold('buying', async () => {
      if (!plan) return false
      try {
        const purchase = await store.buy(plan.billing)
        setBought(!!purchase)
        return purchase ? await grant(purchase) : false
      } catch (e) {
        setError(e instanceof Error ? e.message : t('pay.checkout.purchaseFailed'))
        return false
      }
    })

  /** The subscription the store already holds for this handle: grant it, charging nothing. */
  const useOwned = () =>
    hold('granting', async () => {
      if (store.state.kind !== 'owned') return false
      try {
        return await grant(store.state.purchase)
      } catch (e) {
        setError(e instanceof Error ? e.message : t('pay.checkout.setupFailed'))
        return false
      }
    })

  const restore = () =>
    hold('restoring', async () => {
      let found: HandlePurchase | null
      try {
        found = await store.restore()
      } catch {
        showToast(t('pay.checkout.storeUnreachable', { store: STORE_NAME }), { type: 'error' })
        return false
      }
      if (!found) {
        showToast(t('pay.checkout.noSubscription', { handle, store: STORE_NAME }), { type: 'info' })
        return false
      }
      try {
        return await grant(found)
      } catch (e) {
        setError(e instanceof Error ? e.message : t('pay.checkout.setupFailed'))
        return false
      }
    })

  // the button's words while the sheet waits, and the line under it once the store has been paid
  const waitingLabel =
    step === 'granting'
      ? t('pay.checkout.settingUp', { handle })
      : step === 'restoring'
        ? t('pay.checkout.checking', { store: STORE_NAME })
        : t('pay.checkout.waiting', { store: STORE_NAME })
  const granting =
    step === 'granting' ? (
      <Text accessibilityLiveRegion="polite" style={[font(500), styles.renews, { color: palette.foreground }]}>
        {t(bought ? 'pay.checkout.grantingBought' : 'pay.checkout.granting', { handle })}
      </Text>
    ) : null

  const link = (label: string, url: string) => (
    <Text
      key={label}
      accessibilityRole="link"
      onPress={() => !busy && void Linking.openURL(url)}
      style={[font(600), { color: palette.foreground, textDecorationLine: 'underline' }]}
    >
      {label}
    </Text>
  )

  return (
    <BottomSheet
      open={open}
      locked={busy}
      onOpenChange={o => {
        if (busy) return
        if (!o) setView('pay')
        onOpenChange(o)
      }}
      onBack={() => (view === 'pay' ? !busy && onOpenChange(false) : setView('pay'))}
      title={view === 'terms' ? t('pay.checkout.handleTerms') : t('pay.checkout.title', { handle })}
      description={
        view === 'terms' ? t('pay.checkout.shortVersion') : t('pay.checkout.length', { count: handle.length })
      }
    >
      {view === 'terms' ? (
        <View style={styles.terms}>
          {TERMS(t, handle, fallback).map(line => (
            <View key={line} style={styles.term}>
              <View style={[styles.bullet, { backgroundColor: palette.mutedForeground + '99' }]} />
              <Text style={[font(400), styles.termText, { color: palette.foreground }]}>{line}</Text>
            </View>
          ))}
        </View>
      ) : store.state.kind === 'owned' ? (
        <>
          <View style={[styles.notice, { backgroundColor: palette.secondary }]}>
            <Info size={18} color={palette.foreground} />
            <Text style={[font(400), styles.noticeText, { color: palette.foreground }]}>
              {rich(
                'pay.checkout.owned',
                { b: c => <Text style={font(700)}>{c}</Text> },
                { account: ACCOUNT_NAME, handle }
              )}
            </Text>
          </View>
          {error && <Text style={[font(500), styles.error, { color: palette.destructive }]}>{error}</Text>}
          <GlassButton
            size="lg"
            label={busy ? waitingLabel : t('pay.checkout.useMine', { handle })}
            loading={busy}
            onPress={() => void useOwned()}
          />
          {granting}
          <View style={styles.links}>
            <Pressable onPress={onUseFree} accessibilityRole="button" hitSlop={8} disabled={busy} style={styles.linkHit}>
              <Text style={[font(600), styles.link, { color: palette.mutedForeground }]}>
                {t('pay.checkout.useFree', { fallback })}
              </Text>
            </Pressable>
          </View>
        </>
      ) : store.state.kind === 'unavailable' ? (
        <>
          <View style={[styles.notice, { backgroundColor: palette.secondary }]}>
            <Info size={18} color={palette.foreground} />
            <Text style={[font(400), styles.noticeText, { color: palette.foreground }]}>
              {rich(
                store.state.allInUse ? 'pay.checkout.allInUse' : 'pay.checkout.notSelling',
                { b: c => <Text style={font(700)}>{c}</Text> },
                { account: ACCOUNT_NAME, store: STORE_NAME, fallback, handle }
              )}
            </Text>
          </View>
          <GlassButton size="lg" label={freeLabel ?? t('pay.checkout.createAs', { fallback })} onPress={onUseFree} />
        </>
      ) : (
        <>
          {/* yearly or monthly, at the store's prices; yearly first, as it's picked to start */}
          <View accessibilityRole="radiogroup" accessibilityLabel={t('pay.checkout.billing')} style={styles.billing}>
            {(['yearly', 'monthly'] as const).map(b => {
              const on = (plan?.billing ?? billing) === b
              const p = plans[b]
              const badge = b === 'yearly' ? deal.badge : null
              return (
                <Pressable
                  key={b}
                  onPress={() => setBilling(b)}
                  disabled={store.state.kind !== 'ready' || !p || busy}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on, disabled: !p }}
                  accessibilityLabel={[
                    b === 'monthly' ? t('pay.checkout.monthly') : t('pay.checkout.yearly'),
                    p && t(b === 'monthly' ? 'pay.checkout.priceMonth' : 'pay.checkout.priceYear', { price: p.price }),
                    badge
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  style={styles.plan}
                >
                  {/* the row's ring, drawn under its contents so the badge sits on top of it */}
                  <View
                    pointerEvents="none"
                    style={[
                      styles.ring,
                      { boxShadow: on ? `0 0 0 2px ${palette.foreground}` : `0 0 0 1px ${palette.border}` }
                    ]}
                  />
                  <View
                    style={[
                      styles.radio,
                      on
                        ? { borderWidth: 6, borderColor: palette.foreground }
                        : { borderColor: palette.mutedForeground }
                    ]}
                  />
                  <View style={styles.planText}>
                    <Text style={[font(600), styles.planLabel, { color: palette.foreground }]}>
                      {b === 'monthly' ? t('pay.checkout.monthly') : t('pay.checkout.yearly')}
                    </Text>
                    {b === 'yearly' && deal.perMonth && (
                      <Text style={[font(400), styles.planNote, { color: palette.mutedForeground }]}>
                        {t('pay.checkout.perMonthBilledYearly', { price: deal.perMonth })}
                      </Text>
                    )}
                  </View>
                  {p ? (
                    <Text style={[font(700), styles.planPrice, { color: palette.foreground }]}>
                      {p.price}
                      <Text style={[font(500), styles.planPer, { color: palette.mutedForeground }]}>
                        /{b === 'monthly' ? t('pay.checkout.perMo') : t('pay.checkout.perYr')}
                      </Text>
                    </Text>
                  ) : (
                    <ActivityIndicator size="small" color={palette.mutedForeground} />
                  )}
                  {badge && (
                    <View style={[styles.free, { backgroundColor: palette.gold }]}>
                      <Text
                        numberOfLines={1}
                        maxFontSizeMultiplier={CHROME_SCALE}
                        style={[font(700), styles.freeText, { color: palette.goldForeground }]}
                      >
                        {badge}
                      </Text>
                    </View>
                  )}
                </Pressable>
              )
            })}
          </View>

          {error && <Text style={[font(500), styles.error, { color: palette.destructive }]}>{error}</Text>}
          {store.state.kind === 'ready' && store.state.maybeOwned && (
            <Text style={[font(400), styles.renews, { color: palette.mutedForeground }]}>
              {t('pay.checkout.maybeOwned', { account: ACCOUNT_NAME, handle })}
            </Text>
          )}

          <GlassButton
            size="lg"
            label={
              busy
                ? waitingLabel
                : plan
                  ? t(plan.billing === 'monthly' ? 'pay.checkout.subscribeMonth' : 'pay.checkout.subscribeYear', {
                      price: plan.price
                    })
                  : t('pay.checkout.subscribe')
            }
            loading={busy}
            disabled={!plan}
            onPress={() => void subscribe()}
          />
          {granting}

          {/* what the subscription is, as the App Store asks it be said (3.1.2): price, period, renewal, how to cancel */}
          <Text style={[font(400), styles.renews, { color: palette.mutedForeground }]}>
            {rich(
              plan
                ? plan.billing === 'monthly'
                  ? 'pay.checkout.renewsMonth'
                  : 'pay.checkout.renewsYear'
                : 'pay.checkout.renews',
              { a: c => link(c, MANAGE_URL) },
              { price: plan?.price, account: ACCOUNT_NAME }
            )}
          </Text>
          <Text style={[font(400), styles.legal, { color: palette.mutedForeground }]}>
            {link(t('pay.checkout.termsOfUse'), TERMS_URL)} · {link(t('pay.checkout.privacyPolicy'), PRIVACY_URL)} ·{' '}
            <Text
              accessibilityRole="link"
              onPress={() => !busy && setView('terms')}
              style={[font(600), { color: palette.foreground, textDecorationLine: 'underline' }]}
            >
              {t('pay.checkout.handleTerms')}
            </Text>
          </Text>

          <View style={styles.links}>
            <Pressable onPress={() => void restore()} accessibilityRole="button" hitSlop={8} disabled={busy} style={styles.linkHit}>
              <Text style={[font(600), styles.link, { color: palette.foreground }]}>{t('pay.checkout.restore')}</Text>
            </Pressable>
            <Pressable onPress={onUseFree} accessibilityRole="button" hitSlop={8} disabled={busy} style={styles.linkHit}>
              <Text style={[font(600), styles.link, { color: palette.mutedForeground }]}>
                {t('pay.checkout.useFree', { fallback })}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  terms: { gap: 12, paddingBottom: 8 },
  term: { flexDirection: 'row', gap: 10 },
  bullet: { marginTop: 8, width: 6, height: 6, borderRadius: 3 },
  termText: { flex: 1, fontSize: 14, lineHeight: 22.75 },
  notice: { flexDirection: 'row', gap: 10, borderRadius: 16, padding: 14 },
  noticeText: { flex: 1, fontSize: 14, lineHeight: 21 },
  billing: { gap: 12, paddingTop: 10 },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  radio: { flexShrink: 0, width: 20, height: 20, borderRadius: 10, borderWidth: 1.5 },
  planText: { flex: 1, gap: 2 },
  planLabel: { fontSize: 15, lineHeight: 20 },
  planNote: { fontSize: 12, lineHeight: 16 },
  planPrice: { fontSize: 20, lineHeight: 28, fontVariant: ['tabular-nums'] },
  planPer: { fontSize: 13 },
  ring: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, borderRadius: 16 },
  free: { position: 'absolute', top: -9, left: 14, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  freeText: { fontSize: 11, lineHeight: 14 },
  error: { textAlign: 'center', fontSize: 13, lineHeight: 18 },
  renews: { textAlign: 'center', fontSize: 13, lineHeight: 19 },
  legal: { textAlign: 'center', fontSize: 13, lineHeight: 19 },
  // wraps to a second line rather than pushing either link off the edge
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 24, rowGap: 8, paddingBottom: 4 },
  linkHit: { flexShrink: 1 },
  link: { textAlign: 'center', fontSize: 13, lineHeight: 18 }
})
