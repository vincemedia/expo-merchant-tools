// Home's wallets: the switcher, and from it bringing a wallet back or making
// a new one. A new wallet is a new profile in the shared core (same recovery
// phrase, decision 3) with a free @handle of its own, chosen the way the first
// one was (CreateWalletSheet). Its handle is claimed once it's the open,
// built wallet (usePendingHandleClaim, by profile), and its look waits for it
// (src/state/walletLooks.ts).
import React, { useState } from 'react'
import { useRouter } from 'expo-router'
import { goHome } from '../nav/home'
import { getActiveProfileIndex, useWallet } from '@bsv/expo-wallet-toolbox'
import { showToast } from '../ui/Toast'
import { afterSheetCloses } from '../ui/BottomSheet'
import { CreateWalletSheet } from '../onboarding/CreateWalletSheet'
import { HandleCheckout } from '../onboarding/HandleCheckout'
import type { AvatarChoice } from '../onboarding/AvatarPicker'
import { generatedName, type GeneratedHandle } from '../handles/generator'
import { ImportWalletSheet } from '../restore/ImportWalletSheet'
import { setPref } from '../state/prefs'
import { useFirstWallet } from '../state/useFirstWallet'
import { WalletSwitcher } from './WalletSwitcher'
import { useAppT } from '../i18n'

export function Wallets({
  open,
  onOpenChange,
  anchorBottom
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  anchorBottom?: number
}) {
  const router = useRouter()
  const t = useAppT()
  const { addProfile } = useWallet()
  // availability checks and the registry's domain (its create isn't used: that's the first wallet's)
  const registry = useFirstWallet()
  const [importing, setImporting] = useState(false)
  const [creating, setCreating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [checkout, setCheckout] = useState<{
    handle: string
    monthly: number
    yearly: number
    avatar: AvatarChoice
    generated: GeneratedHandle
  } | null>(null)
  // the checkout sheet shows only once New wallet has closed, and New wallet comes back only once
  // the checkout has: iOS won't present a sheet over one still closing, and the swap can leave an
  // invisible sheet over the screen (afterSheetCloses)
  const [checkoutShown, setCheckoutShown] = useState(false)
  const toCheckout = (c: NonNullable<typeof checkout>) => {
    setCheckout(c)
    afterSheetCloses(() => setCheckoutShown(true))
  }
  const leaveCheckout = () => {
    setCheckoutShown(false)
    afterSheetCloses(() => setCheckout(null))
  }

  /** true once the wallet is made (its handle then claimed by Home); false when it couldn't be */
  const create = async (handle: string, displayName: string, avatar: AvatarChoice): Promise<boolean> => {
    setBusy(true)
    // what the new wallet takes once it opens; its handle is for it alone
    setPref('stagedLook', { avatarBg: avatar.bg, avatarPortrait: avatar.portrait, avatarUri: avatar.uri, handle: null })
    setPref('pendingHandleProfile', -1)
    setPref('pendingHandle', handle)
    setPref('pendingDisplayName', displayName)
    try {
      await addProfile()
      setPref('pendingHandleProfile', getActiveProfileIndex())
      setCreating(false)
      setCheckoutShown(false)
      setCheckout(null)
      showToast(t('home.wallets.ready', { handle }), { type: 'success' })
      goHome(router)
      return true
    } catch {
      setPref('stagedLook', null)
      setPref('pendingHandle', null)
      setPref('pendingDisplayName', null)
      showToast(t('home.wallets.notMade'), { type: 'error' })
      return false
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <WalletSwitcher
        open={open}
        onOpenChange={onOpenChange}
        anchorBottom={anchorBottom}
        onImport={() => setImporting(true)}
        onCreate={() => setCreating(true)}
      />
      <ImportWalletSheet open={importing} onOpenChange={setImporting} onDone={() => goHome(router)} />
      <CreateWalletSheet
        open={creating && !checkout}
        onOpenChange={o => !busy && setCreating(o)}
        domain={registry.domain}
        checkAvailability={registry.checkAvailability}
        busy={busy}
        onCreate={c => void create(c.handle, c.displayName, c.avatar)}
        onCustom={toCheckout}
      />
      {checkout && (
        <HandleCheckout
          open={creating && checkoutShown}
          onOpenChange={o => !o && leaveCheckout()}
          handle={checkout.handle}
          fallback={checkout.generated.handle}
          onPurchased={async purchase => {
            // kept with the pending handle until the registry has answered: it verifies the purchase with the store when the claim is sent
            const { raw: _raw, ...receipt } = purchase
            setPref('pendingHandlePurchase', receipt)
            setPref('pendingHandleFallback', checkout.generated.handle)
            if (!(await create(checkout.handle, checkout.handle, checkout.avatar))) {
              setPref('pendingHandlePurchase', null)
              setPref('pendingHandleFallback', null)
              throw new Error(t('home.wallets.subscriptionNotMade'))
            }
          }}
          onUseFree={() => {
            const c = checkout
            leaveCheckout()
            void create(c.generated.handle, generatedName(c.generated), c.avatar)
          }}
        />
      )}
    </>
  )
}
