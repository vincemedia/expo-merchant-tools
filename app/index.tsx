import React, { useEffect, useState } from 'react'
import {
  View,
  BackHandler,
  useColorScheme,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  AppState
} from 'react-native'
import { useFonts } from 'expo-font'
import { Geist_400Regular, Geist_600SemiBold } from '@expo-google-fonts/geist'
import { StoryScript_400Regular } from '@expo-google-fonts/story-script'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { House, Store, ReceiptText, LayoutGrid, Bookmark, ArrowLeft, RefreshCw } from 'lucide-react-native'
import Storage from 'expo-sqlite/kv-store'
import { Palette, light, dark, Row, T, B } from '../src/pos/ui'
import { useTill, type PageName } from '../src/pos/useTill'
import { chain } from '../src/pos/gateway'
import { Payment } from '../src/pos/Payment'
import { Counter } from '../src/pos/Counter'
import { SaleHelp, Guide } from '../src/pos/SaleHelp'
import { Setup } from '../src/pos/Setup'
import { Office } from '../src/pos/Office'
import { Loyalty } from '../src/pos/Loyalty'
export default function Merchant() {
  const [loaded, error] = useFonts({
    Geist: Geist_400Regular,
    Strong: Geist_600SemiBold,
    Story: StoryScript_400Regular
  })
  const t = useTill(),
    { s, config, go, page } = t
  const [theme, set] = useState(Storage.getItemSync('appearance') || 'System'),
    scheme = useColorScheme()
  const c = theme === 'Dark' || (theme === 'System' && scheme === 'dark') ? dark : light
  const [guided, guide] = useState(false)
  const walkthrough = t.demo && ['Counter', 'Basket', 'Checkout', 'Payment', 'Receipt'].includes(page)
  useEffect(() => {
    if (!walkthrough) guide(false)
  }, [walkthrough])
  const nav = [
    ['Today', House],
    ['Counter', Store],
    ['Sales', ReceiptText],
    ['More', LayoutGrid]
  ] as const
  const isRoot = nav.some(([n]) => n === page)
  const title: Partial<Record<PageName, string>> = {
    Tabs: 'Held orders',
    Payment: 'BSV payment',
    Books: 'Accounts',
    Treasury: 'BSV sales',
    Audit: 'Activity'
  }
  const back = () =>
    go(
      page === 'Checkout'
        ? 'Basket'
        : page === 'Receipt'
          ? 'Sales'
          : ['Tabs', 'Basket'].includes(page)
            ? 'Counter'
            : 'More'
    )
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!config || isRoot) return false
      if (!t.ticket && !t.job) back()
      return true
    })
    return () => sub.remove()
  })
  useEffect(() => {
    if (!config || t.demo) return
    const sync = () => {
      if (!t.offline && !t.queue.length && !t.busy && !t.job && !t.ticket && AppState.currentState === 'active')
        void t.refresh().catch(() => t.fail('Sync unavailable. Check connection and till access.'))
    }
    const timer = setInterval(sync, 30000)
    return () => clearInterval(timer)
  }, [config, t.offline, t.queue, t.busy, t.job, t.ticket, s])
  if (!loaded && !error) return <ActivityIndicator />
  const pay = !!t.job || !!t.ticket || ['Payment', 'Checkout', 'Receipt'].includes(page)
  return (
    <Palette.Provider value={c}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <StatusBar style={c === dark ? 'light' : 'dark'} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          {config && (
            <Row style={{ paddingHorizontal: 14, paddingVertical: 9 }}>
              {!isRoot && !t.ticket && !t.job && (
                <B soft label="Back" on={back}>
                  <ArrowLeft color={c.ink} size={21} />
                </B>
              )}
              <View style={{ flex: 1 }}>
                <T script={page !== 'Counter'} size={page === 'Counter' ? 19 : 28} bold lines={1}>
                  {page === 'Counter' ? s.config.name : (title[page] ?? page)}
                </T>
                <T muted size={13}>
                  {t.demo ? 'Demo café' : chain === 'main' ? 'Mainnet' : 'Testnet'} · {t.owner ? 'Owner' : config.name}
                </T>
              </View>
              {['Counter', 'Basket', 'Checkout'].includes(page) && !t.job && !t.ticket && (
                <SaleHelp demo={t.demo} start={guided ? undefined : () => guide(true)} />
              )}
              {page === 'Counter' && <B label={'Held ' + s.tabs.length} icon={Bookmark} soft on={() => go('Tabs')} />}
              {t.busy ? (
                <ActivityIndicator />
              ) : (
                !t.demo &&
                !pay && (
                  <B quiet label="Refresh" on={() => void t.run(t.refresh)}>
                    <RefreshCw color={c.ink} size={20} />
                  </B>
                )
              )}
            </Row>
          )}
          {guided && walkthrough && <Guide t={t} stop={() => guide(false)} />}
          {!!config && !t.demo && (t.offline || t.queue.length > 0) && (
            <B
              soft
              label={
                (t.offline ? 'Offline · ' : '') +
                (t.queue.length ? t.queue.length + ' cash sales to sync' : 'Cash only')
              }
              disabled={pay || t.busy || !t.queue.length}
              on={() => go('Queue')}
            />
          )}
          {!!t.error && (
            <View accessibilityRole="alert" accessibilityLiveRegion="assertive">
              <B label={'Dismiss error · ' + t.error.slice(0, 240)} quiet on={() => t.fail('')}>
                <T color={c.red} size={14}>
                  {t.error.slice(0, 240)}
                </T>
              </B>
            </View>
          )}
          {!config ? (
            <Setup t={t} />
          ) : pay ? (
            <Payment key={page} t={t} />
          ) : page === 'Counter' || page === 'Basket' ? (
            <Counter t={t} />
          ) : page === 'Loyalty' ? (
            <Loyalty t={t} />
          ) : (
            <Office
              key={page}
              t={t}
              theme={theme}
              setTheme={v => {
                Storage.setItemSync('appearance', v)
                set(v)
              }}
            />
          )}
          {config && isRoot && !t.job && !t.ticket && (
            <Row style={{ paddingTop: 6, backgroundColor: c.card, gap: 0 }}>
              {nav.map(([v, Icon]) => (
                <B
                  key={v}
                  label={v}
                  selected={v === page}
                  quiet
                  style={{ flex: 1, paddingHorizontal: 2, paddingVertical: 5, flexDirection: 'column', gap: 3 }}
                  on={() => go(v === 'Counter' && !t.shift ? 'Shift' : v)}
                >
                  <View
                    style={{
                      backgroundColor: v === page ? c.well : 'transparent',
                      paddingVertical: 5,
                      paddingHorizontal: 17,
                      borderRadius: 24
                    }}
                  >
                    <Icon size={21} color={v === page ? c.ink : c.muted} />
                  </View>
                  <T bold size={12} color={v === page ? c.ink : c.muted}>
                    {v}
                  </T>
                </B>
              ))}
            </Row>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Palette.Provider>
  )
}
