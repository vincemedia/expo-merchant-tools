// Restore a vault on this phone (reached from Vault, app/vault/index.tsx). The recovery phrase brings the record
// back from the chain; a YubiKey says which vault is meant. A restore only ever happens with a tap (a key from
// the scan, or transaction IDs). See src/vault/useVaultRestore.ts for the rules: a conflict restores nothing until
// the person picks a vault with a key, and a restore never writes a lock.
import React, { useState } from 'react'
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { HomeRedirect } from '../../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { isVaultEnabled } from '@bsv/expo-wallet-toolbox'
import { font, usePalette } from '../../src/theme'
import { PageHeader } from '../../src/ui/PageHeader'
import { BottomSheet } from '../../src/ui/BottomSheet'
import { BalancedText } from '../../src/ui/BalancedText'
import { GlassButton } from '../../src/ui/GlassButton'
import { TextInput } from '../../src/ui/TextInput'
import { showToast } from '../../src/ui/Toast'
import { ScanResultView } from '../../src/vault/ScanResultView'
import { ScanProgressBar } from '../../src/vault/ScanProgressBar'
import { SCAN_COPY } from '../../src/vault/scanView'
import { SETUP_SCAN_COPY } from '../../src/vault/setupScan'
import { useVaultScan } from '../../src/vault/useVaultScan'
import { RESTORE_COPY, restorePhaseText } from '../../src/vault/restoreCopy'
import { useVaultRestore } from '../../src/vault/useVaultRestore'
import { parseTxids } from '../../src/vault/txidInput'
import { column } from '../../src/ui/layout'
import { ColumnEdges } from '../../src/ui/ColumnEdges'

export default function VaultRestore() {
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const [pinOpen, setPinOpen] = useState(false)
  const [groupId, setGroupId] = useState<string | undefined>(undefined)
  const [txidText, setTxidText] = useState<string | null>(null)
  const [txidMessage, setTxidMessage] = useState<string | null>(null)
  // which result is on screen: the one from the action started last
  const [latest, setLatest] = useState<'scan' | 'restore'>('restore')
  const restore = useVaultRestore({
    onRestored: result => {
      // the vault on this phone changed: a kept scan report is out of date
      void scan.forgetKept()
      setPinOpen(false)
      showToast(result.found > 0 ? RESTORE_COPY.restored(result.found) : RESTORE_COPY.keyChecked, { type: 'success' })
      router.replace('/vault')
    }
  })
  // the txid exit shares the scan hook's read; its result replaces the restore view when it finds something
  // The scan shows what is on the chain (a vault that needs a key, an address too busy to read) before any tap. It
  // can take minutes, so it starts only on a tap, and its report is kept: the screen shows the last one. A restore
  // with a key needs no scan first. It only reports unless this phone already holds a checked vault.
  const scan = useVaultScan({ onFound: () => router.replace('/vault'), keep: true })
  if (!isVaultEnabled()) return <HomeRedirect />

  const askToForget = () =>
    Alert.alert(RESTORE_COPY.forgetTitle, RESTORE_COPY.forgetBody, [
      { text: RESTORE_COPY.cancel, style: 'cancel' },
      {
        text: RESTORE_COPY.forgetConfirm,
        style: 'destructive',
        onPress: () =>
          void restore.forgetSetup().then(ok => {
            // the vault left this phone: a scan report from before it is out of date
            if (ok) void scan.forgetKept()
            if (ok) showToast(RESTORE_COPY.forgetDone, { type: 'info' })
          })
      }
    ])

  const scanDone = scan.state.phase === 'done' ? scan.state.view : null
  const view = latest === 'scan' && scanDone ? scanDone : (restore.view ?? scanDone)
  const phaseText = restorePhaseText(restore.phase)
  const working = restore.busy || scan.scanning
  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.headerPad}>
        <PageHeader title={RESTORE_COPY.title} />
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <BalancedText style={[font(400), styles.body, { color: palette.mutedForeground }]}>
          {RESTORE_COPY.intro}
        </BalancedText>

        <View style={styles.block}>
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{RESTORE_COPY.withKeyBody}</Text>
          <GlassButton
            size="lg"
            label={RESTORE_COPY.withKey}
            disabled={working}
            onPress={() => {
              setGroupId(undefined)
              setTxidText(null)
              setPinOpen(true)
            }}
          />
        </View>

        {restore.error && !pinOpen && (
          <Text style={[font(500), styles.small, { color: palette.destructive }]}>{restore.error}</Text>
        )}

        {scan.state.phase === 'idle' && !view && (
          <View style={styles.block}>
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{SETUP_SCAN_COPY.slow}</Text>
            <GlassButton
              variant="outline"
              label={SCAN_COPY.button}
              disabled={working || !scan.ready}
              onPress={() => {
                setLatest('scan')
                void scan.scan()
              }}
            />
          </View>
        )}
        {scan.state.phase === 'scanning' && (
          <View style={styles.block}>
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
              {SCAN_COPY.scanning} {SETUP_SCAN_COPY.slow}
            </Text>
            {scan.state.progress && <ScanProgressBar progress={scan.state.progress} />}
          </View>
        )}
        {scan.state.phase === 'failed' && !view && (
          <View style={styles.block}>
            <Text style={[font(500), styles.small, { color: palette.destructive }]}>{scan.state.message}</Text>
            <GlassButton variant="outline" label={SCAN_COPY.again} disabled={working} onPress={() => void scan.scan()} />
          </View>
        )}
        {view && view === scanDone && scan.state.phase === 'done' && scan.state.at && (
          <View style={styles.block}>
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
              {SETUP_SCAN_COPY.lastScan(scan.state.at)}
            </Text>
            {!view.canScanAgain && (
              <GlassButton
                variant="outline"
                label={SCAN_COPY.again}
                disabled={working}
                onPress={() => {
                  setLatest('scan')
                  void scan.scan()
                }}
              />
            )}
          </View>
        )}
        {view && (
          <ScanResultView
            view={view}
            scanning={working}
            onScanAgain={() => {
              setLatest('scan')
              void scan.scan()
            }}
            onRestoreTxids={text => {
              // the tap comes first: the IDs are checked here, the PIN sheet opens, then the key is tapped
              const parsed = parseTxids(text)
              if (!parsed.ok) return setTxidMessage(parsed.message)
              setTxidMessage(null)
              setTxidText(text)
              setGroupId(undefined)
              setPinOpen(true)
            }}
            txidError={txidMessage}
            groupAction={{
              label: RESTORE_COPY.useThisOne,
              onPress: g => {
                // an id from the untapped report may not match once the tapped key filters the outputs:
                // only a group from a tapped result is passed on
                const fromTap = view === restore.view
                if (!fromTap) setTxidText(null)
                setGroupId(fromTap ? g.id : undefined)
                setPinOpen(true)
              }
            }}
          />
        )}

        <GlassButton variant="outline" label={RESTORE_COPY.forgetTitle} disabled={working} onPress={askToForget} />
      </ScrollView>

      <BottomSheet
        open={pinOpen}
        onOpenChange={o => !o && !restore.busy && setPinOpen(false)}
        title={txidText !== null ? RESTORE_COPY.withKeyTxids : RESTORE_COPY.withKey}
      >
        <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
          {txidText !== null ? RESTORE_COPY.withKeyTxidsBody : RESTORE_COPY.withKeyBody}
        </Text>
        <TextInput
          value={restore.pin}
          onChangeText={restore.setPin}
          placeholder={RESTORE_COPY.pinLabel}
          placeholderTextColor={palette.mutedForeground}
          accessibilityLabel={RESTORE_COPY.pinLabel}
          keyboardType="number-pad"
          secureTextEntry={restore.pin.length > 0}
          maxLength={8}
          editable={!restore.busy}
          autoFocus
          style={[font(400), styles.input, { color: palette.foreground, backgroundColor: palette.secondary }]}
        />
        {restore.busy && phaseText && (
          <Text style={[font(500), styles.small, { color: palette.foreground }]}>{phaseText}</Text>
        )}
        {restore.busy && restore.progress && (
          <>
            <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{SETUP_SCAN_COPY.slow}</Text>
            <ScanProgressBar progress={restore.progress} />
          </>
        )}
        {restore.error && (
          <Text style={[font(500), styles.small, { color: palette.destructive }]}>{restore.error}</Text>
        )}
        <GlassButton
          size="lg"
          label={RESTORE_COPY.continue}
          loading={restore.busy}
          disabled={!restore.pinOk}
          onPress={() => {
            setLatest('restore')
            const run =
              txidText !== null ? restore.restoreFromTxids(txidText, groupId) : restore.restoreWithKey(groupId)
            void run.then(r => r && setPinOpen(false))
          }}
        />
      </BottomSheet>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerPad: { paddingHorizontal: 16 },
  content: { ...column, flexGrow: 1, paddingHorizontal: 16, gap: 20, paddingTop: 8 },
  block: { gap: 8, ...column },
  body: { fontSize: 14, lineHeight: 22, textAlign: 'center' },
  small: { fontSize: 13, lineHeight: 18 },
  input: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 }
})
