// Get paid to a plain BSV address, for wallets and services that can't use a
// pay link (exchanges, faucets). The shared core's address rail: this
// wallet's fixed address (the same one every time, derived with counterparty
// 'self', so nobody can compute it from the identity key), watched by the
// core's background sweep, which brings what lands there into this wallet;
// "Check now" sweeps it at once. The dated addresses issued before stay in
// the core's watchlist and wallet check, so money sent to them still arrives.
// AddressReceive is the body, for Receive's own "Deposit address" view;
// AddressSheet wraps it in a sheet.
import React, { useCallback, useEffect, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import * as Clipboard from 'expo-clipboard'
import { Copy, RefreshCw } from 'lucide-react-native'
import {
  FIXED_ADDRESS_PREFIX,
  FIXED_ADDRESS_SUFFIX,
  fixedAddressSenderKey,
  getCurrentDate,
  getFixedPaymentAddress,
  getProcessedTransactions,
  sweepFixedAddress,
  useWallet,
  watchFixedAddress,
  wocConfigFor
} from '@bsv/expo-wallet-toolbox'
import { showToast } from '../ui/Toast'
import { font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { PayQr } from '../ui/PayQr'
import { PressScale } from '../ui/PressScale'
import { BsvMark } from '../ui/BsvMark'
import { BalancedText } from '../ui/BalancedText'
import { bsvFigure } from '../activity/format'
import { inSats } from '../state/denomination'
import { formatSats } from '../ui/moneyFormat'
import { useAppT } from '../i18n'

/** A sum landing at the address, named as Settings asks: "0.005 BSV" or "500k sats". */
const bitcoin = (sats: number) => (inSats() ? `${formatSats(sats)} sats` : `${bsvFigure(sats)} BSV`)

export function AddressSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const t = useAppT()
  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('prefs.address.title')}
      description={t('prefs.address.description')}
    >
      <AddressReceive active={open} />
    </BottomSheet>
  )
}

/** The fixed address, its QR and "Check now"; made and watched while `active`. */
export function AddressReceive({ active }: { active: boolean }) {
  const open = active
  const palette = usePalette()
  const t = useAppT()
  const { managers, adminOriginator, selectedNetwork, storage } = useWallet()
  const wallet = managers.permissionsManager
  // a testnet address is shaped exactly like a mainnet one, and real coins
  // sent to it are gone for good: say so plainly, here and on the copy
  const testnet = selectedNetwork === 'test'
  // none on a network without WhatsOnChain (scaletest): no address rail there
  const woc = wocConfigFor(selectedNetwork)
  const [address, setAddress] = useState<string | null>(null)
  const [received, setReceived] = useState(0)
  const [checking, setChecking] = useState(false)

  const tally = useCallback(
    async (addr: string) => {
      const rows = await getProcessedTransactions(wallet as never, adminOriginator, addr)
      setReceived(rows.reduce((t, r) => t + r.satoshis, 0))
    },
    [wallet, adminOriginator]
  )

  useEffect(() => {
    if (!open || !wallet || !woc) return
    let live = true
    void (async () => {
      try {
        const next = await getFixedPaymentAddress(wallet as never, adminOriginator, woc.network)
        if (!live) return
        setAddress(next)
        // the core's background sweep looks after it from now on, for good:
        // the watchlist never drops the fixed address
        if (storage) {
          await watchFixedAddress(storage as never, {
            address: next,
            date: getCurrentDate(0),
            derivationPrefix: FIXED_ADDRESS_PREFIX,
            derivationSuffix: FIXED_ADDRESS_SUFFIX,
            senderIdentityKey: await fixedAddressSenderKey(wallet as never, adminOriginator)
          })
        }
        if (live) await tally(next)
      } catch {
        if (live) showToast(t('prefs.address.makeFailed'), { type: 'error' })
      }
    })()
    return () => {
      live = false
    }
  }, [open, wallet, adminOriginator, storage, woc?.network, tally])

  // said once as the address comes up, before anyone reads it off the screen
  useEffect(() => {
    if (open && testnet) showToast(t('prefs.address.testnetWarn'), { type: 'info' })
  }, [open, testnet])

  const checkNow = async () => {
    if (!wallet || !woc || !address || checking) return
    setChecking(true)
    try {
      const { importedSatoshis } = await sweepFixedAddress({ wallet: wallet as never, adminOriginator, woc })
      await tally(address)
      showToast(
        importedSatoshis > 0
          ? t('prefs.address.brought', { amount: bitcoin(importedSatoshis) })
          : t('prefs.address.nothingNew'),
        {
          type: importedSatoshis > 0 ? 'success' : 'info'
        }
      )
    } catch {
      showToast(t('prefs.address.checkFailed'), { type: 'error' })
    } finally {
      setChecking(false)
    }
  }

  /**
   * Copying is the whole point of this screen, so both halves of it do the
   * same thing: the code above and the address below are one control drawn
   * twice. Written once so the toast — and the testnet warning riding on it
   * — cannot drift between them.
   */
  const copy = async () => {
    if (!address) return
    await Clipboard.setStringAsync(address)
    // the copy is the moment it can go somewhere: the warning rides with the
    // confirmation rather than arriving as a second toast
    showToast(testnet ? t('prefs.address.copiedTest') : t('prefs.address.copied'), {
      type: testnet ? 'info' : 'success'
    })
  }

  return (
    <View style={styles.body}>
      <View style={styles.qr}>
        {address ? (
          // the code is the thing people point a camera at, and the thing
          // they reach for when the camera is not the answer
          <PressScale
            scale={0.98}
            onPress={() => void copy()}
            accessibilityRole="button"
            accessibilityLabel={t('prefs.address.qrLabel', { address })}
          >
            <PayQr value={address} size={196} center={<BsvMark size={40} />} />
          </PressScale>
        ) : (
          <ActivityIndicator color={palette.mutedForeground} />
        )}
      </View>
      {address && (
        <Pressable
          onPress={() => void copy()}
          accessibilityRole="button"
          accessibilityLabel={t('prefs.address.copyLabel', { address })}
          style={[styles.pill, { backgroundColor: palette.secondary }]}
        >
          <Text style={[font(500), styles.address, { color: palette.foreground }]}>{address}</Text>
          <Copy size={14} color={palette.mutedForeground} />
        </Pressable>
      )}
      <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
        {selectedNetwork === 'test' ? t('prefs.address.noteTest') : t('prefs.address.note')}
      </BalancedText>
      {received > 0 && (
        <Text style={[font(600), styles.small, styles.center, { color: palette.positive }]}>
          {t('prefs.address.receivedHere', { amount: bitcoin(received) })}
        </Text>
      )}
      <GlassButton
        size="lg"
        variant="outline"
        label={checking ? t('prefs.address.checking') : t('prefs.address.checkNow')}
        icon={
          checking ? (
            <ActivityIndicator color={palette.foreground} />
          ) : (
            <RefreshCw size={16} color={palette.foreground} />
          )
        }
        disabled={!address || checking}
        onPress={() => void checkNow()}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  body: { gap: 16, alignSelf: 'stretch' },
  qr: { alignItems: 'center', justifyContent: 'center', minHeight: 220 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  address: { flex: 1, fontSize: 13, lineHeight: 18 },
  small: { fontSize: 13, lineHeight: 19 },
  center: { textAlign: 'center' }
})
