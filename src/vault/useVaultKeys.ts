// Keys and recovery (app/vault/keys.tsx), on the shared core: what the core's
// VaultScreen does for an enrolled vault, step for step and in its order
// (ui/screens/VaultScreen.tsx), less what this app's Vault page already has
// (the balance, money in and out) and the not-set-up states (set-up is
// /vault/setup, restore is still the core's screen at /vault/manage).
//
// - The key records, re-read and reconciled with what's on chain on every load
//   (recoverVaultMetaFromOutputs), the cached record kept when that scan can't
//   run.
// - A removal is two-phase: a durable tombstone (beginVaultKeyRemoval), then a
//   re-lock that leaves that key out, then finalizeVaultKeyRemoval once the
//   network has the re-lock. While it waits it's re-checked every 30 s and on
//   coming back to the app.
// - A re-lock's PIN and touch are on the core's ceremony sheet at the root, so
//   the screen's re-lock sheet steps aside first (as VaultMoveSheet does) and
//   comes back to finish a removal another key has to complete, or to say what
//   went wrong.
// - A restored vault's keys must each be proved with a challenge
//   (adoptVaultKey) before they can sign.
// - Refusals come before anything durable is written: removing a key checks
//   availability, the two-key minimum, the wallet, and what its re-lock would
//   refuse on (a known balance large enough to re-lock, two checked keys left,
//   private backup on) first, because the tombstone can only be cleared by a
//   re-lock; disabling refuses while the
//   vault holds money, or its balance isn't known.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, AppState } from 'react-native'
import { useRouter } from 'expo-router'
import {
  R1C_LOCK_LEN,
  VAULT_DEPOSIT_MIN,
  VAULT_MAX_ACTIVE_KEYS,
  VAULT_MAX_KEYS,
  VAULT_MIN_KEYS,
  VaultError,
  activateStagedKeyWithoutOutputs,
  adoptVaultKey,
  beginVaultKeyRemoval,
  computeVaultMetaAuthorityTag,
  disableVault,
  disableVaultWhenSafe,
  discardStagedVaultKey,
  estimateRelockFee,
  finalizeVaultKeyRemoval,
  forgetUnreachableVaultOutputs,
  getBackupUrl,
  getOnline,
  haptics,
  isBackupPushEnabled,
  isVaultAvailable,
  isVaultEnabled,
  recoverVaultMetaFromOutputs,
  relockVault,
  requireAuthenticatedMeta,
  resolveHeldVaultDeposit,
  useWallet,
  vaultStore,
  type AdoptPhase,
  type HmacCapableWallet,
  type VaultKeyRecord,
  type VaultMeta,
  type VaultScopeToken,
  type VaultSpendResult,
  type VaultWallet
} from '@bsv/expo-wallet-toolbox'
import { useExportWalletData, useVaultBalance, useVaultCoverage, vaultErrorCopy, vaultKeyLabel } from '@bsv/expo-wallet-toolbox/ui'
import i18n from '@bsv/expo-wallet-toolbox/core/i18n/translations'
import { showToast } from '../ui/Toast'
import {
  KEY_COPY,
  failureActions,
  keyRows,
  serialsFromError,
  stagedAdvice,
  tapCandidates,
  uncheckedKeys,
  type FailureAction
} from './keyStatus'
import { vaultAuthority } from './vaultEnv'

const t = (k: string, o?: Record<string, unknown>) => i18n.t(k, o) as string

/** How often a removal whose re-lock is not yet accepted is re-checked. */
const REMOVAL_RECHECK_MS = 30_000

const PIN = /^[0-9]{6,8}$/

type Choice = { key: string; text: string; style?: 'cancel' | 'destructive' }

/** The phone's own alert, as a choice: the pressed button's key (they show above a sheet). */
export const choose = (title: string, message: string | undefined, buttons: Choice[]) =>
  new Promise<string>(resolve =>
    Alert.alert(
      title,
      message,
      buttons.map(b => ({ text: b.text, style: b.style, onPress: () => resolve(b.key) })),
      { cancelable: true, onDismiss: () => resolve('cancel') }
    )
  )
const tell = (title: string, message: string) => choose(title, message, [{ key: 'ok', text: t('vault_ok') }]).then(() => {})

/**
 * The toolbox's own reason, for the two lines of copy that name none: 'no-transaction' is one sentence for
 * more than seventy causes, and an error with no code is "something went wrong". A release build has no
 * console to read the reason from, so it goes under the copy.
 */
export const failureDetail = (e: unknown): string => {
  const code = e instanceof VaultError ? e.code : undefined
  if (code && code !== 'no-transaction') return ''
  const message = e instanceof Error ? e.message.trim() : ''
  return message ? `\n\n${message.slice(0, 300)}` : ''
}

export interface RelockRequest {
  /** the line the sheet and the key's ceremony show */
  reason: string
  /** a key left out of the chooser (no flow sets it since add-key stages the key; kept for the chooser's own test) */
  exclude?: string
  /** the key being removed: its tombstone stays until every deposit is re-locked without it */
  revoke?: VaultKeyRecord
  /** commit the staged key with this re-lock (add-key, late-key). Never set by any other flow. */
  activate?: boolean
  /** the vault holds nothing: an existing key's PIN and touch confirm the staged key, no re-lock */
  confirmEmpty?: boolean
  /** the person said yes to leaving unchecked keys out of the new lock (R2: never without that yes) */
  acceptDropping?: boolean
}

export function useVaultKeys() {
  const router = useRouter()
  const { managers, adminOriginator, selectedNetwork, storage, activeProfile } = useWallet()
  const { balance, loading, refresh } = useVaultBalance()
  const { coverage, refresh: refreshCoverage } = useVaultCoverage()
  const { exportData, exporting } = useExportWalletData()
  const pm = managers?.permissionsManager

  // the release flag and mainnet, on the first wallet: what the core's services enforce
  const enabled = isVaultAvailable(selectedNetwork, activeProfile)
  const unavailableCopy = isVaultEnabled() ? 'vault_not_on_mainnet_body' : 'vault_not_released_body'
  const backupConfigured = getBackupUrl() !== ''

  /** undefined while loading; null when there's no vault */
  const [meta, setMeta] = useState<VaultMeta | null | undefined>(undefined)
  const metaRef = useRef<VaultMeta | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  // The keys a live tap on this phone has checked (the toolbox's one definition). A proof held for this session
  // only does not change `meta`, so a tick makes it be read again.
  const [proofTick, setProofTick] = useState(0)
  const provenNow = useCallback((m: VaultMeta | null | undefined): VaultKeyRecord[] => {
    if (!m) return []
    try {
      return vaultStore.provenKeyRecords(m)
    } catch {
      return []
    }
  }, [])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const proven = useMemo(() => provenNow(meta), [meta, provenNow, proofTick])

  const reload = useCallback(async (): Promise<VaultMeta | null> => {
    if (!pm) {
      metaRef.current = null
      setMeta(null)
      setLoadError(null)
      return null
    }
    let cached: VaultMeta | null = null
    try {
      cached = await vaultStore.getMeta()
    } catch {
      // nothing cached; the scan below still gets its chance
    }
    try {
      // run every time, not only with nothing cached: a stale record would
      // otherwise never catch up with a newer one on chain
      const m = await recoverVaultMetaFromOutputs(pm as unknown as VaultWallet, adminOriginator)
      metaRef.current = m
      setMeta(m)
      setLoadError(null)
      return m
    } catch (error) {
      // a scan that can't finish (offline, a pending action) keeps what's cached
      if (cached) {
        metaRef.current = cached
        setMeta(cached)
        setLoadError(null)
        return cached
      }
      metaRef.current = null
      setLoadError(vaultErrorCopy(error instanceof VaultError ? error.code : undefined))
      throw error
    }
  }, [pm, adminOriginator])

  useEffect(() => {
    void reload().catch(error => console.error('[vault] recovery scan failed:', error))
  }, [reload])

  const retry = useCallback(() => {
    setLoadError(null)
    setMeta(undefined)
    void reload().catch(error => console.error('[vault] recovery scan failed:', error))
  }, [reload])

  // ── a deposit a crash left signed but unsent ─────────────────────────
  // every vault call refuses ('action-pending') until it's resolved
  const [actionPending, setActionPending] = useState(false)
  const [resolvingDeposit, setResolvingDeposit] = useState(false)
  const resolveHeldDeposit = useCallback(async () => {
    if (!pm || !metaRef.current || resolvingDeposit) return
    setResolvingDeposit(true)
    try {
      const result = await resolveHeldVaultDeposit(pm as unknown as VaultWallet, adminOriginator, metaRef.current)
      if (result.kind === 'failed') {
        console.error('[vault] could not resolve the held deposit:', result.error)
        showToast(vaultErrorCopy('action-pending'), { type: 'error' })
        return
      }
      // nothing it knows how to finish is not the block gone
      if (result.kind === 'nothing-held') {
        showToast(t('vault_resolve_held_deposit_none'), { type: 'error' })
        return
      }
      setActionPending(false)
      haptics.success()
      showToast(t('vault_resolve_held_deposit_done'), { type: 'success' })
      await reload()
    } catch (e) {
      console.error('[vault] could not resolve the held deposit:', e)
      showToast(t('vault_resolve_held_deposit_failed'), { type: 'error' })
    } finally {
      setResolvingDeposit(false)
    }
  }, [pm, adminOriginator, resolvingDeposit, reload])

  // ── a removal waiting on the network ─────────────────────────────────
  // A sent re-lock finishes its removal once the network accepts it; when the
  // core is still retrying, nothing else reloads this screen when it lands.
  // A 'prepared' removal isn't polled: it needs a re-lock, which reconciles itself.
  const removalState = meta?.pendingRemoval?.state
  // Why the check of a pending removal failed, for the Keys screen: this check is the one thing that always runs
  // on a stuck removal, and a release build has no console to read its reason from.
  const [removalError, setRemovalError] = useState<string | null>(null)
  useEffect(() => {
    if (!pm || !meta?.pendingRemoval) {
      setRemovalError(null)
      return
    }
    let stale = false
    let running = false
    const reconcile = () => {
      if (running) return
      running = true
      void finalizeVaultKeyRemoval(pm as unknown as VaultWallet, adminOriginator)
        .then(async complete => {
          if (stale) return
          setRemovalError(null)
          if (complete) {
            await reload()
            return
          }
          // reconciling can itself find a crash-interrupted re-lock was sent
          const current = await vaultStore.getMeta()
          if (!stale && current?.pendingRemoval?.state !== metaRef.current?.pendingRemoval?.state) {
            metaRef.current = current
            setMeta(current)
          }
        })
        .catch(error => {
          console.error('[vault] pending key-removal reconciliation failed:', error)
          if (stale) return
          const message = error instanceof Error ? error.message.trim().slice(0, 300) : ''
          setRemovalError(
            vaultErrorCopy(error instanceof VaultError ? error.code : undefined) + (message ? `\n\n${message}` : '')
          )
        })
        .finally(() => {
          running = false
        })
    }
    reconcile()
    if (removalState !== 'broadcast') {
      return () => {
        stale = true
      }
    }
    const timer = setInterval(reconcile, REMOVAL_RECHECK_MS)
    const foreground = AppState.addEventListener('change', next => {
      if (next === 'active') reconcile()
    })
    return () => {
      stale = true
      clearInterval(timer)
      foreground.remove()
    }
  }, [pm, meta?.pendingRemoval, removalState, adminOriginator, reload])

  /** `nickname · …tail4` for each key referred to; one no longer listed shows its pubkey's tail. */
  const namesFor = useCallback(
    (refs: { serial?: string; pubkey: string }[]): string =>
      refs
        .map(r => {
          const current = metaRef.current
          const rec = [...(current?.keys ?? []), ...(current?.pendingRemoval ? [current.pendingRemoval.key] : [])].find(
            k => (r.serial !== undefined && k.serial === r.serial) || k.pubkey === r.pubkey
          )
          return rec ? vaultKeyLabel(rec) : `…${r.pubkey.slice(-4)}`
        })
        .join(', '),
    []
  )

  const privateBackupEnabled = useCallback(async (): Promise<boolean> => {
    if (!backupConfigured) return false
    try {
      return await isBackupPushEnabled()
    } catch {
      return false
    }
  }, [backupConfigured])

  const backupOffAlert = useCallback(async () => {
    haptics.error()
    if (!backupConfigured) return tell(t('vault_backup_off_title'), t('vault_backup_off_body'))
    const choice = await choose(t('vault_backup_off_title'), t('vault_backup_off_body'), [
      { key: 'cancel', text: t('vault_cancel'), style: 'cancel' },
      { key: 'settings', text: t('vault_backup_off_cta') }
    ])
    if (choice === 'settings') router.push('/settings?backup=1')
  }, [backupConfigured, router])

  // ── proving a restored key ───────────────────────────────────────────
  const [adopting, setAdopting] = useState<{ record: VaultKeyRecord; scopeToken: VaultScopeToken } | null>(null)
  const [adoptionPin, setAdoptionPinState] = useState('')
  const [adoptionPhase, setAdoptionPhase] = useState<AdoptPhase | null>(null)
  const [adoptionBusy, setAdoptionBusy] = useState(false)
  const [adoptionError, setAdoptionError] = useState<string | null>(null)

  const setAdoptionPin = useCallback((pin: string) => {
    setAdoptionError(null)
    setAdoptionPinState(pin)
  }, [])

  const openAdoption = useCallback((record: VaultKeyRecord) => {
    try {
      setAdopting({ record, scopeToken: vaultStore.captureScopeToken() })
      setAdoptionPinState('')
      setAdoptionPhase(null)
      setAdoptionError(null)
    } catch (error) {
      showToast(vaultErrorCopy(error instanceof VaultError ? error.code : undefined), { type: 'error' })
    }
  }, [])

  const closeAdoption = useCallback(() => {
    if (adoptionBusy) return
    setAdopting(null)
    setAdoptionPinState('')
    setAdoptionPhase(null)
    setAdoptionError(null)
  }, [adoptionBusy])

  const runAdoption = useCallback(async () => {
    if (!pm || !adopting || adoptionBusy || !PIN.test(adoptionPin)) return
    setAdoptionBusy(true)
    setAdoptionError(null)
    try {
      await adoptVaultKey({
        record: adopting.record,
        scopeToken: adopting.scopeToken,
        onPhase: setAdoptionPhase,
        getPin: async () => adoptionPin,
        nfcMessage: t('vault_nfc_adopt_message'),
        // with the wallet authority the proof is kept past a restart
        authority: vaultAuthority(pm, adminOriginator)
      })
      setProofTick(n => n + 1)
      await reload()
      haptics.success()
      showToast(t('vault_recovery_verified'), { type: 'success' })
      setAdopting(null)
      setAdoptionPinState('')
      setAdoptionPhase(null)
    } catch (error) {
      haptics.error()
      const vaultError = error instanceof VaultError ? error : undefined
      if (vaultError?.code === 'scope-changed') {
        setAdopting(null)
        setAdoptionPinState('')
        setAdoptionPhase(null)
        showToast(vaultErrorCopy('scope-changed'), { type: 'error' })
        return
      }
      if (vaultError?.code === 'pin-invalid') setAdoptionPinState('')
      setAdoptionError(
        vaultErrorCopy(vaultError?.code, {
          count: vaultError?.retriesLeft,
          names: metaRef.current?.keys.map(vaultKeyLabel).join(', ') || undefined
        })
      )
    } finally {
      setAdoptionBusy(false)
    }
  }, [pm, adopting, adoptionBusy, adoptionPin, adminOriginator, reload])

  // ── re-lock ──────────────────────────────────────────────────────────
  const [relock, setRelock] = useState<RelockRequest | null>(null)
  // the request stays while the sheet steps aside for the key's ceremony
  const [relockShown, setRelockShown] = useState(false)
  const [relockSerial, setRelockSerial] = useState<string | undefined>(undefined)
  const [relocking, setRelocking] = useState(false)
  const [relockError, setRelockError] = useState<string | null>(null)
  /** a toolbox refusal that has buttons of its own (keys-unproven, not-enough-proven-keys, lookup-unknown) */
  const [relockFailure, setRelockFailure] = useState<{ code: string; serials: string[] } | null>(null)

  const openRelock = useCallback((request: RelockRequest) => {
    const m = metaRef.current
    if (!m) return
    // only a key checked on this phone can sign
    const candidates = tapCandidates(m, provenNow(m)).filter(k => k.serial !== request.exclude)
    const lastUsed = candidates.find(k => k.serial === m.lastUsedSerial)
    setRelockSerial((lastUsed ?? candidates[0])?.serial)
    setRelockError(null)
    setRelockFailure(null)
    setRelock(request)
    setRelockShown(true)
  }, [provenNow])

  const closeRelock = useCallback(() => {
    setRelock(null)
    setRelockShown(false)
    setRelockError(null)
    setRelockFailure(null)
  }, [])

  const runRelock = useCallback(async (overrides?: { acceptDropping?: boolean }) => {
    if (!relock || !relockSerial || relocking) return
    if (!pm) {
      setRelockError(vaultErrorCopy(undefined))
      return
    }
    setRelocking(true)
    setRelockError(null)
    setRelockFailure(null)
    // the key's PIN and touch come next, on the core's ceremony sheet: this one steps aside
    setRelockShown(false)
    try {
      const w = pm as unknown as VaultWallet
      const stagedSerial = relock.activate ? metaRef.current?.staged?.serial : undefined
      if (relock.activate && relock.confirmEmpty && stagedSerial) {
        // nothing to re-lock: one existing key's PIN and touch confirm the new key
        await activateStagedKeyWithoutOutputs(w, adminOriginator, relockSerial, { isOnline: getOnline })
        await reload()
        refresh()
        refreshCoverage()
        haptics.success()
        showToast(KEY_COPY.activatedToast, { type: 'success' })
        closeRelock()
        return
      }
      // only the first pass commits the staged key; the passes after it move what the input cap left behind
      // stagedSerial is read from the fresh meta on every run, so a retry after a committed first pass sends none
      const acceptDropping = overrides?.acceptDropping ?? relock.acceptDropping
      let activateSerial = stagedSerial
      let result: VaultSpendResult
      let previousCapped = Number.POSITIVE_INFINITY
      let activatedNow = false
      // keep moving capped deposits until none are left, failing on no progress
      do {
        result = await relockVault(w, adminOriginator, relock.reason, relockSerial, {
          findSpendingReferences: storage ? (outpoints: string[]) => storage.findSpendingReferences(outpoints) : undefined,
          isOnline: getOnline,
          backupEnabled: privateBackupEnabled,
          revokePubkey: relock.revoke?.pubkey,
          ...(activateSerial ? { activateStagedKey: activateSerial } : {}),
          ...(acceptDropping ? { acceptDroppingUnproven: true } : {})
        })
        if (activateSerial) {
          // the staged key is part of the lock now: read the vault again, so a retry or the keys screen sees it
          activateSerial = undefined
          activatedNow = true
          await reload().catch(() => {})
        }
        if (result.cappedInputs >= previousCapped) throw new VaultError('template-invalid', 'Vault re-lock made no progress')
        previousCapped = result.cappedInputs
        if (result.cappedInputs > 0) showToast(t('vault_relock_capped', { count: result.cappedInputs }), { type: 'info' })
      } while (result.cappedInputs > 0)
      refresh()
      refreshCoverage()
      if (result.unreachable.count > 0) {
        // deposits this key isn't on: another key has to finish
        await tell(t('vault_relock_row'), t('vault_relock_unreachable', { count: result.unreachable.count, names: namesFor(result.unreachable.keys) }))
        if (relock.revoke) {
          // the removal isn't done: back to the sheet, with a key that can reach what's left
          const next = metaRef.current?.keys.find(
            k => k.serial !== relock.revoke?.serial && result.unreachable.keys.some(r => r.pubkey === k.pubkey)
          )
          setRelockSerial(next?.serial)
          setRelockShown(true)
        } else {
          closeRelock()
        }
        return
      }
      if (relock.revoke) {
        const removed = await finalizeVaultKeyRemoval(w, adminOriginator)
        await reload()
        if (removed) {
          haptics.warning()
          showToast(t('vault_key_removed_toast'), { type: 'info' })
        } else {
          showToast(t('tx_still_pending'), { type: 'info' })
        }
      } else {
        showToast(activatedNow ? KEY_COPY.activatedToast : t('vault_relock_done'), { type: 'success' })
      }
      closeRelock()
    } catch (e) {
      console.error('[vault] re-lock failed:', e instanceof Error ? e.message : e, e)
      const code = e instanceof VaultError ? e.code : undefined
      if (code === 'action-pending') setActionPending(true)
      if (code === 'backup-off') {
        closeRelock()
        await backupOffAlert()
        return
      }
      haptics.error()
      if (code === 'relock-required' && relock.confirmEmpty) {
        // funds exist after all: the new key is confirmed by a re-lock instead
        setRelock({ ...relock, confirmEmpty: false })
      }
      if (code && failureActions(code, 'relock').length > 0) {
        setRelockFailure({ code, serials: serialsFromError(e instanceof VaultError ? e : undefined) })
      }
      // back to the sheet with what went wrong, to try again or cancel
      setRelockError(
        vaultErrorCopy(code, { names: metaRef.current?.keys.map(vaultKeyLabel).join(', ') || undefined }) + failureDetail(e)
      )
      setRelockShown(true)
    } finally {
      setRelocking(false)
    }
  }, [pm, relock, relockSerial, relocking, adminOriginator, storage, privateBackupEnabled, refresh, refreshCoverage, namesFor, closeRelock, reload, backupOffAlert])

  // ── adding a key (the core's wizard, in add-key mode) ────────────────
  // The wizard only STAGES the key (meta.staged). It joins the vault when a re-lock signed by an existing, checked
  // key commits it, or, for a vault that holds nothing, when that key confirms it (PIN and touch).
  const [adding, setAdding] = useState(false)

  const openAddKey = useCallback(() => setAdding(true), [])

  /** every way out of the wizard: it saves the key as it goes, so the list is read again */
  const closeAddKey = useCallback(async (): Promise<VaultMeta | null> => {
    setAdding(false)
    const m = await reload().catch(() => metaRef.current)
    refreshCoverage()
    return m
  }, [reload, refreshCoverage])

  /** Activate the staged key: a re-lock when the vault holds money, a bare confirmation when it holds none. */
  const openActivate = useCallback(async () => {
    const m = metaRef.current
    if (!m?.staged) return
    // a lock holds five keys: at five, one has to be removed first, and that re-lock commits the staged key too
    if (m.keys.length >= VAULT_MAX_KEYS) return tell(KEY_COPY.activateRelock, KEY_COPY.fullBody)
    const advice = stagedAdvice(m, balance)
    if (advice.kind === 'wait') {
      showToast(KEY_COPY.activateWait, { type: 'info' })
      return
    }
    openRelock({ reason: KEY_COPY.activateBody, activate: true, confirmEmpty: advice.kind === 'confirm-empty' })
  }, [balance, openRelock])

  /** late-key: the re-lock is part of adding a key, so it is asked for as soon as the key is saved */
  const onKeyAdded = useCallback(async () => {
    const m = await closeAddKey()
    if (m?.staged) await openActivate()
  }, [closeAddKey, openActivate])

  /** The staged key's own choices: activate it, or drop it (no tap: it only lowers authority). */
  const stagedActions = useCallback(async () => {
    const m = metaRef.current
    if (!m?.staged) return
    const advice = stagedAdvice(m, balance)
    const choice = await choose(vaultKeyLabel(m.staged), KEY_COPY.stagedStatus, [
      { key: 'activate', text: advice.kind === 'confirm-empty' ? KEY_COPY.activateEmpty : KEY_COPY.activateRelock },
      { key: 'discard', text: KEY_COPY.discardStaged, style: 'destructive' },
      { key: 'cancel', text: t('vault_cancel'), style: 'cancel' }
    ])
    if (choice === 'activate') {
      await openActivate()
    } else if (choice === 'discard') {
      if (!pm) return
      const sure = await choose(KEY_COPY.discardStaged, KEY_COPY.discardBody, [
        { key: 'cancel', text: t('vault_cancel'), style: 'cancel' },
        { key: 'discard', text: KEY_COPY.discardStaged, style: 'destructive' }
      ])
      if (sure !== 'discard') return
      try {
        await discardStagedVaultKey(vaultStore.captureScopeToken(), vaultAuthority(pm, adminOriginator))
        await reload()
        refreshCoverage()
        haptics.warning()
      } catch (e) {
        haptics.error()
        await tell(KEY_COPY.discardStaged, vaultErrorCopy(e instanceof VaultError ? e.code : undefined))
      }
    }
  }, [balance, openActivate, pm, adminOriginator, reload, refreshCoverage])

  // ── rename ───────────────────────────────────────────────────────────
  const [renaming, setRenaming] = useState<VaultKeyRecord | null>(null)
  const [renameText, setRenameText] = useState('')

  const saveRename = useCallback(async () => {
    if (!renaming) return
    const next = renameText.trim()
    if (next && next !== renaming.nickname) {
      try {
        // a rename still bumps the record's revision: re-check the current one first
        if (!pm) throw new VaultError('driver-unavailable', 'Wallet is not ready for a vault operation')
        const currentMeta = metaRef.current
        if (!currentMeta) throw new VaultError('not-enrolled', 'Vault is not set up')
        const scopeToken = vaultStore.captureScopeToken()
        await requireAuthenticatedMeta(pm as unknown as VaultWallet, adminOriginator, scopeToken, currentMeta)
        const scope = vaultStore.getScope()
        if (!scope) throw new VaultError('not-enrolled', 'Wallet vault scope is not configured')
        await vaultStore.renameKey(renaming.serial, next, scopeToken, nextMeta =>
          computeVaultMetaAuthorityTag(pm as unknown as HmacCapableWallet, adminOriginator, nextMeta, scope)
        )
        await reload()
      } catch (e) {
        haptics.error()
        showToast(vaultErrorCopy(e instanceof VaultError ? e.code : undefined), { type: 'error' })
      }
    }
    setRenaming(null)
  }, [renaming, renameText, reload, pm, adminOriginator])

  // ── remove ───────────────────────────────────────────────────────────
  const removeKey = useCallback(
    async (rec: VaultKeyRecord) => {
      const m = metaRef.current
      if (!m) return
      const title = t('vault_remove_title', { nickname: rec.nickname })
      // In this order, before anything is written: the tombstone below is
      // durable and only a re-lock clears it, and a re-lock is exactly what an
      // unavailable vault refuses, so starting one there would wedge it.
      if (!enabled) return tell(title, t(unavailableCopy))
      if (m.keys.length <= VAULT_MIN_KEYS) return tell(title, vaultErrorCopy('last-keys'))
      if (!pm) return tell(title, vaultErrorCopy(undefined))
      const fee = estimateRelockFee(Math.max(coverage?.outputs ?? 1, 1), R1C_LOCK_LEN(m.keys.length - 1))
      // A vault that holds money finishes a removal with a re-lock. What that re-lock refuses on is asked here,
      // before the tombstone: after it, a re-lock is the only thing that moves the money (deposits and
      // withdrawals refuse too), so a refusal there has no way out. An empty vault needs no re-lock.
      if (balance === null || loading) return tell(title, KEY_COPY.removeBalanceUnknown)
      if (balance > 0) {
        if (balance - fee < VAULT_DEPOSIT_MIN) return tell(title, vaultErrorCopy('too-small-to-relock'))
        const checkedLeft = provenNow(m).filter(k => k.serial !== rec.serial)
        if (checkedLeft.length < VAULT_MIN_KEYS) return tell(title, KEY_COPY.removeNeedsChecked)
        if (!(await privateBackupEnabled())) return backupOffAlert()
      }
      const choice = await choose(title, t('vault_remove_body', { nickname: rec.nickname, fee: fee.toLocaleString('en-US') }), [
        { key: 'cancel', text: t('vault_cancel'), style: 'cancel' },
        { key: 'remove', text: t('vault_remove_only'), style: 'destructive' }
      ])
      if (choice !== 'remove') return
      try {
        const started = await beginVaultKeyRemoval(pm as unknown as VaultWallet, adminOriginator, rec.serial)
        await reload()
        refreshCoverage()
        if (started.complete) {
          haptics.warning()
          showToast(t('vault_key_removed_toast'), { type: 'info' })
          return
        }
        // the key is off the list; the re-lock makes the ones left open every deposit
        openRelock({
          reason: t('vault_relock_reason_remaining', {
            names: m.keys
              .filter(k => k.serial !== rec.serial)
              .map(vaultKeyLabel)
              .join(', ')
          }),
          revoke: rec,
          // at five keys the staged key has no room until one is removed: the same re-lock commits it
          activate: !!m.staged && m.keys.length >= VAULT_MAX_KEYS
        })
      } catch (e) {
        haptics.error()
        const code = e instanceof VaultError ? e.code : undefined
        if (code === 'action-pending') setActionPending(true)
        await tell(title, vaultErrorCopy(code) + failureDetail(e))
      }
    },
    [coverage, pm, adminOriginator, reload, refreshCoverage, openRelock, enabled, unavailableCopy, balance, loading, provenNow, privateBackupEnabled, backupOffAlert]
  )

  /** a key's own choices: rename, and remove while that leaves two and nothing else is being removed */
  const keyActions = useCallback(
    async (rec: VaultKeyRecord) => {
      const current = metaRef.current
      const canRemove = !!current && !current.pendingRemoval && current.keys.length > VAULT_MIN_KEYS
      const unchecked = !!current && uncheckedKeys(current, provenNow(current)).some(k => k.serial === rec.serial)
      const choice = await choose(vaultKeyLabel(rec), undefined, [
        ...(unchecked ? [{ key: 'check', text: KEY_COPY.checkKey }] : []),
        { key: 'rename', text: t('vault_key_action_rename') },
        ...(canRemove ? [{ key: 'remove', text: t('vault_key_action_remove'), style: 'destructive' as const }] : []),
        { key: 'cancel', text: t('vault_cancel'), style: 'cancel' }
      ])
      if (choice === 'check') {
        openAdoption(rec)
      } else if (choice === 'rename') {
        setRenameText(rec.nickname)
        setRenaming(rec)
      } else if (choice === 'remove') {
        await removeKey(rec)
      }
    },
    [removeKey, openAdoption, provenNow]
  )

  // ── deposits no listed key can open ──────────────────────────────────
  const [forgetting, setForgetting] = useState(false)
  const forgetUnreachable = useCallback(async () => {
    const count = coverage?.unreachableOutputs ?? 0
    if (!pm || forgetting || count === 0) return
    const choice = await choose(t('vault_forget_unreachable_title'), t('vault_forget_unreachable_message', { count }), [
      { key: 'cancel', text: t('vault_cancel'), style: 'cancel' },
      { key: 'confirm', text: t('vault_forget_unreachable_confirm'), style: 'destructive' }
    ])
    if (choice !== 'confirm') return
    setForgetting(true)
    try {
      const { forgotten } = await forgetUnreachableVaultOutputs(pm as unknown as VaultWallet, adminOriginator)
      haptics.success()
      showToast(t('vault_forget_unreachable_done', { count: forgotten }), { type: 'success' })
    } catch (e) {
      console.error('[vault] could not forget unreachable deposits:', e instanceof Error ? e.message : e)
      haptics.error()
      const code = e instanceof VaultError ? e.code : undefined
      if (code === 'action-pending') setActionPending(true)
      await tell(t('vault_forget_unreachable_title'), vaultErrorCopy(code))
    } finally {
      setForgetting(false)
      refresh()
      refreshCoverage()
    }
  }, [coverage, pm, forgetting, adminOriginator, refresh, refreshCoverage])

  // ── disable ──────────────────────────────────────────────────────────
  /** true once the vault is gone */
  const disable = useCallback(async (): Promise<boolean> => {
    // never while it holds money (or its balance isn't known): disabling
    // forgets the key list, the only way in the app to sign for it
    if (!pm || balance === null || loading || balance > 0) {
      await tell(t('vault_disable_blocked_title'), t('vault_disable_blocked_message'))
      return false
    }
    const choice = await choose(t('vault_disable_title'), t('vault_disable_message'), [
      { key: 'cancel', text: t('vault_cancel'), style: 'cancel' },
      { key: 'confirm', text: t('vault_disable_confirm'), style: 'destructive' }
    ])
    if (choice !== 'confirm') return false
    let disabled = false
    try {
      disabled = await disableVaultWhenSafe(pm as unknown as VaultWallet, adminOriginator, disableVault)
    } catch (e) {
      // a failed check isn't a funded vault: say what failed
      console.error('[vault] safe disable check failed:', e instanceof Error ? e.message : e)
      haptics.error()
      await tell(t('vault_disable_title'), vaultErrorCopy(e instanceof VaultError ? e.code : undefined))
      return false
    }
    if (!disabled) {
      haptics.error()
      await tell(t('vault_disable_blocked_title'), t('vault_disable_blocked_message'))
      return false
    }
    haptics.warning()
    showToast(t('vault_disabled_toast'), { type: 'info' })
    return true
  }, [pm, balance, loading, adminOriginator])

  // ── a refusal on the re-lock sheet that has buttons of its own ────────
  const relockFailureActions: FailureAction[] = relockFailure ? failureActions(relockFailure.code, 'relock') : []
  const runFailureAction = useCallback(
    async (action: FailureAction) => {
      const m = metaRef.current
      const failure = relockFailure
      switch (action) {
        case 'retry':
          return runRelock()
        case 'check-key': {
          const named = failure?.serials.map(serial => m?.keys.find(k => k.serial === serial)).find(Boolean)
          const first = named ?? (m ? uncheckedKeys(m, provenNow(m))[0] : undefined)
          closeRelock()
          if (first) openAdoption(first)
          return
        }
        case 'continue-without': {
          // the person says yes to leaving them out, knowing the money left will not open with them
          // the toolbox names the keys it would drop; when it names none, the keys this phone has not checked are
          // the ones the new lock leaves out
          const named = failure?.serials ?? []
          const dropped =
            named.length > 0 ? named : m ? uncheckedKeys(m, provenNow(m)).map(k => k.serial) : []
          const names = namesFor(dropped.map(serial => ({ serial, pubkey: '' })))
          const choice = await choose(KEY_COPY.dropTitle, KEY_COPY.dropBody(names), [
            { key: 'check', text: KEY_COPY.dropCheckFirst, style: 'cancel' },
            { key: 'go', text: KEY_COPY.dropContinue, style: 'destructive' }
          ])
          if (choice === 'go') await runRelock({ acceptDropping: true })
          return
        }
        case 'check-another':
          setRelockFailure(null)
          setRelockError(null)
          return
        case 'add-key':
          closeRelock()
          openAddKey()
          return
        case 'withdraw-all':
          closeRelock()
          router.back()
          return
      }
    },
    [relockFailure, runRelock, closeRelock, openAdoption, openAddKey, namesFor, provenNow, router]
  )

  // ── what the screen shows ────────────────────────────────────────────
  const keys = meta?.keys ?? []
  const rows = meta ? keyRows(meta, proven) : []
  const unchecked = meta ? uncheckedKeys(meta, proven) : []
  const checkedKeys = meta ? tapCandidates(meta, proven) : []
  const uncheckedNotice = unchecked.length > 0 ? KEY_COPY.uncheckedNotice(unchecked.map(vaultKeyLabel).join(', ')) : null
  const overLockLimit = keys.length > VAULT_MAX_KEYS
  const removalAwaitingNetwork = meta?.pendingRemoval?.state === 'broadcast'
  // a re-lock to point at, where something needs one (a missing or removed key)
  const genericRelock =
    meta && enabled && !overLockLimit
      ? () => openRelock({ reason: t('vault_relock_reason_generic'), revoke: meta.pendingRemoval?.key })
      : undefined

  return {
    meta,
    loadError,
    retry,
    enabled,
    unavailableCopy,
    coverage,
    keys,
    // checked on this phone (a live tap): the toolbox's definition
    stagedKey: meta?.staged ?? null,
    stagedActions,
    openActivate,
    rows,
    unchecked,
    uncheckedNotice,
    isAdopted: (k: VaultKeyRecord) => proven.some(p => p.serial === k.serial && p.pubkey === k.pubkey),
    overLockLimit,
    canAdd: !!meta && enabled && !meta.pendingRemoval && !meta.staged && keys.length < VAULT_MAX_ACTIVE_KEYS,
    removalAwaitingNetwork,
    removalError,
    genericRelock,
    // keys
    keyActions,
    openAdoption,
    openRelock,
    adding,
    openAddKey,
    closeAddKey,
    onKeyAdded,
    // rename
    renaming,
    renameText,
    setRenameText,
    saveRename,
    cancelRename: () => setRenaming(null),
    // proving a restored key
    adopting,
    adoptionPin,
    setAdoptionPin,
    adoptionPhase,
    adoptionBusy,
    adoptionError,
    runAdoption,
    closeAdoption,
    pinOk: PIN.test(adoptionPin),
    // re-lock
    relock,
    relockShown,
    relockCandidates: relock?.exclude ? checkedKeys.filter(k => k.serial !== relock.exclude) : checkedKeys,
    relockFailureActions,
    runFailureAction,
    relockSerial,
    setRelockSerial,
    relocking,
    relockError,
    runRelock,
    closeRelock,
    // the rest
    actionPending,
    resolvingDeposit,
    resolveHeldDeposit,
    forgetting,
    forgetUnreachable,
    exportData,
    exporting,
    disable
  }
}
