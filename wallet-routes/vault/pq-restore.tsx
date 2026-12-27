// Restoring the Post-quantum Vault on this phone. Looking is read-only for the person: what it finds is shown as not
// confirmed until a key answers for it. The key restores the record; no lock is written and no money moves.
import React, { useRef, useState } from 'react'
import { Alert, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { VaultError, scanVaultPqc, verifyRecoveredVaultPqc, type VaultPqcScanResult } from '@bsv/expo-wallet-toolbox'
import { vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import { HomeRedirect } from '../../src/nav/home'
import { bsvFigure } from '../../src/activity/format'
import { useAppT } from '../../src/i18n'
import { font, usePalette } from '../../src/theme'
import { BalancedText } from '../../src/ui/BalancedText'
import { GlassButton } from '../../src/ui/GlassButton'
import { showToast } from '../../src/ui/Toast'
import { DevKeys } from '../../src/vault/DevKeys'
import { HardwareKeyArt } from '../../src/vault/HardwareKeyArt'
import { vaultChainLookup } from '../../src/vault/vaultEnv'
import { PqcPage, pq } from '../../src/vaultPqc/PqcPage'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'

type Work = { (): Promise<void> }

export default function PqcRestore() {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const { wallet, admin, chain, offered, stored } = usePqcVault()
  const [busy, setBusy] = useState<'look' | 'key' | null>(null)
  const [found, setFound] = useState<VaultPqcScanResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const running = useRef(false)

  if (stored === null) return <PqcPage title={t('vaultPqc.restore.title')} />
  if (!offered) return <HomeRedirect />

  const run = async (what: 'look' | 'key', work: Work) => {
    if (running.current) return
    running.current = true
    setBusy(what)
    setError(null)
    try {
      await work()
    } catch (e) {
      const code = e instanceof VaultError ? e.code : undefined
      if (code === 'vault-empty') setError(t('vaultPqc.restore.none'))
      else if (code !== 'user-cancelled') setError(vaultErrorCopy(code))
    } finally {
      running.current = false
      setBusy(null)
    }
  }
  const look = () =>
    run('look', async () => {
      if (!wallet) return
      setFound(null)
      setFound(await scanVaultPqc(wallet, admin, vaultChainLookup(chain), chain))
    })
  const restore = () =>
    run('key', async () => {
      if (!wallet) return
      const result = await verifyRecoveredVaultPqc(wallet, admin, t('vaultPqc.tap.reasonRestore'))
      const notes = [
        result.excluded.length > 0 && t('vaultPqc.restore.excluded', { count: result.excluded.length }),
        result.uncertainIndices.length > 0 && t('vaultPqc.restore.unclear', { count: result.uncertainIndices.length })
      ].filter(Boolean)
      if (notes.length) Alert.alert(t('vaultPqc.title'), notes.join('\n\n'))
      showToast(t('vaultPqc.restore.done', { count: result.outputs.length }), { type: 'success' })
      router.dismissTo('/vault')
    })

  const sats = found?.outputs.reduce((sum, o) => sum + o.satoshis, 0) ?? 0
  const line = (words: string, colour = palette.mutedForeground) => (
    <BalancedText style={[font(400), pq.body, pq.center, { color: colour }]}>{words}</BalancedText>
  )
  return (
    <PqcPage title={t('vaultPqc.restore.title')}>
      <View style={pq.middle}>
        <HardwareKeyArt />
        {line(t('vaultPqc.restore.intro'))}
        {busy && line(t(busy === 'look' ? 'vaultPqc.restore.looking' : 'vaultPqc.restore.working'), palette.foreground)}
        {!busy &&
          found &&
          (found.outputs.length > 0
            ? line(
                t('vaultPqc.restore.found', { count: found.outputs.length, amount: bsvFigure(sats) }),
                palette.foreground
              )
            : found.uncertainIndices.length === 0 && line(t('vaultPqc.restore.none'), palette.foreground))}
        {!busy &&
          !!found?.uncertainIndices.length &&
          line(t('vaultPqc.restore.unclear', { count: found.uncertainIndices.length }), palette.warning)}
        {error && (
          <Text
            accessibilityLiveRegion="polite"
            style={[font(500), pq.small, pq.center, { color: palette.destructive }]}
          >
            {error}
          </Text>
        )}
      </View>
      <View style={pq.footer}>
        {!!found?.outputs.length && stored.kind === 'none' && (
          <GlassButton
            size="lg"
            label={t('vaultPqc.restore.withKey')}
            loading={busy === 'key'}
            disabled={busy !== null}
            onPress={() => void restore()}
          />
        )}
        <GlassButton
          size="lg"
          variant={found?.outputs.length ? 'outline' : 'gold'}
          label={t('vaultPqc.restore.look')}
          loading={busy === 'look'}
          disabled={busy !== null || !wallet}
          onPress={() => void look()}
        />
        {__DEV__ && <DevKeys />}
      </View>
    </PqcPage>
  )
}
