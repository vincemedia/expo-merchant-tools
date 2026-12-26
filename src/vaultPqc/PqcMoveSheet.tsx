// Money in and out of the Post-quantum Vault. In needs no key: each deposit takes a lock made at an earlier tap, and
// when none is left one tap makes more. Out needs one tap of any of its keys, and no PIN. The shared key sheet does
// not show for this vault, so this sheet stays up and says when to hold the key (iOS draws its own on top).
// The gates before a deposit are the other vault's: the recovery phrase was kept, and Sync is on.
import React, { useEffect, useRef, useState } from 'react'
import { Alert, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import {
  VAULT_DEPOSIT_MIN,
  VaultError,
  depositToVaultPqc,
  estimateRelockFee,
  getBackupUrl,
  getOnline,
  isBackupPushEnabled,
  readBackupAttestation,
  refillVaultPqcPool,
  sounds,
  withdrawFromVaultPqc,
  type VaultErrorCode,
  type VaultPqcDepositWallet,
  type VaultPqcMeta,
  type VaultTransferOptions
} from '@bsv/expo-wallet-toolbox'
import { useSpendableBalance, vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { bsvFigure } from '../activity/format'
import { useAppT } from '../i18n'
import { cleanAmount } from '../pay/amount'
import { CHROME_SCALE, font, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { BsvMark } from '../ui/BsvMark'
import { FieldBox } from '../ui/FieldBox'
import { GlassButton } from '../ui/GlassButton'
import { TextInput } from '../ui/TextInput'
import { showToast } from '../ui/Toast'
import { PQC_LOCK_BYTES, finishHeldPqc, pqcKeyLabel } from './pqcVault'

const SATS_PER_BSV = 100_000_000
const core = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string

const backupEnabled = async () => {
  if (getBackupUrl() === '') return false
  try {
    return await isBackupPushEnabled()
  } catch {
    return false
  }
}
const OPTIONS: VaultTransferOptions = { isOnline: getOnline, backupEnabled }

type Work = { (): Promise<void> }

export function PqcMoveSheet({
  open,
  onOpenChange,
  direction,
  wallet,
  admin,
  meta,
  balance,
  onlyAll,
  onMoved
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  direction: 'in' | 'out'
  wallet: VaultPqcDepositWallet | undefined
  admin: string
  meta: VaultPqcMeta | null
  balance: number | null
  /** the switch is off in this build: everything out is the one move left */
  onlyAll: boolean
  /** after any attempt: what this vault holds may have changed */
  onMoved: () => void
}) {
  const palette = usePalette()
  const t = useAppT()
  const router = useRouter()
  const spendable = useSpendableBalance()
  const [raw, setRaw] = useState('')
  const [all, setAll] = useState(false)
  const [busy, setBusy] = useState<'key' | 'sending' | null>(null)
  const [error, setError] = useState<{ code?: VaultErrorCode; words: string } | null>(null)
  const running = useRef(false)
  const isIn = direction === 'in'

  useEffect(() => {
    if (!open) return
    setRaw('')
    setAll(!isIn && onlyAll)
    setError(null)
  }, [open, isIn, onlyAll])

  const n = parseFloat(raw)
  const sats = Number.isFinite(n) && n > 0 ? Math.round(n * SATS_PER_BSV) : 0
  const total = balance ?? 0
  const fee = estimateRelockFee(0, PQC_LOCK_BYTES)
  const amountOk = isIn
    ? sats >= VAULT_DEPOSIT_MIN && (spendable === null || sats + fee <= spendable)
    : all || (!onlyAll && sats > 0 && sats <= total)
  const canRun = !!wallet && !!meta && balance !== null && !busy && amountOk

  const ask = (title: string, body: string, go: string) =>
    new Promise<boolean>(resolve =>
      Alert.alert(
        title,
        body,
        [
          { text: t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
          { text: go, onPress: () => resolve(true) }
        ],
        { onDismiss: () => resolve(false) }
      )
    )

  /** One action at a time; what goes wrong is said in the sheet, which stays up. */
  const guarded = async (work: Work) => {
    if (running.current) return
    running.current = true
    Keyboard.dismiss()
    setError(null)
    try {
      await work()
    } catch (e) {
      const code = e instanceof VaultError ? e.code : undefined
      if (code !== 'user-cancelled') setError({ code, words: vaultErrorCopy(code) })
    } finally {
      running.current = false
      setBusy(null)
      onMoved()
    }
  }

  const toBackup = () => {
    onOpenChange(false)
    router.push('/settings?backup=1')
  }

  const deposit = async (w: VaultPqcDepositWallet) => {
    setBusy('sending')
    await depositToVaultPqc(w, admin, sats, OPTIONS)
    sounds.vaultDeposit()
    showToast(t('vault.move.movedIn', { amount: bsvFigure(sats) }), { type: 'success' })
    onOpenChange(false)
  }

  const moveIn = async (w: VaultPqcDepositWallet, m: VaultPqcMeta) => {
    if (!(await readBackupAttestation(w as never, admin))) {
      const go = await ask(
        core('vault_seed_not_preserved_title'),
        core('vault_seed_not_preserved_body'),
        core('vault_seed_not_preserved_cta')
      )
      return go ? toBackup() : undefined
    }
    if (!(await backupEnabled())) {
      const go = await ask(core('vault_backup_off_title'), core('vault_backup_off_body'), core('vault_backup_off_cta'))
      return go ? toBackup() : undefined
    }
    if (total === 0) {
      const names = m.keys.map(pqcKeyLabel).join(', ')
      const go = await ask(
        t('vaultPqc.move.firstTitle'),
        t('vaultPqc.move.firstBody', { names }),
        t('vault.move.moveIn', { amount: bsvFigure(sats) })
      )
      if (!go) return
    }
    await deposit(w)
  }

  const moveOut = async (w: VaultPqcDepositWallet) => {
    let everything = all || sats === total
    const rest = total - sats
    if (!everything && rest < VAULT_DEPOSIT_MIN) {
      const go = await ask(
        t('vaultPqc.move.restTitle'),
        t('vaultPqc.move.restBody', { amount: bsvFigure(rest) }),
        t('vault.move.takeAllOut')
      )
      if (!go) return
      everything = true
    }
    setBusy('key')
    const result = await withdrawFromVaultPqc(
      w,
      admin,
      everything ? 'all' : sats,
      t('vaultPqc.tap.reasonWithdraw'),
      OPTIONS
    )
    sounds.vaultWithdraw()
    onOpenChange(false)
    const notes = [
      result.cappedInputs > 0 && t('vaultPqc.move.moreLeft', { count: result.cappedInputs }),
      result.unreachable.count > 0 && t('vaultPqc.move.apart', { amount: bsvFigure(result.unreachable.satoshis) })
    ].filter(Boolean)
    // with something left behind, the sum that moved is not known here: the notes say what is left instead
    if (notes.length) Alert.alert(t('vaultPqc.title'), notes.join('\n\n'))
    else showToast(t('vault.move.movedOut', { amount: bsvFigure(everything ? total : sats) }), { type: 'success' })
  }

  const refillAndDeposit = async (w: VaultPqcDepositWallet) => {
    setBusy('key')
    await refillVaultPqcPool(w, admin, t('vaultPqc.tap.reasonRefill'), OPTIONS)
    await deposit(w)
  }
  const finish = async (w: VaultPqcDepositWallet) => {
    setBusy('sending')
    if ((await finishHeldPqc(w, admin)) === 'finished') {
      showToast(t('vaultPqc.move.finished'), { type: 'success' })
    } else setError({ words: vaultErrorCopy('action-pending') })
  }

  const needsRefill = isIn && error?.code === 'pqc-pool-empty'
  const needsFinish = error?.code === 'action-pending'
  const words = needsRefill ? t('vaultPqc.move.refillBody') : needsFinish ? t('vaultPqc.move.finishBody') : error?.words
  const button = needsRefill
    ? { label: t('vaultPqc.move.refill'), run: refillAndDeposit }
    : needsFinish
      ? { label: t('vaultPqc.move.finish'), run: finish }
      : {
          label: isIn
            ? sats
              ? t('vault.move.moveIn', { amount: bsvFigure(sats) })
              : t('vault.move.enterAmount')
            : all
              ? t('vault.move.takeAllOut')
              : sats
                ? t('vault.move.takeOut', { amount: bsvFigure(sats) })
                : t('vault.move.enterAmount'),
          run: (w: VaultPqcDepositWallet) => (isIn ? moveIn(w, meta!) : moveOut(w))
        }
  const available = isIn ? spendable : balance

  return (
    <BottomSheet
      open={open}
      onOpenChange={o => !busy && onOpenChange(o)}
      title={t(isIn ? 'vault.page.moveIn' : 'vault.page.takeOut')}
      description={t('vaultPqc.title')}
    >
      <FieldBox style={styles.amountRow}>
        <TextInput
          value={all ? bsvFigure(total) : raw}
          onChangeText={v => {
            setAll(false)
            setError(null)
            setRaw(cleanAmount(v, 8))
          }}
          editable={!busy && !(onlyAll && !isIn)}
          placeholder="0"
          placeholderTextColor={palette.mutedForeground + '80'}
          keyboardType="decimal-pad"
          accessibilityLabel={t('vault.move.amountLabel')}
          maxFontSizeMultiplier={CHROME_SCALE}
          style={[font(800), styles.amount, { color: palette.foreground }]}
        />
        <BsvMark size={34} />
      </FieldBox>
      <View style={styles.under}>
        <Text style={[font(400), styles.small, styles.note, { color: palette.mutedForeground }]}>
          {t(isIn ? 'vault.move.spendingBalance' : 'vaultPqc.move.balance', {
            amount: available === null ? '…' : `${bsvFigure(available)} BSV`
          })}
        </Text>
        {!isIn && !onlyAll && total > 0 && (
          <Pressable
            onPress={() => {
              setAll(true)
              setError(null)
            }}
            disabled={!!busy}
            accessibilityRole="button"
            accessibilityState={{ selected: all }}
            style={[styles.all, { backgroundColor: all ? palette.ink : palette.secondary }]}
          >
            <Text style={[font(600), styles.small, { color: all ? palette.inkForeground : palette.foreground }]}>
              {t('vault.move.all')}
            </Text>
          </Pressable>
        )}
      </View>
      {isIn && (
        <Text style={[font(400), styles.small, styles.note, { color: palette.mutedForeground }]}>
          {t('vault.move.limits', { min: bsvFigure(VAULT_DEPOSIT_MIN), fee: bsvFigure(fee) })}
        </Text>
      )}
      {busy && (
        <Text
          accessibilityLiveRegion="polite"
          style={[font(600), styles.small, styles.note, { color: palette.foreground }]}
        >
          {t(busy === 'key' ? 'vaultPqc.move.signing' : 'vaultPqc.move.sending')}
        </Text>
      )}
      {!busy && words && (
        <Text
          accessibilityLiveRegion="polite"
          style={[font(500), styles.small, styles.note, { color: palette.destructive }]}
        >
          {words}
        </Text>
      )}
      <GlassButton
        size="lg"
        label={button.label}
        loading={!!busy}
        disabled={needsFinish ? !wallet : !canRun}
        onPress={() => void guarded(async () => wallet && button.run(wallet))}
      />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  // no lineHeight on a big TextInput: iOS clips the tops of the figures to it
  amount: {
    minWidth: 40,
    flexShrink: 1,
    fontSize: 48,
    minHeight: 62,
    letterSpacing: -1.2,
    padding: 0,
    textAlign: 'center',
    fontVariant: ['tabular-nums', 'lining-nums']
  },
  under: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  all: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 },
  small: { fontSize: 13, lineHeight: 18 },
  note: { textAlign: 'center', flexShrink: 1 }
})
