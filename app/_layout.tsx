import React from 'react'
import { Stack } from 'expo-router'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import {
  configureToolbox,
  LanguageProvider,
  LocalStorageProvider,
  UserContextProvider,
  ExchangeRateContextProvider,
  WalletContextProvider,
  ThemeProvider
} from '@bsv/expo-wallet-toolbox'
import { PermissionSheet, AlertHost, ToastHost, ErrorBoundary } from '@bsv/expo-wallet-toolbox/ui'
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
                <ExchangeRateContextProvider>
                  <WalletContextProvider>
                    <ThemeProvider>
                      <Stack screenOptions={{ headerShown: false }} />
                      <PermissionSheet />
                      <AlertHost />
                      <ToastHost />
                    </ThemeProvider>
                  </WalletContextProvider>
                </ExchangeRateContextProvider>
              </UserContextProvider>
            </LocalStorageProvider>
          </LanguageProvider>
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}
