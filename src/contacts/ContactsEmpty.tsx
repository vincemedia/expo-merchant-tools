// The Contacts screen with nothing to list: art, a line that says which of the
// empty states this is, and the most useful thing to do about it.
//
// On a wallet that has been paid, that isn't "Add a contact" and a search for
// a handle they may not know — it's the person who paid them last, by name
// (src/contacts/lastCounterparty.ts). Adding is one tap and undoable, the same
// save the payment menu makes (app/activity/[id].tsx): their identity key,
// named by the handle the registry holds for it, kept as the contact's handle.
//
// Only mounted while the list is empty, so the page of activity it reads is
// only ever read in the state that needs it.
import React, { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Star, UserPlus } from 'lucide-react-native'
import { useRouter } from 'expo-router'
import { ContactsArt } from '../art/ContactsArt'
import { useActivity } from '../activity/useActivity'
import { BalancedText } from '../ui/BalancedText'
import { GlassButton } from '../ui/GlassButton'
import { useOwnDomains } from '../ui/Handle'
import { showToast } from '../ui/Toast'
import { showUndo } from '../ui/UndoBar'
import { font, usePalette } from '../theme'
import { useAppT } from '../i18n'
import { handleLabel } from './handles'
import { lastReceivedFrom } from './lastCounterparty'
import { useContacts, type Contact } from './useContacts'
import { useKeyHandle } from './useKeyHandle'

/** an identity key, shortened the way contact rows show one */
const middle = (s: string) => (s.length > 17 ? `${s.slice(0, 8)}…${s.slice(-8)}` : s)
const first = (c: Contact) => c.name.split(' ')[0]

export function ContactsEmpty({
  tab,
  query,
  hasContacts,
  onShowAll
}: {
  tab: 'favourites' | 'all'
  query: string
  /** whether the address book has anybody in it, whatever this tab shows */
  hasContacts: boolean
  onShowAll: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const router = useRouter()
  const contacts = useContacts()
  const own = useOwnDomains()
  const [saving, setSaving] = useState(false)
  // the page Activity loads anyway: no fetch of its own, no spinner here
  const { items } = useActivity()
  const last = lastReceivedFrom(items ?? [], k => contacts.byKey.get(k))
  // consts, so the buttons below narrow them without a cast
  const { unsaved, unstarred } = last
  // the handle the registry holds for the sender we'd add, when they have one
  // (src/contacts/useKeyHandle.ts): the button names them by it, and the
  // contact keeps it, as the payment menu's own save does
  const handle = useKeyHandle(unsaved)
  const searching = !!query.trim()
  // nobody found, nobody starred, nobody yet
  const kind = searching ? 'search' : tab === 'favourites' && hasContacts ? 'favourites' : 'none'

  const addLast = async (key: string) => {
    const name = handle ? handleLabel(handle, own) : middle(key)
    setSaving(true)
    try {
      await contacts.add({ identityKey: key, name, source: 'pay', ...(handle ? { cachedHandle: handle } : {}) })
      showUndo(t('activity.addPage.added', { name }), () => void contacts.remove(key))
    } catch {
      showToast(t('activity.contactsEmpty.addFailed'), { type: 'error' })
    } finally {
      setSaving(false)
    }
  }
  const starLast = async (contact: Contact) => {
    setSaving(true)
    try {
      await contacts.setFavourite(contact.identityKey, true)
      showToast(t('activity.contactsList.addedToFavourites', { name: first(contact) }), { type: 'success' })
    } catch {
      showToast(t('activity.contactsEmpty.starFailed'), { type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const named = unsaved ? (handle ? handleLabel(handle, own) : middle(unsaved)) : null
  const text = searching
    ? t('activity.contactsEmpty.noMatch', { query: query.trim() })
    : tab === 'favourites' && hasContacts
      ? t('activity.contactsEmpty.noFavourites')
      : named
        ? t('activity.contactsEmpty.noneWithLast')
        : t('activity.contactsEmpty.none')

  return (
    <View style={styles.empty}>
      <ContactsArt kind={kind} />
      <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
        {text}
      </BalancedText>
      {!searching &&
        (tab === 'favourites' && hasContacts ? (
          <>
            {/* nobody starred, but somebody paid them: star that contact and the tab fills */}
            {unstarred && (
              <GlassButton
                label={t('activity.contactsEmpty.star', { name: first(unstarred) })}
                // "recently", not "last": the newest sender they have saved,
                // which a newer payment from somebody unsaved can sit in front of
                accessibilityLabel={t('activity.contactsEmpty.starRecent', { name: unstarred.name })}
                icon={<Star size={18} color={palette.goldForeground} fill={palette.goldForeground} />}
                loading={saving}
                onPress={() => void starLast(unstarred)}
                testID="contacts-empty-star-last"
              />
            )}
            <GlassButton variant="outline" label={t('activity.contactsEmpty.seeAll')} onPress={onShowAll} />
          </>
        ) : (
          <>
            {/* an empty address book on a wallet that has been paid already knows somebody */}
            {unsaved && named && (
              <GlassButton
                label={t('activity.addPage.addHandle', { handle: named })}
                accessibilityLabel={t('activity.contactsEmpty.addLast', { name: named })}
                icon={<UserPlus size={18} color={palette.goldForeground} />}
                loading={saving}
                onPress={() => void addLast(unsaved)}
                testID="contacts-empty-add-last"
              />
            )}
            <GlassButton
              variant="outline"
              label={t('activity.contactsEmpty.addAContact')}
              onPress={() => router.push('/contacts/add')}
            />
          </>
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 16,
    paddingVertical: 32
  },
  center: { textAlign: 'center', alignSelf: 'stretch' },
  small: { fontSize: 14, lineHeight: 20 }
})
