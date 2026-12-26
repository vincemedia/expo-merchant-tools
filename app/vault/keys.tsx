// Keys and recovery, from Vault (app/vault/index.tsx): the vault's YubiKeys
// and what keeps it recoverable, in this app's rows and sheets. What runs is
// the core's own, for an enrolled vault (src/vault/useVaultKeys.ts):
//   - the keys: tap one to rename or remove it (a removal is finished by a
//     re-lock with another key), prove a restored one with its PIN and a
//     touch, add one with the core's wizard (the same as set-up's)
//   - what needs doing: deposits not yet open to every key (a re-lock),
//     deposits none of these keys can open (forget them), a key being removed,
//     a deposit a crash left unsent
//   - export wallet data, and disable the vault once it's empty
// Not set up yet: back to Vault, which offers set-up. Restoring a vault happens on
// the restore screen (/vault/restore; /vault/manage redirects there).
import React, { useCallback, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { HomeRedirect } from '../../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import {
  ChevronRight,
  CircleAlert,
  CircleX,
  Clock,
  KeyRound,
  LockOpen,
  Plus,
  Search,
  Share,
  ShieldCheck,
  type LucideIcon
} from 'lucide-react-native'
import { VAULT_MAX_KEYS, isVaultEnabled, useWallet, type VaultKeyRecord } from '@bsv/expo-wallet-toolbox'
import { EnrollWizard, vaultErrorCopy, vaultKeyLabel } from '@bsv/expo-wallet-toolbox/ui'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { font, usePalette } from '../../src/theme'
import { column } from '../../src/ui/layout'
import { PageHeader } from '../../src/ui/PageHeader'
import { ViewInfo } from '../../src/ui/ViewInfo'
import { BottomSheet } from '../../src/ui/BottomSheet'
import { GlassButton } from '../../src/ui/GlassButton'
import { BalancedText } from '../../src/ui/BalancedText'
import { TextInput } from '../../src/ui/TextInput'
import { PressRow, Section, Tile } from '../../src/settings/Rows'
import { HardwareKeyArt } from '../../src/vault/HardwareKeyArt'
import { DevKeys } from '../../src/vault/DevKeys'
import { ScanResultView } from '../../src/vault/ScanResultView'
import { SCAN_COPY } from '../../src/vault/scanView'
import { RESTORE_COPY } from '../../src/vault/restoreCopy'
import { useVaultRestore } from '../../src/vault/useVaultRestore'
import { useVaultScan } from '../../src/vault/useVaultScan'
import { FAILURE_LABEL, KEY_COPY } from '../../src/vault/keyStatus'
import { useCardGate } from '../../src/vault/useCardGate'
import { useVaultKeys } from '../../src/vault/useVaultKeys'
import { ColumnEdges } from '../../src/ui/ColumnEdges'
import { useAppT } from '../../src/i18n'

const t = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string

/** A serial grouped in threes from the right, as the core shows it. */
const serialText = (serial: string) => serial.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')

export default function VaultKeys() {
  const palette = usePalette()
  const at = useAppT()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { activeProfile } = useWallet()
  const v = useVaultKeys()
  const cardGate = useCardGate()
  // a found deposit changes the key list and the balance: read the vault again
  const scan = useVaultScan({ onFound: () => v.retry() })
  // the way out of conflicting or planted records on this phone: forget the local setup, scan again
  const restore = useVaultRestore()
  // the wizard says what back means on each of its pages (as set-up's does)
  const [wizardBack, setWizardBack] = useState<(() => void) | null>(null)
  const takeWizardBack = useCallback((fn: () => void) => setWizardBack(() => fn), [])

  if (!isVaultEnabled()) return <HomeRedirect />
  // no vault (or it was just disabled): Vault offers set-up
  if (v.meta === null && !v.loadError) return <Redirect href="/vault" />

  const shell = (title: string, children: React.ReactNode, onBack: (() => void) | undefined = () => router.back()) => (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.headerPad}>
        <PageHeader
          title={title}
          onBack={onBack}
          action={
            v.adding ? undefined : <ViewInfo about={at('vault.page.keysAndRecovery')} text={at('vault.keys.info')} />
          }
        />
      </View>
      {children}
    </View>
  )

  // only the first wallet on the phone has a vault
  if (activeProfile !== 0) {
    return shell(
      at('vault.page.keysAndRecovery'),
      <View style={styles.centered}>
        <BalancedText style={[font(400), styles.body, styles.center, { color: palette.mutedForeground }]}>
          {at('vault.firstWalletOnly')}
        </BalancedText>
      </View>
    )
  }

  if (v.loadError) {
    return shell(
      at('vault.page.keysAndRecovery'),
      <View style={styles.centered}>
        <CircleAlert size={32} color={palette.destructive} />
        <BalancedText style={[font(400), styles.body, styles.center, { color: palette.foreground }]}>
          {v.loadError}
        </BalancedText>
        <GlassButton label={at('common.tryAgain')} onPress={v.retry} />
      </View>
    )
  }

  if (v.meta === undefined) {
    return shell(
      at('vault.page.keysAndRecovery'),
      <View style={styles.centered}>
        <ActivityIndicator color={palette.mutedForeground} />
      </View>
    )
  }

  // adding a key: the core's wizard, under this header
  if (v.adding) {
    return shell(
      at('vault.keys.addKey'),
      <View style={[styles.flex, { paddingBottom: insets.bottom }]}>
        <EnrollWizard
          mode="add-key"
          keyArt={HardwareKeyArt}
          onBackChange={takeWizardBack}
          onDone={() => void v.onKeyAdded()}
          onCancel={() => void v.closeAddKey()}
          cardGate={cardGate}
          onRestoreVault={() => router.replace('/vault/restore')}
        />
        {__DEV__ && (
          <View style={styles.headerPad}>
            <DevKeys />
          </View>
        )}
      </View>,
      // until the wizard has said what back means, there's nothing to press
      wizardBack ?? undefined
    )
  }

  const meta = v.meta
  if (!meta) return <Redirect href="/vault" />
  const coverage = v.coverage
  const pending = meta.pendingRemoval
  const missingNames = coverage
    ? v.keys
        .filter(k => coverage.missingKeys.includes(k.pubkey))
        .map(k => k.nickname)
        .join(', ')
    : ''
  // the count includes a key being removed, but never reads "6 of 5"
  const listed = v.keys.length + (pending ? 1 : 0)
  const keysTitle = v.overLockLimit
    ? t('vault_key_section_over_limit', { count: v.keys.length })
    : t('vault_key_section', { count: listed > VAULT_MAX_KEYS ? v.keys.length : listed })

  // what stands in the way, most pressing first
  const notices: string[] = [
    ...(restore.error ? [restore.error] : []),
    ...(!v.enabled ? [t(v.unavailableCopy)] : []),
    ...(pending ? [t(v.removalAwaitingNetwork ? 'vault_removal_awaiting_network' : 'vault_err_relock_required')] : []),
    ...(v.removalError ? [v.removalError] : []),
    ...(v.overLockLimit && !pending ? [t('vault_err_too_many_active_keys')] : []),
    ...(v.uncheckedNotice ? [v.uncheckedNotice] : [])
  ]

  return shell(
    at('vault.page.keysAndRecovery'),
    <>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        {notices.map(n => (
          <View key={n} style={[styles.notice, { backgroundColor: palette.warning + '1a' }]}>
            <CircleAlert size={16} color={palette.warning} style={styles.noticeIcon} />
            <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>{n}</Text>
          </View>
        ))}
        {v.actionPending && (
          <View style={[styles.notice, styles.noticeColumn, { backgroundColor: palette.warning + '1a' }]}>
            <Text style={[font(400), styles.small, { color: palette.foreground }]}>
              {vaultErrorCopy('action-pending')}
            </Text>
            <GlassButton
              variant="outline"
              label={t('vault_resolve_held_deposit_action')}
              loading={v.resolvingDeposit}
              onPress={() => void v.resolveHeldDeposit()}
            />
          </View>
        )}

        <View>
          <Section title={keysTitle}>
            {/* deposits none of these keys can open (an earlier set-up's): counted once, here */}
            {coverage && coverage.unreachableOutputs > 0 && (
              <Row
                icon={CircleX}
                tone="destructive"
                label={t('vault_badge_unreachable', { count: coverage.unreachableOutputs })}
                sub={at('vault.keys.tapToForget')}
                busy={v.forgetting}
                onPress={v.forgetting ? undefined : () => void v.forgetUnreachable()}
              />
            )}
            {coverage && coverage.missingKeys.length > 0 && coverage.stale > coverage.unreachableOutputs && (
              <Row
                icon={CircleAlert}
                tone="warning"
                label={t('vault_badge_missing', {
                  count: coverage.stale - coverage.unreachableOutputs,
                  nickname: missingNames
                })}
                sub={v.genericRelock ? at('vault.keys.tapToRelock') : undefined}
                onPress={v.genericRelock}
              />
            )}
            {coverage && coverage.removedKeyOutputs > coverage.unreachableOutputs && (
              <Row
                icon={CircleAlert}
                tone="warning"
                label={t('vault_badge_removed', { count: coverage.removedKeyOutputs - coverage.unreachableOutputs })}
                sub={v.genericRelock ? at('vault.keys.tapToRelock') : undefined}
                onPress={v.genericRelock}
              />
            )}
            {v.keys.map(k => {
              const checked = v.isAdopted(k)
              return (
                <Row
                  key={k.serial}
                  icon={checked ? KeyRound : ShieldCheck}
                  tone={checked ? undefined : 'warning'}
                  label={k.nickname}
                  value={serialText(k.serial)}
                  sub={
                    checked
                      ? at('vault.keys.rowAdded', {
                          status: KEY_COPY.checked,
                          date: new Date(k.enrolledAt).toLocaleDateString()
                        })
                      : at('vault.keys.rowTap', { status: KEY_COPY.notChecked })
                  }
                  onPress={() => void v.keyActions(k)}
                  chevron
                />
              )
            })}
            {v.stagedKey && (
              <Row
                icon={Clock}
                tone="warning"
                label={v.stagedKey.nickname}
                value={serialText(v.stagedKey.serial)}
                sub={KEY_COPY.stagedStatus}
                onPress={() => void v.stagedActions()}
                chevron
              />
            )}
            {pending && (
              <Row
                icon={Clock}
                tone="warning"
                label={pending.key.nickname}
                value={serialText(pending.key.serial)}
                sub={t(v.removalAwaitingNetwork ? 'vault_key_removal_awaiting_network' : 'vault_key_pending_removal')}
                onPress={v.removalAwaitingNetwork ? undefined : v.genericRelock}
              />
            )}
            {v.canAdd && <Row icon={Plus} label={at('vault.keys.addKey')} onPress={v.openAddKey} chevron />}
          </Section>
          <Text style={[font(400), styles.footnote, { color: palette.mutedForeground }]}>{t('vault_footnote')}</Text>
        </View>

        <View>
          <Section title={at('vault.keys.recovery')}>
            {/* always there once a vault record has loaded (this screen redirects to /vault without one); the Vault page carries the scan for a phone with no record. A scan only adds what the chain shows */}
            <Row
              icon={Search}
              label={SCAN_COPY.button}
              sub={scan.scanning ? SCAN_COPY.scanning : undefined}
              busy={scan.scanning}
              onPress={scan.scanning ? undefined : () => void scan.scan()}
            />
            <Row
              icon={Share}
              label={at('vault.keys.exportData')}
              busy={v.exporting}
              onPress={v.exporting ? undefined : () => void v.exportData()}
            />
            <Row
              icon={LockOpen}
              tone="destructive"
              label={RESTORE_COPY.forgetTitle}
              busy={restore.busy}
              onPress={
                restore.busy
                  ? undefined
                  : () =>
                      Alert.alert(RESTORE_COPY.forgetTitle, RESTORE_COPY.forgetBody, [
                        { text: RESTORE_COPY.cancel, style: 'cancel' },
                        {
                          text: RESTORE_COPY.forgetConfirm,
                          style: 'destructive',
                          onPress: () =>
                            void restore.forgetSetup().then(ok => {
                              if (ok) router.replace('/vault')
                            })
                        }
                      ])
              }
            />
          </Section>
          <Text style={[font(400), styles.footnote, { color: palette.mutedForeground }]}>
            {t('vault_export_explainer')}
          </Text>
        </View>

        {scan.state.phase === 'done' && (
          <ScanResultView
            view={scan.state.view}
            scanning={scan.scanning}
            onScanAgain={() => void scan.scan()}
            onRestoreWithKey={() => router.push('/vault/restore')}
          />
        )}
        {scan.state.phase === 'failed' && (
          <View style={[styles.notice, styles.noticeColumn, { backgroundColor: palette.warning + '1a' }]}>
            <Text style={[font(400), styles.small, { color: palette.foreground }]}>{scan.state.message}</Text>
            <GlassButton variant="outline" label={SCAN_COPY.again} onPress={() => void scan.scan()} />
          </View>
        )}

        <Section title={at('vault.title')}>
          <Row
            icon={LockOpen}
            tone="destructive"
            label={at('vault.keys.disableTitle')}
            sub={at('vault.keys.disableSub')}
            onPress={() =>
              void v.disable().then(gone => {
                if (gone) router.back()
              })
            }
          />
        </Section>

        {__DEV__ && <DevKeys />}
      </ScrollView>

      {/* rename: the nickname only */}
      <BottomSheet
        open={v.renaming !== null}
        onOpenChange={o => !o && v.cancelRename()}
        title={at('vault.keys.renameTitle')}
        description={v.renaming ? vaultKeyLabel(v.renaming) : undefined}
      >
        <TextInput
          value={v.renameText}
          onChangeText={v.setRenameText}
          placeholder={v.renaming?.nickname}
          placeholderTextColor={palette.mutedForeground}
          accessibilityLabel={at('vault.keys.keyName')}
          maxLength={32}
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => void v.saveRename()}
          autoFocus
          style={[font(400), styles.input, { color: palette.foreground, backgroundColor: palette.secondary }]}
        />
        <GlassButton size="lg" label={at('common.save')} onPress={() => void v.saveRename()} />
      </BottomSheet>

      {/* a restored key, proved with its PIN and a touch before it can sign */}
      <BottomSheet
        open={v.adopting !== null}
        onOpenChange={o => !o && v.closeAdoption()}
        title={at('vault.keys.proveTitle')}
        description={v.adopting ? vaultKeyLabel(v.adopting.record) : undefined}
      >
        <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>
          {t('vault_err_key_not_adopted')}
        </Text>
        <TextInput
          value={v.adoptionPin}
          onChangeText={v.setAdoptionPin}
          placeholder={at('vault.restore.pinLabel')}
          placeholderTextColor={palette.mutedForeground}
          accessibilityLabel={t('vault_enter_pin')}
          keyboardType="number-pad"
          secureTextEntry={v.adoptionPin.length > 0}
          maxLength={8}
          editable={!v.adoptionBusy}
          autoFocus
          style={[font(400), styles.input, { color: palette.foreground, backgroundColor: palette.secondary }]}
        />
        {v.adoptionBusy && (
          <Text style={[font(500), styles.small, styles.centerText, { color: palette.foreground }]}>
            {v.adoptionPhase === 'challenging' ? t('vault_touch_when_blinks') : t('vault_reading_key')}
          </Text>
        )}
        {v.adoptionError && (
          <Text style={[font(500), styles.small, styles.centerText, { color: palette.destructive }]}>
            {v.adoptionError}
          </Text>
        )}
        <GlassButton
          size="lg"
          label={at('common.continue')}
          loading={v.adoptionBusy}
          disabled={!v.pinOk}
          onPress={() => void v.runAdoption()}
        />
      </BottomSheet>

      {/* re-lock: which key you'll tap (its PIN and touch come next, on the key's own sheet) */}
      <BottomSheet
        open={v.relockShown}
        onOpenChange={o => !o && v.closeRelock()}
        title={at(v.relock?.activate ? 'vault.keys.activateTitle' : 'vault.keys.relockTitle')}
      >
        {!!v.relock?.reason && (
          <Text style={[font(400), styles.small, { color: palette.mutedForeground }]}>{v.relock.reason}</Text>
        )}
        <View style={styles.keys}>
          <Text style={[font(600), styles.xs, { color: palette.mutedForeground }]}>{at('vault.move.keyToTap')}</Text>
          <View style={styles.keyRow}>
            {v.relockCandidates.map((k: VaultKeyRecord) => {
              const on = k.serial === v.relockSerial
              return (
                <Pressable
                  key={k.serial}
                  onPress={() => v.setRelockSerial(k.serial)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.keyChip, { backgroundColor: on ? palette.ink : palette.secondary }]}
                >
                  <Text style={[font(600), styles.xs, { color: on ? palette.inkForeground : palette.foreground }]}>
                    {vaultKeyLabel(k)}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
        {v.relockError && (
          <Text style={[font(500), styles.small, styles.centerText, { color: palette.destructive }]}>
            {v.relockError}
          </Text>
        )}
        {v.relockCandidates.length === 0 && (
          <Text style={[font(500), styles.small, styles.centerText, { color: palette.warning }]}>
            {KEY_COPY.checkOneFirst}
          </Text>
        )}
        {v.relockFailureActions.map(action => (
          <GlassButton
            key={action}
            variant="outline"
            label={FAILURE_LABEL[action]}
            onPress={() => void v.runFailureAction(action)}
          />
        ))}
        <GlassButton
          size="lg"
          label={
            v.relock?.confirmEmpty
              ? KEY_COPY.activateEmpty
              : v.relock?.activate
                ? at('vault.keys.activateNow')
                : at('vault.keys.relockNow')
          }
          loading={v.relocking}
          disabled={!v.relockSerial}
          onPress={() => void v.runRelock()}
        />
      </BottomSheet>
    </>,
    () => router.back()
  )
}

/** A row in this app's settings style: a tile, the label (and what's under it), a value, a chevron. */
function Row({
  icon,
  label,
  value,
  sub,
  tone,
  busy,
  chevron,
  onPress
}: {
  icon: LucideIcon
  label: string
  value?: string
  sub?: string
  tone?: 'warning' | 'destructive'
  busy?: boolean
  chevron?: boolean
  onPress?: () => void
}) {
  const palette = usePalette()
  const color = tone === 'destructive' ? palette.destructive : tone === 'warning' ? palette.warning : undefined
  return (
    <PressRow
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={[label, value, sub].filter(Boolean).join(', ')}
      accessibilityState={{ disabled: !onPress, busy }}
      style={styles.row}
    >
      {pressed => (
        <>
          <Tile Icon={icon} lifted={pressed} color={color} />
          <View style={styles.middle}>
            <Text
              style={[
                font(500),
                styles.small,
                { color: tone === 'destructive' ? palette.destructive : palette.foreground }
              ]}
            >
              {label}
            </Text>
            {sub ? (
              <Text
                style={[
                  font(400),
                  styles.xs,
                  { color: tone === 'warning' ? palette.warning : palette.mutedForeground }
                ]}
              >
                {sub}
              </Text>
            ) : null}
          </View>
          {value ? (
            <Text numberOfLines={1} style={[font(400), styles.value, { color: palette.mutedForeground }]}>
              {value}
            </Text>
          ) : null}
          {busy ? <ActivityIndicator size="small" color={palette.mutedForeground} /> : null}
          {chevron && !busy ? <ChevronRight size={16} color={palette.mutedForeground} /> : null}
        </>
      )}
    </PressRow>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  // the other pages' px-4 around their header
  headerPad: { paddingHorizontal: 16 },
  content: { ...column, flexGrow: 1, paddingHorizontal: 16, gap: 24, paddingTop: 8 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 24 },
  center: { textAlign: 'center', maxWidth: 320 },
  centerText: { textAlign: 'center' },
  body: { fontSize: 14, lineHeight: 22 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  footnote: { fontSize: 12, lineHeight: 17, paddingHorizontal: 4, paddingTop: 6 },
  notice: { flexDirection: 'row', gap: 10, borderRadius: 16, padding: 14 },
  noticeColumn: { flexDirection: 'column', gap: 10 },
  noticeIcon: { marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  middle: { flex: 1, minWidth: 0, gap: 2 },
  value: { fontSize: 13, lineHeight: 18, maxWidth: '40%', fontVariant: ['tabular-nums'] },
  input: { borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  keys: { gap: 8 },
  keyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  keyChip: { maxWidth: '100%', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }
})
