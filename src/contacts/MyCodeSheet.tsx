// Your own contact code, for someone standing in front of you to scan.
//
// It is the pay link this wallet already shares (src/contacts/scanContact.ts:
// myContactLink), with your handle attached. Which means one code, three
// readings: scanned at Add contact it adds you, scanned at Scan & pay it pays
// you, and opened by a phone with no wallet it is a web page that can pay you
// — the last only where a link domain is set up, since toWebLink falls back to
// the bare pay link when there is none.
//
// Your display name is deliberately not in it. Whoever adds you names you
// themselves, which is what Add contact asks them for anyway, and a code that
// may end up printed or photographed should carry as little as it can.
import React, { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import { HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { appT } from '../i18n'
import { font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BalancedText } from '../ui/BalancedText'
import { PayQr } from '../ui/PayQr'
import { CoinMark } from '../ui/CoinMark'
import { showToast } from '../ui/Toast'
import { LINK_DOMAIN } from '../links/linkDomain'
import { toWebLink } from '../links/webLinks'
import { handleLabel } from './handles'
import { useOwnDomains } from '../ui/Handle'
import { myContactLink } from './scanContact'

const CODE = 236

export function MyCodeSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const palette = usePalette()
  const own = useOwnDomains()
  const { managers, adminOriginator, storage, switchingProfile } = useWallet()
  const [identityKey, setIdentityKey] = useState('')
  const [handle, setHandle] = useState<string | null>(null)

  // the same two reads Receive makes for the same two facts
  useEffect(() => {
    let alive = true
    if (switchingProfile || !open) return
    managers?.permissionsManager
      ?.getPublicKey({ identityKey: true }, adminOriginator)
      .then(r => alive && setIdentityKey(r.publicKey))
      .catch(() => {})
    storage
      ?.getKeyValue(HANDLE_KV_KEY)
      .then(v => alive && setHandle(v ?? null))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [managers, adminOriginator, storage, switchingProfile, open])

  const link = identityKey ? myContactLink(identityKey, handle) : ''
  const shared = link ? toWebLink(link, LINK_DOMAIN) : ''
  const copy = async () => {
    if (!shared) return
    await Clipboard.setStringAsync(shared)
    showToast(appT('addContact.mine.copied'), { type: 'success' })
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={appT('addContact.mine.title')}>
      <View style={styles.body}>
        {/* the code keeps its space before the key arrives, so the sheet
            doesn't jump the moment getPublicKey answers */}
        <View style={styles.code}>
          {!!shared && <PayQr value={shared} size={CODE} level="Q" center={<CoinMark coin={{ kind: 'bsv' }} size={36} />} />}
        </View>
        <Text style={[font(600), styles.handle, { color: palette.foreground }]}>
          {handle ? handleLabel(handle, own) : ''}
        </Text>
        <BalancedText style={[font(400), styles.lead, { color: palette.mutedForeground }]}>
          {handle ? appT('addContact.mine.lead') : appT('addContact.mine.noHandle')}
        </BalancedText>
        <Pressable
          onPress={() => void copy()}
          disabled={!shared}
          accessibilityRole="button"
          accessibilityLabel={appT('addContact.mine.copy')}
          hitSlop={8}
          style={({ pressed }) => [styles.copy, pressed && styles.pressed]}
        >
          <Text style={[font(600), styles.copyText, { color: palette.goldDeep }]}>{appT('addContact.mine.copy')}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', gap: 10, paddingBottom: 4 },
  code: { minHeight: CODE + 32, alignItems: 'center', justifyContent: 'center' },
  handle: { fontSize: 15, lineHeight: 20 },
  lead: { fontSize: 13, lineHeight: 18, textAlign: 'center', alignSelf: 'stretch', paddingHorizontal: 8 },
  copy: { paddingVertical: 10, paddingHorizontal: 16 },
  copyText: { fontSize: 14, lineHeight: 20 },
  pressed: { opacity: 0.55 }
})
