// Setting up the vault. Where this build offers both kinds, the terms and the
// choice come first (src/vault/ChooseKind.tsx): Post-quantum goes on at
// /vault/pq-setup, and the other one is the wizard here.
//
// The wizard is the shared core's enrolment wizard (two or more
// YubiKeys, each with a PIN and a touch), under this app's header.
// The core's Vault screen opens the same wizard under a header that only says
// "Vault", so the wizard's intro step names itself. Here the page header
// already does, so only that one duplicated line is dropped (hideIntroTitle) --
// the intro itself stays: its two acknowledgements are the point of the step.
//
// The header's chevron is the wizard's own back, which it hands over whenever
// the page changes (onBackChange): a page back inside a key where there is
// one, and its leave-confirm everywhere else. Its pages carry no Back button --
// the number pad covers that corner of the screen -- and a chevron of our own
// would be a second way out, the only one not asking about unsaved keys.
import React, { useCallback, useState } from 'react'
import { ScrollView, View } from 'react-native'
import { Redirect, useRouter } from 'expo-router'
import { HomeRedirect } from '../../src/nav/home'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { isVaultEnabled, useWallet } from '@bsv/expo-wallet-toolbox'
import { EnrollWizard } from '@bsv/expo-wallet-toolbox/ui'
import { font, usePalette } from '../../src/theme'
import { column } from '../../src/ui/layout'
import { PageHeader } from '../../src/ui/PageHeader'
import { BalancedText } from '../../src/ui/BalancedText'
import { GlassButton } from '../../src/ui/GlassButton'
import { VAULT_ELIGIBILITY_COPY, useVaultEligibility } from '../../src/vault/vaultEligibility'
import { DevKeys } from '../../src/vault/DevKeys'
import { HardwareKeyArt } from '../../src/vault/HardwareKeyArt'
import { useCardGate } from '../../src/vault/useCardGate'
import { ChooseKind, VaultTerms } from '../../src/vault/ChooseKind'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'
import { useAppT } from '../../src/i18n'

export default function VaultSetup() {
  const palette = usePalette()
  const t = useAppT()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const [back, setBack] = useState<(() => void) | null>(null)
  // The setter would take a function as an updater, so it is wrapped in one.
  const takeBack = useCallback((fn: () => void) => setBack(() => fn), [])
  // the route refuses too, not only the button: a direct navigation reaches it
  const { status, recheck } = useVaultEligibility()
  const cardGate = useCardGate()
  const firstWallet = useWallet().activeProfile === 0
  const { stored, offered, holds } = usePqcVault()
  const [step, setStep] = useState<'terms' | 'choose' | 'keys'>('terms')
  const [accepted, setAccepted] = useState(false)
  if (!isVaultEnabled()) return <HomeRedirect />
  if (stored === null) return null
  // one wallet, one vault: this phone has a Post-quantum one already
  if (holds) return <Redirect href="/vault" />
  if (!firstWallet || status !== 'ok') {
    return (
      <View
        style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom }}
      >
        <View style={{ paddingHorizontal: 16 }}>
          <PageHeader title={t('vault.page.setUp')} />
        </View>
        {(!firstWallet || status !== 'checking') && (
          // scrolls: this is all body copy, which has no ceiling at large text
          <ScrollView
            contentContainerStyle={[column, { flexGrow: 1, justifyContent: 'center', gap: 20, paddingHorizontal: 16 }]}
          >
            <BalancedText
              style={[font(400), { fontSize: 14, lineHeight: 22, textAlign: 'center', color: palette.mutedForeground }]}
            >
              {!firstWallet
                ? t('vault.firstWalletOnly')
                : status === 'no-mnemonic'
                  ? VAULT_ELIGIBILITY_COPY.noMnemonic
                  : VAULT_ELIGIBILITY_COPY.unknown}
            </BalancedText>
            {!firstWallet || status === 'no-mnemonic' ? (
              <GlassButton size="lg" label={VAULT_ELIGIBILITY_COPY.back} onPress={() => router.back()} />
            ) : (
              <GlassButton size="lg" label={VAULT_ELIGIBILITY_COPY.retry} onPress={recheck} />
            )}
          </ScrollView>
        )}
      </View>
    )
  }
  if (offered && step === 'terms')
    return <VaultTerms accepted={accepted} onAccepted={setAccepted} onNext={() => setStep('choose')} />
  if (offered && step === 'choose')
    return (
      <ChooseKind
        onBack={() => setStep('terms')}
        onChoose={kind => (kind === 'pqc' ? router.push('/vault/pq-setup') : setStep('keys'))}
      />
    )
  return (
    <View
      style={{ flex: 1, backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom }}
    >
      <View style={{ paddingHorizontal: 16 }}>
        {/* Until the wizard's first render has said what back means, the
            header's own fallback stands in -- the same router.back() this
            passed before, for the frame or two before the handover. */}
        {/* the kind, not only "set up": the wizard's own pages never say which vault this is */}
        <PageHeader title={t('vault.choose.ecdsa.name')} onBack={back ?? undefined} />
      </View>
      <EnrollWizard
        mode="enroll"
        // agreed to on the terms page before the choice
        termsAccepted={offered}
        keyArt={HardwareKeyArt}
        hideIntroTitle
        onBackChange={takeBack}
        onDone={() => router.back()}
        onCancel={() => router.back()}
        cardGate={cardGate}
        onRestoreVault={() => router.replace('/vault/restore')}
      />
      {__DEV__ && (
        <View style={{ paddingHorizontal: 16 }}>
          <DevKeys />
        </View>
      )}
    </View>
  )
}
