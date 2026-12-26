// Settings → Advanced: what the shared core's configuration screen (its
// WalletConfigScreen, once Settings → Advanced → Developer tools) offers and no
// other screen here does, as rows of Settings itself:
//   Network (every network the core makes available: mainnet, testnet,
//     teratest), the ARC endpoint and its token, the message box server, how
//     much a paired site may auto-spend, the trust network, the wallet check,
//     storage, a database import and the debugging log
//   development builds only: demo mode, and the unencrypted database export
// Left out, because another screen already has them: the display currency
// (Appearance), connecting an app (Sign-ins), the recovery phrase and the
// encrypted export (Backups), Sync and its erase (Backups → Sync), the
// simulated YubiKeys (the Vault screens), and log out (Forget wallet).
import React, { useContext, useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useTranslation } from 'react-i18next'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  BellRing,
  Code,
  FileDown,
  FileUp,
  FlaskConical,
  Gauge,
  HardDrive,
  Mail,
  RotateCcw,
  SatelliteDish,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Terminal
} from 'lucide-react-native'
import {
  AUTO_APPROVE_STORAGE_KEY,
  DEFAULT_ARC_URLS,
  DEFAULT_AUTO_APPROVE_THRESHOLD,
  ExchangeRateContext,
  KNOWN_ARC_URLS,
  NO_MESSAGE_BOX,
  arcUrlStorageKey,
  fiatFractionDigits,
  formatAmount,
  getArcApiToken,
  getUnitLabel,
  isFiatCurrency,
  parseDisplayToSatoshis,
  satoshisPerFiatUnit,
  setArcApiToken,
  useWallet,
  validateArcUrl,
  type AppChain
} from '@bsv/expo-wallet-toolbox'
import { importWalletDatabase, showAlert, useExportWalletData, useMessageBoxConfig } from '@bsv/expo-wallet-toolbox/ui'
import { NETWORKS } from '@bsv/expo-wallet-toolbox/core/networks'
import { isE2eBuild } from '@bsv/expo-wallet-toolbox/core/e2e/mode'
import { isE2E } from '../e2e/flags'
import { profileScopedKey } from '@bsv/expo-wallet-toolbox/core/profiles/profileStore'
import { font, radii, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { TextInput } from '../ui/TextInput'
import { showToast } from '../ui/Toast'
import { SelectedTick, Section, SettingsRow, SwitchRow } from './Rows'
import { setPref, usePrefs } from '../state/prefs'
import { useAppT } from '../i18n'

/**
 * Demo mode, or null in anything but a development bundle: required behind
 * `__DEV__`, so a release build folds the require (and the demo folder) out.
 */
type DemoModule = typeof import('@bsv/expo-wallet-toolbox/core/demo')
const demoMod: DemoModule | null = __DEV__
  ? // eslint-disable-next-line @typescript-eslint/no-require-imports
    (require('@bsv/expo-wallet-toolbox/core/demo') as DemoModule)
  : null

const NETWORK_LABELS: Record<AppChain, string> = {
  main: 'Mainnet',
  test: 'Testnet',
  teratest: 'Teratest',
  scaletest: 'Scaletest'
}

/** What the Network row and the rest of Settings call the network this wallet is on. */
export function networkLabel(network: AppChain): string {
  return NETWORK_LABELS[network] ?? network
}

/**
 * An E2E build stays off mainnet. The toolbox's own switch is on only when
 * the host passes `e2e` to configureToolbox, which this app does not, so the
 * app's build flag (EXPO_PUBLIC_E2E) decides too.
 */
const noMainnet = () => isE2E || isE2eBuild()

/**
 * The networks offered: each one the core makes available, and the one this
 * wallet is on even when it is not (so the row can still name it). An E2E
 * build never offers mainnet.
 */
function networkOptions(selected: AppChain): AppChain[] {
  return (Object.keys(NETWORK_LABELS) as AppChain[]).filter(
    id => (noMainnet() ? id !== 'main' : true) && (NETWORKS[id].available || id === selected)
  )
}

const mb = (bytes: number | null) => (bytes == null ? '—' : `${(bytes / 1024 / 1024).toFixed(1)} MB`)

/** The Advanced section's rows, with their sheets. */
export function AdvancedSection() {
  const router = useRouter()
  const prefs = usePrefs()
  const { t: coreT } = useTranslation()
  const t = useAppT()
  const { selectedNetwork, switchNetwork, managers, adminOriginator, storage, rebuildWallet, settings } = useWallet()
  const { exportData, exporting } = useExportWalletData()
  const messageBox = useMessageBoxConfig(coreT, selectedNetwork)
  const [networkOpen, setNetworkOpen] = useState(false)
  const [switching, setSwitching] = useState(false)
  const [arcOpen, setArcOpen] = useState(false)
  const [arcUrl, setArcUrl] = useState('')
  const [boxOpen, setBoxOpen] = useState(false)
  const [spendOpen, setSpendOpen] = useState(false)
  const [thresholdSats, setThresholdSats] = useState(DEFAULT_AUTO_APPROVE_THRESHOLD)
  const [storageBusy, setStorageBusy] = useState(false)
  const [importing, setImporting] = useState(false)
  const [demoOn, setDemoOn] = useState(() => demoMod?.isDemoModeEnabled() ?? false)
  const { satoshisPerUSD, usdToFiat = {} } = useContext(ExchangeRateContext)
  const currency = settings?.currency || 'BSV'

  // the ARC endpoint in use on this network, read again when the network changes
  useEffect(() => {
    let alive = true
    AsyncStorage.getItem(profileScopedKey(arcUrlStorageKey(selectedNetwork)))
      .then(url => alive && setArcUrl(url ?? DEFAULT_ARC_URLS[selectedNetwork] ?? ''))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [selectedNetwork, arcOpen])

  useEffect(() => {
    AsyncStorage.getItem(profileScopedKey(AUTO_APPROVE_STORAGE_KEY))
      .then(v => {
        if (v !== null) setThresholdSats(Number(v) || 0)
      })
      .catch(() => {})
  }, [selectedNetwork])

  // the hook closes its config on a save or reset that worked, and leaves it
  // open on one that didn't (its toast says why): the sheet follows it
  const { showConfig } = messageBox
  useEffect(() => {
    if (!showConfig) setBoxOpen(false)
  }, [showConfig])

  const arcValue = (() => {
    const known = KNOWN_ARC_URLS[selectedNetwork]?.find(k => arcUrl.startsWith(k.url))
    return known ? known.label : arcUrl.replace('https://', '')
  })()

  const switchTo = async (target: AppChain) => {
    setNetworkOpen(false)
    if (target === selectedNetwork || (noMainnet() && target === 'main')) return
    setSwitching(true)
    try {
      await switchNetwork(target)
      showToast(t('prefs.advanced.onNetwork', { network: networkLabel(target) }), { type: 'success' })
    } catch (e) {
      console.error('[settings] network switch failed:', e)
      showToast(t('prefs.advanced.switchFailed'), { type: 'error' })
    } finally {
      setSwitching(false)
    }
  }

  /**
   * What the wallet database is using, and the one safe reclaim. An explicit
   * action, as on the core's screen: the copy promises space freed inside the
   * database, never disk space recovered.
   */
  const checkStorage = async () => {
    if (storageBusy) return
    setStorageBusy(true)
    try {
      if (!storage) {
        showToast(coreT('storage_unavailable'), { type: 'error' })
        return
      }
      const pm = managers?.permissionsManager
      // the reorg horizon is in confirmations, so the report needs the tip;
      // without one nothing is eligible, the safe way to fail
      const height = pm ? (((await pm.getHeight({}, adminOriginator)) as { height?: number })?.height ?? 0) : 0
      const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
      const report = await storage.reclaimReport(height, cutoff)
      const held = report.excluded.reduce((sum, e) => sum + e.rows, 0)
      const lines = [
        coreT('storage_db_size', { size: mb(report.dbBytes) }),
        coreT('storage_free_space', { size: mb(report.freeBytes) }),
        coreT('storage_reclaimable', { size: mb(report.reclaimable.bytes), count: report.reclaimable.rows }),
        ...(held > 0 ? [coreT('storage_held_back', { count: held })] : [])
      ]
      if (report.reclaimable.rows === 0) {
        await showAlert({
          title: coreT('storage_title'),
          message: lines.join('\n'),
          buttons: [{ text: t('common.ok'), key: 'ok' }]
        })
        return
      }
      const choice = await showAlert({
        title: coreT('storage_title'),
        message: `${lines.join('\n')}\n\n${coreT('storage_reclaim_explain')}`,
        buttons: [
          { text: coreT('storage_reclaim_confirm'), key: 'confirm' },
          { text: t('common.cancel'), key: 'cancel', style: 'cancel' }
        ]
      })
      if (choice !== 'confirm') return
      const { rows } = await storage.reclaimInputBeef(height, cutoff)
      showToast(coreT('storage_reclaimed', { count: rows }), { type: 'success' })
    } catch (e) {
      console.error('[settings] storage report failed:', e)
      showToast(coreT('storage_failed'), { type: 'error' })
    } finally {
      setStorageBusy(false)
    }
  }

  /** A wallet database file (an export from Backups), in place of this one. */
  const importDatabase = async () => {
    if (importing) return
    setImporting(true)
    try {
      const result = await importWalletDatabase(storage, {
        wallet: managers.permissionsManager,
        originator: adminOriginator
      })
      if (result.imported) {
        showToast(coreT('import_success'), { type: 'success' })
        // not restoreFromBackup: a database import is already complete, so
        // only the reconciliation pass runs (the core's XR-079)
        await rebuildWallet({ reviewImportedCoins: true })
      }
    } catch (e) {
      console.warn('[settings] import failed:', e)
      showToast(t('prefs.advanced.importFailed'), { type: 'error' })
    } finally {
      setImporting(false)
    }
  }

  return (
    <>
      <Section title={t('prefs.advanced.title')}>
        <SwitchRow
          icon={SlidersHorizontal}
          label={t('prefs.advanced.title')}
          description={t('prefs.advanced.description')}
          value={prefs.advancedOpen}
          onValueChange={v => setPref('advancedOpen', v)}
        />
        {prefs.advancedOpen && (
          <>
            <SettingsRow
              icon={Code}
              label={t('prefs.advanced.network')}
              value={switching ? t('prefs.advanced.switching') : networkLabel(selectedNetwork)}
              onPress={() => setNetworkOpen(true)}
            />
            <SettingsRow
              icon={SatelliteDish}
              label={t('prefs.advanced.arc')}
              value={arcValue}
              onPress={() => setArcOpen(true)}
            />
            {/* the URL belongs in the sheet, where it can be read and changed; the
            row only has to say whether there is one, and leave the label room */}
            <SettingsRow
              icon={Mail}
              label={t('prefs.advanced.messageBox')}
              value={
                messageBox.messageBoxUrl === NO_MESSAGE_BOX ? t('prefs.advanced.off') : t('prefs.advanced.configured')
              }
              tone={messageBox.messageBoxUrl === NO_MESSAGE_BOX ? undefined : 'good'}
              onPress={() => {
                messageBox.setUrlInput(messageBox.messageBoxUrl)
                messageBox.setShowConfig(true)
                setBoxOpen(true)
              }}
            />
            <SettingsRow
              icon={Gauge}
              label={t('prefs.advanced.autoSpend')}
              value={
                thresholdSats === 0
                  ? t('prefs.advanced.off')
                  : formatAmount(thresholdSats, currency, satoshisPerUSD, { usdToFiat })
              }
              onPress={() => setSpendOpen(true)}
            />
            <SettingsRow icon={ShieldCheck} label={t('prefs.advanced.trust')} onPress={() => router.push('/trust')} />
            <SettingsRow
              icon={Stethoscope}
              label={t('prefs.advanced.check')}
              onPress={() => router.push('/wallet-check')}
            />
            <SettingsRow
              icon={HardDrive}
              label={t('prefs.advanced.storage')}
              value={storageBusy ? t('prefs.advanced.checking') : undefined}
              onPress={() => void checkStorage()}
            />
            <SettingsRow
              icon={FileUp}
              label={t('prefs.advanced.importData')}
              value={importing ? t('prefs.advanced.importing') : t('prefs.advanced.fromExport')}
              onPress={() => void importDatabase()}
            />
            <SettingsRow
              icon={Terminal}
              label={t('prefs.advanced.debugging')}
              value={t('prefs.advanced.debuggingValue')}
              onPress={() => router.push('/logs')}
            />
            {__DEV__ && demoMod && (
              <SwitchRow
                icon={FlaskConical}
                label="Demo mode (dev)"
                description="Fake balances for showing the app"
                value={demoOn}
                onValueChange={v => {
                  setDemoOn(v)
                  demoMod.setDemoModeEnabled(v)
                }}
              />
            )}
            {__DEV__ && demoMod && demoOn && (
              <SettingsRow icon={RotateCcw} label="Reset demo data (dev)" onPress={() => demoMod.resetDemoLedger()} />
            )}
            {__DEV__ && (
              <SettingsRow
                icon={FileDown}
                label="Export unencrypted (dev)"
                value={exporting ? 'Exporting…' : 'Raw database'}
                onPress={() => void exportData({ encrypt: false })}
              />
            )}
            {process.env.EXPO_PUBLIC_PUSH_SIMULATE === 'true' && (
              <SettingsRow icon={BellRing} label="Push simulator" onPress={() => router.push('/dev-push')} />
            )}
          </>
        )}
      </Section>

      <NetworkSheet
        open={networkOpen}
        onOpenChange={setNetworkOpen}
        selected={selectedNetwork}
        onPick={id => void switchTo(id)}
      />
      <ArcSheet open={arcOpen} onOpenChange={setArcOpen} network={selectedNetwork} onSaved={() => rebuildWallet()} />
      <MessageBoxSheet open={boxOpen} onOpenChange={setBoxOpen} box={messageBox} />
      <AutoSpendSheet
        open={spendOpen}
        onOpenChange={setSpendOpen}
        sats={thresholdSats}
        currency={currency}
        onSave={sats => {
          setThresholdSats(sats)
          void AsyncStorage.setItem(profileScopedKey(AUTO_APPROVE_STORAGE_KEY), String(sats))
        }}
        rates={{ satoshisPerUSD, usdToFiat }}
      />
    </>
  )
}

/** Mainnet, testnet, teratest: one tap switches the wallet over. */
function NetworkSheet({
  open,
  onOpenChange,
  selected,
  onPick
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  selected: AppChain
  onPick: (id: AppChain) => void
}) {
  const palette = usePalette()
  const t = useAppT()
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.advanced.network')}
      description={t('prefs.advanced.networkDescription')}
    >
      <View style={styles.list}>
        {networkOptions(selected).map(id => {
          const on = selected === id
          return (
            <Pressable
              key={id}
              onPress={() => onPick(id)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.option, pressed && { backgroundColor: palette.secondary + '99' }]}
            >
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: id === 'main' ? palette.positive : id === 'test' ? palette.warning : palette.accent
                  }
                ]}
              />
              <Text style={[font(500), styles.small, styles.flex, { color: palette.foreground }]}>
                {networkLabel(id)}
              </Text>
              {on && <SelectedTick />}
            </Pressable>
          )
        })}
      </View>
    </BottomSheet>
  )
}

/**
 * Where this network's transactions are broadcast: a known ARC, or a URL of
 * your own with an optional API token. As on the core's screen: https only
 * (http://localhost for local testing), and a token left as it was never
 * follows the URL to a different host.
 */
function ArcSheet({
  open,
  onOpenChange,
  network,
  onSaved
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  network: AppChain
  onSaved: () => Promise<unknown> | void
}) {
  const palette = usePalette()
  const { t: coreT } = useTranslation()
  const t = useAppT()
  const [url, setUrl] = useState('')
  const [token, setToken] = useState('')
  const [urlError, setUrlError] = useState(false)
  const [saving, setSaving] = useState(false)
  const defaultUrl = DEFAULT_ARC_URLS[network] ?? ''

  useEffect(() => {
    if (!open) return
    let alive = true
    Promise.all([AsyncStorage.getItem(profileScopedKey(arcUrlStorageKey(network))), getArcApiToken(network)])
      .then(([u, tk]) => {
        if (!alive) return
        setUrl(u ?? defaultUrl)
        setToken(tk ?? '')
        setUrlError(false)
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [open, network, defaultUrl])

  const apply = async () => {
    if (saving) return
    const next = url.trim()
    if (next && next !== defaultUrl && !validateArcUrl(next)) {
      setUrlError(true)
      return
    }
    setSaving(true)
    try {
      const typed = token.trim()
      const previousUrl = (await AsyncStorage.getItem(profileScopedKey(arcUrlStorageKey(network)))) ?? defaultUrl
      const previousToken = (await getArcApiToken(network)) ?? ''
      // a token left exactly as stored must be typed again for a new host
      const stale = previousUrl !== (next || defaultUrl) && typed === previousToken
      if (next && next !== defaultUrl) await AsyncStorage.setItem(profileScopedKey(arcUrlStorageKey(network)), next)
      else await AsyncStorage.removeItem(profileScopedKey(arcUrlStorageKey(network)))
      await setArcApiToken(network, typed && !stale ? typed : null)
      onOpenChange(false)
      if (stale && typed) showToast(t('prefs.advanced.tokenAgain'), { type: 'info' })
      await onSaved()
    } catch (e) {
      console.error('[settings] ARC settings save failed:', e)
      showToast(t('prefs.advanced.saveFailed'), { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const reset = async () => {
    if (saving) return
    setSaving(true)
    try {
      await Promise.all([
        AsyncStorage.removeItem(profileScopedKey(arcUrlStorageKey(network))),
        setArcApiToken(network, null)
      ])
      onOpenChange(false)
      await onSaved()
    } catch (e) {
      console.error('[settings] ARC reset failed:', e)
      showToast(t('prefs.advanced.resetFailed'), { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.advanced.arc')}
      description={t('prefs.advanced.arcDescription', { network: networkLabel(network).toLowerCase() })}
    >
      <View style={styles.list}>
        {(KNOWN_ARC_URLS[network] ?? []).map(preset => {
          const on = url.startsWith(preset.url)
          return (
            <Pressable
              key={preset.url}
              onPress={() => {
                setUrl(preset.url)
                setUrlError(false)
              }}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={({ pressed }) => [styles.option, pressed && { backgroundColor: palette.secondary + '99' }]}
            >
              <View style={styles.flex}>
                <Text style={[font(500), styles.small, { color: palette.foreground }]}>{preset.label}</Text>
                <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                  {preset.url.replace('https://', '')}
                </Text>
              </View>
              {preset.requiresToken && (
                <Text style={[font(500), styles.xs, styles.token, { color: palette.warning }]}>{t('prefs.advanced.needsToken')}</Text>
              )}
              {on && <SelectedTick />}
            </Pressable>
          )
        })}
      </View>
      <View style={styles.form}>
        <Field label={t('prefs.advanced.customUrl')} error={urlError ? coreT('arc_url_https_required') : undefined}>
          <TextInput
            value={url}
            onChangeText={v => {
              setUrl(v)
              if (urlError) setUrlError(false)
            }}
            placeholder="https://…"
            placeholderTextColor={palette.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={[
              font(400),
              styles.input,
              {
                color: palette.foreground,
                backgroundColor: palette.card,
                boxShadow: `0 0 0 1px ${urlError ? palette.destructive : palette.border}`
              }
            ]}
          />
        </Field>
        <Field label={t('prefs.advanced.apiToken')}>
          <TextInput
            value={token}
            onChangeText={setToken}
            placeholder={t('prefs.advanced.optional')}
            placeholderTextColor={palette.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            // a live Bearer credential: masked like any secret (the core's XR-106)
            secureTextEntry
            style={[
              font(400),
              styles.input,
              { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
            ]}
          />
        </Field>
        <GlassButton size="lg" label={t('prefs.advanced.apply')} loading={saving} onPress={() => void apply()} />
        <GlassButton
          size="lg"
          variant="outline"
          label={t('prefs.advanced.resetDefault')}
          disabled={saving}
          onPress={() => void reset()}
        />
      </View>
    </BottomSheet>
  )
}

/** The server identity-based payments go through: its URL, the default, or none. */
function MessageBoxSheet({
  open,
  onOpenChange,
  box
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  box: ReturnType<typeof useMessageBoxConfig>
}) {
  const palette = usePalette()
  const t = useAppT()
  const input = box.urlInput === NO_MESSAGE_BOX ? '' : box.urlInput
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.advanced.messageBox')}
      description={t('prefs.advanced.boxDescription')}
    >
      <View style={styles.form}>
        <Field label={t('prefs.advanced.serverUrl')}>
          <TextInput
            value={input}
            onChangeText={box.setUrlInput}
            placeholder={box.defaultUrl}
            placeholderTextColor={palette.mutedForeground}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            style={[
              font(400),
              styles.input,
              { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
            ]}
          />
        </Field>
        <GlassButton
          size="lg"
          label={t('common.save')}
          loading={box.isSaving}
          disabled={!input.trim()}
          onPress={() => void box.handleSave(input)}
        />
        <GlassButton
          size="lg"
          variant="outline"
          label={t('prefs.advanced.useDefault')}
          disabled={box.isSaving}
          onPress={() => void box.handleReset()}
        />
        <GlassButton
          size="lg"
          variant="outline"
          label={t('prefs.advanced.useNone')}
          disabled={box.isSaving}
          onPress={() => void box.handleNone().then(() => onOpenChange(false))}
        />
      </View>
    </BottomSheet>
  )
}

/**
 * How much a paired site may spend at a time without asking (the sign-in
 * screen says so, app/sign-in.tsx), in the wallet's display currency. 0 is off.
 */
function AutoSpendSheet({
  open,
  onOpenChange,
  sats,
  currency,
  rates,
  onSave
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  sats: number
  currency: string
  rates: { satoshisPerUSD: number; usdToFiat: Record<string, number> }
  onSave: (sats: number) => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const [input, setInput] = useState('')
  const unit = getUnitLabel(currency)

  // the limit as it stands, in the display currency, each time the sheet opens
  useEffect(() => {
    if (!open) return
    if (sats === 0) setInput('0')
    else if (isFiatCurrency(currency)) {
      const per = satoshisPerFiatUnit(currency, rates.satoshisPerUSD, rates.usdToFiat)
      setInput(per > 0 ? (sats / per).toFixed(fiatFractionDigits(currency)) : String(sats))
    } else setInput(String(sats))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const save = () => {
    const parsed = parseDisplayToSatoshis(input, currency, rates.satoshisPerUSD, rates.usdToFiat)
    onSave(Math.max(0, Math.round(parsed || 0)))
    onOpenChange(false)
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.advanced.autoSpend')}
      description={t('prefs.advanced.spendDescription')}
    >
      <View style={styles.form}>
        <Field label={t('prefs.advanced.amount', { unit })}>
          <TextInput
            value={input}
            onChangeText={setInput}
            keyboardType={isFiatCurrency(currency) && fiatFractionDigits(currency) > 0 ? 'decimal-pad' : 'numeric'}
            placeholder={t('prefs.advanced.zeroAmount', { unit })}
            placeholderTextColor={palette.mutedForeground}
            returnKeyType="done"
            onSubmitEditing={save}
            style={[
              font(400),
              styles.input,
              { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
            ]}
          />
        </Field>
        <GlassButton size="lg" label={t('common.save')} onPress={save} />
      </View>
    </BottomSheet>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  const palette = usePalette()
  return (
    <View style={styles.field}>
      <Text style={[font(500), styles.xs, { color: palette.mutedForeground }]}>{label}</Text>
      {children}
      {error ? <Text style={[font(400), styles.xs, { color: palette.destructive }]}>{error}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii['2xl'],
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  // the note beside a provider gives way to its name and wraps
  token: { flexShrink: 1, maxWidth: '35%', textAlign: 'right' },
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  form: { gap: 12, paddingTop: 16 },
  field: { gap: 6 },
  input: { minHeight: 48, borderRadius: 16, paddingHorizontal: 16, fontSize: 15 }
})
