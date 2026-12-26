// BSV Wallet Sync (the prototype's components/sync-setup.tsx, intro and
// status), on the shared core's encrypted backup log: every change to this
// wallet's database, encrypted on the phone with a key derived from the
// wallet's own secret, pushed to BSVA's backup service. Free and on by default
// (decision 6), so there is no recovery key, password or plan to set up: the
// recovery phrase or slices open it on a new phone. The prototype's paid
// plan comes later, when BSVA's Sync spec does.
//
// Sync is not a backup of the key itself, so it never marks the wallet
// backed up: without the phrase or slices the synced copy can't be opened.
//
// The log's encryption key comes from the seed (toolbox 2.0.0,
// m/1651209584'/n'), never from the primary key. A wallet with no seed (one
// opened from a WIF or from legacy slices) has no such key, so the core never
// pushes it and never restores it: these screens say so and offer no switch.
import React, { useCallback, useEffect, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'
import { CircleCheck, Lock, Trash2, type LucideIcon } from 'lucide-react-native'
import {
  BACKUP_CHAINS,
  TaskBackupPush,
  eraseRemoteBackup,
  getBackupUploadState,
  getBackupUrl,
  isBackupPushEnabled,
  recoverMnemonicWallet,
  setBackupPushEnabled,
  useWallet,
  type BackupChain
} from '@bsv/expo-wallet-toolbox'
import { showToast } from '../ui/Toast'
import { PrivateKey } from '@bsv/sdk'
import { SyncArt } from '../art/SyncArt'
import { useBackup } from '../state/useBackup'
import { font, radii, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { Switch } from '../ui/Switch'
import { GlassButton } from '../ui/GlassButton'
import { BalancedText } from '../ui/BalancedText'
import { column } from '../ui/layout'
import { useAppT } from '../i18n'
import { hasSeed, syncLine, syncStatusOf, type SyncStatus } from './syncStatus'

export { hasSeed, syncLine, syncStatusOf, type SyncStatus }

/** {@link hasSeed} for the open wallet. */
export function useWalletHasSeed(): boolean | null {
  const { walletBuilt, profilesSupported } = useWallet()
  return hasSeed({ walletBuilt, profilesSupported })
}

/* ---- Sync turned on or off: Home's card listens ---- */
const listeners = new Set<() => void>()
const notifySync = () => listeners.forEach(fn => fn())

/** Just whether Sync is on for this wallet (null while reading), kept current without polling. */
export function useSyncEnabled(): boolean | null {
  const { activeProfile } = useWallet()
  const [on, setOn] = useState<boolean | null>(null)
  useEffect(() => {
    let alive = true
    const read = () => void isBackupPushEnabled(activeProfile).then(v => alive && setOn(v))
    read()
    listeners.add(read)
    return () => {
      alive = false
      listeners.delete(read)
    }
  }, [activeProfile])
  return on
}

/** This wallet's Sync, read from the core every couple of seconds while shown. */
export function useSyncStatus(active: boolean): { status: SyncStatus; on: boolean | null; refresh: () => void } {
  const { selectedNetwork, activeProfile, getBackupPseudonym, walletBuilt, profilesSupported } = useWallet()
  const [on, setOn] = useState<boolean | null>(null)
  const [uploaded, setUploaded] = useState(false)
  const [, setTick] = useState(0)
  const chain = selectedNetwork as BackupChain

  const refresh = useCallback(() => {
    void isBackupPushEnabled(activeProfile).then(setOn)
    const pseudonym = getBackupPseudonym(chain)
    if (pseudonym)
      void getBackupUploadState(chain, pseudonym, activeProfile)
        .then(s => setUploaded(s.uploaded))
        .catch(() => {})
    setTick(t => t + 1)
  }, [activeProfile, chain, getBackupPseudonym])

  useEffect(() => {
    if (!active) return
    refresh()
    // the push task has no events: its state is read on a short poll
    const t = setInterval(refresh, 2000)
    return () => clearInterval(t)
  }, [active, refresh])

  const status = syncStatusOf({
    backupUrl: getBackupUrl(),
    seed: hasSeed({ walletBuilt, profilesSupported }),
    on,
    running: TaskBackupPush.running,
    online: TaskBackupPush.onlineNow,
    lastError: TaskBackupPush.lastError,
    lastSuccessAt: TaskBackupPush.lastSuccessAt,
    uploaded,
    walletBuilt
  })
  return { status, on, refresh }
}

function Hero({ icon, title, body }: { icon: React.ReactNode; title: string; body?: string }) {
  const palette = usePalette()
  return (
    <View style={styles.hero}>
      {icon}
      <BalancedText style={[font(700), styles.title, { color: palette.foreground }]}>{title}</BalancedText>
      {body && <BalancedText style={[font(400), styles.body, { color: palette.mutedForeground }]}>{body}</BalancedText>}
    </View>
  )
}

function Points({ items }: { items: { icon: LucideIcon; text: string }[] }) {
  const palette = usePalette()
  return (
    <View style={styles.points}>
      {items.map(({ icon: Icon, text }) => (
        <View key={text} style={styles.point}>
          <View style={[styles.pointIcon, { backgroundColor: palette.secondary }]}>
            <Icon size={16} color={palette.foreground} />
          </View>
          <Text style={[font(400), styles.pointText, { color: palette.foreground }]}>{text}</Text>
        </View>
      ))}
    </View>
  )
}

export function SyncSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const { activeProfile } = useWallet()
  const backup = useBackup()
  const { status, on, refresh } = useSyncStatus(open)
  const [erasing, setErasing] = useState(false)
  const available = status.kind !== 'unavailable'
  // Nothing to switch on for a wallet with no seed: the core does not push it.
  const switchable = available && status.kind !== 'no-seed'

  const turnOn = async () => {
    await setBackupPushEnabled(true, activeProfile)
    TaskBackupPush.requestNow()
    refresh()
    notifySync()
    showToast(t('backup.sync.on'), { type: 'info' })
  }

  // turning off costs something that isn't obvious, so it's confirmed
  const turnOff = () =>
    Alert.alert(t('backup.sync.turnOffTitle'), t('backup.sync.turnOffBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('backup.sync.turnOff'),
        style: 'destructive',
        onPress: async () => {
          await setBackupPushEnabled(false, activeProfile)
          refresh()
          notifySync()
          // turning it off keeps the copy; deleting it is its own button
          showToast(t('backup.sync.off'), { type: 'info', description: t('backup.sync.offDetail') })
        }
      }
    ])

  const erase = async () => {
    if (erasing) return
    setErasing(true)
    try {
      const r = await backup.unlock('erase')
      if (r.kind !== 'ok') {
        if (r.kind === 'unavailable') showToast(t('backup.sync.keysUnreadable'), { type: 'error' })
        return
      }
      const m = r.material
      const primaryKey = m.mnemonic
        ? recoverMnemonicWallet(m.mnemonic, '', activeProfile).primaryKey
        : PrivateKey.fromWif(m.wif as string).toArray()
      let deleted = 0
      // every network's copy: each is its own account on the service
      for (const chain of BACKUP_CHAINS) {
        deleted += (
          await eraseRemoteBackup({ primaryKey, chain, baseUrl: getBackupUrl(), profileIndex: activeProfile })
        ).deleted
      }
      showToast(t('backup.sync.off'), {
        type: 'success',
        description: deleted ? t('backup.sync.deleted') : t('backup.sync.nothingToDelete')
      })
    } catch {
      // never report a deletion that didn't happen
      showToast(t('backup.sync.deleteFailed'), { type: 'error' })
    } finally {
      setErasing(false)
      refresh()
      notifySync()
    }
  }

  const confirmErase = () =>
    Alert.alert(t('backup.sync.deleteTitle'), t('backup.sync.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.delete'), style: 'destructive', onPress: () => void erase() }
    ])

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={t('backup.sync.title')} fullScreen>
      <Hero
        icon={<SyncArt done={status.kind === 'synced'} />}
        title={t('backup.sync.heroTitle')}
        body={t('backup.sync.heroBody')}
      />
      <Points
        items={[
          { icon: Lock, text: t('backup.sync.pointEncrypted') },
          { icon: CircleCheck, text: t('backup.sync.pointFree') },
          { icon: Trash2, text: t('backup.sync.pointDelete') }
        ]}
      />

      <View style={[styles.card, { backgroundColor: palette.secondary + '80' }]}>
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text style={[font(600), styles.rowTitle, { color: palette.foreground }]}>
              {t('backup.sync.thisWallet')}
            </Text>
            <Text
              accessibilityLiveRegion="polite"
              style={[
                font(400),
                styles.rowLine,
                {
                  color:
                    status.kind === 'failed' || status.kind === 'off' || status.kind === 'no-seed'
                      ? palette.warning
                      : palette.mutedForeground
                }
              ]}
            >
              {syncLine(status)}
            </Text>
          </View>
          {/* the app's switch, as in Settings; nothing to switch until the core says Sync is available */}
          <View
            style={!switchable || on === null ? styles.dim : null}
            pointerEvents={!switchable || on === null ? 'none' : 'auto'}
          >
            <Switch
              value={!!on && switchable}
              onValueChange={v => (v ? void turnOn() : turnOff())}
              label={t('backup.sync.thisWallet')}
            />
          </View>
        </View>
        {/* the prototype's "Sync now": the core's push, at once */}
        {on && switchable && status.kind !== 'syncing' && (
          <Pressable
            onPress={() => {
              TaskBackupPush.requestNow()
              refresh()
            }}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.syncNow,
              { backgroundColor: palette.background },
              pressed && { opacity: 0.7 }
            ]}
          >
            <Text style={[font(600), styles.rowLine, { color: palette.foreground }]}>{t('backup.sync.now')}</Text>
          </Pressable>
        )}
      </View>

      {/* decision 6: Sync is free; no paid plan is promised here */}
      <View
        style={[styles.card, styles.row, { backgroundColor: palette.secondary + '80' }]}
        accessible
        accessibilityLabel={t('backup.sync.planLabel')}
      >
        <View style={styles.flex}>
          <Text style={[font(600), styles.rowTitle, { color: palette.foreground }]}>{t('backup.sync.plan')}</Text>
        </View>
        <View style={[styles.freePill, { backgroundColor: palette.positive + '1f' }]}>
          <Text style={[font(700), styles.freeText, { color: palette.positive }]}>{t('backup.sync.free')}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <GlassButton size="lg" label={t('common.done')} onPress={() => onOpenChange(false)} />
        {available && (
          <Pressable onPress={confirmErase} disabled={erasing} accessibilityRole="button" style={styles.erase}>
            <Trash2 size={16} color={palette.destructive} />
            <Text style={[font(600), styles.eraseText, { color: palette.destructive }]}>
              {erasing ? t('backup.sync.deleting') : t('backup.sync.deleteCopy')}
            </Text>
          </Pressable>
        )}
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  syncNow: { alignSelf: 'flex-start', marginTop: 10, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  flex: { flex: 1, minWidth: 0 },
  hero: { alignItems: 'center', gap: 8, paddingTop: 8 },
  title: { paddingTop: 8, textAlign: 'center', fontSize: 24, lineHeight: 32, letterSpacing: -0.6 },
  body: { maxWidth: 340, textAlign: 'center', fontSize: 15, lineHeight: 24 },
  points: { gap: 12, paddingTop: 8 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pointIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  pointText: { flex: 1, fontSize: 14, lineHeight: 20 },
  card: { borderRadius: radii['2xl'], padding: 16 },
  dim: { opacity: 0.5 },
  freePill: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  freeText: { fontSize: 12, lineHeight: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle: { fontSize: 15, lineHeight: 20 },
  rowLine: { fontSize: 13, lineHeight: 18 },
  footer: { marginTop: 'auto', paddingTop: 16, gap: 8, ...column },
  erase: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  eraseText: { fontSize: 14, lineHeight: 20, flexShrink: 1, textAlign: 'center' }
})
