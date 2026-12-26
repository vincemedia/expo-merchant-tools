// The prototype's HomeCardStack for a new wallet in Now: Take the tour, Save
// your seed, Keep your history (Sync). Get your first BSV is Top up (Later)
// and is left out. Each card leaves the stack once it's done.
import React from 'react'
import { Platform, View } from 'react-native'
import { BROWSER, BrowserArt } from '../art/BrowserArt'
import { SeedPaperArt } from '../art/SeedPaperArt'
import { SyncArt } from '../art/SyncArt'
import { TourPhoneArt } from '../art/TourPhoneArt'
import { SoftEllipse } from '../ui/Soft'
import { useAppT } from '../i18n'
import { CardCta, CardLink, CardStack, StackCard, type StackItem } from './CardStack'

export function HomeCards({
  showTour,
  showSeed,
  showSync,
  showBrowser,
  onTour,
  onBackup,
  onSync,
  onSyncLater,
  onBrowser,
  onBrowserLater
}: {
  showTour: boolean
  showSeed: boolean
  showSync: boolean
  /** using the wallet from a page in Safari (iOS) or Chrome (Android) */
  showBrowser: boolean
  onTour: () => void
  onBackup: () => void
  onSync: () => void
  onSyncLater: () => void
  onBrowser: () => void
  onBrowserLater: () => void
}) {
  const t = useAppT()
  const cards: (StackItem | false)[] = [
    showTour && {
      id: 'tour',
      // oklch(0.7 0.17 295 / 0.6)
      glow: '#a785fc99',
      node: (
        <StackCard
          tint="lavender"
          art={<TourPhoneArt />}
          title={t('home.cards.tour.title')}
          body={t('home.cards.tour.body')}
          action={<CardCta label={t('home.cards.tour.cta')} onPress={onTour} />}
        />
      )
    },
    showSeed && {
      id: 'seed',
      // oklch(0.74 0.15 160 / 0.6)
      glow: '#38c78999',
      node: (
        <StackCard
          tint="mint"
          art={<SeedPaperArt />}
          title={t('home.cards.seed.title')}
          body={t('home.cards.seed.body')}
          action={<CardCta label={t('home.cards.seed.cta')} onPress={onBackup} />}
        />
      )
    },
    showSync && {
      id: 'sync',
      // oklch(0.68 0.13 235 / 0.6)
      glow: '#2ea4dc99',
      node: (
        <StackCard
          tint="sky"
          art={
            <View style={{ width: 132, height: 132 }}>
              {/* inset-4 bg-white/20 blur-2xl */}
              <SoftEllipse
                frame={{ left: 16, top: 16, width: 100, height: 100 }}
                color="#ffffff"
                opacity={0.2}
                blur={40}
              />
              <SyncArt size={132} onDark />
            </View>
          }
          title={t('home.cards.sync.title')}
          body={t('home.cards.sync.body')}
          action={
            <View>
              <CardCta label={t('home.cards.sync.cta')} onPress={onSync} />
              <CardLink label={t('common.notNow')} onPress={onSyncLater} />
            </View>
          }
        />
      )
    },
    showBrowser && {
      id: 'browser',
      // the coral tint's own colour (src/ui/Backdrop.tsx)
      glow: '#f2704e99',
      node: (
        <StackCard
          tint="coral"
          art={<BrowserArt />}
          title={t('home.cards.browser.title', { browser: BROWSER })}
          body={Platform.OS === 'ios' ? t('home.cards.browser.bodyIos') : t('home.cards.browser.bodyAndroid')}
          action={
            <View>
              <CardCta
                label={Platform.OS === 'ios' ? t('home.cards.browser.ctaIos') : t('home.cards.browser.ctaAndroid')}
                onPress={onBrowser}
              />
              <CardLink label={t('common.notNow')} onPress={onBrowserLater} />
            </View>
          }
        />
      )
    }
  ]
  return <CardStack cards={cards.filter((c): c is StackItem => !!c)} />
}
