// The prototype's CreateWalletSheet (components/wallet-switcher.tsx), used
// here to create this installation's first wallet: a handle (HandleField: a
// free generated one or your own, a store subscription priced by length); an
// image; Create wallet.
import React, { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { font, usePalette } from '../theme'
import { useAppT } from '../i18n'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { Spinner } from '../ui/Spinner'
import { randomAvatarBg, type Portrait } from '../ui/Avatar'
import { generatedName, type GeneratedHandle } from '../handles/generator'
import { HandleField, useHandlePicker } from '../handles/HandleField'
import { PAID_HANDLES } from '../handles/flags'
import { AvatarPicker, type AvatarChoice } from './AvatarPicker'

/** A portrait for a generated animal, when we have one. */
const PORTRAITS: Portrait[] = ['dragon', 'phoenix', 'whale', 'swan', 'frog', 'unicorn', 'gorilla', 'beaver', 'bull']
const portraitFor = (animal: string): Portrait | null =>
  (PORTRAITS as string[]).includes(animal) ? (animal as Portrait) : null

export function CreateWalletSheet({
  open,
  onOpenChange,
  domain,
  checkAvailability,
  onCreate,
  onCustom,
  busy
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** the registry's domain (not shown: a handle is written "@name") */
  domain: string | null
  checkAvailability: (handle: string) => Promise<{ kind: string; reason?: string } | null>
  /** a free handle: create the wallet now */
  onCreate: (choice: { handle: string; displayName: string; avatar: AvatarChoice; generated: GeneratedHandle }) => void
  /** your own handle: on to paying for it */
  onCustom: (choice: {
    handle: string
    monthly: number
    yearly: number
    avatar: AvatarChoice
    generated: GeneratedHandle
  }) => void
  busy: boolean
}) {
  const t = useAppT()
  const palette = usePalette()
  // an avatar you picked yourself stays put when you reroll
  const [avatarPicked, setAvatarPicked] = useState(false)
  const picker = useHandlePicker({
    checkAvailability,
    // a new animal gets its portrait (setAvatar is declared below; this runs only on a tap)
    onReroll: next => {
      const p = portraitFor(next.animal)
      if (p && !avatarPicked) setAvatar(a => ({ ...a, portrait: p, bg: randomAvatarBg() }))
    }
  })
  const { gen, handle, check, ready } = picker
  const [avatar, setAvatar] = useState<AvatarChoice>(() => ({
    portrait: portraitFor(gen.animal) ?? 'dragon',
    bg: randomAvatarBg(),
    uri: null
  }))

  const create = () => {
    if (!ready || busy) return
    if (check.ok && check.kind === 'generated')
      onCreate({ handle, displayName: generatedName(gen), avatar, generated: gen })
    else if (PAID_HANDLES && check.ok && check.kind === 'custom')
      onCustom({ handle, monthly: check.monthly, yearly: check.yearly, avatar, generated: gen })
  }

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={t('pay.newWallet.title')}>
      <HandleField picker={picker} onSubmit={create} autoFocus />

      <View>
        <Text style={[font(600), styles.label, { color: palette.mutedForeground, paddingBottom: 8 }]}>
          {t('pay.newWallet.image')}
        </Text>
        <AvatarPicker
          value={avatar}
          onChange={next => {
            setAvatar(next)
            setAvatarPicked(true)
          }}
        />
      </View>

      {busy ? (
        <View style={[styles.busy, { backgroundColor: palette.gold }]}>
          <Spinner size={16} strokeWidth={2.5} color={palette.goldForeground} />
          <Text style={[font(700), styles.busyText, { color: palette.goldForeground }]}>
            {t('pay.newWallet.creating')}
          </Text>
        </View>
      ) : (
        <View style={!ready ? { opacity: 0.55 } : null} pointerEvents={ready ? 'auto' : 'none'}>
          <GlassButton
            size="lg"
            label={
              PAID_HANDLES && check.ok && check.kind === 'custom'
                ? t('pay.newWallet.continueToSubscribe')
                : t('pay.newWallet.create')
            }
            onPress={create}
          />
        </View>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  label: { fontSize: 12, lineHeight: 16, letterSpacing: 1.2 },
  busy: {
    minHeight: 52,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  busyText: { flexShrink: 1, fontSize: 17, textAlign: 'center' }
})
