// Development builds only: one illustrated scene at a time, without a wallet,
// for checking the motion on a simulator that can't be tapped
// (docs/superpowers/2026-10-09-now-app-motion.md). Production redirects home.
//   bsv-wallet://dev-art?brief=0..6   a backup briefing screen
//   bsv-wallet://dev-art?done=1       the backed-up celebration
//   bsv-wallet://dev-art?activity=1   activity rows (tap one for its detail)
//   bsv-wallet://dev-art?notify=1     the payment-arrived toast, from a contact
//   bsv-wallet://dev-art?notify=2     the same, when its row can't be read yet
//   bsv-wallet://dev-art?cards=1      Home's small cards (a wallet with payments)
//   bsv-wallet://dev-art?nudge=1      "Back up your keys"
//   bsv-wallet://dev-art?tube=1       the tour video's loading tube
//   bsv-wallet://dev-art?creating=1   the wait while the first wallet is made
//   bsv-wallet://dev-art?handles=1    handles from each wallet, with their marks
//   bsv-wallet://dev-art?card=1..4     a payment's picture, as it's shared
//   bsv-wallet://dev-art?failed=1..4   a nearby payment that didn't go through
//                                      (1 short balance, 2 Local Network off,
//                                      3 not saved yet, 4 a cause with no copy
//                                      of its own)
import React, { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { HomeRedirect } from '../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { BackupDoneArt } from '../src/art/BackupDoneArt'
import { NotifyArt } from '../src/art/NotifyArt'
import { HomeCards } from '../src/home/HomeCards'
import { BriefingCard } from '../src/backup/BriefingCard'
import { usePalette } from '../src/theme'
import { CreatingWallet } from '../src/onboarding/CreatingWallet'
import { appT } from '../src/i18n'
import { TxRow } from '../src/activity/TxRow'
import { seedActivityForDev, type ActivityItem } from '../src/activity/useActivity'
import { notifyMoney } from '../src/notify/MoneyToast'
import { toastFor } from '../src/notify/PaymentAlerts'
import { SmallCards } from '../src/home/SmallCards'
import { BackupNudge } from '../src/home/BackupNudge'
import { CoinTube } from '../src/art/CoinTube'
import { setPref } from '../src/state/prefs'
import { Handle } from '../src/ui/Handle'
import { PaymentCard } from '../src/activity/PaymentCard'
import { NearbyFailedScreen } from '../src/pay/NearbyPayScreens'
import type { NearbyFailed } from '@bsv/expo-wallet-toolbox/ui'
import { font } from '../src/theme'

const KEY = '02' + 'c4'.repeat(32)
/**
 * What the core hands the failure screen, one cause each: a dead end needs two
 * phones and an empty wallet to reach for real, which a simulator cannot do.
 * The first is @bsv/sdk's own insufficient-funds sentence, verbatim.
 */
const FAILURES: NearbyFailed[] = [
  {
    detail:
      'Insufficient funds in the available inputs to cover the cost of the required outputs and the transaction fee (1420 more satoshis are needed, for a total of 102420), plus whatever would be required in order to pay the fee to unlock and spend the outputs used to provide the additional satoshis.',
    role: 'payer',
    amount: 100000,
    cause: 'insufficient-funds',
    recipientName: 'Ana Silva',
    retry: () => {},
    cancel: () => {}
  },
  {
    detail: 'Local Network access is off. Enable it in Settings to pay nearby devices.',
    role: 'payer',
    amount: 25000,
    cause: 'network-permission',
    recipientName: 'Builders Ltd',
    openSettings: () => {},
    retry: () => {},
    cancel: () => {}
  },
  {
    detail: 'The recipient couldn’t save the payment. Nothing was sent — try again.',
    role: 'payee',
    amount: 4200,
    cause: 'unsaved',
    retrySave: () => {},
    cancel: () => {}
  },
  {
    detail: 'ERR_INTERNAL: createAction failed in storage while signing the action for broadcast.',
    role: 'payer',
    amount: 1000,
    cause: 'unknown',
    recipientName: 'Ana Silva',
    checkWallet: () => {},
    retry: () => {},
    cancel: () => {}
  }
]
const now = Date.now()
const SAMPLE: ActivityItem[] = [
  {
    id: 'dev-1',
    txid: 'ab'.repeat(32),
    incoming: true,
    sats: 150000,
    title: 'Ana Silva',
    note: 'Dinner',
    counterparty: { kind: 'identityKey', value: KEY },
    status: { key: 'done', tone: 'settled' },
    statusText: 'Completed',
    pending: false,
    createdAt: new Date(now - 3600e3).toISOString(),
    rawStatus: 'completed',
    labels: []
  },
  {
    id: 'dev-2',
    txid: 'cd'.repeat(32),
    incoming: false,
    sats: -42000,
    title: 'Payment sent',
    counterparty: { kind: 'identityKey', value: '03' + '9e'.repeat(32) },
    status: { key: 'p', tone: 'attention' },
    statusText: 'Waiting to send',
    pending: true,
    offlineStatus: 'parked',
    createdAt: new Date(now - 7200e3).toISOString(),
    rawStatus: 'nosend',
    labels: []
  },
  {
    id: 'dev-3',
    txid: 'ef'.repeat(32),
    incoming: true,
    token: { figure: '+12.50', unit: 'USDsv', assetId: 'usd' },
    title: 'USDsv received',
    counterparty: null,
    status: { key: 'd', tone: 'settled' },
    statusText: 'Settled',
    pending: false,
    createdAt: new Date(now - 90000e3).toISOString(),
    rawStatus: 'completed',
    labels: ['mandala']
  },
  {
    id: 'dev-4',
    txid: '12'.repeat(32),
    incoming: false,
    sats: -1000,
    title: 'Payment sent',
    note: 'Refused by the network',
    counterparty: null,
    status: { key: 'f', tone: 'failed' },
    statusText: 'Not sent',
    pending: false,
    createdAt: new Date(now - 200000e3).toISOString(),
    rawStatus: 'failed',
    labels: []
  }
]
/** Who each sample was with, as a screen hands it to the card. */
const SAMPLE_WHO = ['ana@bitcoinsv.com', 'Builders Ltd', undefined, undefined]

export default function DevArt() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const { brief, done, activity, notify, cards, nudge, tube, handles, card, bell, tall, failed, creating } =
    useLocalSearchParams<{
      brief?: string
      done?: string
      activity?: string
      notify?: string
      cards?: string
      nudge?: string
      tube?: string
      handles?: string
      card?: string
      bell?: string
      tall?: string
      failed?: string
      creating?: string
    }>()
  useEffect(() => {
    if ((__DEV__ || process.env.EXPO_PUBLIC_E2E === '1') && nudge) setPref('backupNudge', true)
  }, [nudge])
  useEffect(() => {
    if ((!__DEV__ && process.env.EXPO_PUBLIC_E2E !== '1') || !notify) return
    seedActivityForDev(SAMPLE)
    const t = setTimeout(
      () =>
        notify === '2'
          ? notifyMoney({ title: 'You got paid', description: 'It’s in your activity now', incoming: true })
          : toastFor({ ...SAMPLE[0], contactKey: KEY }),
      600
    )
    return () => clearTimeout(t)
  }, [notify])
  if (!__DEV__ && process.env.EXPO_PUBLIC_E2E !== '1') return <HomeRedirect />
  return (
    <View
      style={[
        styles.root,
        { backgroundColor: palette.popover, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24 }
      ]}
    >
      {failed ? (
        <NearbyFailedScreen f={FAILURES[Math.min(Math.max(Number(failed), 1), FAILURES.length) - 1]} />
      ) : card ? (
        <View style={styles.center}>
          <PaymentCard
            tx={SAMPLE[Math.min(Math.max(Number(card), 1), SAMPLE.length) - 1]}
            who={SAMPLE_WHO[Math.min(Math.max(Number(card), 1), SAMPLE.length) - 1]}
            mine="vince@bitcoinsv.com"
            width={340}
          />
        </View>
      ) : handles ? (
        <View style={styles.handles}>
          {[
            'rosa@bitcoinsv.com',
            'rosa@handcash.io',
            '23@treechat.app',
            'rosa@twetch.com',
            'farm@commonsource.nl',
            'lab@mycelia.network',
            'rosa@example.org'
          ].map(h => (
            <View key={h} style={styles.handleRow}>
              <Handle handle={h} style={[font(500), { fontSize: 15, color: palette.foreground }]} />
              <Handle handle={h} qualified style={[font(400), { fontSize: 12, color: palette.mutedForeground }]} />
            </View>
          ))}
          <Handle
            handle="vince@bitcoinsv.com"
            peer={false}
            style={[font(600), { fontSize: 15, color: palette.foreground }]}
          />
        </View>
      ) : creating ? (
        <View style={styles.center}>
          <CreatingWallet label={appT('firstWallet.creating')} />
        </View>
      ) : tube ? (
        <View style={[styles.center, { backgroundColor: '#000000' }]}>
          <CoinTube loop onDark width={112} />
        </View>
      ) : cards || nudge ? (
        <View style={[styles.center, { alignItems: 'stretch' }]}>
          <SmallCards
            showTour
            showSeed
            showSync
            showBrowser
            onTour={() => {}}
            onTourDismiss={() => {}}
            onBackup={() => {}}
            onSync={() => {}}
            onSyncDismiss={() => {}}
            onBrowser={() => {}}
            onBrowserDismiss={() => {}}
          />
          {nudge ? <BackupNudge backedUp={false} onBackUp={() => {}} /> : null}
        </View>
      ) : activity || notify ? (
        <ActivitySample />
      ) : tall ? (
        <View style={[styles.center, { alignItems: 'stretch' }]}>
          <HomeCards
            showTour={false}
            showSeed={false}
            showSync={false}
            showBrowser
            onTour={() => {}}
            onBackup={() => {}}
            onSync={() => {}}
            onSyncLater={() => {}}
            onBrowser={() => {}}
            onBrowserLater={() => {}}
          />
        </View>
      ) : bell ? (
        <View style={styles.center}>
          <NotifyArt />
        </View>
      ) : done ? (
        <View style={styles.center}>
          <BackupDoneArt wallets={[{ key: 'me', bg: 'mint', portrait: 'dragon' }]} />
        </View>
      ) : (
        <BriefingCard key={brief} kind="phrase" i={Number(brief ?? 0)} seen={false} onNext={() => {}} />
      )}
    </View>
  )
}

function ActivitySample() {
  seedActivityForDev(SAMPLE)
  return (
    <View>
      {SAMPLE.map(tx => (
        <TxRow key={tx.id} tx={tx} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  handles: { paddingHorizontal: 24, gap: 18 },
  handleRow: { gap: 4 },
  root: { flex: 1, paddingHorizontal: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' }
})
