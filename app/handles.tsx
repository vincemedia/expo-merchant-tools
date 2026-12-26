// Settings → Handles (the prototype's app/(wallet)/settings/handles/page.tsx):
// what each wallet on this phone goes by, a tap copying it. The open wallet's
// pill says where its handle stands (free, paid and renewing, ending, or with a
// payment problem: Home says what to do about it); the others say Paid or Free.
// Moving a bought handle between wallets comes in a later update, so "Owned"
// says so.
import React from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { Copy } from 'lucide-react-native'
import { showToast } from '../src/ui/Toast'
import { font, radii, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { useAppT } from '../src/i18n'
import { PageHeader } from '../src/ui/PageHeader'
import { ViewInfo } from '../src/ui/ViewInfo'
import { Avatar, type AvatarBg, type Portrait } from '../src/ui/Avatar'
import { BalancedText } from '../src/ui/BalancedText'
import { useWalletList } from '../src/home/useWalletList'
import { useOwnDomains } from '../src/ui/Handle'
import { handleLabel } from '../src/contacts/handles'
import { useHandleStatus } from '../src/handles/useHandleStatus'
import { pillFor } from '../src/handles/status'
import { PAID_HANDLES } from '../src/handles/flags'
import { isGeneratedPattern } from '../src/handles/generator'
import { ColumnEdges } from '../src/ui/ColumnEdges'

export default function Handles() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader
          title={t('settings.panes.handles')}
          action={
            <ViewInfo
              about={t('settings.panes.handles')}
              text={t(PAID_HANDLES ? 'screens.handles.infoPaid' : 'screens.handles.info')}
            />
          }
        />
      </View>
      <HandlesBody />
    </View>
  )
}

/**
 * The screen's contents, without the chrome around them: this is a route of
 * its own on a phone and a column beside Settings on a window with room
 * (app/settings.tsx). Holding it in one component is what stops the two
 * arrangements becoming two copies of the same screen.
 */
export function HandlesBody() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const wallets = useWalletList()
  // handles written as handles are ("@rosa"): this wallet's own domains
  const own = useOwnDomains()
  // the open wallet's handle: free, paid until a date, ending, or with a payment problem
  const { status, phase } = useHandleStatus()

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
      <View>
        <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>
          {t('screens.handles.inUse')}
        </Text>
        <View style={styles.list}>
          {wallets.map(w => (
            <Pressable
              key={w.index}
              disabled={!w.handle}
              onPress={async () => {
                if (!w.handle) return
                await Clipboard.setStringAsync(w.handle)
                showToast(t('screens.handles.copied', { handle: handleLabel(w.handle, own) }), { type: 'success' })
              }}
              accessibilityRole="button"
              accessibilityLabel={
                w.handle
                  ? t(w.active ? 'screens.handles.copyThisWallet' : 'screens.handles.copyHandle', {
                      handle: handleLabel(w.handle, own)
                    })
                  : t('screens.handles.noHandleLabel', { n: w.index + 1 })
              }
              style={({ pressed }) => [styles.row, pressed && { backgroundColor: palette.secondary + '99' }]}
            >
              <Avatar
                bg={(w.look?.avatarBg as AvatarBg) ?? 'mint'}
                portrait={(w.look?.avatarPortrait as Portrait) ?? 'dragon'}
                uri={w.look?.avatarUri ?? undefined}
                size={40}
              />
              <View style={styles.flex}>
                <Text numberOfLines={1} style={[font(600), styles.small, { color: palette.foreground }]}>
                  {w.handle ? handleLabel(w.handle, own) : t('screens.handles.noHandle')}
                </Text>
                {/* the wallet's name is its handle, said above: only one without says its name */}
                {(!w.handle || w.active) && (
                  <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                    {[w.handle ? null : w.name, w.active ? t('screens.handles.thisWallet') : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </Text>
                )}
              </View>
              {w.handle ? (
                <>
                  {/* free or paid: said only while paid handles are offered (src/handles/flags.ts) */}
                  {PAID_HANDLES && (
                    <View style={[styles.pill, { backgroundColor: palette.secondary }]}>
                      <Text style={[font(600), styles.pillText, { color: palette.mutedForeground }]}>
                        {w.active
                          ? pillFor(status, phase)
                          : isGeneratedPattern(w.handle)
                            ? t('screens.handles.free')
                            : t('screens.handles.paid')}
                      </Text>
                    </View>
                  )}
                  <Copy size={14} color={palette.mutedForeground} />
                </>
              ) : null}
            </Pressable>
          ))}
        </View>
      </View>

      {/* bought handles: held back with paid handles (src/handles/flags.ts) */}
      {PAID_HANDLES && (
        <View>
          <Text style={[font(600), styles.eyebrow, { color: palette.mutedForeground }]}>
            {t('screens.handles.owned')}
          </Text>
          <View style={[styles.none, { backgroundColor: palette.secondary + '80' }]}>
            <Text style={[font(600), styles.small, { color: palette.foreground }]}>{t('screens.handles.oneEach')}</Text>
            <BalancedText style={[font(400), styles.xs, styles.center, { color: palette.mutedForeground }]}>
              {t('screens.handles.ownedBody')}
            </BalancedText>
          </View>
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, paddingTop: 8, gap: 24 },
  eyebrow: { fontSize: 11, lineHeight: 16, letterSpacing: 1.1, paddingBottom: 6, paddingLeft: 4 },
  list: { marginHorizontal: -8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 8,
    paddingVertical: 10
  },
  flex: { flex: 1, minWidth: 0 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  center: { textAlign: 'center' },
  pill: { flexShrink: 1, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { textAlign: 'center', fontSize: 11, lineHeight: 14 },
  none: { alignItems: 'center', gap: 4, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 20 }
})
