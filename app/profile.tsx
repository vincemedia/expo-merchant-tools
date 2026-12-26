// Your profile (the prototype's app/(wallet)/settings/profile/page.tsx): you as
// people see you. The picture (tap to change it), your @handle (Get a handle /
// Change handle: src/handles/HandleSheet), the code that pays you, then this
// wallet's backup and vault (Security), its export (Your data), and
// forgetting it.
// Not here: the public /@handle page, which nothing serves yet.
import React, { useEffect, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import { AtSign, Copy, FileDown, KeyRound, Pencil, QrCode, Trash2, Vault } from 'lucide-react-native'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { useVaultAvailable } from '../src/vault/useVaultAvailable'
import { showToast } from '../src/ui/Toast'
import { font, usePalette } from '../src/theme'
import { column } from '../src/ui/layout'
import { useAppT } from '../src/i18n'
import { PageHeader } from '../src/ui/PageHeader'
import { ViewInfo } from '../src/ui/ViewInfo'
import { BottomSheet, afterSheetCloses } from '../src/ui/BottomSheet'
import { Avatar, type AvatarBg, type Portrait } from '../src/ui/Avatar'
import { BalancedText } from '../src/ui/BalancedText'
import { AvatarPicker } from '../src/onboarding/AvatarPicker'
import { Section, SettingsRow } from '../src/settings/Rows'
import { ForgetWalletSheet } from '../src/settings/ForgetWalletSheet'
import { RemoveWalletSheet } from '../src/settings/RemoveWalletSheet'
import { useWalletList } from '../src/home/useWalletList'
import { ExportSheet } from '../src/settings/ExportSheet'
import { BackupSheet } from '../src/backup/BackupSheet'
import { setPref, usePrefs } from '../src/state/prefs'
import { useHomeData } from '../src/state/useHomeData'
import { useProfileHandle } from '../src/handles/useProfileHandle'
import { useClaimAgain } from '../src/handles/claimAgain'
import { HandleSheet } from '../src/handles/HandleSheet'
import { PAID_HANDLES } from '../src/handles/flags'
import { ColumnEdges } from '../src/ui/ColumnEdges'

/**
 * The @handle this wallet goes by: whole, bare, and whether it is still being
 * claimed. The page shows all three and the header shows the bare one, and
 * the two are drawn in different components now, so this is a hook rather
 * than a handful of locals.
 */
export function useWalletHandle(): { full: string | null; bare: string | null; pending: string | null } {
  const prefs = usePrefs()
  const { activeProfile } = useWallet()
  const { paymail } = useProfileHandle()
  // a handle still being claimed counts only for the wallet it's for
  const pending = prefs.pendingHandleProfile === activeProfile ? (prefs.pendingHandle ?? null) : null
  const full = paymail ?? pending
  return { full, bare: full ? full.split('@')[0] : null, pending }
}

export default function Profile() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const { bare } = useWalletHandle()

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.headerPad}>
        <PageHeader
          title={bare ? `@${bare}` : t('settings.panes.profile')}
          action={<ViewInfo about={t('settings.panes.profile')} text={t('screens.profile.info')} />}
        />
      </View>
      <ProfileBody />
    </View>
  )
}

/**
 * The screen without the chrome around it: a route of its own on a phone,
 * and a column beside Settings on a window with room (app/settings.tsx).
 * One component, so the two arrangements cannot drift apart.
 */
export function ProfileBody() {
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const prefs = usePrefs()
  const data = useHomeData()
  const { activeProfile } = useWallet()
  const vaultAvailable = useVaultAvailable()
  // the first wallet is the recovery phrase's own: forgetting it forgets them all
  const thisOne = useWalletList().find(w => w.active)
  const removable = activeProfile > 0
  const [exportOpen, setExportOpen] = useState(false)
  // this wallet's handle: cached, then the registry's word; and getting or changing it
  const {
    paymail: handle,
    displayName: name,
    fallbackHandle,
    claim,
    available: handlesAvailable,
    loaded: handleLoaded,
    domain,
    checkAvailability
  } = useProfileHandle()
  const [handleOpen, setHandleOpen] = useState(false)
  // Home's "buy it back" opens the handle sheet on the handle that was let go
  const { buyBack } = useLocalSearchParams<{ buyBack?: string }>()
  const [buyBackHandle, setBuyBackHandle] = useState<string | undefined>()
  useEffect(() => {
    if (!buyBack) return
    if (!PAID_HANDLES) {
      router.setParams({ buyBack: undefined })
      return
    }
    setBuyBackHandle(buyBack)
    setHandleOpen(true)
    router.setParams({ buyBack: undefined })
  }, [buyBack, router])
  // Home's "claim it again" (a subscription that pays for no handle): the held handle is claimed with the store's own purchase, no checkout
  const { claimAgain } = useLocalSearchParams<{ claimAgain?: string }>()
  useClaimAgain({
    handle: PAID_HANDLES ? claimAgain : undefined,
    ready: handlesAvailable && handleLoaded,
    displayName: name ?? claimAgain,
    fallback: fallbackHandle ?? undefined,
    claim,
    done: () => router.setParams({ claimAgain: undefined })
  })
  const [avatarOpen, setAvatarOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [forgetOpen, setForgetOpen] = useState(false)
  // Removing a wallet leaves you on the first one, where the same sheet means
  // "forget every wallet on this device". Close it on the way, or removing one
  // wallet ends by opening the sheet that forgets them all.
  useEffect(() => setForgetOpen(false), [activeProfile])

  const { full, bare, pending } = useWalletHandle()
  const avatar = {
    bg: (prefs.avatarBg as AvatarBg) ?? 'mint',
    portrait: (prefs.avatarPortrait as Portrait) ?? 'dragon',
    uri: prefs.avatarUri
  }

  return (
    <>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.head}>
          <Pressable
            onPress={() => setAvatarOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={t('screens.profile.editPicture')}
            style={styles.avatarWrap}
          >
            <View style={[styles.avatarRing, { boxShadow: `0 0 0 2px ${palette.ink}99` }]}>
              <Avatar bg={avatar.bg} portrait={avatar.portrait} uri={avatar.uri} size={88} />
            </View>
            <View
              style={[styles.pencil, { backgroundColor: palette.ink, boxShadow: `0 0 0 2px ${palette.background}` }]}
            >
              <Pencil size={14} color={palette.inkForeground} />
            </View>
          </Pressable>
          {name ? <Text style={[font(700), styles.name, { color: palette.foreground }]}>{name}</Text> : null}
          {full ? (
            <Pressable
              onPress={async () => {
                await Clipboard.setStringAsync(full)
                showToast(t('screens.profile.copied', { handle: full }), { type: 'success' })
              }}
              accessibilityRole="button"
              accessibilityLabel={t('screens.profile.copyHandle', { handle: full })}
              style={[styles.handle, { backgroundColor: palette.secondary }]}
            >
              {/* the name, not the address it resolves to: the domain is the
                  same for everyone and says nothing about you. A tap still
                  copies the whole paymail, which is what people pay to. */}
              <Text style={[font(600), styles.small, styles.shrink, { color: palette.foreground }]}>{bare}</Text>
              <Copy size={14} color={palette.mutedForeground} />
            </Pressable>
          ) : null}
          {pending && !handle ? (
            <BalancedText style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
              {t('screens.profile.pending')}
            </BalancedText>
          ) : null}
        </View>

        <View style={styles.rows}>
          {handlesAvailable && (
            <SettingsRow
              icon={AtSign}
              label={handle ? t('screens.profile.changeHandle') : t('screens.profile.getHandle')}
              value={handle ? undefined : PAID_HANDLES ? t('screens.profile.handleValue') : undefined}
              onPress={() => setHandleOpen(true)}
            />
          )}
          <SettingsRow
            icon={QrCode}
            label={t('screens.profile.payCode')}
            value={t('screens.profile.payCodeValue')}
            onPress={() => router.push('/receive')}
          />
        </View>

        {/* security: this wallet's recovery phrase, and its vault */}
        <Section title={t('screens.profile.security')}>
          <SettingsRow
            icon={KeyRound}
            label={t('screens.profile.backupPhrase')}
            value={data.backedUp ? t('screens.profile.backedUp') : t('screens.profile.notBackedUp')}
            tone={data.backedUp ? undefined : 'warning'}
            onPress={() => setBackupOpen(true)}
          />
          {vaultAvailable && (
            <SettingsRow icon={Vault} label={t('screens.profile.vault')} onPress={() => router.push('/vault')} />
          )}
        </Section>

        <Section title={t('screens.profile.yourData')}>
          <SettingsRow
            icon={FileDown}
            label={t('screens.profile.export')}
            value={t('screens.profile.exportValue')}
            onPress={() => setExportOpen(true)}
          />
        </Section>

        <Pressable
          onPress={() => setForgetOpen(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.forget, { backgroundColor: palette.destructive + (pressed ? '26' : '1a') }]}
        >
          <Trash2 size={16} color={palette.destructive} />
          <Text style={[font(600), styles.small, styles.shrink, { color: palette.destructive, textAlign: 'center' }]}>
            {removable ? t('screens.profile.forgetThis') : t('screens.profile.forget')}
          </Text>
        </Pressable>
      </ScrollView>

      <BottomSheet open={avatarOpen} onOpenChange={setAvatarOpen} title={t('screens.profile.photoTitle')}>
        <AvatarPicker
          value={avatar}
          onChange={next => {
            const upload = next.uri !== avatar.uri
            setPref('avatarPortrait', next.portrait)
            setPref('avatarBg', next.bg)
            setPref('avatarUri', next.uri)
            if (upload || next.portrait !== avatar.portrait)
              showToast(upload ? t('screens.profile.imageUpdated') : t('screens.profile.avatarUpdated'), {
                type: 'success'
              })
          }}
        />
      </BottomSheet>
      <HandleSheet
        open={handleOpen}
        onOpenChange={setHandleOpen}
        current={handle}
        domain={domain}
        checkAvailability={checkAvailability}
        claim={claim}
        fallbackHandle={fallbackHandle}
        initialHandle={buyBackHandle}
      />
      <BackupSheet open={backupOpen} onOpenChange={setBackupOpen} />
      <ExportSheet open={exportOpen} onOpenChange={setExportOpen} />
      <RemoveWalletSheet
        open={removable && forgetOpen}
        onOpenChange={setForgetOpen}
        name={thisOne?.name ?? t('screens.profile.walletN', { n: activeProfile + 1 })}
      />
      <ForgetWalletSheet
        open={!removable && forgetOpen}
        onOpenChange={setForgetOpen}
        backedUp={data.backedUp}
        onBackUp={() => {
          setForgetOpen(false)
          afterSheetCloses(() => setBackupOpen(true))
        }}
      />
    </>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // the other pages' px-4 around their header
  headerPad: { paddingHorizontal: 16 },
  // gap-5
  content: { ...column, paddingHorizontal: 16, gap: 20, paddingTop: 8 },
  head: { alignItems: 'center', gap: 10, paddingTop: 8 },
  avatarWrap: { borderRadius: 48 },
  avatarRing: { borderRadius: 44 },
  pencil: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  name: { fontSize: 20, lineHeight: 28, letterSpacing: -0.5, paddingTop: 4, textAlign: 'center' },
  // beside an icon: wraps instead of pushing past the edge
  shrink: { flexShrink: 1 },
  handle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    maxWidth: '100%'
  },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16, textAlign: 'center' },
  rows: { marginHorizontal: -8 },
  forget: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16
  }
})
