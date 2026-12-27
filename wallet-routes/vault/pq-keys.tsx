// Keys and recovery for the Post-quantum vault. Its secret is written once, at setup, so its keys cannot be added,
// removed or replaced. Forget takes it off this phone only.
import React, { useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { KeyRound } from 'lucide-react-native'
import { VaultError, forgetVaultPqcSetup } from '@bsv/expo-wallet-toolbox'
import { vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import { useAppT } from '../../src/i18n'
import { font, usePalette } from '../../src/theme'
import { showToast } from '../../src/ui/Toast'
import { ViewInfo } from '../../src/ui/ViewInfo'
import { PqcPage, pq } from '../../src/vaultPqc/PqcPage'
import { finishHeldPqc, pqcKeyLabel } from '../../src/vaultPqc/pqcVault'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'

export default function PqcKeys() {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const { stored, holds, wallet, admin, reload } = usePqcVault()
  const [forgetting, setForgetting] = useState(false)
  const title = t('vault.page.keysAndRecovery')
  if (stored === null) return <PqcPage title={title} />
  if (!holds) return <Redirect href="/vault" />
  const meta = stored.kind === 'ready' ? stored.meta : null

  const forget = async () => {
    if (!wallet || forgetting) return
    setForgetting(true)
    try {
      // a move a crash left half done blocks this: finish it first. A damaged record makes that fail, and is a
      // reason to forget, so the toolbox's own refusal below is the one that counts
      await finishHeldPqc(wallet, admin).catch(e => console.warn('[vault-pqc] held move:', (e as Error)?.message))
      await forgetVaultPqcSetup(wallet, admin)
      showToast(t('vaultPqc.page.forgetDone'), { type: 'info' })
      router.back()
    } catch (e) {
      showToast(vaultErrorCopy(e instanceof VaultError ? e.code : undefined), { type: 'error' })
      reload()
    } finally {
      setForgetting(false)
    }
  }
  const askForget = () =>
    Alert.alert(t('vaultPqc.page.forgetTitle'), t('vaultPqc.page.forgetBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('vault.restore.forgetConfirm'), style: 'destructive', onPress: () => void forget() }
    ])
  const note = (words: string) => <Text style={[font(400), pq.small, { color: palette.mutedForeground }]}>{words}</Text>

  return (
    <PqcPage title={title} action={<ViewInfo about={title} text={t('vaultPqc.setup.lostKeys')} />}>
      {meta ? (
        <View>
          <Text style={[font(600), pq.eyebrow, { color: palette.mutedForeground }]}>{t('vaultPqc.page.keys')}</Text>
          {meta.keys.map(k => (
            <View key={k.serial} style={pq.row}>
              <KeyRound size={16} color={palette.foreground} />
              <Text style={[font(500), pq.body, pq.flex, { color: palette.foreground }]}>{pqcKeyLabel(k)}</Text>
            </View>
          ))}
          {note(t(meta.keys.length === 1 ? 'vaultPqc.page.oneKeyOnly' : 'vaultPqc.page.fixedKeys'))}
        </View>
      ) : (
        <View style={{ gap: 4 }}>
          <Text style={[font(700), pq.body, { color: palette.destructive }]}>{t('vaultPqc.page.damagedTitle')}</Text>
          {note(t('vaultPqc.page.damagedBody'))}
        </View>
      )}
      <View style={pq.footer}>
        <Pressable
          onPress={askForget}
          disabled={forgetting}
          accessibilityRole="button"
          accessibilityState={{ disabled: forgetting, busy: forgetting }}
          style={[pq.link, forgetting && { opacity: 0.4 }]}
        >
          <Text style={[font(600), pq.small, pq.underline, { color: palette.mutedForeground }]}>
            {t('vaultPqc.page.forget')}
          </Text>
        </Pressable>
      </View>
    </PqcPage>
  )
}
