// Scan & pay (the prototype's app/(wallet)/pay/page.tsx), on the shared core
// (decision 12): scan the payee's code with the camera. A pay link (the
// website's too), identity key or address goes on to Pay with them as who to
// pay (the amount too, when the code asks for one); a handle goes on to Pay's
// search. A till's or phone's nearby-payment code hands over to
// the core's NearbyFlow, which pays over the radio it can reach (AWDL,
// Bluetooth) or falls back to a QR fountain; it is the existing app's flow,
// unchanged, so its screens are its own.
//
// The radios come first, once: what Bluetooth and Wi-Fi are for before the
// phone asks for either (src/pay/NearbyExplainer.tsx). Then it is the camera,
// full screen, from Pay's Scan & pay button: closing it goes back to Pay.
// The prototype's idle scanner tile isn't here (on the phone the scanner is
// its own screen), nor its "or hold near a phone" (a nearby payment starts
// from the till's or phone's code, scanned here).
import { decodePaymentRequest } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { NearbyFlow, QRScanner } from '@bsv/expo-wallet-toolbox/ui'
import type { Session } from '@bsv/expo-wallet-toolbox/core/localpay/session'
import { showToast } from '../src/ui/Toast'
import { NearbyConfirm } from '../src/pay/NearbyConfirm'
import {
  NearbyDoneScreen,
  NearbyFailedScreen,
  NearbySendingScreen,
  NearbyShowCodeScreen
} from '../src/pay/NearbyPayScreens'
import { scanDestination } from '../src/pay/scanDestination'
import { LINK_DOMAIN } from '../src/links/linkDomain'
import { STICKER_DOMAIN } from '../src/print/useAcceptedSticker'
import { nearbyAdvisory } from '@bsv/expo-wallet-toolbox/core/localpay/nearbyAdvisory'
import { NearbyExplainer } from '../src/pay/NearbyExplainer'
import { PageHeader } from '../src/ui/PageHeader'
import { usePalette } from '../src/theme'
import { useAppT } from '../src/i18n'

// the website domains whose links are this wallet's: the build's, and the one the stickers carry
const SCAN_DOMAINS = [LINK_DOMAIN, STICKER_DOMAIN]

export default function ScanAndPay() {
  const t = useAppT()
  const router = useRouter()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const [nearby, setNearby] = useState<Session | null>(null)
  // the scanner stops after one code: a code it can't use starts it again, fresh
  const [attempt, setAttempt] = useState(0)
  const retry = () => setAttempt(n => n + 1)
  // what the radios are for, before the phone asks: once, then remembered.
  // null until read, so a returning user never sees it flash
  const [advisorySeen, setAdvisorySeen] = useState<boolean | null>(null)
  useEffect(() => {
    let alive = true
    void nearbyAdvisory.get().then(seen => alive && setAdvisorySeen(seen))
    return () => {
      alive = false
    }
  }, [])

  if (nearby)
    return (
      <NearbyFlow
        role="payer"
        initialSession={nearby}
        onExit={() => setNearby(null)}
        dismissTo="/"
        renderPayer={{
          confirm: c => <NearbyConfirm c={c} />,
          sending: x => <NearbySendingScreen s={x} />,
          showCode: x => <NearbyShowCodeScreen q={x} />,
          done: x => <NearbyDoneScreen d={x} />
        }}
        renderFailed={x => <NearbyFailedScreen f={x} />}
      />
    )

  // before the camera, which asks for itself: the radios the payment may use
  if (advisorySeen === false)
    return (
      <View
        style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <View style={{ paddingHorizontal: 20 }}>
          <PageHeader title={t('pay.scan.title')} />
        </View>
        <NearbyExplainer
          where="pay"
          onCancel={() => router.back()}
          onContinue={() => {
            void nearbyAdvisory.set()
            setAdvisorySeen(true)
          }}
        />
      </View>
    )

  const onScan = async (data: string) => {
    // every code the app shows or takes, read in one place (src/pay/scanDestination.ts)
    const to = scanDestination(data, SCAN_DOMAINS)
    if (!to) {
      showToast(t('pay.scan.cantPay'), { type: 'error' })
      retry()
      return
    }
    // each scan is its own, so the same code scanned again is taken again; it
    // says which it is, so Pay never reads what an earlier scan left behind
    const at = Date.now()
    switch (to.kind) {
      // a pay link that doesn't read: why, as the existing app says it
      case 'refused':
        showToast(to.message, { type: 'error' })
        retry()
        return
      case 'till':
        try {
          setNearby(await decodePaymentRequest(to.code))
        } catch {
          showToast(t('pay.scan.badRequest'), { type: 'error' })
          retry()
        }
        return
      // a website's sign-in code: on to Sign in with it
      case 'signIn':
        router.replace({ pathname: '/sign-in', params: { code: to.code } })
        return
      case 'nearby':
        setNearby(to.session)
        return
      // a handle: back to Pay, which looks up who it is
      case 'handle':
        router.dismissTo({ pathname: '/send', params: { handle: to.handle, scan: `handle:${at}` } })
        return
      // a pay link, key or address: back to Pay, with them as who to pay
      // (and the amount and note, when the code says)
      case 'recipient':
        router.dismissTo({ pathname: '/send', params: { link: to.link, scan: `link:${at}` } })
    }
  }

  return <QRScanner key={attempt} onScan={onScan} onClose={() => router.back()} hintText={t('pay.scan.hint')} />
}
