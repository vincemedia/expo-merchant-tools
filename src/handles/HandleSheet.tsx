// Profile → Get a handle / Change handle: the creation sheet's handle field
// (HandleField) and checkout (HandleCheckout), for a wallet that's already
// made. A wallet with no handle (imported, made before handles, or whose
// first claim failed) registers one; a wallet with one changes it. A change
// lets the old handle go: the registry holds it for this wallet for 30 days,
// so that's said before anything is sent (and, for a bought handle, that its
// subscription goes on until it's cancelled).
//
// A paid handle's purchase is acknowledged with the store only once the
// registry has granted the claim (onPurchased throws otherwise, and
// HandleCheckout leaves it unfinished).
import React, { useEffect, useRef, useState } from 'react'
import { Linking, StyleSheet, Text, View } from 'react-native'
import { AlertTriangle } from 'lucide-react-native'
import { font, usePalette } from '../theme'
import { BottomSheet, afterSheetCloses } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { showToast } from '../ui/Toast'
import { HandleCheckout } from '../onboarding/HandleCheckout'
import { generatedName, isGeneratedPattern } from './generator'
import { HandleField, useHandlePicker, type CheckAvailability } from './HandleField'
import { RELEASE_HOLD_DAYS, type HandleClaim } from './claim'
import { chooseFallback } from './fallback'
import { MANAGE_URL, STORE_NAME } from './store'
import { PAID_HANDLES } from './flags'
import type { HandlePurchase } from './useHandleStore'
import { useAppRich, useAppT } from '../i18n'

/** One more go for a claim the registry didn't answer, before the subscription is left unconfirmed. */
const PAID_RETRIES = 2
const RETRY_MS = 1500
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

export type Claim = (
  handle: string,
  displayName: string,
  purchase?: Omit<HandlePurchase, 'raw'>,
  fallbackHandle?: string
) => Promise<HandleClaim>

export function HandleSheet(props: {
  open: boolean
  onOpenChange: (o: boolean) => void
  /** the wallet's handle now (handle@domain), or null for none */
  current: string | null
  domain: string | null
  checkAvailability: CheckAvailability
  claim: Claim
  /** the free handle this wallet's paid handle falls back to, when it has one kept */
  fallbackHandle?: string | null
  /** a handle to open on instead of a generated one (one that was let go and can be bought back) */
  initialHandle?: string
}) {
  // a fresh field (and generated handle) each time it opens
  const round = useRef(0)
  const wasOpen = useRef(props.open)
  if (props.open && !wasOpen.current) round.current += 1
  wasOpen.current = props.open
  return <HandleSheetRound key={round.current} {...props} />
}

function HandleSheetRound({
  open,
  onOpenChange,
  current,
  domain,
  checkAvailability,
  claim,
  fallbackHandle = null,
  initialHandle
}: React.ComponentProps<typeof HandleSheet>) {
  const palette = usePalette()
  const t = useAppT()
  const rich = useAppRich()
  const was = current ? current.split('@')[0] : null
  const picker = useHandlePicker({ checkAvailability, current: was })
  const { gen, handle, check, ready } = picker
  const { setText } = picker
  useEffect(() => {
    if (initialHandle) setText(initialHandle)
  }, [initialHandle, setText])
  const [view, setView] = useState<'pick' | 'confirm'>('pick')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // the checkout shows once this sheet has closed, and this one comes back once it has (afterSheetCloses);
  // the whole flow stays open to the caller meanwhile
  const [checkout, setCheckout] = useState<{ handle: string } | null>(null)
  const [checkoutShown, setCheckoutShown] = useState(false)
  const paid = PAID_HANDLES && check.ok && check.kind === 'custom'
  const wasBought = PAID_HANDLES && !!was && !isGeneratedPattern(was)
  // the free handle a paid one would fall back to: the generated one held now, the one kept, or this sheet's
  const fallback = chooseFallback(current, fallbackHandle, () => gen.handle)

  const close = () => {
    if (!busy) onOpenChange(false)
  }

  const done = (outcome: HandleClaim, name: string) => {
    if (outcome.kind === 'claimed') {
      showToast(current ? t('home.handles.sheet.nowYours', { name }) : t('home.handles.sheet.yours', { name }), {
        type: 'success'
      })
      onOpenChange(false)
    } else if (outcome.kind === 'kept') {
      showToast(outcome.message, { type: 'error' })
      onOpenChange(false)
    } else if (outcome.kind === 'pending') {
      showToast(t('home.handles.sheet.beingClaimed', { name }), { type: 'info', description: outcome.message })
      onOpenChange(false)
    } else if (outcome.kind === 'released') {
      showToast(t('home.handles.sheet.letGoToast'), { type: 'info' })
      setView('pick')
    } else {
      setError(outcome.message)
      setView('pick')
    }
  }

  /** The free handle, now. */
  const claimFree = async (h: string, name: string) => {
    setBusy(true)
    setError(null)
    try {
      done(await claim(h, name), h)
    } finally {
      setBusy(false)
    }
  }

  const go = () => {
    if (!ready || busy) return
    if (current && view === 'pick') {
      setError(null)
      setView('confirm')
      return
    }
    if (paid) {
      setCheckout({ handle })
      afterSheetCloses(() => setCheckoutShown(true))
      return
    }
    void claimFree(handle, generatedName(gen))
  }

  /** Back from the checkout: to this sheet, or (once the handle is granted) out altogether. */
  const leaveCheckout = (finished: boolean) => {
    setCheckoutShown(false)
    afterSheetCloses(() => {
      setCheckout(null)
      if (finished) onOpenChange(false)
    })
  }

  const label = paid
    ? t('home.handles.sheet.continueSubscribe')
    : current
      ? t('home.handles.sheet.changeButton', { handle })
      : t('home.handles.sheet.getButton', { handle })

  return (
    <>
      <BottomSheet
        open={open && !checkout}
        onOpenChange={o => (o ? onOpenChange(true) : close())}
        onBack={view === 'confirm' ? () => !busy && setView('pick') : undefined}
        title={
          view === 'confirm'
            ? t('home.handles.sheet.changeTo', { handle })
            : current
              ? t('home.handles.sheet.change')
              : t('home.handles.sheet.get')
        }
        description={
          view === 'confirm'
            ? undefined
            : current
              ? t('home.handles.sheet.nowChange', { was })
              : PAID_HANDLES
                ? t('home.handles.sheet.nowPaid')
                : t('home.handles.sheet.now')
        }
      >
        {view === 'confirm' && was ? (
          <View style={[styles.notice, { backgroundColor: palette.secondary }]}>
            <AlertTriangle size={18} color={palette.foreground} />
            <View style={styles.noticeText}>
              <Text style={[font(400), styles.body, { color: palette.foreground }]}>
                {rich(
                  'home.handles.sheet.letGo',
                  { b: c => <Text style={font(700)}>{c}</Text> },
                  { was, days: RELEASE_HOLD_DAYS }
                )}
              </Text>
              {wasBought && (
                <Text style={[font(400), styles.body, { color: palette.foreground }]}>
                  {rich(
                    'home.handles.sheet.renewing',
                    {
                      link: c => (
                        <Text
                          accessibilityRole="link"
                          onPress={() => void Linking.openURL(MANAGE_URL)}
                          style={[font(600), { textDecorationLine: 'underline' }]}
                        >
                          {c}
                        </Text>
                      )
                    },
                    { store: STORE_NAME }
                  )}
                </Text>
              )}
            </View>
          </View>
        ) : (
          <HandleField picker={picker} onSubmit={go} />
        )}

        {error && <Text style={[font(500), styles.error, { color: palette.destructive }]}>{error}</Text>}

        <View style={!ready ? { opacity: 0.55 } : null} pointerEvents={ready ? 'auto' : 'none'}>
          <GlassButton
            size="lg"
            label={busy ? t('home.handles.sheet.claiming') : label}
            loading={busy}
            disabled={!ready || busy}
            onPress={go}
          />
        </View>
      </BottomSheet>

      {checkout && (
        <HandleCheckout
          open={checkoutShown}
          onOpenChange={o => !o && leaveCheckout(false)}
          handle={checkout.handle}
          fallback={fallback}
          freeLabel={
            current
              ? t('home.handles.sheet.changeInstead', { handle: gen.handle })
              : t('home.handles.sheet.getInstead', { handle: gen.handle })
          }
          onUseFree={() => {
            leaveCheckout(false)
            setView('pick')
            void claimFree(gen.handle, generatedName(gen))
          }}
          onPurchased={async purchase => {
            const { raw: _raw, ...receipt } = purchase
            let outcome = await claim(checkout.handle, checkout.handle, receipt, fallback)
            // the same claim again replays its journal: the registry may just have been slow
            for (let i = 0; outcome.kind === 'pending' && i < PAID_RETRIES; i++) {
              await wait(RETRY_MS)
              outcome = await claim(checkout.handle, checkout.handle, receipt, fallback)
            }
            if (outcome.kind !== 'claimed') {
              throw new Error(
                outcome.kind === 'released'
                  ? t('home.handles.notGrantedRetry', { handle: checkout.handle })
                  : t('home.handles.notGranted', { handle: checkout.handle, why: outcome.message })
              )
            }
            showToast(
              current
                ? t('home.handles.sheet.nowYours', { name: checkout.handle })
                : t('home.handles.sheet.yours', { name: checkout.handle }),
              { type: 'success' }
            )
            leaveCheckout(true)
          }}
        />
      )}
    </>
  )
}

const styles = StyleSheet.create({
  notice: { flexDirection: 'row', gap: 10, borderRadius: 16, padding: 14 },
  noticeText: { flex: 1, gap: 8 },
  body: { fontSize: 14, lineHeight: 21 },
  error: { textAlign: 'center', fontSize: 13, lineHeight: 18 }
})
