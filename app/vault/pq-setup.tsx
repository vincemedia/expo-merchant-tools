// Setting up the Post-quantum Vault (src/vaultPqc/usePqcSetup.ts holds the steps and the rules). iOS draws its own
// sheet when it wants the key; Android and USB draw nothing, so the "hold your key" line here is the prompt there.
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Pressable, Text, View } from 'react-native'
import { Redirect, useNavigation, useRouter } from 'expo-router'
import { X } from 'lucide-react-native'
import core from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { HomeRedirect } from '../../src/nav/home'
import { useAppT } from '../../src/i18n'
import { font, usePalette } from '../../src/theme'
import { BalancedText } from '../../src/ui/BalancedText'
import { GlassButton } from '../../src/ui/GlassButton'
import { Switch } from '../../src/ui/Switch'
import { showToast } from '../../src/ui/Toast'
import { DevKeys } from '../../src/vault/DevKeys'
import { HardwareKeyArt } from '../../src/vault/HardwareKeyArt'
import { VAULT_ELIGIBILITY_COPY, useVaultEligibility } from '../../src/vault/vaultEligibility'
import { PqcPage, pq } from '../../src/vaultPqc/PqcPage'
import { pqcKeyLabel } from '../../src/vaultPqc/pqcVault'
import { usePqcSetup } from '../../src/vaultPqc/usePqcSetup'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'
import { useVaultEnrolled } from '../../src/vault/useVaultEnrolled'

export default function PqcSetup() {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const navigation = useNavigation()
  const { wallet, admin, offered, stored } = usePqcVault()
  const eligibility = useVaultEligibility()
  const { enrolled } = useVaultEnrolled()
  const [accepted, setAccepted] = useState(false)
  // on the way out for a reason already given: the guard below lets it through
  const leaving = useRef(false)

  const choose = (title: string, body: string, go: string, back = t('common.cancel')) =>
    new Promise<boolean>(resolve =>
      Alert.alert(
        title,
        body,
        [
          { text: back, style: 'cancel', onPress: () => resolve(false) },
          { text: go, style: 'destructive', onPress: () => resolve(true) }
        ],
        { onDismiss: () => resolve(false) }
      )
    )

  const setup = usePqcSetup({
    wallet,
    admin,
    confirmSlot: () =>
      choose(t('vaultPqc.setup.slotTitle'), t('vaultPqc.setup.slotBody'), t('vaultPqc.setup.slotReplace')),
    confirmRisk: async () => {
      const anyway = await choose(
        t('vaultPqc.setup.riskTitle'),
        t('vaultPqc.setup.riskBody'),
        t('vaultPqc.setup.riskAnyway'),
        t('vaultPqc.setup.riskRestore')
      )
      if (!anyway) {
        leaving.current = true
        router.replace('/vault/pq-restore')
        return false
      }
      return choose(t('vaultPqc.setup.riskSureTitle'), t('vaultPqc.setup.riskSureBody'), t('vaultPqc.setup.riskSureGo'))
    },
    onDone: () => {
      leaving.current = true
      showToast(t('vaultPqc.setup.done'), { type: 'success' })
      router.dismissTo('/vault')
    }
  })
  const { step, keys } = setup
  const midWrite = step.kind === 'write' || step.kind === 'checking' || step.kind === 'saving'

  // Every way out (header, swipe, Android's back) asks while keys are being written. Leaving unmounts the screen,
  // and that is what ends the setup (usePqcSetup).
  useEffect(() => {
    if (!midWrite) return
    type Removal = { preventDefault: () => void; data: { action: Parameters<typeof navigation.dispatch>[0] } }
    return navigation.addListener(
      'beforeRemove' as never,
      ((e: Removal) => {
        if (leaving.current) return
        e.preventDefault()
        // the vault is being stored: it takes a moment, and there is nothing left to stop
        if (step.kind === 'saving') return
        void choose(t('vaultPqc.setup.leaveTitle'), t('vaultPqc.setup.leaveBody'), t('vaultPqc.setup.leaveStop')).then(
          leave => {
            if (!leave) return
            leaving.current = true
            navigation.dispatch(e.data.action)
          }
        )
      }) as never
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigation, midWrite, step.kind])

  if (stored === null || enrolled === null || eligibility.status === 'checking')
    return <PqcPage title={t('vaultPqc.title')} />
  if (!offered) return <HomeRedirect />
  // one wallet, one vault: this phone has one already
  if (!midWrite && (enrolled || stored.kind !== 'none')) return <Redirect href="/vault" />

  const line = (words: string, colour = palette.mutedForeground) => (
    <BalancedText style={[font(400), pq.body, pq.center, { color: colour }]}>{words}</BalancedText>
  )
  const error = setup.error && (
    <Text accessibilityLiveRegion="polite" style={[font(500), pq.small, pq.center, { color: palette.destructive }]}>
      {setup.error}
    </Text>
  )

  if (eligibility.status !== 'ok') {
    return (
      <PqcPage title={t('vaultPqc.title')}>
        <View style={pq.middle}>
          {line(
            eligibility.status === 'no-mnemonic' ? VAULT_ELIGIBILITY_COPY.noMnemonic : VAULT_ELIGIBILITY_COPY.unknown
          )}
        </View>
        {eligibility.status === 'unknown' && (
          <GlassButton size="lg" label={VAULT_ELIGIBILITY_COPY.retry} onPress={eligibility.recheck} />
        )}
      </PqcPage>
    )
  }

  if (step.kind === 'before') {
    return (
      <PqcPage title={t('vaultPqc.title')}>
        <View style={pq.middle}>
          <HardwareKeyArt />
          <Text style={[font(700), pq.h1, { color: palette.foreground }]}>{t('vaultPqc.setup.beforeTitle')}</Text>
          {line(t('vaultPqc.setup.replaces'))}
          {line(t('vaultPqc.setup.lostKeys'), palette.foreground)}
        </View>
        <View style={pq.footer}>
          <View style={pq.row}>
            <Text style={[font(600), pq.body, pq.flex, { color: palette.foreground }]}>
              {t('vaultPqc.setup.accept')}
            </Text>
            <Switch value={accepted} onValueChange={setAccepted} label={t('vaultPqc.setup.accept')} />
          </View>
          <GlassButton size="lg" label={t('vaultPqc.setup.start')} disabled={!accepted} onPress={setup.accept} />
        </View>
      </PqcPage>
    )
  }

  if (step.kind === 'keys') {
    return (
      <PqcPage title={t('vaultPqc.title')}>
        <Text style={[font(700), pq.h1, { color: palette.foreground }]}>{t('vaultPqc.setup.keysTitle')}</Text>
        {line(t('vaultPqc.setup.keysBody'))}
        <View>
          {keys.map(k => (
            <View key={k.serial} style={pq.row}>
              <Text style={[font(500), pq.body, pq.flex, { color: palette.foreground }]}>{pqcKeyLabel(k)}</Text>
              <Pressable
                onPress={() => setup.removeKey(k.serial)}
                disabled={setup.reading}
                accessibilityRole="button"
                accessibilityLabel={`${t('common.remove')} ${pqcKeyLabel(k)}`}
                hitSlop={12}
              >
                <X size={18} color={palette.mutedForeground} />
              </Pressable>
            </View>
          ))}
        </View>
        {error}
        {setup.reading && line(t('vaultPqc.tap.hold'), palette.foreground)}
        <View style={pq.footer}>
          <GlassButton
            size="lg"
            variant={setup.canWrite ? 'outline' : 'gold'}
            label={t(keys.length ? 'vaultPqc.setup.readNext' : 'vaultPqc.setup.readFirst')}
            loading={setup.reading}
            disabled={!setup.canRead}
            onPress={() => void setup.readKey()}
          />
          {setup.canWrite && (
            <>
              {line(t('vaultPqc.setup.checkNote'))}
              {/* setup needs the check, so this button names it: no scan starts from a button that says less */}
              <GlassButton size="lg" label={core.t('vault_card_check') as string} onPress={() => void setup.write()} />
            </>
          )}
          {__DEV__ && <DevKeys />}
        </View>
      </PqcPage>
    )
  }

  return (
    <PqcPage title={t('vaultPqc.title')}>
      <View style={pq.middle}>
        <HardwareKeyArt />
        {step.kind === 'write' ? (
          <>
            <Text style={[font(700), pq.h1, { color: palette.foreground }]}>
              {t('vaultPqc.setup.writeTitle', { number: step.number, total: step.total })}
            </Text>
            {line(t('vaultPqc.setup.writeBody', { names: step.names }))}
            {step.waiting && line(t('vaultPqc.tap.hold'), palette.foreground)}
          </>
        ) : (
          line(t(step.kind === 'saving' ? 'vaultPqc.setup.saving' : 'vaultPqc.restore.looking'))
        )}
        {error}
      </View>
      <View style={pq.footer}>
        {step.kind === 'write' && (
          <GlassButton size="lg" label={t('vaultPqc.setup.writeButton')} loading={step.waiting} onPress={setup.ready} />
        )}
        {__DEV__ && <DevKeys />}
      </View>
    </PqcPage>
  )
}
