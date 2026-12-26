// The prototype's SmallCardStack (components/home-card-stack.tsx): for a
// wallet with payments, the same first steps as the big cards, small and
// stacked under the coins. The tour leads; backing up and Sync wait behind
// it. Not here: Buy BSV (Later), subscriptions and the history file (no Now
// meaning), and the Sync password check (Sync has no password, decision 6).
import React from 'react'
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { Info, KeyRound, X } from 'lucide-react-native'
import { font, radii, useIsDark, usePalette } from '../theme'
import { BROWSER, BrowserMark } from '../art/BrowserArt'
import { SyncArt } from '../art/SyncArt'
import { CardStack, type StackItem } from './CardStack'
import { useAppT } from '../i18n'

function SmallCard({
  art,
  title,
  body,
  action,
  onPress,
  onDismiss
}: {
  art: React.ReactNode
  title: string
  body: string
  action: string
  onPress: () => void
  onDismiss?: () => void
}) {
  const palette = usePalette()
  const dark = useIsDark()
  const t = useAppT()
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          boxShadow: `0 0 0 1px ${palette.border}, ${dark ? '0 2px 26px -2px rgba(255,255,255,0.10)' : '0 2px 22px -2px rgba(20,24,40,0.16)'}`
        }
      ]}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('home.smallCards.spoken', { title, body, action })}
        style={({ pressed }) => [styles.main, pressed && { backgroundColor: palette.secondary + '73' }]}
      >
        {art}
        <View style={styles.flex}>
          <Text style={[font(600), styles.title, { color: palette.foreground }]}>{title}</Text>
          <Text numberOfLines={1} style={[font(400), styles.body, { color: palette.mutedForeground }]}>
            {body}
          </Text>
        </View>
        <View style={[styles.pill, { backgroundColor: palette.ink }]}>
          <Text style={[font(600), styles.pillText, { color: palette.inkForeground }]}>{action}</Text>
        </View>
      </Pressable>
      {onDismiss && (
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel={t('home.smallCards.hide', { title })}
          hitSlop={6}
          style={styles.close}
        >
          <X size={16} color={palette.mutedForeground} />
        </Pressable>
      )}
    </View>
  )
}

/** The big card's tilted phone in miniature, with an info badge. */
function TourMark() {
  return (
    <View style={[styles.round, { backgroundColor: '#d3c4f0' }]}>
      <View style={styles.phone}>
        <View style={styles.screen}>
          <View style={[styles.line, { width: '100%', opacity: 0.3 }]} />
          <View style={[styles.line, { width: '100%', height: 4, opacity: 0.2 }]} />
          <View style={[styles.line, { width: '66%', opacity: 0.2 }]} />
        </View>
      </View>
      <View style={[styles.badge, { boxShadow: '0 0 0 2px #d3c4f0' }]}>
        <Info size={8} color="#ffffff" strokeWidth={3.2} />
      </View>
    </View>
  )
}

export function SmallCards({
  showTour,
  showSeed,
  showSync,
  showBrowser,
  onTour,
  onTourDismiss,
  onBackup,
  onSync,
  onSyncDismiss,
  onBrowser,
  onBrowserDismiss
}: {
  showTour: boolean
  showSeed: boolean
  showSync: boolean
  /** using the wallet from a page in Safari (iOS) or Chrome (Android) */
  showBrowser: boolean
  onTour: () => void
  onTourDismiss: () => void
  onBackup: () => void
  onSync: () => void
  onSyncDismiss: () => void
  onBrowser: () => void
  onBrowserDismiss: () => void
}) {
  const t = useAppT()
  const cards: StackItem[] = []
  if (showTour)
    cards.push({
      id: 'tour',
      node: (
        <SmallCard
          art={<TourMark />}
          title={t('home.smallCards.tour.title')}
          body={t('home.smallCards.tour.body')}
          action={t('home.smallCards.tour.action')}
          onPress={onTour}
          onDismiss={onTourDismiss}
        />
      )
    })
  if (showSeed)
    cards.push({
      id: 'seed',
      node: (
        <SmallCard
          art={
            // oklch(0.9 0.1 95), the prototype's own
            <View style={[styles.round, { backgroundColor: '#f3de90' }]}>
              <KeyRound size={20} color="#1d1d1f" />
            </View>
          }
          title={t('home.smallCards.seed.title')}
          body={t('home.smallCards.seed.body')}
          action={t('home.smallCards.seed.action')}
          onPress={onBackup}
        />
      )
    })
  if (showSync)
    cards.push({
      id: 'sync',
      node: (
        <SmallCard
          art={<SyncArt size={44} />}
          title={t('home.smallCards.sync.title')}
          body={t('home.smallCards.sync.body')}
          action={t('home.smallCards.sync.action')}
          onPress={onSync}
          onDismiss={onSyncDismiss}
        />
      )
    })
  if (showBrowser)
    cards.push({
      id: 'browser',
      node: (
        <SmallCard
          art={<BrowserMark />}
          // the small cards' titles are a line and no more ("Take the tour",
          // "Turn on Sync"); the big card's full sentence wraps here and
          // squeezes the line under it out of its own row
          title={t('home.smallCards.browser.title', { browser: BROWSER })}
          body={Platform.OS === 'ios' ? t('home.smallCards.browser.bodyIos') : t('home.smallCards.browser.bodyAndroid')}
          action={
            Platform.OS === 'ios' ? t('home.smallCards.browser.actionIos') : t('home.smallCards.browser.actionAndroid')
          }
          onPress={onBrowser}
          onDismiss={onBrowserDismiss}
        />
      )
    })
  return <CardStack cards={cards} peek={8} control="dots" />
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 20,
    paddingVertical: 8,
    paddingLeft: 8,
    paddingRight: 6
  },
  main: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: radii['2xl'],
    padding: 8
  },
  flex: { flex: 1, minWidth: 0 },
  title: { fontSize: 14, lineHeight: 20 },
  body: { fontSize: 12, lineHeight: 16, paddingTop: 2 },
  // the action can be a long word in another language: it wraps inside the
  // pill and leaves the card's own text most of the row
  pill: { flexShrink: 1, maxWidth: '45%', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  pillText: { fontSize: 13, lineHeight: 18, textAlign: 'center' },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  round: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  phone: {
    width: 16,
    height: 28,
    borderRadius: 4,
    backgroundColor: '#1d1d1f',
    padding: 2,
    transform: [{ rotate: '14deg' }],
    marginLeft: -4,
    marginTop: -2
  },
  screen: { flex: 1, borderRadius: 2, backgroundColor: '#f4f2f0', padding: 2, gap: 2 },
  line: { height: 2, borderRadius: 1, backgroundColor: '#1d1d1f' },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#1d1d1f',
    alignItems: 'center',
    justifyContent: 'center'
  }
})
