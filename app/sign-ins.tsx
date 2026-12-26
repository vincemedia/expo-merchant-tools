// Settings → Sign-ins (the prototype's app/(wallet)/settings/sign-ins/page.tsx):
// the websites this wallet has signed in to (app/sign-in.tsx), when, and
// whether one is connected now; sign out of one, or all (the shared core's
// revokeConnection: this phone stops answering it at once, then tells it),
// or sign in to another.
import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { observer } from 'mobx-react-lite'
import { Globe, ScanLine } from 'lucide-react-native'
import {
  connectionStore,
  parseExternalOrigin,
  revokeConnection,
  useWallet,
  useWalletConnection,
  type Connection
} from '@bsv/expo-wallet-toolbox'
import { showToast } from '../src/ui/Toast'
import { font, usePalette } from '../src/theme'
import { GlassButton } from '../src/ui/GlassButton'
import { useAppT } from '../src/i18n'
import { PageHeader } from '../src/ui/PageHeader'
import { BalancedText } from '../src/ui/BalancedText'
import { whenLabel } from '../src/activity/format'
import { column } from '../src/ui/layout'
import { ColumnEdges } from '../src/ui/ColumnEdges'

const domainOf = (origin: string) => {
  try {
    return parseExternalOrigin(origin).originator.replace(/^www\./, '')
  } catch {
    return origin
  }
}

export default observer(function SignIns() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader title={t('settings.panes.signIns')} />
      </View>
      <SignInsBody />
    </View>
  )
})

/**
 * The screen without the chrome around it: a route of its own on a phone,
 * and a column beside Settings on a window with room (app/settings.tsx).
 * One component, so the two arrangements cannot drift apart.
 */
export const SignInsBody = observer(function SignInsBody() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const { managers } = useWallet()
  const { sessionMeta, disconnect } = useWalletConnection()
  // newest first; signed-out ones are kept by the core until removed
  const sites = [...connectionStore.connections].sort((a, b) => b.connectedAt - a.connectedAt)

  const signOut = async (c: Connection, quiet = false) => {
    await revokeConnection(c, managers.permissionsManager, { liveTopic: sessionMeta?.topic, disconnect })
    connectionStore.remove(c.sessionId)
    if (!quiet)
      showToast(t('screens.signIns.signedOut', { site: domainOf(c.origin) }), {
        type: 'success',
        description: t('screens.signIns.signedOutBody')
      })
  }
  // the prototype's "Sign out of all websites"
  const signOutAll = async () => {
    const n = sites.length
    for (const c of sites) await signOut(c, true)
    showToast(t('screens.signIns.signedOutAll', { count: n }), {
      type: 'success',
      description: t('screens.signIns.signedOutAllBody', { count: n })
    })
  }

  return (
    <>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        {sites.length === 0 ? (
          <View style={styles.empty}>
            <Globe size={40} color={palette.mutedForeground} strokeWidth={1.4} />
            <Text style={[font(700), styles.title, { color: palette.foreground }]}>
              {t('screens.signIns.emptyTitle')}
            </Text>
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {t('screens.signIns.emptyBody')}
            </BalancedText>
          </View>
        ) : (
          <View style={[styles.card, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}>
            {sites.map((c, i) => {
              const live = sessionMeta?.topic === c.sessionId
              return (
                <View
                  key={c.sessionId}
                  style={[
                    styles.row,
                    i > 0 && { borderTopColor: palette.border, borderTopWidth: StyleSheet.hairlineWidth }
                  ]}
                >
                  <View style={[styles.icon, { backgroundColor: palette.secondary }]}>
                    <Globe size={18} color={palette.foreground} />
                  </View>
                  <View style={styles.flex}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="middle"
                      style={[font(600), styles.small, { color: palette.foreground }]}
                    >
                      {domainOf(c.origin)}
                    </Text>
                    <Text style={[font(400), styles.xs, { color: live ? palette.positive : palette.mutedForeground }]}>
                      {live
                        ? t('screens.signIns.connectedNow')
                        : t('screens.signIns.signedInWhen', { when: whenLabel(new Date(c.connectedAt).toISOString()) })}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => void signOut(c)}
                    accessibilityRole="button"
                    accessibilityLabel={t('screens.signIns.signOutOf', { site: domainOf(c.origin) })}
                    hitSlop={6}
                    style={({ pressed }) => [
                      styles.signOut,
                      { backgroundColor: palette.secondary },
                      pressed && { opacity: 0.7 }
                    ]}
                  >
                    <Text style={[font(600), styles.xs, styles.centerText, { color: palette.destructive }]}>
                      {t('screens.signIns.signOut')}
                    </Text>
                  </Pressable>
                </View>
              )
            })}
          </View>
        )}
        {sites.length > 1 && (
          <Pressable onPress={() => void signOutAll()} accessibilityRole="button" style={styles.all}>
            <Text style={[font(600), styles.small, { color: palette.destructive }]}>
              {t('screens.signIns.signOutAll')}
            </Text>
          </Pressable>
        )}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <GlassButton
          size="lg"
          label={t('screens.signIns.signInToSite')}
          icon={<ScanLine size={18} color={palette.goldForeground} />}
          onPress={() => router.push('/sign-in')}
        />
      </View>
    </>
  )
})

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, paddingTop: 8, flexGrow: 1 },
  flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  center: { textAlign: 'center', maxWidth: 300 },
  centerText: { textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 48 },
  card: { borderRadius: 20, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  // a long label wraps inside the pill instead of squeezing the site's name to nothing
  signOut: { flexShrink: 1, maxWidth: '45%', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  all: { alignSelf: 'center', paddingVertical: 16, paddingHorizontal: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 12, ...column }
})
