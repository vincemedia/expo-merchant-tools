// Add a contact: by @handle, found in the handle registry (a bare @name means
// @name on this build's handle domain, decision 8), by scanning their contact
// code, or straight from a payment's identity key (?identityKey=, from a
// payment's detail). The name is yours to choose; adding someone you'd taken
// out puts them back.
//
// Search stays the body of the screen; the camera and your own code are two
// buttons under it. A scanned code is not a new format — it is the pay link
// this wallet already shares, read with a different question (see
// src/contacts/scanContact.ts).
import React, { useEffect, useMemo, useState } from 'react'
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../../src/ui/TextInput'
import { FieldBox } from '../../src/ui/FieldBox'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { QrCode, ScanLine, Search } from 'lucide-react-native'
// the scanner itself, not the ui barrel: the barrel evaluates AlertCard,
// which reads theme radii at module load and so cannot be imported by a test
// that only wants to mount this screen
import QRScanner from '@bsv/expo-wallet-toolbox/ui/components/QRScanner'
import { getHandleRegistryConfig, useWallet } from '@bsv/expo-wallet-toolbox'
import { showToast } from '../../src/ui/Toast'
import { useOwnDomains } from '../../src/ui/Handle'
import { handleLabel } from '../../src/contacts/handles'
import {
  createHandleRegistryClient,
  type HandleRegistryClient
} from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/client'
import { font, useLargeText, usePalette } from '../../src/theme'
import { Face } from '../../src/ui/Face'
import { GlassButton } from '../../src/ui/GlassButton'
import { column } from '../../src/ui/layout'
import { PageHeader } from '../../src/ui/PageHeader'
import { BalancedText } from '../../src/ui/BalancedText'
import { useContacts } from '../../src/contacts/useContacts'
import { useKeyHandle } from '../../src/contacts/useKeyHandle'
import { suggestedKeys } from '../../src/contacts/suggestedPeople'
import { useSuggestedPeople } from '../../src/contacts/useSuggestedPeople'
import { useActivity } from '../../src/activity/useActivity'
import { registryQuery } from '../../src/contacts/registryQuery'
import { ColumnEdges } from '../../src/ui/ColumnEdges'
import { useAppT } from '../../src/i18n'
import { LINK_DOMAIN } from '../../src/links/linkDomain'
import { STICKER_DOMAIN } from '../../src/print/stickerDomain'
import { contactFromScan } from '../../src/contacts/scanContact'
import { MyCodeSheet } from '../../src/contacts/MyCodeSheet'

// the website domains whose links are this wallet's, as Scan & pay reads them
const SCAN_DOMAINS = [LINK_DOMAIN, STICKER_DOMAIN]

/** A search row: for a complete address the registry also says when its key is not the one pinned here (`changedFrom`). */
type Found = Awaited<ReturnType<HandleRegistryClient['search']>>[number]
type Picked = { identityKey: string; name: string; handle?: string; changed?: boolean }

/**
 * Someone this wallet has paid or been paid by, offered by handle. Only people
 * the registry says hold one are listed (src/contacts/useSuggestedPeople.ts), so
 * a person with no handle is never shown as a bare key.
 */
function Suggested({
  identityKey,
  handle,
  onPick
}: {
  identityKey: string
  handle: string
  onPick: (identityKey: string, handle: string) => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const own = useOwnDomains()
  return (
    <Pressable
      onPress={() => onPick(identityKey, handle)}
      accessibilityRole="button"
      accessibilityLabel={t('activity.addPage.addHandle', { handle: handleLabel(handle, own) })}
      style={({ pressed }) => [styles.result, pressed && { backgroundColor: palette.secondary + '99' }]}
    >
      <Face counterparty={{ kind: 'identityKey', value: identityKey }} size={40} />
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[font(500), styles.small, { color: palette.foreground }]}>
          {handleLabel(handle, own)}
        </Text>
      </View>
    </Pressable>
  )
}

export default function AddContact() {
  const t = useAppT()
  const palette = usePalette()
  const large = useLargeText()
  const own = useOwnDomains()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const params = useLocalSearchParams<{ identityKey?: string }>()
  const { selectedNetwork } = useWallet()
  const contacts = useContacts()
  const registry = getHandleRegistryConfig(selectedNetwork)
  const client = useMemo(
    () =>
      registry?.domain && registry?.url
        ? createHandleRegistryClient({ pinned: { domain: registry.domain, url: registry.url } })
        : null,
    [registry?.domain, registry?.url]
  )
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Found[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [failed, setFailed] = useState(false)
  const [picked, setPicked] = useState<Picked | null>(
    params.identityKey ? { identityKey: params.identityKey, name: '' } : null
  )
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)
  const [scanning, setScanning] = useState(false)
  // the scanner stops at each code: one it can't use starts it again, fresh
  // (app/pay.tsx does the same, and for the same reason)
  const [attempt, setAttempt] = useState(0)
  const [showMine, setShowMine] = useState(false)
  /** someone scanned who is already here: said, not silently re-added */
  const [already, setAlready] = useState<{ identityKey: string; name: string } | null>(null)
  /** a scanned handle, while the registry is being asked who that is */
  const [looking, setLooking] = useState(false)

  // The handle for a person chosen by key alone (a payment's identity key):
  // this wallet's contacts first, then the registry's reverse lookup. Shown
  // when found, the key otherwise, and never waited on. Only what a lookup
  // returned is kept with the contact.
  const keyOnly = picked && !picked.handle ? picked.identityKey : undefined
  const localHandle = keyOnly ? contacts.byKey.get(keyOnly.toLowerCase())?.cachedHandle || undefined : undefined
  const lookedUp = useKeyHandle(localHandle ? undefined : keyOnly)
  const resolved = picked?.handle ?? localHandle ?? lookedUp ?? undefined

  // who this wallet has dealt with and hasn't saved, for the empty search
  const activity = useActivity({ limit: 30 })
  // more candidates than are shown: many keys have no handle, and the few shown
  // are the first that do
  const candidates = useMemo(
    () => suggestedKeys(activity.items ?? [], k => contacts.byKey.has(k), 20),
    [activity.items, contacts.byKey]
  )
  const suggested = useSuggestedPeople(candidates, 5)
  const pickSuggested = (identityKey: string, handle: string) => {
    setPicked({ identityKey, name: handleLabel(handle, own), handle })
    setName(handleLabel(handle, own))
  }

  // the registry, a moment after typing stops
  useEffect(() => {
    const q = registryQuery(query, registry?.domain)
    if (!q || !client) {
      setResults(null)
      return
    }
    let live = true
    setSearching(true)
    setFailed(false)
    const timer = setTimeout(() => {
      client
        .search(q)
        .then(r => live && setResults(r))
        .catch(() => live && (setFailed(true), setResults([])))
        .finally(() => live && setSearching(false))
    }, 300)
    return () => {
      live = false
      clearTimeout(timer)
    }
  }, [query, client, registry?.domain])

  const pick = (p: Found) => {
    setPicked({
      identityKey: p.identityKey,
      name: p.displayName ?? p.handle,
      handle: p.paymail,
      changed: !!p.changedFrom
    })
    setName(p.displayName ?? p.handle)
  }

  /**
   * Someone by key, from a scan. The registry is asked to confirm the handle
   * when there is one and there is signal: a code can be a screenshot or a
   * printed sticker from before they rotated their key, and the warning for
   * that is the one search already shows. Offline it is added on the scanned
   * key alone — standing in front of someone is its own evidence, and the
   * handle is kept as a cached label either way.
   */
  const takeScanned = async (identityKey: string, handle?: string) => {
    const have = contacts.byKey.get(identityKey.toLowerCase())
    if (have) {
      setAlready({ identityKey: have.identityKey, name: have.name })
      return
    }
    let changed = false
    if (handle && client) {
      try {
        const [found] = await client.search(handle)
        changed = !!found && found.identityKey.toLowerCase() !== identityKey.toLowerCase()
      } catch {
        // no signal, or the registry is down: the scan stands on its own
      }
    }
    setPicked({ identityKey, name: handle ?? '', handle, changed })
    setName(handle ?? '')
  }

  /** A scanned handle with no key on it: only the registry can say who that is. */
  const takeScannedHandle = async (handle: string) => {
    if (!client) {
      showToast(t('addContact.wrongUnknown'), { type: 'error' })
      setAttempt(n => n + 1)
      return
    }
    setLooking(true)
    try {
      const [found] = await client.search(handle)
      if (!found) {
        showToast(t('activity.addPage.noHandle'), { type: 'error' })
        setAttempt(n => n + 1)
        return
      }
      setScanning(false)
      pick(found)
    } catch {
      showToast(t('activity.addPage.directoryDown'), { type: 'error' })
      setAttempt(n => n + 1)
    } finally {
      setLooking(false)
    }
  }

  const onScan = (raw: string) => {
    const who = contactFromScan(raw, SCAN_DOMAINS)
    if (who.kind === 'wrong') {
      // the camera stays up: the code was the wrong kind, not unreadable
      showToast(who.message, { type: 'error' })
      setAttempt(n => n + 1)
      return
    }
    if (who.kind === 'handle') {
      void takeScannedHandle(who.handle)
      return
    }
    setScanning(false)
    void takeScanned(who.identityKey, who.handle)
  }

  const save = async () => {
    if (!picked || saving) return
    // a handle whose key is not the one pinned here: the new key is accepted first, then the contact is saved on it
    if (picked.changed && picked.handle) {
      setSaving(true)
      try {
        await client?.acceptKey(picked.handle, picked.identityKey)
      } catch {
        showToast(t('activity.addPage.keyNotAccepted'), { type: 'error' })
        setSaving(false)
        return
      }
    }
    const label =
      name.trim() ||
      picked.handle ||
      (resolved ? handleLabel(resolved, own) : '') ||
      `${picked.identityKey.slice(0, 8)}…${picked.identityKey.slice(-8)}`
    setSaving(true)
    try {
      await contacts.add({
        identityKey: picked.identityKey,
        name: label,
        cachedHandle: resolved,
        source: picked.handle ? 'search' : 'pay'
      })
      showToast(t('activity.addPage.added', { name: label }), { type: 'success' })
      router.back()
    } catch {
      showToast(t('activity.addPage.addFailed'), { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* the page this screen is, lifted off the glass either side of it; nothing at all on a phone (src/ui/ColumnEdges.tsx) */}
      <ColumnEdges />
      <View style={styles.pad}>
        <PageHeader
          title={t('activity.addPage.title')}
          onBack={already ? () => setAlready(null) : picked && !params.identityKey ? () => setPicked(null) : undefined}
        />
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}
      >
        {already ? (
          <View style={styles.who}>
            <Face counterparty={{ kind: 'identityKey', value: already.identityKey }} size={64} />
            <BalancedText style={[font(500), styles.small, styles.center, { color: palette.foreground }]}>
              {t('addContact.already', { name: already.name })}
            </BalancedText>
            <GlassButton
              size="lg"
              label={t('addContact.open')}
              onPress={() => router.replace({ pathname: '/contacts/[key]', params: { key: already.identityKey } })}
            />
          </View>
        ) : picked ? (
          <>
            <View style={styles.who}>
              <Face counterparty={{ kind: 'identityKey', value: picked.identityKey }} size={64} />
              <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {resolved ??
                  t('activity.contactsList.identityKey', {
                    key: `${picked.identityKey.slice(0, 8)}…${picked.identityKey.slice(-8)}`
                  })}
              </Text>
            </View>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={resolved ? t('activity.addPage.namePlaceholder') : t('activity.addPage.labelPlaceholder')}
              placeholderTextColor={palette.mutedForeground}
              autoFocus
              accessibilityLabel={t('activity.contactsList.nameLabel')}
              // Return must not skip the Cancel-first choice a changed key asks for
              onSubmitEditing={() => !picked.changed && void save()}
              style={[
                font(400),
                styles.input,
                { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
              ]}
            />
            <Text style={[font(400), styles.xs, styles.center, { color: palette.mutedForeground }]}>
              {t('activity.contactsList.renameHint')}
            </Text>
            {picked.changed ? (
              <>
                <Text style={[font(500), styles.small, styles.center, { color: palette.destructive }]}>
                  {t('activity.addPage.newKeyNotice')}
                </Text>
                <GlassButton size="lg" label={t('common.cancel')} disabled={saving} onPress={() => setPicked(null)} />
                <GlassButton
                  size="lg"
                  variant="outline"
                  label={saving ? t('activity.addPage.adding') : t('activity.addPage.addWithNewKey')}
                  disabled={saving}
                  onPress={() => void save()}
                />
              </>
            ) : (
              <GlassButton
                size="lg"
                label={saving ? t('activity.addPage.adding') : t('activity.addPage.submit')}
                disabled={saving}
                onPress={() => void save()}
              />
            )}
          </>
        ) : (
          <>
            <FieldBox
              style={[styles.search, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}
            >
              <Search size={16} color={palette.mutedForeground} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={t('activity.addPage.handlePlaceholder')}
                placeholderTextColor={palette.mutedForeground}
                autoCapitalize="none"
                autoCorrect={false}
                autoFocus
                accessibilityLabel={t('activity.addPage.searchLabel')}
                style={[font(400), styles.searchInput, { color: palette.foreground }]}
              />
              {searching && <ActivityIndicator size="small" color={palette.mutedForeground} />}
            </FieldBox>
            {!client && (
              <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {t('activity.addPage.noHandles')}
              </BalancedText>
            )}
            {failed && (
              <BalancedText style={[font(400), styles.small, styles.center, { color: palette.destructive }]}>
                {t('activity.addPage.directoryDown')}
              </BalancedText>
            )}
            {results?.length === 0 && !failed && !searching && (
              <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {t('activity.addPage.noHandle')}
              </Text>
            )}
            {/* the two ways that aren't typing. Below the field, because
                searching is what this screen is for and these are what you
                reach for when the person is standing in front of you. */}
            {!query && (
              <View style={[styles.ways, large && styles.waysLarge]}>
                <Pressable
                  onPress={() => (setAttempt(n => n + 1), setScanning(true))}
                  accessibilityRole="button"
                  accessibilityLabel={t('addContact.scan')}
                  style={({ pressed }) => [
                    styles.way,
                    large && styles.wayLarge,
                    { backgroundColor: pressed ? palette.accent : palette.secondary }
                  ]}
                >
                  <ScanLine size={18} color={palette.foreground} />
                  <Text style={[font(600), styles.small, styles.wayText, { color: palette.foreground }]}>{t('addContact.scan')}</Text>
                </Pressable>
                <Pressable
                  onPress={() => setShowMine(true)}
                  accessibilityRole="button"
                  accessibilityLabel={t('addContact.show')}
                  style={({ pressed }) => [
                    styles.way,
                    large && styles.wayLarge,
                    { backgroundColor: pressed ? palette.accent : palette.secondary }
                  ]}
                >
                  <QrCode size={18} color={palette.foreground} />
                  <Text style={[font(600), styles.small, styles.wayText, { color: palette.foreground }]}>{t('addContact.show')}</Text>
                </Pressable>
              </View>
            )}
            {/* people this wallet has paid or been paid by, once the registry
                has said what handle they hold: a way in for someone you've
                dealt with but never searched for */}
            {!query && suggested.length > 0 && (
              <View>
                {suggested.map(p => (
                  <Suggested key={p.identityKey} identityKey={p.identityKey} handle={p.handle} onPick={pickSuggested} />
                ))}
              </View>
            )}
            {results?.map(p => {
              const have = contacts.byKey.get(p.identityKey.toLowerCase())
              return (
                <Pressable
                  key={p.identityKey + p.paymail}
                  onPress={() =>
                    have ? router.replace({ pathname: '/contacts/[key]', params: { key: have.identityKey } }) : pick(p)
                  }
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.result, pressed && { backgroundColor: palette.secondary + '99' }]}
                >
                  <Face counterparty={{ kind: 'identityKey', value: p.identityKey }} size={40} />
                  <View style={styles.flex}>
                    <Text numberOfLines={1} style={[font(500), styles.small, { color: palette.foreground }]}>
                      {p.displayName ?? p.handle}
                    </Text>
                    <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                      {have
                        ? t('activity.addPage.inContacts', { handle: handleLabel(p.paymail, own) })
                        : handleLabel(p.paymail, own)}
                    </Text>
                    {p.changedFrom && !have && (
                      <Text style={[font(400), styles.xs, { color: palette.destructive }]}>
                        {t('activity.addPage.newKeyNotice')}
                      </Text>
                    )}
                  </View>
                </Pressable>
              )
            })}
          </>
        )}
      </ScrollView>

      {/* the camera, over the screen rather than beside it: the same scanner
          Scan & pay and sign-in raise, so there is one permission flow */}
      <Modal visible={scanning} animationType="slide" statusBarTranslucent onRequestClose={() => setScanning(false)}>
        <QRScanner
          key={attempt}
          onScan={onScan}
          onClose={() => setScanning(false)}
          hintText={looking ? t('addContact.searching') : t('addContact.scanHint')}
        />
      </Modal>
      <MyCodeSheet open={showMine} onOpenChange={setShowMine} />
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { paddingHorizontal: 16 },
  content: { ...column, paddingHorizontal: 16, gap: 16, paddingTop: 8 },
  flex: { flex: 1, minWidth: 0 },
  who: { alignItems: 'center', gap: 10, paddingVertical: 8 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  center: { textAlign: 'center', alignSelf: 'stretch' },
  input: { minHeight: 48, borderRadius: 16, paddingHorizontal: 16, fontSize: 15 },
  search: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14
  },
  searchInput: { flex: 1, fontSize: 15, padding: 0 },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 10
  },
  ways: { flexDirection: 'row', alignItems: 'stretch', gap: 10 },
  // at large text the two tiles stack: each would get half a line for its words
  waysLarge: { flexDirection: 'column' },
  wayLarge: { flex: 0, flexBasis: 'auto' },
  wayText: { flexShrink: 1, textAlign: 'center' },
  way: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10
  }
})
