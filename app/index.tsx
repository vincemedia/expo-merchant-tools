import { useReadiness } from '../src/pos/useReadiness'
import { Demo, type SetupRole } from '../src/pos/Demo'
import React, { useEffect, useState } from 'react'
import {
  View,
  Image,
  useWindowDimensions,
  BackHandler,
  Keyboard,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  AppState
} from 'react-native'
import { backPage } from '../src/pos/navigation'
import { copy } from '../src/i18n/merchant'
import { useAppearance } from '../src/pos/Appearance'
import { SafeAreaView } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import {
  CircleAlert,
  ChevronDown,
  X,
  House,
  Store,
  ReceiptText,
  LayoutGrid,
  Bookmark,
  ArrowLeft,
  Lock,
  Clock,
  Wifi,
  WifiOff,
  RefreshCw
} from 'lucide-react-native'
import { useColors, dark, Row, T, B, Sheet } from '../src/pos/ui'
import { useShiftWidget } from '../src/pos/useShiftWidget'
import { useTill, type PageName } from '../src/pos/useTill'
import { money } from '../src/pos/store'
import { chain } from '../src/pos/gateway'
import { Payment } from '../src/pos/Payment'
import { isTerminal } from '../src/pos/terminalActivity'
import { TerminalHome } from '../src/pos/TerminalHome'
import { Terminal } from '../src/pos/Terminal'
import { Counter } from '../src/pos/Counter'
import { SaleHelp, Guide } from '../src/pos/SaleHelp'
import { Setup } from '../src/pos/Setup'
import { Office } from '../src/pos/Office'
import { Loyalty } from '../src/pos/Loyalty'
export default function Merchant() {
  const { theme, setTheme } = useAppearance()
  const c = useColors()
  const t = useTill(),
    { s, config, go, page } = t
  useShiftWidget(t)
  const [splitOpen, editSplit] = useState(false)
  const splitting = splitOpen && page === 'Checkout' && !t.job && !t.ticket && !t.offline && !t.queue.length
  useEffect(() => {
    if (!splitting) editSplit(false)
  }, [splitting])
  const [guided, guide] = useState(false)
  const [exploring, explore] = useState(false)
  const [setupRole, setSetupRole] = useState<SetupRole>('')
  const canExplore = t.demo && !t.job && !t.ticket && !t.busy && page !== 'Checkout'
  function leavePractice(role: SetupRole) {
    if (!canExplore) return
    setSetupRole(role)
    guide(false)
    t.lock()
  }
  useEffect(() => {
    if (config) setSetupRole('')
    if (!canExplore) explore(false)
  }, [config, canExplore])
  const walkthrough = t.demo && ['Counter', 'Basket', 'Checkout', 'Payment', 'Receipt'].includes(page)
  useEffect(() => {
    if (!walkthrough) guide(false)
  }, [walkthrough])
  const [status, details] = useState(false)
  const [collapsed, collapse] = useState(false)
  const terminal = isTerminal(t.layout)
  const navLabel = (v: string) =>
    terminal && v === 'Counter'
      ? copy('terminalTitle')
      : terminal && v === 'Sales'
        ? copy('terminalHistory')
        : v === 'Tabs'
          ? 'Orders'
          : v
  const nav = !t.owner
    ? ([
        ['Counter', Store],
        ...(terminal ? [['Today', House] as const] : [['Tabs', Bookmark] as const]),
        ['Sales', ReceiptText],
        ['Shift', Clock]
      ] as const)
    : ([
        ['Today', House],
        ['Counter', Store],
        ['Sales', ReceiptText],
        ['More', LayoutGrid]
      ] as const)
  const isRoot = nav.some(([n]) => n === page)
  const title: Partial<Record<PageName, string>> = {
    Sales: navLabel('Sales'),
    Checkout: splitting ? copy('splitTitle') : 'Checkout',
    Tabs: 'Held orders',
    Payment: 'BSV payment',
    Readiness: 'Go-live checks',
    Books: 'Accounts',
    Treasury: copy('moneyScreen'),
    Audit: 'Activity'
  }
  const { width, height, fontScale } = useWindowDimensions()
  const rail = t.layout?.rail && width > height && width >= 1050 && isRoot
  const back = () => {
    if (splitting) {
      Keyboard.dismiss()
      editSplit(false)
      return
    }
    if (page === 'More' && !t.owner) return go('Counter')
    go(backPage(page, t.from, width >= 760))
  }
  const short = height < 500
  const showBrand = !!s.config.logo && width >= 520 && page === 'Counter'
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!config || isRoot) return false
      if (!t.ticket && !t.job && !t.busy) back()
      return true
    })
    return () => sub.remove()
  })
  useEffect(() => {
    if (!config || t.demo) return
    const sync = () => {
      if (
        t.offline ||
        t.queue.length ||
        t.busy ||
        t.job ||
        t.ticket ||
        page === 'Payments' ||
        AppState.currentState !== 'active'
      )
        return
      if (s.sales.some(x => !x.paid) && ['Counter', 'More', 'Today', 'Shift', 'Sales'].includes(page)) {
        void t.run(t.recover)
        return
      }
      void t.refresh().catch(() => t.fail('Sync unavailable. Check connection and till access.'))
    }
    const timer = setInterval(sync, 30000)
    return () => clearInterval(timer)
  }, [config, page, t.offline, t.queue, t.busy, t.job, t.ticket, s])
  const autoSync = React.useRef('')
  useEffect(() => {
    if (t.offline || !config || !t.queue.length) {
      autoSync.current = ''
      return
    }
    const first = t.queue[0]
    if (
      t.demo ||
      t.busy ||
      t.conflict ||
      t.ticket ||
      t.job ||
      !['Queue', 'Counter'].includes(page) ||
      autoSync.current === first.id
    )
      return
    if (AppState.currentState !== 'active') return
    autoSync.current = first.id
    void t.run(t.flush)
  }, [config, t.queue, t.offline, t.job, t.ticket, t.busy, t.conflict, page])
  const waiting = s.sales.filter(x => !x.paid && x.tender === 'BSV').length
  const readiness = useReadiness(t, waiting)
  const pay = !!t.job || !!t.ticket || ['Payment', 'Checkout', 'Receipt'].includes(page)
  const heading = (
    <View key={fontScale} style={{ flex: 1 }}>
      <T heading size={page === 'Counter' ? 20 : 24} bold lines={!short && (width < 380 || fontScale > 1.15) ? 2 : 1}>
        {page === 'Counter' ? s.config.name : (title[page] ?? page)}
      </T>
      {t.demo ? (
        <Row
          style={{ gap: 4, alignSelf: 'flex-start', borderRadius: 9, backgroundColor: c.wash, paddingHorizontal: 7 }}
        >
          <T bold size={13} color={c.accentText} lines={1}>
            {copy('demoBadge')}
          </T>
          {canExplore && <ChevronDown color={c.accentText} size={15} />}
        </Row>
      ) : (
        <T muted size={13} lines={1}>
          {readiness.label} · {chain === 'main' ? 'Mainnet' : 'Testnet'}
        </T>
      )}
    </View>
  )
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar style={c === dark ? 'light' : 'dark'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        {config && (
          <Row style={{ paddingHorizontal: 14, paddingVertical: short ? 2 : 9, gap: width < 370 ? 4 : 10 }}>
            {!isRoot && !t.ticket && !t.job && (
              <B soft disabled={t.busy} label="Back" on={back}>
                <ArrowLeft color={c.ink} size={21} />
              </B>
            )}
            {showBrand && (
              <Image
                accessible={false}
                source={{ uri: s.config.logo }}
                style={{ width: 44, height: 44, borderRadius: 14 }}
              />
            )}
            {canExplore ? (
              <B
                quiet
                label={copy('exploreDemo')}
                hint={page === 'Counter' ? s.config.name : (title[page] ?? page)}
                style={{ flex: 1, paddingHorizontal: 0, paddingVertical: 0, justifyContent: 'flex-start' }}
                on={() => explore(true)}
              >
                {heading}
              </B>
            ) : t.demo ? (
              heading
            ) : (
              <B
                quiet
                label={copy('tillStatus') + ' · ' + readiness.label}
                style={{ flex: 1, paddingHorizontal: 0, paddingVertical: 0, justifyContent: 'flex-start' }}
                on={() => details(true)}
              >
                {heading}
              </B>
            )}
            {['Counter', 'Basket', 'Checkout'].includes(page) && !t.job && !t.ticket && (
              <SaleHelp demo={t.demo} start={guided ? undefined : () => guide(true)} />
            )}
            {!t.owner && isRoot && (
              <B quiet label={copy('moreTools')} on={() => go('More')}>
                <LayoutGrid color={c.ink} size={20} />
              </B>
            )}
            {page === 'Counter' && t.owner && (
              <B label={'Held ' + s.tabs.length} soft on={() => go('Tabs')} style={{ gap: 6, paddingHorizontal: 10 }}>
                <Bookmark color={c.ink} size={19} />
                {width >= 370 && fontScale <= 1.2 && (
                  <T bold size={15}>
                    {copy('heldLabel')}
                  </T>
                )}
                <View
                  style={{
                    backgroundColor: s.tabs.length ? c.gold : c.card,
                    borderRadius: 14,
                    minWidth: 24,
                    paddingHorizontal: 5,
                    paddingVertical: 2
                  }}
                >
                  <T center size={14} bold color={s.tabs.length ? c.onGold : c.muted}>
                    {s.tabs.length}
                  </T>
                </View>
              </B>
            )}
            {t.busy ? (
              <ActivityIndicator color={c.accentText} />
            ) : (
              !t.demo &&
              !pay && (
                <B quiet label={copy('tillStatus')} on={() => details(true)}>
                  {t.offline ? (
                    <WifiOff color={c.red} size={20} />
                  ) : (
                    <Wifi color={waiting || t.queue.length ? c.goldDeep : c.green} size={20} />
                  )}
                </B>
              )
            )}
          </Row>
        )}
        {!!config && status && (
          <Sheet title={copy('tillStatus')} close={() => details(false)}>
            <T bold>{s.config.name + ' · ' + (t.offline ? 'Offline' : 'Connected')}</T>
            <T muted>{(chain === 'main' ? 'Mainnet' : 'Testnet') + ' · ' + (t.owner ? 'Owner' : config.name)}</T>
            <T bold>{readiness.label}</T>
            {!!readiness.reason && <T>{readiness.reason}</T>}
            {t.bsvReady && !t.offline && <B quiet label={copy('retryTerminal')} on={readiness.refresh} />}
            {!!t.queue.length && (
              <B
                soft
                label={t.queue.length + ' cash sales to sync'}
                on={() => {
                  details(false)
                  go('Queue')
                }}
              />
            )}
            {s.sales
              .filter(x => !x.paid && x.tender === 'BSV')
              .map(x => (
                <B
                  key={x.id}
                  soft
                  label={
                    money(x.total - x.cash, x.config.currency) + ' pending · ' + new Date(x.at).toLocaleTimeString()
                  }
                  on={() => {
                    details(false)
                    go('Payments')
                  }}
                />
              ))}
            <B
              soft
              icon={RefreshCw}
              label="Refresh"
              on={() => {
                details(false)
                void t.run(t.refresh)
              }}
            />
            <B
              icon={Lock}
              label={copy('lockTillNow')}
              on={() => {
                details(false)
                t.lock()
              }}
            />
          </Sheet>
        )}
        {exploring && canExplore && (
          <Demo t={t} close={() => explore(false)} start={() => guide(true)} setup={leavePractice} />
        )}
        {guided && walkthrough && !splitting && <Guide t={t} stop={() => guide(false)} />}
        {!!config && !t.demo && (t.offline || t.queue.length > 0) && (
          <B
            soft
            label={
              (t.offline ? 'Offline · ' : '') + (t.queue.length ? t.queue.length + ' cash sales to sync' : 'Cash only')
            }
            disabled={pay || t.busy || !t.queue.length}
            on={() => go('Queue')}
          />
        )}
        {!!config && !t.demo && !!waiting && !pay && page !== 'Payments' && (
          <B
            soft
            disabled={t.busy}
            label={waiting === 1 ? 'Review 1 unfinished payment' : 'Review ' + waiting + ' unfinished payments'}
            on={() => go('Payments')}
          />
        )}
        {!!t.error && (
          <View
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            style={{ marginHorizontal: 14, marginBottom: 8, backgroundColor: c.red + '12', borderRadius: 18 }}
          >
            <Row style={{ paddingLeft: 14, paddingRight: 4, gap: 8 }}>
              <CircleAlert color={c.red} size={20} />
              <T bold style={{ flex: 1, paddingVertical: 10 }} size={14}>
                {t.error.slice(0, 240)}
              </T>
              <B label={copy('dismissError')} quiet on={() => t.fail('')}>
                <X color={c.ink} size={19} />
              </B>
            </Row>
          </View>
        )}
        <View style={{ flex: 1, flexDirection: rail ? 'row-reverse' : 'column' }}>
          <View style={{ flex: 1 }}>
            {!config ? (
              <Setup t={t} initial={setupRole} />
            ) : pay ? (
              <Payment key={page} splitOpen={splitting} editSplit={editSplit} t={t} explore={() => explore(true)} />
            ) : page === 'Today' && terminal ? (
              <TerminalHome t={t} />
            ) : page === 'Counter' && terminal && !t.b.lines.length ? (
              <Terminal t={t} />
            ) : page === 'Counter' || page === 'Basket' ? (
              <Counter t={t} />
            ) : page === 'Loyalty' ? (
              <Loyalty t={t} />
            ) : (
              <Office explore={() => explore(true)} key={page} t={t} theme={theme} setTheme={setTheme} />
            )}
          </View>
          {config && isRoot && !t.job && !t.ticket && (
            <Row
              style={{
                ...(rail && { flexDirection: 'column', width: collapsed ? 64 : 112 }),
                paddingTop: short ? 0 : 4,
                backgroundColor: c.card,
                gap: 0,
                borderTopWidth: 1,
                borderColor: c.edge
              }}
            >
              {rail && (
                <B
                  quiet
                  label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
                  on={() => collapse(!collapsed)}
                >
                  <LayoutGrid size={21} color={c.ink} />
                </B>
              )}
              {nav.map(([v, Icon]) => (
                <B
                  key={v}
                  label={navLabel(v)}
                  selected={v === page}
                  quiet
                  style={{
                    flex: 1,
                    paddingHorizontal: 2,
                    paddingVertical: 5,
                    flexDirection: !rail && (short || width >= 760) ? 'row' : 'column',
                    gap: short || width >= 760 ? 8 : 3
                  }}
                  on={() => go(v === 'Counter' && !t.shift ? 'Shift' : v)}
                >
                  <View
                    style={{
                      backgroundColor: v === page ? c.gold : c.card,
                      paddingVertical: 5,
                      paddingHorizontal: 17,
                      borderRadius: 24
                    }}
                  >
                    <Icon size={21} color={v === page ? c.onGold : c.muted} />
                  </View>
                  {!(rail && collapsed) && (
                    <T bold size={12} color={v === page ? c.ink : c.muted}>
                      {navLabel(v)}
                    </T>
                  )}
                </B>
              ))}
            </Row>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}
