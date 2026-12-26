// Settings → Connected sites: every site that may use or spend from this wallet, what each may spend each
// month, and a Remove action that takes all of its access away (src/connections/allowances.ts).
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Globe } from 'lucide-react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { appT, useAppT } from '../src/i18n'
import { showToast } from '../src/ui/Toast'
import { CHROME_SCALE, font, useLargeText, usePalette } from '../src/theme'
import { GlassButton } from '../src/ui/GlassButton'
import { column } from '../src/ui/layout'
import { PageHeader } from '../src/ui/PageHeader'
import { BalancedText } from '../src/ui/BalancedText'
import { bsvFigure } from '../src/activity/format'
import { listSiteAccess, removeSiteAccess, type SiteAccess } from '../src/connections/allowances'
import { ColumnEdges } from '../src/ui/ColumnEdges'

type Translate = (key: string, params?: Record<string, unknown>) => string

/** This screen's words, in the language `t` speaks. */
export const connectedCopy = (t: Translate) => ({
  title: t('settings.panes.connectedSites'),
  emptyTitle: t('screens.connectedSites.emptyTitle'),
  emptyBody: t('screens.connectedSites.emptyBody'),
  error: t('screens.connectedSites.error'),
  retry: t('common.tryAgain'),
  notVerified: t('screens.connectedSites.notVerified'),
  monthly: (limit: number) => t('screens.connectedSites.monthly', { amount: bsvFigure(limit) }),
  spent: (sats: number) => t('screens.connectedSites.spent', { amount: bsvFigure(sats) }),
  noSpending: t('screens.connectedSites.noSpending'),
  count: (n: number) => t('screens.connectedSites.count', { count: n }),
  remove: t('common.remove'),
  removeLabel: (site: string) => t('screens.connectedSites.removeLabel', { site }),
  confirmTitle: (site: string) => t('screens.connectedSites.confirmTitle', { site }),
  confirmBody: t('screens.connectedSites.confirmBody'),
  cancel: t('common.cancel'),
  removed: (site: string) => t('screens.connectedSites.removed', { site }),
  partial: (site: string) => t('screens.connectedSites.partial', { site }),
  failed: (site: string) => t('screens.connectedSites.failed', { site })
})

/**
 * The same words read when asked for, so the answer is the language of the moment and never the one
 * the app started in. Components use `connectedCopy(useAppT())` so they redraw on a language change.
 */
export const CONNECTED_COPY: ReturnType<typeof connectedCopy> = new Proxy({} as ReturnType<typeof connectedCopy>, {
  get: (_, key) => connectedCopy(appT)[key as keyof ReturnType<typeof connectedCopy>]
})

type State = { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; sites: SiteAccess[] }

export default function ConnectedSites() {
  const copy = connectedCopy(useAppT())
  const palette = usePalette()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader title={copy.title} />
      </View>
      <ConnectedSitesBody />
    </View>
  )
}

/**
 * The screen without the chrome around it: a route of its own on a phone,
 * and a column beside Settings on a window with room (app/settings.tsx).
 * One component, so the two arrangements cannot drift apart.
 */
export function ConnectedSitesBody() {
  const copy = connectedCopy(useAppT())
  const palette = usePalette()
  // at large text the Remove button goes under the site, not beside it
  const large = useLargeText()
  const insets = useSafeAreaInsets()
  const { managers } = useWallet()
  // the raw managers: they hold the list and revoke methods the guarded permissionsManager does not
  const list = [managers.signingPermissionsManager, managers.unverifiedSigningPermissionsManager].filter(
    Boolean
  ) as any[]
  const listRef = useRef(list)
  listRef.current = list
  const [state, setState] = useState<State>({ kind: 'loading' })
  const [busy, setBusy] = useState<Set<string>>(new Set())
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    return () => {
      alive.current = false
    }
  }, [])

  const load = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) setState({ kind: 'loading' })
    try {
      const sites = await listSiteAccess(listRef.current)
      if (alive.current) setState({ kind: 'ready', sites })
    } catch {
      if (alive.current) setState({ kind: 'error' })
    }
  }, [])
  useEffect(() => {
    void load(true)
  }, [load])

  const setRowBusy = (origin: string, on: boolean) =>
    setBusy(prev => {
      const next = new Set(prev)
      if (on) next.add(origin)
      else next.delete(origin)
      return next
    })

  const remove = async (s: SiteAccess) => {
    setRowBusy(s.origin, true)
    try {
      const result = await removeSiteAccess(listRef.current, s.origin)
      if (result === 'removed') showToast(copy.removed(s.site), { type: 'success' })
      else if (result === 'partial') showToast(copy.partial(s.site), { type: 'error' })
      else showToast(copy.failed(s.site), { type: 'error' })
    } catch {
      showToast(copy.failed(s.site), { type: 'error' })
    }
    await load(false)
    if (alive.current) setRowBusy(s.origin, false)
  }

  const confirm = (s: SiteAccess) =>
    Alert.alert(copy.confirmTitle(s.site), copy.confirmBody, [
      { text: copy.cancel, style: 'cancel' },
      { text: copy.remove, style: 'destructive', onPress: () => void remove(s) }
    ])

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      {state.kind === 'loading' ? (
        <View style={styles.empty}>
          <ActivityIndicator color={palette.mutedForeground} />
        </View>
      ) : state.kind === 'error' ? (
        <View style={styles.empty}>
          <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
            {copy.error}
          </BalancedText>
          <GlassButton size="lg" label={copy.retry} onPress={() => void load(true)} />
        </View>
      ) : state.sites.length === 0 ? (
        <View style={styles.empty}>
          <Globe size={40} color={palette.mutedForeground} strokeWidth={1.4} />
          <Text style={[font(700), styles.title, { color: palette.foreground }]}>{copy.emptyTitle}</Text>
          <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
            {copy.emptyBody}
          </BalancedText>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}>
          {state.sites.map((s, i) => {
            const isBusy = busy.has(s.origin)
            return (
              <View
                key={s.origin}
                style={[
                  styles.row,
                  large && styles.rowStacked,
                  i > 0 && { borderTopColor: palette.border, borderTopWidth: StyleSheet.hairlineWidth }
                ]}
              >
                <View style={[styles.icon, { backgroundColor: palette.secondary }]}>
                  <Globe size={18} color={palette.foreground} />
                </View>
                <View style={[styles.flex, large && styles.flexAuto]}>
                  <View style={styles.nameLine}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="middle"
                      style={[font(600), styles.small, styles.flex, { color: palette.foreground }]}
                    >
                      {s.site}
                    </Text>
                    {!s.verified && (
                      <Text
                        maxFontSizeMultiplier={CHROME_SCALE}
                        style={[
                          font(600),
                          styles.tag,
                          { color: palette.mutedForeground, backgroundColor: palette.secondary }
                        ]}
                      >
                        {copy.notVerified}
                      </Text>
                    )}
                  </View>
                  {s.monthlyLimit !== null ? (
                    <>
                      <Text style={[font(400), styles.xs, { color: palette.foreground }]}>
                        {copy.monthly(s.monthlyLimit)}
                      </Text>
                      {s.spentThisMonth !== null && (
                        <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                          {copy.spent(s.spentThisMonth)}
                        </Text>
                      )}
                    </>
                  ) : (
                    <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{copy.noSpending}</Text>
                  )}
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>{copy.count(s.count)}</Text>
                </View>
                <Pressable
                  onPress={() => confirm(s)}
                  disabled={isBusy}
                  accessibilityRole="button"
                  accessibilityLabel={copy.removeLabel(s.site)}
                  accessibilityState={{ disabled: isBusy, busy: isBusy }}
                  hitSlop={6}
                  style={({ pressed }) => [
                    styles.removeBtn,
                    { backgroundColor: palette.secondary },
                    (pressed || isBusy) && { opacity: 0.7 }
                  ]}
                >
                  {isBusy ? (
                    <ActivityIndicator size="small" color={palette.destructive} />
                  ) : (
                    <Text style={[font(600), styles.xs, { color: palette.destructive }]}>{copy.remove}</Text>
                  )}
                </Pressable>
              </View>
            )
          })}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, paddingTop: 8, flexGrow: 1 },
  flex: { flex: 1, minWidth: 0 },
  flexAuto: { flex: 0, alignSelf: 'stretch' },
  title: { fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  center: { textAlign: 'center', maxWidth: 300 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 48 },
  card: { borderRadius: 20, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowStacked: { flexDirection: 'column', alignItems: 'flex-start' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tag: {
    fontSize: 11,
    lineHeight: 14,
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 1,
    overflow: 'hidden'
  },
  removeBtn: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, minWidth: 64, alignItems: 'center' }
})
