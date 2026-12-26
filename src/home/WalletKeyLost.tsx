// Shown instead of "Couldn't open your wallet" when the phone removed the
// wallet's key (a Face ID or fingerprint change). Trying again can never work
// then; the way back is the recovery phrase or two key slices, after the old
// key items are cleared from this phone.
import React, { useRef } from 'react'
import { Alert, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useLocalStorage } from '@bsv/expo-wallet-toolbox'
import { font, usePalette } from '../theme'
import { GlassButton } from '../ui/GlassButton'
import { BalancedText } from '../ui/BalancedText'
import { showToast } from '../ui/Toast'
import { hideSplash } from '../ui/splash'
import { appT, useAppT } from '../i18n'

/**
 * The screen's words, read when asked for and not when this file loads, so
 * they follow the language. (The screen itself reads the bundle directly; this
 * is the same copy for whoever needs to name it.)
 */
export const WALLET_KEY_LOST_COPY = {
  get title() {
    return appT('home.keyLost.title')
  },
  get body() {
    return appT('home.keyLost.body')
  },
  get button() {
    return appT('home.keyLost.button')
  },
  get confirmTitle() {
    return appT('home.keyLost.confirmTitle')
  },
  get confirmBody() {
    return appT('home.keyLost.confirmBody')
  },
  get confirmCancel() {
    return appT('common.cancel')
  },
  get confirmGo() {
    return appT('home.keyLost.confirmGo')
  },
  get failed() {
    return appT('home.keyLost.failed')
  }
}

export function WalletKeyLost() {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const { deleteAllWalletKeys } = useLocalStorage()
  const busy = useRef(false)

  const clear = async () => {
    if (busy.current) return
    busy.current = true
    try {
      const cleared = await deleteAllWalletKeys()
      if (cleared) router.replace('/welcome?import=1')
      else showToast(t('home.keyLost.failed'), { type: 'error' })
    } catch {
      showToast(t('home.keyLost.failed'), { type: 'error' })
    } finally {
      busy.current = false
    }
  }

  const ask = () =>
    Alert.alert(t('home.keyLost.confirmTitle'), t('home.keyLost.confirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('home.keyLost.confirmGo'), style: 'destructive', onPress: clear }
    ])

  return (
    <View style={[styles.root, { backgroundColor: palette.background }]} onLayout={hideSplash}>
      <Text style={[font(700), { fontSize: 20, lineHeight: 28, textAlign: 'center', color: palette.foreground }]}>
        {t('home.keyLost.title')}
      </Text>
      <BalancedText
        style={[font(400), { fontSize: 15, lineHeight: 22, textAlign: 'center', color: palette.mutedForeground }]}
      >
        {t('home.keyLost.body')}
      </BalancedText>
      <GlassButton label={t('home.keyLost.button')} onPress={ask} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 32 }
})
