import React from 'react'
import { Stack } from 'expo-router'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { configureToolbox } from '@bsv/expo-wallet-toolbox/core/toolboxConfig'
import { LanguageProvider } from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { ThemeProvider } from '@bsv/expo-wallet-toolbox/core/theme/ThemeContext'
import LocalStorageProvider from '@bsv/expo-wallet-toolbox/core/context/LocalStorageProvider'
import { UserContextProvider } from '@bsv/expo-wallet-toolbox/core/context/UserContext'
import { WalletContextProvider } from '@bsv/expo-wallet-toolbox/core/context/WalletContext'
import PermissionSheet from '@bsv/expo-wallet-toolbox/ui/components/ui/PermissionSheet'
import { AlertHost } from '@bsv/expo-wallet-toolbox/ui/components/ui/AlertCard'
import { ToastHost } from '@bsv/expo-wallet-toolbox/ui/components/ui/Toast'
import { ErrorBoundary } from '@bsv/expo-wallet-toolbox/ui/components/ui/ErrorBoundary'

configureToolbox({ backupUrl: null, vaultEnabled: false })
const handlers = { isFocused: async () => false, onFocusRequested: async () => {}, onFocusRelinquished: async () => {} }
export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <LanguageProvider>
            <LocalStorageProvider>
              <UserContextProvider nativeHandlers={handlers} appName="Merchant Tools" appVersion="0.1.0">
                <WalletContextProvider>
                  <ThemeProvider>
                    <Stack screenOptions={{ headerShown: false }} />
                    <PermissionSheet />
                    <AlertHost />
                    <ToastHost />
                  </ThemeProvider>
                </WalletContextProvider>
              </UserContextProvider>
            </LocalStorageProvider>
          </LanguageProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
