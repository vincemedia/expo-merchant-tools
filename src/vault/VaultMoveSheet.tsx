// Move money (the prototype's components/vault-move-sheet.tsx), on the shared
// core's vault transfers: one sheet, Into the vault or Out of it, a big
// amount, and the button that says what happens. BitcoinSV only, and money
// out goes back to this wallet's spending (decision 14), so there is no
// currency or counterpart to pick.
//
// What runs is the core's VaultTransferScreen's, step for step and in its
// order (ui/screens/VaultTransferScreen.tsx):
// - In: the recovery phrase must have been kept (readBackupAttestation), Sync
//   must be on (the vault's key records live in it), the first deposit into
//   an empty vault is confirmed with the keys that will hold it, then
//   depositToVault. One key proves it's here first (its PIN and touch), on
//   the core's ceremony sheet at the root. A modal sits on top of that sheet,
//   so this one steps aside when the ceremony shows, and not before: what
//   the core refuses first (offline, Sync off) is still said in this sheet.
// - Out: which key you'll tap, a preview of what that key can open (nothing
//   reserved), the remainder rule (a leftover under the floor goes too, after
//   asking), the lock limit, then withdrawFromVault. That's where the key's
//   PIN and touch come in, on the core's own ceremony sheet at the root, so
//   this sheet steps aside first (it would sit on top of it).
// Confirmations are the phone's own alerts, which show above a sheet.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native'
import { TextInput } from '../ui/TextInput'
import { FieldBox } from '../ui/FieldBox'
import { ArrowDownToLine, ArrowRight, ArrowUpFromLine } from 'lucide-react-native'
import {
  R1C_LOCK_LEN,
  VAULT_DEPOSIT_MIN,
  VAULT_MAX_KEYS,
  VaultError,
  ceremony as keyCeremony,
  depositToVault,
  estimateRelockFee,
  getBackupUrl,
  getOnline,
  isBackupPushEnabled,
  isVaultAvailable,
  previewVaultWithdrawal,
  readBackupAttestation,
  sounds,
  useVault,
  useWallet,
  vaultStore,
  withdrawFromVault,
  type VaultKeyRecord,
  type VaultMeta,
  type VaultWallet
} from '@bsv/expo-wallet-toolbox'
import { useSpendableBalance, useVaultBalance, vaultErrorCopy, vaultKeyLabel } from '@bsv/expo-wallet-toolbox/ui'
import { showToast } from '../ui/Toast'
import { cleanAmount } from '../pay/amount'
import { expectVaultBalance } from '@bsv/expo-wallet-toolbox/ui/hooks/useVaultBalance'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { useRouter } from 'expo-router'
import { CHROME_SCALE, font, useLargeText, usePalette } from '../theme'
import { BottomSheet } from '../ui/BottomSheet'
import { GlassButton } from '../ui/GlassButton'
import { BsvMark } from '../ui/BsvMark'
import { bsvFigure } from '../activity/format'
import { useAppT } from '../i18n'
import { KEY_COPY, defaultTap, depositGate, lockPlanAdvice, tapCandidates } from './keyStatus'

const t = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string
const SATS_PER_BSV = 100_000_000

/** The phone's own alert, as a choice: true for the action, false for cancel. */
const ask = (title: string, message: string, action: string) =>
  new Promise<boolean>(resolve =>
    Alert.alert(title, message, [
      { text: t('vault_cancel'), style: 'cancel', onPress: () => resolve(false) },
      { text: action, onPress: () => resolve(true) }
    ])
  )
const tell = (title: string, message: string) =>
  new Promise<void>(resolve => Alert.alert(title, message, [{ text: t('vault_ok'), onPress: () => resolve() }]))

export type MoveDirection = 'in' | 'out'

/** The keys a live tap on this phone has checked (the toolbox's definition); none if it can't say. */
const provenOf = (m: VaultMeta | null): VaultKeyRecord[] => {
  if (!m) return []
  try {
    return vaultStore.provenKeyRecords(m)
  } catch {
    return []
  }
}

/** "Check keys first" or "Continue": the warning before a partial withdrawal leaves unchecked keys out. */
const askDrop = (message: string) =>
  new Promise<'cancel' | 'check' | 'continue'>(resolve =>
    Alert.alert(KEY_COPY.dropTitle, message, [
      { text: t('vault_cancel'), style: 'cancel', onPress: () => resolve('cancel') },
      { text: KEY_COPY.dropCheckFirst, onPress: () => resolve('check') },
      { text: KEY_COPY.dropContinue, style: 'destructive', onPress: () => resolve('continue') }
    ])
  )

export function VaultMoveSheet({
  open,
  onOpenChange,
  direction: initial = 'in'
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  direction?: MoveDirection
}) {
  const palette = usePalette()
  // Into and Out of stop sitting side by side once their words outgrow the half each gets
  const large = useLargeText()
  const at = useAppT()
  const router = useRouter()
  const { managers, adminOriginator, selectedNetwork, storage, activeProfile } = useWallet()
  const { balance, refresh } = useVaultBalance()
  const spendable = useSpendableBalance()
  const [direction, setDirection] = useState<MoveDirection>(initial)
  const [raw, setRaw] = useState('')
  const [all, setAll] = useState(false)
  const [meta, setMeta] = useState<VaultMeta | null>(null)
  const [proven, setProven] = useState<VaultKeyRecord[]>([])
  const [serial, setSerial] = useState<string | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  /** the code behind `error`, for the buttons that go with it */
  const [errorCode, setErrorCode] = useState<string | null>(null)
  /** keys that no tap on this phone has checked stand in the way: say where to check them */
  const [needsCheck, setNeedsCheck] = useState(false)
  const running = useRef(false)
  // set once this sheet has stepped aside for the key
  const handedOff = useRef(false)
  // the core's ceremony sheet is up (its own test: an armed key shows nothing)
  const { state: ceremony } = useVault()
  const ceremonyUp = ceremony.phase !== 'idle' && ceremony.phase !== 'armed'

  // each time it opens: the direction asked for, a clean amount, the keys as they are
  useEffect(() => {
    if (!open) return
    setDirection(initial)
    setRaw('')
    setAll(false)
    setError(null)
    setErrorCode(null)
    setNeedsCheck(false)
    let alive = true
    void vaultStore.getMeta().then(m => {
      if (!alive) return
      setMeta(m)
      // only a key checked on this phone can sign: the last one used, else the first
      setProven(provenOf(m))
      setSerial((m ? defaultTap(m, tapCandidates(m, provenOf(m))) : undefined)?.serial)
    })
    return () => {
      alive = false
    }
  }, [open, initial])

  // the key's PIN and touch are on a sheet under this one: out of its way
  useEffect(() => {
    if (!busy || !open || !ceremonyUp) return
    handedOff.current = true
    Keyboard.dismiss()
    onOpenChange(false)
  }, [busy, open, ceremonyUp, onOpenChange])

  const pm = managers.permissionsManager
  const isIn = direction === 'in'
  const allKeys = useMemo(() => meta?.keys ?? [], [meta])
  const keys = useMemo(() => (meta ? tapCandidates(meta, proven) : []), [meta, proven])
  // R1: with one checked key only a full withdrawal is possible (a partial one needs a new lock of two checked keys)
  const partialBlocked = !isIn && !!meta && keys.length < 2
  const noChecked = !!meta && keys.length === 0
  const chosen = keys.find(k => k.serial === serial)
  const allNames = keys.map(vaultKeyLabel).join(', ')
  const released = isVaultAvailable(selectedNetwork, activeProfile)
  const backupConfigured = getBackupUrl() !== ''
  const depositFee = estimateRelockFee(0, R1C_LOCK_LEN(Math.min(VAULT_MAX_KEYS, Math.max(1, allKeys.length))))
  const overLockLimit = allKeys.length > VAULT_MAX_KEYS
  const blocked = !!meta?.pendingRemoval

  const n = parseFloat(raw)
  const sats = Number.isFinite(n) && n > 0 ? Math.round(n * SATS_PER_BSV) : 0
  const total = balance ?? 0
  const available = isIn ? spendable : total
  const amountOk = isIn
    ? sats >= VAULT_DEPOSIT_MIN && (spendable === null || sats + depositFee <= spendable)
    : all || (!partialBlocked && sats > 0 && sats <= total)
  const canRun =
    !!pm && balance !== null && !busy && !blocked && amountOk && !!chosen && (!isIn || (released && !overLockLimit))

  const privateBackupEnabled = useCallback(async () => {
    if (!backupConfigured) return false
    try {
      return await isBackupPushEnabled()
    } catch {
      return false
    }
  }, [backupConfigured])

  const run = async () => {
    if (!pm || !canRun || running.current) return
    running.current = true
    const w = pm as unknown as VaultWallet
    handedOff.current = false
    setError(null)
    setErrorCode(null)
    setNeedsCheck(false)
    try {
      if (isIn) {
        if (!chosen) return
        // a deposit makes a new lock with every key in it: every key must have been checked (R2)
        if (meta) {
          const gate = depositGate(meta, proven, vaultKeyLabel)
          if (!gate.ok) {
            setNeedsCheck(true)
            setError(gate.message)
            return
          }
        }
        // the phrase that alone can recover a vault must have been kept
        if (!(await readBackupAttestation(pm, adminOriginator))) {
          if (
            await ask(
              t('vault_seed_not_preserved_title'),
              t('vault_seed_not_preserved_body'),
              t('vault_seed_not_preserved_cta')
            )
          ) {
            onOpenChange(false)
            router.push('/settings?backup=1')
          }
          return
        }
        if (!(await privateBackupEnabled())) {
          if (
            backupConfigured &&
            (await ask(t('vault_backup_off_title'), t('vault_backup_off_body'), t('vault_backup_off_cta')))
          ) {
            onOpenChange(false)
            router.push('/settings?backup=1')
          } else if (!backupConfigured) await tell(t('vault_backup_off_title'), t('vault_backup_off_body'))
          return
        }
        // the first deposit is when the recovery model becomes real money
        if (total === 0) {
          const ok = await ask(
            t('vault_first_deposit_title'),
            t('vault_first_deposit_body', { amount: `${bsvFigure(sats)} BSV`, count: keys.length, names: allNames }),
            t('vault_deposit_cta')
          )
          if (!ok) return
        }
        setBusy(true)
        // the chosen key proves it's here (PIN and touch) before the money moves
        await depositToVault(w, adminOriginator, sats, {
          outputKeySerial: chosen.serial,
          isOnline: getOnline,
          backupEnabled: privateBackupEnabled
        })
        expectVaultBalance(total + sats)
        sounds.vaultDeposit()
        showToast(at('vault.move.movedIn', { amount: bsvFigure(sats) }), { type: 'success' })
        onOpenChange(false)
      } else {
        if (!chosen) return
        let everything = all
        // what this key can open: a read, nothing reserved or tapped
        const preview = await previewVaultWithdrawal(w, adminOriginator, chosen.serial, everything ? 'all' : sats)
        const remainder = preview.selectedTotal - (everything ? preview.selectedTotal : sats)
        // a leftover under the floor can't stay vaulted: it comes out too, after asking
        if (!everything && remainder > 0 && remainder < VAULT_DEPOSIT_MIN) {
          const ok = await ask(
            t('vault_remainder_title'),
            t('vault_remainder_body', { amount: `${bsvFigure(sats)} BSV`, remainder: `${bsvFigure(remainder)} BSV` }),
            t('vault_remainder_all')
          )
          if (!ok) return
          everything = true
        }
        if (overLockLimit && !everything && remainder >= VAULT_DEPOSIT_MIN) {
          setError(vaultErrorCopy('too-many-active-keys'))
          return
        }
        // a partial withdrawal makes a new lock. Say what it leaves out, or that it can't be made (R1 and R2)
        let acceptDropping = false
        if (!everything) {
          const advice = lockPlanAdvice(preview.lockPlan, serialOf => {
            const k = allKeys.find(x => x.serial === serialOf)
            return k ? vaultKeyLabel(k) : `…${serialOf.slice(-4)}`
          })
          if (advice.kind === 'blocked') {
            setError(advice.message)
            return
          }
          if (advice.kind === 'drop') {
            const answer = await askDrop(advice.message)
            if (answer === 'check') {
              onOpenChange(false)
              router.push('/vault/keys')
              return
            }
            if (answer !== 'continue') return
            acceptDropping = true
          }
        }
        setBusy(true)
        // the key's PIN and touch come next, on the core's ceremony sheet: this one steps aside
        onOpenChange(false)
        handedOff.current = true
        const result = await withdrawFromVault(
          w,
          adminOriginator,
          everything ? 'all' : sats,
          t('vault_withdraw_reason', { amount: everything ? total : sats }),
          chosen.serial,
          {
            findSpendingReferences: storage ? outpoints => storage.findSpendingReferences(outpoints) : undefined,
            isOnline: getOnline,
            backupEnabled: privateBackupEnabled,
            ...(acceptDropping ? { acceptDroppingUnproven: true } : {})
          }
        )
        sounds.vaultWithdraw()
        const moved = everything ? Math.max(0, total - result.unreachable.satoshis) : sats
        expectVaultBalance(Math.max(0, total - moved))
        // what did NOT move is said in alerts, not toasts: there's something to do about it
        let reported = false
        if (result.unreachable.count > 0) {
          reported = true
          await tell(
            t('vault_unreachable_title'),
            t('vault_unreachable_body', {
              moved: `${bsvFigure(moved)} BSV`,
              count: result.unreachable.count,
              amount: `${bsvFigure(result.unreachable.satoshis)} BSV`,
              names: result.unreachable.keys
                .map(
                  k =>
                    keys.find(r => r.pubkey === k.pubkey || r.serial === k.serial)?.nickname ?? `…${k.pubkey.slice(-4)}`
                )
                .join(', ')
            })
          )
        }
        if (result.cappedInputs > 0) {
          reported = true
          await tell(t('vault_withdraw_done'), t('vault_withdraw_partial', { count: result.cappedInputs }))
        }
        if (!reported) showToast(at('vault.move.movedOut', { amount: bsvFigure(moved) }), { type: 'success' })
      }
      refresh()
    } catch (e) {
      const code = e instanceof VaultError ? e.code : undefined
      const message = vaultErrorCopy(code, {
        nickname: chosen ? vaultKeyLabel(chosen) : undefined,
        names: allNames || undefined
      })
      // a cancel needs no word, and what went wrong with the key is on the
      // ceremony sheet while it shows its error (read from the ceremony
      // itself: this component's copy of its state can be a render behind)
      if (handedOff.current && (code === 'user-cancelled' || keyCeremony.state.phase === 'error')) return
      // still open: said in the sheet; after it stepped aside for the key: a toast
      if (code === 'keys-unproven') setNeedsCheck(true)
      if (handedOff.current) showToast(message, { type: 'error' })
      else {
        setError(message)
        setErrorCode(code ?? null)
      }
    } finally {
      setBusy(false)
      running.current = false
    }
  }

  const label = busy
    ? at('vault.move.waiting')
    : errorCode === 'lookup-unknown'
      ? KEY_COPY.retry
      : isIn
        ? sats
          ? at('vault.move.moveIn', { amount: bsvFigure(sats) })
          : at('vault.move.enterAmount')
        : all
          ? at('vault.move.takeAllOut')
          : sats
            ? at('vault.move.takeOut', { amount: bsvFigure(sats) })
            : at('vault.move.enterAmount')

  return (
    <BottomSheet open={open} onOpenChange={o => !busy && onOpenChange(o)} title={at('vault.move.title')}>
      {/* Into / Out of */}
      <View style={[styles.segments, large && styles.segmentsStack, { backgroundColor: palette.secondary }]}>
        {(['in', 'out'] as const).map(d => {
          const on = direction === d
          const Icon = d === 'in' ? ArrowDownToLine : ArrowUpFromLine
          return (
            <Pressable
              key={d}
              onPress={() => {
                setDirection(d)
                setAll(false)
                setError(null)
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={[
                styles.segment,
                large && styles.segmentFull,
                on && { backgroundColor: palette.background, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }
              ]}
            >
              <Icon size={15} color={on ? palette.foreground : palette.mutedForeground} />
              <Text
                style={[font(600), styles.small, styles.segmentText, { color: on ? palette.foreground : palette.mutedForeground }]}
              >
                {d === 'in' ? at('vault.move.intoVault') : at('vault.move.outOfVault')}
              </Text>
            </Pressable>
          )
        })}
      </View>

      {/* from where to where */}
      <View style={styles.route}>
        <Text style={[font(600), styles.xs, styles.shrink, { color: palette.mutedForeground }]}>
          {isIn ? at('vault.move.spending') : at('vault.move.vault')}
        </Text>
        <ArrowRight size={13} color={palette.mutedForeground} />
        <Text style={[font(600), styles.xs, styles.shrink, { color: palette.mutedForeground }]}>
          {isIn ? at('vault.move.vault') : at('vault.move.spending')}
        </Text>
      </View>

      {/* how much */}
      <FieldBox style={styles.amountRow}>
        <TextInput
          value={all ? bsvFigure(total) : raw}
          onChangeText={v => {
            setAll(false)
            setRaw(cleanAmount(v, 8))
          }}
          placeholder="0"
          placeholderTextColor={palette.mutedForeground + '80'}
          keyboardType="decimal-pad"
          accessibilityLabel={at('vault.move.amountLabel')}
          // a big figure in a box sized by hand: it grows to here and stops
          maxFontSizeMultiplier={CHROME_SCALE}
          style={[font(800), styles.amount, { color: palette.foreground }]}
        />
        <BsvMark size={34} />
      </FieldBox>
      <View style={styles.under}>
        <Text style={[font(400), styles.xs, styles.shrink, { color: palette.mutedForeground }]}>
          {at(isIn ? 'vault.move.spendingBalance' : 'vault.move.vaultBalance', {
            amount: available === null ? '…' : `${bsvFigure(available)} BSV`
          })}
        </Text>
        {/* everything out (money in leaves the fee, so it's typed) */}
        {!isIn && total > 0 && (
          <Pressable
            onPress={() => setAll(true)}
            accessibilityRole="button"
            style={[styles.all, { backgroundColor: all ? palette.ink : palette.secondary }]}
          >
            <Text style={[font(600), styles.xs, { color: all ? palette.inkForeground : palette.foreground }]}>
              {at('vault.move.all')}
            </Text>
          </Pressable>
        )}
      </View>
      {isIn && (
        <Text style={[font(400), styles.xs, styles.note, { color: palette.mutedForeground }]}>
          {at('vault.move.limits', { min: bsvFigure(VAULT_DEPOSIT_MIN), fee: bsvFigure(depositFee) })}
        </Text>
      )}

      {/* which key you'll tap: money in asks for one too */}
      {keys.length > 1 && (
        <View style={styles.keys}>
          <Text style={[font(600), styles.xs, { color: palette.mutedForeground }]}>{at('vault.move.keyToTap')}</Text>
          <View style={styles.keyRow}>
            {keys.map(k => {
              const on = k.serial === serial
              return (
                <Pressable
                  key={k.serial}
                  onPress={() => setSerial(k.serial)}
                  disabled={busy}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[styles.keyChip, { backgroundColor: on ? palette.ink : palette.secondary }]}
                >
                  <Text style={[font(600), styles.xs, { color: on ? palette.inkForeground : palette.foreground }]}>
                    {vaultKeyLabel(k)}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      )}

      {partialBlocked && !all && (
        <Text style={[font(500), styles.xs, styles.note, { color: palette.mutedForeground }]}>
          {KEY_COPY.blockedBody}
        </Text>
      )}
      {noChecked && (
        <Text style={[font(500), styles.xs, styles.note, { color: palette.warning }]}>{KEY_COPY.checkOneFirst}</Text>
      )}
      {(needsCheck || noChecked) && (
        <Pressable
          onPress={() => {
            onOpenChange(false)
            router.push('/vault/keys')
          }}
          accessibilityRole="button"
          style={styles.checkLink}
        >
          <Text style={[font(600), styles.small, { color: palette.foreground }]}>{KEY_COPY.checkKey}</Text>
        </Pressable>
      )}
      {(error || blocked || (isIn && !released)) && (
        <Text style={[font(500), styles.xs, styles.note, { color: palette.destructive }]}>
          {error ??
            (blocked
              ? at('vault.move.keyBeingRemoved')
              : selectedNetwork !== 'main'
                ? at('vault.move.mainnetOnly')
                : at('vault.firstWalletOnly'))}
        </Text>
      )}

      <GlassButton size="lg" label={label} disabled={!canRun} onPress={() => void run()} />
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  segments: { flexDirection: 'row', borderRadius: 999, padding: 3 },
  segmentsStack: { flexDirection: 'column', borderRadius: 24 },
  // flex: 1 would collapse in a column with no height of its own
  segmentFull: { flex: 0, alignSelf: 'stretch' },
  segmentText: { flexShrink: 1, textAlign: 'center' },
  shrink: { flexShrink: 1, textAlign: 'center' },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 8
  },
  route: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 4 },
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
  note: { textAlign: 'center', alignSelf: 'stretch' },
  keys: { gap: 8 },
  keyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  keyChip: { maxWidth: '100%', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  checkLink: { alignItems: 'center', paddingVertical: 8 },
  small: { fontSize: 14, lineHeight: 20 },
  xs: { fontSize: 12, lineHeight: 16 }
})
