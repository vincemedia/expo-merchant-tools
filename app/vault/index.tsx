// Vault, as the prototype's app/(wallet)/vault/page.tsx: set one up, or see
// what's in it and move money in and out. Development and preview builds only
// (isVaultEnabled; never production, decision 14).
//
// Everything that touches the keys is the shared core's, unchanged: the
// enrolment wizard (EnrollWizard, at /vault/setup), key management (in this
// app's own Keys and recovery, /vault/keys), restoring a vault (VaultScreen,
// at /vault/restore), the transfers themselves (in a
// sheet here, the prototype's, src/vault/VaultMoveSheet.tsx) and the touch/PIN ceremony
// sheet mounted at the root. So unlike the prototype it's two or more
// YubiKeys with a PIN, BitcoinSV only, and money out goes back to this
// wallet's spending. Its last three moves show under what's in it.
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { HomeRedirect } from '../../src/nav/home'
import { KeyRound } from 'lucide-react-native'
import { VAULT_PQC_ACTION_LABEL, isVaultEnabled, useWallet } from '@bsv/expo-wallet-toolbox'
import { useVaultBalance } from '@bsv/expo-wallet-toolbox/ui'
import { showToast } from '../../src/ui/Toast'
import { VAULT_ELIGIBILITY_COPY, useVaultEligibility, vaultEligibility } from '../../src/vault/vaultEligibility'
import { SCAN_COPY } from '../../src/vault/scanView'
import { SETUP_SCAN_COPY, setupView } from '../../src/vault/setupScan'
import { dropKeptScan, useVaultScan } from '../../src/vault/useVaultScan'
import { ScanProgressBar } from '../../src/vault/ScanProgressBar'
import { font, usePalette } from '../../src/theme'
import { BottomSheet } from '../../src/ui/BottomSheet'
import Animated from 'react-native-reanimated'
import { GlassButton } from '../../src/ui/GlassButton'
import { coinBob, useReducedMotion } from '../../src/ui/motion'
import { BalancedText } from '../../src/ui/BalancedText'
import { HardwareKeyArt } from '../../src/vault/HardwareKeyArt'
import { useHomeData } from '../../src/state/useHomeData'
import { DevKeys } from '../../src/vault/DevKeys'
import { VaultMoveSheet, type MoveDirection } from '../../src/vault/VaultMoveSheet'
import { ABOUT_KEY } from '../../src/vault/aboutKey'
import { PqcCard } from '../../src/vaultPqc/PqcCard'
import { PqcOverview } from '../../src/vaultPqc/PqcOverview'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'
import { useVaultEnrolled } from '../../src/vault/useVaultEnrolled'
import { VaultShell, VaultSummary } from '../../src/vault/VaultSummary'
import { useActivity } from '../../src/activity/useActivity'
import { column } from '../../src/ui/layout'
import { useAppT } from '../../src/i18n'

export default function VaultPage() {
  const { enrolled, recheck } = useVaultEnrolled()
  const pqc = usePqcVault()
  // this phone holds a vault: a scan report from before it is out of date, and must not open Set up later
  useEffect(() => {
    if (enrolled) void dropKeptScan()
  }, [enrolled])
  if (!isVaultEnabled()) return <HomeRedirect />
  if (enrolled === null || pqc.stored === null) return null
  // one wallet, one vault, whichever kind it is. A phone that holds both (an earlier version allowed it) shows this
  // one with a way to the other.
  if (enrolled) return <VaultOverview />
  if (pqc.holds) return <PqcOverview vault={pqc} />
  return <VaultSetup onRestored={recheck} pqcOffered={pqc.offered} />
}

function VaultSetup({ onRestored, pqcOffered }: { onRestored: () => void; pqcOffered: boolean }) {
  const still = useReducedMotion()
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const data = useHomeData()
  const [aboutKey, setAboutKey] = useState(false)
  // An earlier vault of this wallet may be waiting on the chain. The scan that looks for it starts only on a tap:
  // it can take minutes. It only reports on a phone with no vault: a vault it finds is restored on /vault/restore,
  // with a tap. Set up with no complete scan asks first.
  const scan = useVaultScan({ onFound: onRestored, keep: true })
  const view = setupView(scan.state)
  // a report says when it was made, and a new scan is always on offer
  const scannedAt = scan.state.phase === 'done' ? scan.state.at : undefined
  // Only a scan the person ran in this visit opens Set up with no question. A report from before (kept on this
  // phone, or from an earlier visit) can miss a vault made since, so Set up asks first.
  const ranHere = useRef(false)
  const startScan = () => {
    ranHere.current = true
    void scan.scan()
  }
  const oldReport = scan.state.phase === 'done' && !ranHere.current
  // a wallet restored from a key has no phrase to bring a vault back: Set up is off (the toolbox refuses too)
  const eligibility = useVaultEligibility()
  // money goes into the first wallet's vault only: another wallet hears that here, before it writes any keys
  const firstWallet = useWallet().activeProfile === 0
  const setUp = async () => {
    // only the recovery phrase can bring a vault back (the keys carry no seed): backed up first
    if (!data.backedUp) {
      showToast(t('vault.page.backUpFirst'), { type: 'info' })
      router.push('/settings?backup=1')
      return
    }
    // a wallet restored from a key has no phrase to bring a vault back: refuse (the route checks too)
    const e = await vaultEligibility()
    if (e === 'no-mnemonic') showToast(VAULT_ELIGIBILITY_COPY.noMnemonic, { type: 'info' })
    else if (e === 'unknown') showToast(VAULT_ELIGIBILITY_COPY.unknown, { type: 'error' })
    else router.push('/vault/setup')
  }
  const askSetUp = () => {
    if (!view.confirmSetup && !oldReport) return void setUp()
    const notScanned = view.mode === 'idle'
    const old = !view.confirmSetup && oldReport
    Alert.alert(
      notScanned ? SETUP_SCAN_COPY.notScannedTitle : old ? SETUP_SCAN_COPY.oldScanTitle : SETUP_SCAN_COPY.anywayTitle,
      notScanned
        ? SETUP_SCAN_COPY.notScannedBody
        : old
          ? SETUP_SCAN_COPY.oldScanBody(scannedAt ?? '')
          : SETUP_SCAN_COPY.anywayBody,
      [
        { text: notScanned ? SETUP_SCAN_COPY.notScannedBack : SETUP_SCAN_COPY.anywayBack, onPress: startScan },
        { text: SETUP_SCAN_COPY.anywayGo, style: 'destructive', onPress: () => void setUp() }
      ]
    )
  }
  // the two kinds are restored in different ways: only the person knows which one it was
  const restoreExisting = () => {
    if (!pqcOffered) return router.push('/vault/restore')
    Alert.alert(t('vault.choose.restoreTitle'), undefined, [
      { text: t('vault.choose.ecdsa.name'), onPress: () => router.push('/vault/restore') },
      { text: t('vault.choose.pqc.name'), onPress: () => router.push('/vault/pq-restore') },
      { text: t('common.cancel'), style: 'cancel' }
    ])
  }
  return (
    <VaultShell info={t('vault.page.setupInfo')}>
      <View style={styles.setup}>
        <Animated.View
          style={
            still
              ? null
              : {
                  animationName: coinBob,
                  animationDuration: 5000,
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'ease-in-out'
                }
          }
        >
          <HardwareKeyArt />
        </Animated.View>
        <View style={styles.setupText}>
          <Text style={[font(700), styles.h1, { color: palette.foreground }]}>{t('vault.page.connectTitle')}</Text>
          <BalancedText style={[font(400), styles.body, styles.center, { color: palette.mutedForeground }]}>
            {t('vault.page.connectBody')}
          </BalancedText>
          <Pressable onPress={() => setAboutKey(true)} accessibilityRole="button" hitSlop={8}>
            <Text style={[font(600), styles.body, { color: palette.foreground }]}>{t('vault.page.whatsAYubiKey')}</Text>
          </Pressable>
        </View>
      </View>
      <View style={styles.footer}>
        {view.message && (
          <BalancedText
            style={[font(500), styles.body, styles.center, { color: palette.foreground, alignSelf: 'center' }]}
          >
            {view.message}
          </BalancedText>
        )}
        {scannedAt && (
          <Text
            style={[font(400), styles.small, styles.center, { color: palette.mutedForeground, alignSelf: 'center' }]}
          >
            {SETUP_SCAN_COPY.lastScan(scannedAt)}
          </Text>
        )}
        {scan.state.phase === 'scanning' && scan.state.progress && <ScanProgressBar progress={scan.state.progress} />}
        {view.showRestore && (
          <GlassButton size="lg" label={SETUP_SCAN_COPY.restore} onPress={() => router.push('/vault/restore')} />
        )}
        {firstWallet && (view.showSetup || view.mode === 'checking') && (
          <GlassButton
            size="lg"
            variant={view.confirmSetup || oldReport ? 'outline' : 'gold'}
            label={t('vault.page.setUp')}
            icon={
              <KeyRound
                size={18}
                color={view.confirmSetup || oldReport ? palette.foreground : palette.goldForeground}
              />
            }
            // while a scan runs the button waits for it rather than going missing until it lands
            loading={view.mode === 'checking'}
            disabled={eligibility.status === 'no-mnemonic'}
            onPress={askSetUp}
          />
        )}
        {!firstWallet && (
          <BalancedText
            style={[font(500), styles.body, styles.center, { color: palette.foreground, alignSelf: 'center' }]}
          >
            {t('vault.firstWalletOnly')}
          </BalancedText>
        )}
        {firstWallet && view.showSetup && eligibility.status === 'no-mnemonic' && (
          <BalancedText
            style={[font(400), styles.body, styles.center, { color: palette.mutedForeground, alignSelf: 'center' }]}
          >
            {VAULT_ELIGIBILITY_COPY.noMnemonic}
          </BalancedText>
        )}
        {/* never closed: restoring and taking money out must always stay possible */}
        {!view.showRestore && (
          <GlassButton size="lg" variant="outline" label={t('vault.page.restoreExisting')} onPress={restoreExisting} />
        )}
        {/* Last, and a line of text rather than a button: setting up or
            restoring is what someone came here to do, and a scan is the
            check before it — the same shape the deposit address takes
            under Get paid (app/receive.tsx).
            Both wordings take it, because they are one control in one place:
            leaving "Scan again" a button would move the scan up the screen
            and change its shape the moment a scan has run. While one runs it
            is dim rather than spinning — the bar and the line above it
            already say so (setupScan.ts: the 'scanning' view). */}
        {view.showScan && (
          <Pressable
            onPress={startScan}
            disabled={!scan.ready}
            accessibilityRole="button"
            accessibilityLabel={SCAN_COPY.button}
            accessibilityState={{ disabled: !scan.ready }}
            style={({ pressed }) => [styles.scanLink, !scan.ready ? styles.scanOff : pressed && styles.scanPressed]}
          >
            <Text style={[font(600), styles.small, styles.scanUnderline, { color: palette.mutedForeground }]}>
              {SCAN_COPY.button}
            </Text>
          </Pressable>
        )}
        {(view.showScanAgain || !!scannedAt) && (
          <Pressable
            onPress={startScan}
            disabled={scan.scanning}
            accessibilityRole="button"
            accessibilityLabel={SCAN_COPY.again}
            accessibilityState={{ disabled: scan.scanning }}
            style={({ pressed }) => [styles.scanLink, scan.scanning ? styles.scanOff : pressed && styles.scanPressed]}
          >
            <Text style={[font(600), styles.small, styles.scanUnderline, { color: palette.mutedForeground }]}>
              {SCAN_COPY.again}
            </Text>
          </Pressable>
        )}
        {__DEV__ && <DevKeys />}
      </View>

      <BottomSheet
        open={aboutKey}
        onOpenChange={setAboutKey}
        title={t('vault.page.whatsAYubiKey')}
        description={t('vault.page.aboutKeyDescription')}
      >
        <View style={styles.aboutKey}>
          {ABOUT_KEY.map(s => (
            <View key={s.h}>
              <Text style={[font(600), styles.body, { color: palette.foreground }]}>{s.h}</Text>
              <Text style={[font(400), styles.body, { color: palette.mutedForeground, paddingTop: 4 }]}>{s.p}</Text>
            </View>
          ))}
          <Text
            accessibilityRole="link"
            onPress={() => void Linking.openURL('https://www.yubico.com/products/')}
            style={[font(600), styles.body, { color: palette.foreground, textDecorationLine: 'underline' }]}
          >
            {t('vault.page.seeYubikeys')}
          </Text>
        </View>
      </BottomSheet>
    </VaultShell>
  )
}

function VaultOverview() {
  const t = useAppT()
  const router = useRouter()
  const { balance } = useVaultBalance()
  const sats = balance ?? 0
  // moving money: one sheet, in or out (the prototype's VaultMoveSheet)
  const [move, setMove] = useState<MoveDirection | null>(null)
  const [moveDir, setMoveDir] = useState<MoveDirection>('in')
  const openMove = (d: MoveDirection) => {
    setMoveDir(d)
    setMove(d)
  }
  // the last three moves between spending and the vault (the core labels them)
  const { items } = useActivity({ limit: 50 })
  const moves = (items ?? [])
    .filter(tx => tx.labels.some(l => l === 'vault-deposit' || l === 'vault-withdraw'))
    // the Post-quantum vault's moves carry the same labels: its own page shows them
    .filter(tx => !tx.labels.includes(VAULT_PQC_ACTION_LABEL))
    .slice(0, 3)
    .map(tx => ({
      ...tx,
      title: tx.labels.includes('vault-deposit') ? t('vault.page.movedToVault') : t('vault.page.movedToSpending')
    }))
  return (
    <>
      <VaultSummary
        info={t('vault.page.overviewInfo')}
        sats={sats}
        protectedBy={t('vault.page.protectedBy')}
        moves={moves}
        onKeys={() => router.push('/vault/keys')}
        onMoveIn={() => openMove('in')}
        onTakeOut={() => openMove('out')}
        below={__DEV__ && <DevKeys />}
      >
        <PqcCard />
      </VaultSummary>
      <VaultMoveSheet open={move !== null} onOpenChange={o => !o && setMove(null)} direction={moveDir} />
    </>
  )
}

const styles = StyleSheet.create({
  setup: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingVertical: 24 },
  setupText: { alignItems: 'center', gap: 8, minHeight: 128 },
  h1: { fontSize: 24, lineHeight: 32, letterSpacing: -0.5, textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 22 },
  small: { fontSize: 13, lineHeight: 18 },
  center: { textAlign: 'center', maxWidth: 320 },
  footer: { marginTop: 'auto', gap: 8, ...column },
  aboutKey: { gap: 20 },
  // the tap target is bigger than the words, without the gap above growing with it
  scanLink: { alignSelf: 'center', paddingVertical: 12, marginBottom: -12, paddingHorizontal: 12 },
  scanOff: { opacity: 0.4 },
  scanPressed: { opacity: 0.55 },
  scanUnderline: { textDecorationLine: 'underline' }
})
