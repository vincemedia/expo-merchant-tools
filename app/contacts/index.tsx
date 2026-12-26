// Contacts (the prototype's app/(wallet)/contacts/page.tsx): your people,
// Favourites and All, searchable by name or @handle. Each row pays, renames,
// stars, or deletes (asking first, with Undo after: a soft remove, decision
// 10). The pencil picks several to star or delete at once. Add puts someone
// new in by their @handle.
//
// Not here, unlike the prototype: Invite (no invite link service yet).
import React, { useEffect, useMemo, useState } from 'react'
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../../src/ui/TextInput'
import { FieldBox } from '../../src/ui/FieldBox'
import Animated, { cubicBezier } from 'react-native-reanimated'
import { useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ArrowUpRight, Check, Pencil, Search, Star, Trash2, UserPlus, X } from 'lucide-react-native'
import { showToast } from '../../src/ui/Toast'
import { Handle } from '../../src/ui/Handle'
import { matchesSearch } from '../../src/contacts/handles'
import { getPrefs, setPref, usePrefs } from '../../src/state/prefs'
import { font, radii, useIsDark, useLargeText, usePalette } from '../../src/theme'
import { COLUMN_MAX, column, useExpanded, useListPane } from '../../src/ui/layout'
import { ColumnEdges, PAGE_LIFT } from '../../src/ui/ColumnEdges'
import { usePageCard } from '../../src/ui/pageCard'
import { OpenContactProvider, useOpenContact } from '../../src/contacts/openContact'
import { ContactsEmpty } from '../../src/contacts/ContactsEmpty'
import { ContactScreen } from './[key]'
import { BottomSheet } from '../../src/ui/BottomSheet'
import { Face } from '../../src/ui/Face'
import { GlassButton } from '../../src/ui/GlassButton'
import { HeaderButton, PageHeader } from '../../src/ui/PageHeader'
import { ViewInfo } from '../../src/ui/ViewInfo'
import { showUndo } from '../../src/ui/UndoBar'
import { EASE_PRESS, enter } from '../../src/ui/motion'
import { useFocusRing } from '../../src/ui/focusRing'
import { useContacts, type Contact } from '../../src/contacts/useContacts'
import { useAppT } from '../../src/i18n'

/** transition-colors' curve */
const TEXT_EASE = cubicBezier(0.4, 0, 0.2, 1)
const middle = (s: string) => (s.length > 17 ? `${s.slice(0, 8)}…${s.slice(-8)}` : s)
const first = (c: Contact) => c.name.split(' ')[0]

export default function ContactsScreen() {
  const large = useLargeText()
  const t = useAppT()
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const router = useRouter()
  const contacts = useContacts()
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<'favourites' | 'all'>('favourites')
  // the batch bar's height as drawn: at a large font size its buttons stack
  // and it is far taller than its usual 116, and the list must clear it
  const [batchH, setBatchH] = useState(116)
  const [renaming, setRenaming] = useState<Contact | null>(null)
  const [selecting, setSelecting] = useState(false)
  const [picked, setPicked] = useState<string[]>([])
  // room for the address book and a contact side by side (src/ui/layout.ts)
  const wide = useExpanded()
  const listPane = useListPane()
  const [selected, setSelected] = useState<string | null>(null)
  const [confirmBatch, setConfirmBatch] = useState(false)
  const ring = useFocusRing(palette)
  const dark = useIsDark()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const all = contacts.list ?? []
    // by name, or handle in any form, with or without its @ (src/contacts/handles.ts)
    return q ? all.filter(c => matchesSearch({ name: c.name, handle: c.cachedHandle }, q)) : all
  }, [contacts.list, query])
  const shown = tab === 'favourites' ? filtered.filter(c => c.favourite) : filtered
  // Two panes open on the first person rather than on an empty half of the
  // screen, as Activity opens on the newest payment; narrowing the window
  // hands the choice back to the router.
  /**
   * Two columns, or one. A master–detail with an empty master is not a
   * master–detail: with nothing to pick from, the divider marks off a blank
   * column and the second one's empty state floats in it looking lost. So
   * the panes wait until there is a list to be the master of — but only
   * once that is known, so a wallet with history does not open in one
   * column and jump into two.
   */
  const panes = wide && contacts.list?.length !== 0
  // One column or two decides how wide the page that slides in is, and it is
  // not known until the list is read, so this screen tells the stack rather
  // than the other way round (src/ui/pageCard.ts).
  usePageCard(palette.background, panes ? undefined : COLUMN_MAX)
  const firstContact = shown[0]?.identityKey
  useEffect(() => {
    if (!panes) setSelected(null)
    else if (!selected && firstContact) setSelected(firstContact)
  }, [panes, selected, firstContact])

  const remove = async (list: Contact[]) => {
    for (const c of list) await contacts.remove(c.identityKey)
    showUndo(
      list.length === 1
        ? t('activity.contactsList.deleted', { name: list[0].name })
        : t('activity.contactsList.deletedMany', { count: list.length }),
      () => {
        for (const c of list) void contacts.restore(c.identityKey)
      }
    )
  }
  const endSelecting = () => {
    setSelecting(false)
    setPicked([])
    setConfirmBatch(false)
  }
  const star = async (on: boolean) => {
    const list = (contacts.list ?? []).filter(c => picked.includes(c.identityKey))
    for (const c of list) await contacts.setFavourite(c.identityKey, on)
    showToast(
      t(on ? 'activity.contactsList.starredBatch' : 'activity.contactsList.unstarredBatch', { count: list.length }),
      { type: 'success' }
    )
    endSelecting()
  }

  /**
   * Which of the three empty states this is, and what to do about it. Named
   * once because it is drawn in two places: down the list on a phone, and in
   * the second column on a tablet, where it has room for its art. Null until
   * the address book has been read.
   */
  const emptyState =
    contacts.list === null ? null : (
      <ContactsEmpty
        tab={tab}
        query={query}
        hasContacts={!!(contacts.list ?? []).length}
        onShowAll={() => setTab('all')}
      />
    )

  const list = (
    <FlatList
      key={`${tab}-${query.trim()}`}
      data={shown}
      keyExtractor={c => c.identityKey}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (selecting ? batchH + 24 : 24) }]}
      // on two panes the empty state is the column's, not the list's
      ListEmptyComponent={panes ? null : emptyState}
      renderItem={({ item, index }) => (
        <Animated.View
          style={enter({
            opacity: 0,
            translateY: 4,
            duration: 300,
            delay: Math.min(index, 12) * 35,
            easing: 'ease-out'
          })}
        >
          <ContactListRow
            contact={item}
            selecting={selecting}
            selected={picked.includes(item.identityKey)}
            onSelect={() => {
              setConfirmBatch(false)
              setPicked(ps =>
                ps.includes(item.identityKey) ? ps.filter(x => x !== item.identityKey) : [...ps, item.identityKey]
              )
            }}
            onRename={() => setRenaming(item)}
            onDelete={() => void remove([item])}
          />
        </Animated.View>
      )}
    />
  )

  /**
   * The title, the search field and the two tabs. They belong to the list,
   * not to the window: on two panes they go inside the first column, where
   * the header of a list page belongs, instead of centring over the glass
   * and straddling the divider. They stay outside the FlatList because its
   * `key` changes with the query, and a search field remounted on every
   * keystroke loses the caret.
   */
  const chrome = (
    <View style={styles.pad}>
      <PageHeader
        title={t('activity.contactsList.title')}
        action={
          selecting ? (
            <Pressable
              onPress={endSelecting}
              accessibilityRole="button"
              style={({ pressed }) => [styles.textButton, pressed && { backgroundColor: palette.accent }]}
            >
              <Text style={[font(600), styles.small, { color: palette.foreground }]}>{t('common.done')}</Text>
            </Pressable>
          ) : (
            <View style={styles.headerActions}>
              <HeaderButton
                onPress={() => router.push('/contacts/add')}
                accessibilityLabel={t('activity.contactsList.add')}
              >
                <UserPlus size={18} color={palette.foreground} />
              </HeaderButton>
              {/* ghost icon button, size-5 pencil: nothing to select until
                  there is somebody, so it keeps out of the way until then */}
              {!!(contacts.list ?? []).length && (
                <HeaderButton
                  onPress={() => {
                    setSelecting(true)
                    setTab('all')
                  }}
                  accessibilityLabel={t('activity.contactsList.select')}
                >
                  <Pencil size={18} color={palette.foreground} />
                </HeaderButton>
              )}
              <ViewInfo about={t('activity.contactsList.title')} text={t('activity.contactsList.info')} />
            </View>
          )
        }
      />
      <FieldBox style={[styles.search, { backgroundColor: palette.card }, ring.style]}>
        <Search size={16} color={palette.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          {...ring.handlers}
          placeholder={t('activity.contactsList.searchPlaceholder')}
          placeholderTextColor={palette.mutedForeground}
          accessibilityLabel={t('activity.contactsList.search')}
          style={[font(400), styles.searchInput, { color: palette.foreground }]}
        />
      </FieldBox>
      {/* favourites / all, text tabs */}
      <View style={styles.tabs}>
        {(
          [
            { id: 'favourites', label: t('activity.contactsList.tabFavourites') },
            { id: 'all', label: t('activity.contactsList.tabAll') }
          ] as const
        ).map(t => {
          const on = tab === t.id
          return (
            <Pressable
              key={t.id}
              onPress={() => setTab(t.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={styles.tab}
            >
              <Animated.Text
                style={[
                  font(600),
                  styles.tabText,
                  { color: on ? palette.foreground : palette.mutedForeground },
                  { transitionProperty: 'color', transitionDuration: 150, transitionTimingFunction: TEXT_EASE }
                ]}
              >
                {t.label}
              </Animated.Text>
              {/* the underline springs open (ease-[cubic-bezier(0.34,1.56,0.64,1)]); ink in dark mode */}
              <Animated.View
                style={[
                  styles.tabBar,
                  { backgroundColor: dark ? palette.ink : palette.foreground, transform: [{ scaleX: on ? 1 : 0 }] },
                  { transitionProperty: 'transform', transitionDuration: 300, transitionTimingFunction: EASE_PRESS }
                ]}
              />
            </Pressable>
          )
        })}
      </View>
    </View>
  )

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* One column and no divider: the glass either side of it gets the same
          page treatment as Home, so a tablet too narrow for two panes does
          not look like a phone screenshot pasted onto it. With two panes
          there is no glass to dress (src/ui/ColumnEdges.tsx). */}
      {!panes && <ColumnEdges />}
      {/* Wide enough for two: the address book keeps its place and a contact
          opens beside it. A row asks `useOpenContact` what opening means
          here, so it does not need to know (src/contacts/openContact.tsx). */}
      {panes ? (
        <View style={styles.panes}>
          <OpenContactProvider open={setSelected}>
            <View style={{ width: listPane }}>
              {chrome}
              {list}
            </View>
          </OpenContactProvider>
          {/* The second column is the page and the first is the desk it lies
              on: the same lift ColumnEdges gives a column over its gutters,
              turned ninety degrees. A hairline alone left two columns
              reading as one screen with a scratch down it. */}
          <View
            style={[
              styles.detailPane,
              { borderLeftColor: palette.border, backgroundColor: palette.surfaceRaised + PAGE_LIFT }
            ]}
          >
            {selected ? (
              <ContactScreen key={selected} contactKey={selected} inPane />
            ) : (
              <View style={styles.paneEmpty}>{emptyState}</View>
            )}
          </View>
        </View>
      ) : (
        <>
          {chrome}
          {list}
        </>
      )}

      {/* batch actions, docked to the bottom while selecting */}
      {selecting && (
        <Animated.View
          onLayout={e => setBatchH(e.nativeEvent.layout.height)}
          style={[
            styles.batch,
            // bg-background/90 shadow-lg ring-1 ring-border
            {
              bottom: Math.max(12, insets.bottom + 4),
              backgroundColor: palette.background + 'e6',
              boxShadow: `0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1), 0 0 0 1px ${palette.border}`
            },
            enter({ opacity: 0, translateY: 8, duration: 200 })
          ]}
        >
          <View style={styles.batchHead}>
            <Text style={[font(400), styles.xs, styles.shrink, { color: palette.mutedForeground }]}>
              {picked.length === 0
                ? t('activity.contactsList.tapToSelect')
                : t('activity.contactsList.selected', { count: picked.length })}
            </Text>
            <Pressable
              onPress={() => setPicked(picked.length === shown.length ? [] : shown.map(c => c.identityKey))}
              accessibilityRole="button"
            >
              <Text style={[font(600), styles.xs, { color: palette.foreground }]}>
                {picked.length === shown.length && shown.length > 0
                  ? t('activity.contactsList.selectNone')
                  : t('activity.contactsList.selectAll')}
              </Text>
            </Pressable>
          </View>
          <View style={[styles.batchButtons, large && styles.stacked]}>
            {/* on Favourites everyone's starred already, so it unstars; on All contacts it stars */}
            <Pressable
              disabled={!picked.length}
              onPress={() => void star(tab !== 'favourites')}
              accessibilityRole="button"
              style={[
                styles.batchButton,
                large && styles.unflex,
                { backgroundColor: palette.secondary, opacity: picked.length ? 1 : 0.5 }
              ]}
            >
              <View style={tab === 'favourites' && styles.half}>
                <Star size={16} color={palette.foreground} />
              </View>
              <Text style={[font(600), styles.small, styles.shrink, { color: palette.foreground }]}>
                {tab === 'favourites' ? t('activity.contactsList.unstar') : t('activity.contactsList.favourite')}
              </Text>
            </Pressable>
            <Pressable
              disabled={!picked.length}
              onPress={() => {
                if (!confirmBatch) return setConfirmBatch(true)
                void remove((contacts.list ?? []).filter(c => picked.includes(c.identityKey)))
                endSelecting()
              }}
              accessibilityRole="button"
              style={[
                styles.batchButton,
                large && styles.unflex,
                {
                  backgroundColor: confirmBatch ? palette.destructive : palette.secondary,
                  opacity: picked.length ? 1 : 0.5
                }
              ]}
            >
              <Trash2 size={16} color={confirmBatch ? '#ffffff' : palette.destructive} />
              <Text style={[font(600), styles.small, styles.shrink, { color: confirmBatch ? '#ffffff' : palette.destructive }]}>
                {confirmBatch ? t('activity.contactsList.deleteCount', { count: picked.length }) : t('common.delete')}
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      <RenameSheet
        contact={renaming}
        onClose={() => setRenaming(null)}
        onSave={(c, name) => contacts.rename(c.identityKey, name)}
      />
    </View>
  )
}

function ContactListRow({
  contact,
  selecting,
  selected,
  onSelect,
  onRename,
  onDelete
}: {
  contact: Contact
  selecting: boolean
  selected: boolean
  onSelect: () => void
  onRename: () => void
  onDelete: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const router = useRouter()
  const contacts = useContacts()
  // a push on a phone, a selection beside the list on a tablet
  const open = useOpenContact()
  const [confirming, setConfirming] = useState(false)
  const body = (
    <>
      <Face
        counterparty={{ kind: 'identityKey', value: contact.identityKey }}
        avatarUrl={contact.cachedAvatarUrl}
        size={40}
      />
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[font(500), styles.small, { color: palette.foreground }]}>
          {contact.name}
        </Text>
        {/* "@rosa", or "@rosa@ [mark] handcash" from another wallet */}
        {contact.cachedHandle ? (
          <Handle handle={contact.cachedHandle} style={[font(400), styles.xs, { color: palette.mutedForeground }]} />
        ) : (
          <Text numberOfLines={1} style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
            {t('activity.contactsList.identityKey', { key: middle(contact.identityKey) })}
          </Text>
        )}
      </View>
    </>
  )
  if (selecting)
    return (
      <Pressable
        onPress={onSelect}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        style={[styles.row, styles.rowPad, selected && { backgroundColor: palette.secondary + '99' }]}
      >
        {body}
        <View
          style={[
            styles.pick,
            selected
              ? { backgroundColor: palette.ink, boxShadow: `0 0 0 1px ${palette.ink}` }
              : { boxShadow: `0 0 0 1px ${palette.border}` }
          ]}
        >
          {selected && <Check size={14} color={palette.inkForeground} strokeWidth={3} />}
        </View>
      </Pressable>
    )
  const toggleFavourite = async () => {
    const next = !contact.favourite
    await contacts.setFavourite(contact.identityKey, next)
    showToast(
      t(next ? 'activity.contactsList.addedToFavourites' : 'activity.contactsList.removedFromFavourites', {
        name: first(contact)
      }),
      { type: 'success' }
    )
  }
  return (
    <View style={styles.row}>
      <Pressable
        onPress={() => open(contact.identityKey)}
        accessibilityRole="button"
        style={({ pressed }) => [styles.rowMain, pressed && { backgroundColor: palette.secondary + '99' }]}
      >
        {body}
      </Pressable>
      {confirming ? (
        // are you sure? in place of the actions
        <Animated.View style={[styles.actions, enter({ opacity: 0, scale: 0.95, duration: 150 })]}>
          <Pressable
            onPress={() => {
              setConfirming(false)
              onDelete()
            }}
            accessibilityRole="button"
            style={[styles.deletePill, { backgroundColor: palette.destructive }]}
          >
            <Text style={[font(600), styles.xs, { color: '#ffffff' }]}>{t('common.delete')}</Text>
          </Pressable>
          <IconButton label={t('activity.contactsList.keep')} onPress={() => setConfirming(false)}>
            <X size={16} color={palette.mutedForeground} />
          </IconButton>
        </Animated.View>
      ) : (
        <View style={styles.actions}>
          <IconButton
            label={t('activity.contactsList.pay', { name: contact.name })}
            onPress={() => router.push({ pathname: '/send', params: { to: contact.identityKey } })}
          >
            <ArrowUpRight size={16} color={palette.mutedForeground} />
          </IconButton>
          <IconButton label={t('activity.contactsList.rename', { name: contact.name })} onPress={onRename}>
            <Pencil size={16} color={palette.mutedForeground} />
          </IconButton>
          <IconButton
            label={t(
              contact.favourite
                ? 'activity.contactsList.removeFromFavourites'
                : 'activity.contactsList.addToFavourites',
              { name: contact.name }
            )}
            selected={contact.favourite}
            onPress={() => void toggleFavourite()}
          >
            <Star
              size={16}
              color={contact.favourite ? palette.gold : palette.mutedForeground}
              fill={contact.favourite ? palette.gold : 'none'}
            />
          </IconButton>
          <IconButton
            label={t('activity.contactsList.deleteNamed', { name: contact.name })}
            onPress={() => setConfirming(true)}
          >
            <Trash2 size={16} color={palette.mutedForeground} />
          </IconButton>
        </View>
      )}
    </View>
  )
}

function IconButton({
  label,
  onPress,
  selected,
  children
}: {
  label: string
  onPress: () => void
  selected?: boolean
  children: React.ReactNode
}) {
  const palette = usePalette()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      style={({ pressed }) => [styles.icon, pressed && { backgroundColor: palette.secondary }]}
    >
      {children}
    </Pressable>
  )
}

/** Give a contact your own name for them. Only you see it. */
function RenameSheet({
  contact,
  onClose,
  onSave
}: {
  contact: Contact | null
  onClose: () => void
  onSave: (c: Contact, name: string) => Promise<void>
}) {
  const t = useAppT()
  const palette = usePalette()
  const [name, setName] = useState('')
  const [seeded, setSeeded] = useState<string | null>(null)
  if (contact && seeded !== contact.identityKey) {
    setSeeded(contact.identityKey)
    setName(contact.name)
  }
  // what they were called before you first renamed them (only then is there
  // anything to reset to)
  const originals = usePrefs().contactOriginalNames
  const original = contact ? (originals[contact.identityKey] ?? null) : null
  const remember = (key: string, was: string | null) => {
    const next = { ...getPrefs().contactOriginalNames }
    if (was === null) delete next[key]
    else next[key] = was
    setPref('contactOriginalNames', next)
  }
  const save = async () => {
    const next = name.trim()
    if (!contact || !next) return
    await onSave(contact, next)
    // the first rename keeps the name it had; renamed back to it, nothing's left to reset
    if (next === original) remember(contact.identityKey, null)
    else if (original === null && next !== contact.name) remember(contact.identityKey, contact.name)
    showToast(t('activity.contactsList.renamed'), {
      type: 'success',
      description: t('activity.contactsList.renamedNow', { name: next })
    })
    onClose()
  }
  const reset = async () => {
    if (!contact || !original) return
    await onSave(contact, original)
    remember(contact.identityKey, null)
    showToast(t('activity.contactsList.nameReset', { name: original }), { type: 'success' })
    setSeeded(null)
    onClose()
  }
  return (
    <BottomSheet
      open={contact !== null}
      onOpenChange={o => {
        if (!o) {
          setSeeded(null)
          onClose()
        }
      }}
      title={t('activity.contactsList.renameTitle')}
      description={t('activity.contactsList.renameHint')}
    >
      <TextInput
        value={name}
        onChangeText={setName}
        onSubmitEditing={() => void save()}
        autoFocus
        accessibilityLabel={t('activity.contactsList.nameLabel')}
        style={[
          font(400),
          styles.input,
          { color: palette.foreground, backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }
        ]}
      />
      <GlassButton size="lg" label={t('common.save')} disabled={!name.trim()} onPress={() => void save()} />
      {contact && original && contact.name !== original && (
        <Pressable onPress={() => void reset()} accessibilityRole="button" style={styles.reset}>
          <Text style={[font(600), styles.small, { color: palette.mutedForeground }]}>
            {t('activity.contactsList.reset', { name: original })}
          </Text>
        </Pressable>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  pad: { ...column, paddingHorizontal: 16, gap: 16 },
  flex: { flex: 1, minWidth: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  half: { opacity: 0.5 },
  reset: { alignSelf: 'center', paddingVertical: 6, paddingHorizontal: 12 },
  textButton: { minHeight: 32, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 999 },
  search: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii['2xl'],
    paddingHorizontal: 14
  },
  searchInput: { flex: 1, fontSize: 15, padding: 0 },
  tabs: { flexDirection: 'row' },
  tab: { flex: 1, alignItems: 'center', paddingBottom: 6 },
  tabText: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  tabBar: { position: 'absolute', left: 0, right: 0, bottom: -2, height: 2, borderRadius: 1 },
  list: { ...column, flexGrow: 1, paddingHorizontal: 8, paddingTop: 8 },
  // never reached on a phone: it cannot be 840pt wide and cannot rotate
  panes: { flex: 1, flexDirection: 'row' },
  detailPane: { flex: 1, minWidth: 0, borderLeftWidth: StyleSheet.hairlineWidth },
  // the empty state, at the column's scale rather than a row's
  paneEmpty: { flex: 1, justifyContent: 'center' },
  centre: { textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: radii.xl, paddingRight: 4 },
  rowPad: { paddingHorizontal: 12, paddingVertical: 12, gap: 12 },
  rowMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: radii.xl,
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  deletePill: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  pick: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 },
  batch: { position: 'absolute', left: 16, right: 16, gap: 8, borderRadius: radii['2xl'], padding: 8 },
  batchHead: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 8, paddingTop: 2 },
  batchButtons: { flexDirection: 'row', alignItems: 'stretch', gap: 8 },
  // at large text the two buttons stack: each would get half a line for its words
  stacked: { flexDirection: 'column' },
  unflex: { flex: 0, flexBasis: 'auto' },
  shrink: { flexShrink: 1 },
  batchButton: {
    flex: 1,
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  input: { minHeight: 48, borderRadius: 16, paddingHorizontal: 16, fontSize: 15 }
})
