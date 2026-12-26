// Sign in on a new phone (the prototype's components/import-wallet-sheet.tsx),
// on the shared core (decision 5): paste a recovery phrase or a private key
// (64 hex characters), or scan two of your three key slices. The core checks
// it (classifyImportInput, secretFromShares), asks the user to stop using it on
// every other device, then stores it, builds the wallet and
// replays its Sync history (restoreWallet with restore: true), then the
// history it found is said plainly.
//
// A wallet already on this phone is never replaced, and Import never offers to
// (decision of 2026-11-10). With a wallet here every import is a sweep into
// it; a BSV Wallet backup, which can't be swept, is refused with the
// way to restore it (forget this wallet first).
//
// Another wallet's key is not restored but SWEPT (the core's pay/rails/sweep):
// a WIF, or an old wallet's phrase with coins on its own paths, has its coins
// spent into this wallet. The core decides which a phrase is
// (decideMnemonicImport); where each goes is src/restore/importRoute.ts. The
// preview is the consent point: nothing is stored or spent before it. The
// look and the sweep are slow (paced chain lookups), so both show what they
// are doing: each derivation path as it is checked, each transaction as it
// is sent (src/restore/sweepProgress.ts).
//
// Not here, unlike the prototype: a Sync recovery key and a backup file (their
// specs aren't settled: decisions 2 and 6).
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View, Platform } from 'react-native'
import { TextInput } from '../ui/TextInput'
import Animated, { cubicBezier } from 'react-native-reanimated'
import { Image } from 'expo-image'
import { Check, Circle, CircleAlert, Eye, EyeOff, KeyRound, Puzzle, Wallet, X } from 'lucide-react-native'
import { useLocalStorage, useRecoveryDeps, useWallet } from '@bsv/expo-wallet-toolbox'
import { DISPLAY_NAME_KV_KEY, HANDLE_KV_KEY } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/profileKeys'
import { QRScanner } from '@bsv/expo-wallet-toolbox/ui'
import { showToast } from '../ui/Toast'
import { classifyImportInput, secretFromShares, type WalletSecret } from '@bsv/expo-wallet-toolbox/core/recovery/secret'
import { restoreWallet, type RestoreOutcome } from '@bsv/expo-wallet-toolbox/core/recovery/restoreWallet'
import {
  DEFAULT_SWEEP_PATHS,
  decideMnemonicImport,
  isWif,
  normalizeMnemonic,
  parseWif,
  planWifSweep,
  scanMnemonic,
  sweepMnemonic,
  sweepWif,
  type MnemonicScanPlan,
  type SweepPlan,
  type SweepResult,
  type SweepWallet
} from '@bsv/expo-wallet-toolbox/core/pay/rails/sweep'
import { wocConfigFor } from '@bsv/expo-wallet-toolbox/core/pay/rails/address'
import { backupProbe } from '@bsv/expo-wallet-toolbox/core/profiles/discovery'
import {
  collectShare,
  emptyShareCollection,
  type ShareCollection
} from '@bsv/expo-wallet-toolbox/core/recovery/shareCollector'
import { SlicePuzzle } from '../art/SlicePuzzle'
import { SLICE_COPY, sliceIssueCopy } from '../print/sliceCopy'
import { sliceFromText, slicesFromText, takePendingSlice } from './sliceLink'
import { usePendingSlice } from './useSliceLink'
import { usePrefs } from '../state/prefs'
import { font, radii, usePalette, CHROME_SCALE, useLargeText } from '../theme'
import { Avatar, type AvatarBg, type Portrait } from '../ui/Avatar'
import { BottomSheet } from '../ui/BottomSheet'
import { ConfettiBurst } from '../ui/Confetti'
import { GlassButton } from '../ui/GlassButton'
import { PressScale } from '../ui/PressScale'
import { enter, useReducedMotion } from '../ui/motion'
import { BalancedText } from '../ui/BalancedText'
import { TransferTimeline } from './TransferTimeline'
import { HISTORY_COPY, armHistoryRestore, describeHistory, disarmHistoryRestore } from './historyRestore'
import { Spinner } from '../ui/Spinner'
import { formatSats } from '../ui/moneyFormat'
import { bsvFigure } from '../activity/format'
import { inSats } from '../state/denomination'
import { Hash, Utils } from '@bsv/sdk'
import { inputKind, isElectrumSeedVersion, keyish, routeImport, sweepPaths, tellSweep } from './importRoute'
import {
  batchStep,
  newBatchBoard,
  newScanBoard,
  scanFound,
  scanStep,
  type BatchRow,
  type RowState,
  type ScanBoard,
  type SweepProgressEvent
} from './sweepProgress'
import { isE2E } from '../e2e/flags'
import { column } from '../ui/layout'
import { useAppT } from '../i18n'

type Step =
  'enter' | 'scan' | 'one-device' | 'restoring' | 'done' | 'checking' | 'preview' | 'sweeping' | 'swept' | 'history'

/** A sweep the person is being asked about, or that is under way. */
interface PendingSweep {
  source: 'wif' | 'phrase'
  /** The WIF or the normalised phrase: in memory only, gone when the sheet closes. */
  secretText: string
  plan: SweepPlan | MnemonicScanPlan
  route: 'sweep' | 'restore-then-sweep'
}

/** How a sweep ended: the core's result, or that it threw before one. */
interface SweepEnd {
  result?: SweepResult
  planned: number
}

/** Words in Electrum's own seed format (ElectrumSV's), which the core can't read: said plainly, not as a typo. */
function isElectrumSeed(words: string): boolean {
  try {
    const version = Hash.sha512hmac(
      Utils.toArray('Seed version', 'utf8'),
      Utils.toArray(words.normalize('NFKD'), 'utf8')
    )
    return isElectrumSeedVersion(Utils.toHex(version))
  } catch {
    return false
  }
}

/** Every path a look scans: the core's list, and the ones this app adds (Simply Cash). */
const SWEEP_PATHS = sweepPaths(DEFAULT_SWEEP_PATHS)

/** A BSV Wallet backup, pasted or scanned while a wallet is on this phone: its key in the bundle. */
const OWN_BACKUP = 'backup.import.ownBackup'

const ELECTRUM_SEED = 'backup.import.electrumSeed'

/** A figure in the denomination Settings chose. */
const amount = (sats: number) => (inSats() ? `${formatSats(sats, true)} sats` : `${bsvFigure(sats)} BSV`)

const NET_NAME = { mainnet: 'mainnet', testnet: 'testnet' } as const

/** How long a just-restored wallet gets to finish building before a sweep gives up. */
const WALLET_WAIT_MS = 30_000

/**
 * What the pasted text looks like, before the core checks it properly: the
 * bundle key of its name, and the number in it.
 */
function looksLike(text: string): { key: string; n: number } | null {
  const t = text.trim()
  if (!t) return null
  if (/^[0-9a-fA-F]{64}$/.test(t) || isWif(t)) return { key: 'backup.import.looksKey', n: 1 }
  const words = t.split(/\s+/)
  if (words.length >= 12 && words.every(w => /^[a-zA-Z]+$/.test(w)))
    return { key: 'backup.import.looksPhrase', n: words.length }
  // key slices, typed from the page or pasted: bare, as printed, or as the link in their QR code
  const slices = slicesFromText(t)
  if (slices)
    return { key: slices.length === 1 ? 'backup.import.looksSlice' : 'backup.import.looksSlices', n: slices.length }
  return null
}

/** Tailwind's default transition curve. */
const EASE = cubicBezier(0.4, 0, 0.2, 1)

/**
 * What can come in (the prototype's KINDS), as far as the core takes it:
 * a phrase, a private key (64 hex characters, or a WIF from another wallet),
 * or key slices (scanned). No backup file or Sync key yet (decisions 2 and 6).
 */
type Kind = 'w12' | 'w24' | 'key' | 'slices'
const KINDS: { id: Kind }[] = [{ id: 'w12' }, { id: 'w24' }, { id: 'key' }, { id: 'slices' }]

/**
 * What the empty field cycles through: what it takes, and an example of it,
 * in the same order as KINDS. Made up: they're only ever shown, never put
 * in the field, so one can't be imported by mistake.
 */
const WATERMARKS: { what: string; eg: string; egKey?: string; by: 'word' | 'char' }[] = [
  {
    what: 'backup.import.watermarkW12',
    eg: 'canyon blossom arctic affair calm banner city birth august amateur bounce atom',
    by: 'word'
  },
  {
    what: 'backup.import.watermarkW24',
    eg: 'abandon ability able about above absent absorb abstract absurd abuse access accident account accuse achieve acid acoustic acquire across action actor actress actual adapt',
    by: 'word'
  },
  {
    what: 'backup.import.watermarkKey',
    eg: '4f3c9a1be27d8065c3f1a9e4b7d20c6e8a5f13b9d7e2c4a6f08b1d3e5c7a9f2b',
    by: 'char'
  },
  // what this one shows is words, not a made-up key: it is copy
  { what: 'backup.import.watermarkSlices', eg: '', egKey: 'backup.import.watermarkSlicesEg', by: 'word' }
]

/** The units an example is typed in by: its words, or its characters. */
const unitsOf = (i: number, t: (key: string) => string) => {
  const w = WATERMARKS[i]
  const eg = w.egKey ? t(w.egKey) : w.eg
  return w.by === 'word' ? eg.split(' ') : [...eg]
}

/**
 * The prototype's useExampleCycle: each example typed in (word by word, or
 * character by character), held, erased the same way, then the next one.
 * `show` jumps to one, typed out in full.
 */
function useExampleCycle(active: boolean) {
  const t = useAppT()
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(0)
  const [phase, setPhase] = useState<'type' | 'hold' | 'erase'>('type')
  const ex = WATERMARKS[i]
  const units = unitsOf(i, t)
  useEffect(() => {
    if (!active) return
    const timer = setTimeout(
      () => {
        if (phase === 'type') {
          if (shown < units.length) setShown(shown + 1)
          else setPhase('hold')
        } else if (phase === 'hold') setPhase('erase')
        else if (shown > 0) setShown(shown - 1)
        else {
          setI((i + 1) % WATERMARKS.length)
          setPhase('type')
        }
      },
      phase === 'hold'
        ? 2600
        : phase === 'type'
          ? ex.by === 'word'
            ? 170
            : 55
          : shown === 0
            ? 500
            : ex.by === 'word'
              ? 60
              : 18
    )
    return () => clearTimeout(timer)
  }, [active, i, shown, phase, units.length, ex.by])
  const show = (n: number) => {
    setI(n)
    setShown(unitsOf(n, t).length)
    setPhase('hold')
  }
  return { i, what: t(ex.what), typed: units.slice(0, shown).join(ex.by === 'word' ? ' ' : ''), show }
}

/** Which kind the pasted text looks like, to light its icon. */
function kindOf(text: string): Kind | null {
  const t = text.trim()
  if (/^[0-9a-fA-F]{64}$/.test(t) || isWif(t)) return 'key'
  if (slicesFromText(t)) return 'slices'
  const n = t.split(/\s+/).length
  if (looksLike(t)) return n === 12 ? 'w12' : 'w24'
  return null
}

export function ImportWalletSheet({
  open,
  onOpenChange,
  onDone,
  oldCoins
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  onDone: () => void
  /**
   * Settings › Money from an old wallet: nothing is typed. This wallet's own words
   * are looked up on the older wallets' paths, and what's found is swept in.
   * For words that were kept from another wallet, whose coins a restore
   * doesn't reach and a second import can't (Sync knows the words by then).
   */
  oldCoins?: boolean
}) {
  const palette = usePalette()
  const t = useAppT()
  const deps = useRecoveryDeps()
  const { hasStoredIdentity, getMnemonic } = useLocalStorage()
  const { backupRestore, storage, managers, adminOriginator, selectedNetwork, walletBuilt } = useWallet()
  const prefs = usePrefs()
  const still = useReducedMotion()
  const [step, setStep] = useState<Step>('enter')
  const stepRef = useRef<Step>(step)
  stepRef.current = step
  const [text, setText] = useState('')
  const [secret, setSecret] = useState<{ secret: WalletSecret; medium: 'phrase' | 'shares' } | null>(null)
  const [oneDeviceConfirmed, setOneDeviceConfirmed] = useState(false)
  const startingRestore = useRef(false)
  const [shares, setSharesState] = useState<ShareCollection>(emptyShareCollection)
  // the slices so far, also kept where a slice that arrives between renders (a link, a paste of two) reads them
  const sharesRef = useRef<ShareCollection>(shares)
  const setShares = (c: ShareCollection) => {
    sharesRef.current = c
    setSharesState(c)
  }
  const [result, setResult] = useState<RestoreOutcome | null>(null)
  // the history choice: a retry already failed once, and a choice is being carried out
  const [again, setAgain] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // the restored wallet's handle and name, for "<name> is back"
  const [who, setWho] = useState<{ handle: string | null; name: string | null }>({ handle: null, name: null })
  // the confetti, a moment after the done screen is up
  const [burst, setBurst] = useState(false)
  // a sweep being asked about or under way, and how the last one ended
  const [sweep, setSweep] = useState<PendingSweep | null>(null)
  const [swept, setSwept] = useState<SweepEnd | null>(null)
  // each check gets a number: an answer that comes back after the sheet closed,
  // or after another check began, is dropped
  const runId = useRef(0)
  // one confirmation spends one plan once, however often the button is pressed
  const spending = useRef(false)
  // words whose check failed: restoring them anyway is the person's call, never the app's guess
  const [unchecked, setUnchecked] = useState<{ secret: WalletSecret; medium: 'phrase' } | null>(null)
  // the result screen when there was no sweep to tell: nothing found, or the look itself failed
  const [nothing, setNothing] = useState<{ title: string; note: string | null; paths?: boolean }>({
    title: t('backup.import.nothingLeft'),
    note: null
  })
  // what the look and the sweep are doing right now: a row per path, a row per transaction
  const [board, setBoard] = useState<ScanBoard | null>(null)
  const [batches, setBatches] = useState<BatchRow[]>([])
  // whether a wallet is on this phone: then Import only ever sweeps into it
  const [here, setHere] = useState(false)
  // the wallet as it is now, for a sweep that starts right after a restore
  const live = useRef({
    wallet: managers.permissionsManager as SweepWallet | undefined,
    built: walletBuilt,
    adminOriginator,
    selectedNetwork
  })
  live.current = {
    wallet: managers.permissionsManager as SweepWallet | undefined,
    built: walletBuilt,
    adminOriginator,
    selectedNetwork
  }

  useEffect(() => {
    runId.current++
    spending.current = false
    setSweep(null)
    setSwept(null)
    setUnchecked(null)
    setNothing({ title: t('backup.import.nothingLeft'), note: null })
    setBoard(null)
    setBatches([])
    setOneDeviceConfirmed(false)
    if (!open) {
      setText('')
      setSecret(null)
      setShares(emptyShareCollection)
      return
    }
    // unknown counts as a wallet: nothing is replaced on a guess
    hasStoredIdentity().then(setHere, () => setHere(true))
    if (oldCoins) {
      setText('')
      setSecret(null)
      setResult(null)
      setError(null)
      void lookForOldCoins()
      return
    }
    setStep('enter')
    stepRef.current = 'enter'
    setText('')
    setSecret(null)
    setShares(emptyShareCollection)
    setResult(null)
    setError(null)
    setWho({ handle: null, name: null })
  }, [open])

  // a key slice's QR code scanned with the phone's camera (src/restore/sliceLink.ts): the sheet takes the slice once
  // it is open, as the first slice scanned. A wallet here is never replaced, so then the slice is said no to.
  const sliceWaiting = usePendingSlice()
  useEffect(() => {
    if (!open || oldCoins || !sliceWaiting) return
    let alive = true
    void hasStoredIdentity()
      .catch(() => true)
      .then(has => {
        if (!alive) return
        const slice = takePendingSlice()
        if (!slice) return
        // mid-restore or mid-sweep: a slice has no place there, and it is not kept
        if (stepRef.current !== 'enter' && stepRef.current !== 'scan') return
        if (has) {
          setStep('enter')
          setError(t(OWN_BACKUP))
          return
        }
        setError(null)
        addSlices([slice])
      })
    return () => {
      alive = false
    }
  }, [open, sliceWaiting])

  const hint = useMemo(() => looksLike(text), [text])
  const asKey = keyish(text)
  const hexish = /^[0-9a-fA-F]+$/.test(text.trim())
  // a key shows as dots unless asked
  const [reveal, setReveal] = useState(false)
  const detected = useMemo(() => kindOf(text), [text])
  // one cycle drives the watermark and the wireframes; it stops once something's typed
  const example = useExampleCycle(open && step === 'enter' && text === '')

  useEffect(() => {
    if (step !== 'done' && step !== 'preview' && step !== 'swept') return
    const timer = setTimeout(() => setBurst(step === 'done'), 250)
    let alive = true
    void Promise.all([
      storage?.getKeyValue(HANDLE_KV_KEY).catch(() => undefined),
      storage?.getKeyValue(DISPLAY_NAME_KV_KEY).catch(() => undefined)
    ]).then(([handle, name]) => alive && setWho({ handle: handle ? handle.split('@')[0] : null, name: name ?? null }))
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [step, storage])

  /** A kind's icon or wireframe: slices open the scanner; the rest show their example. */
  const tryKind = (k: Kind) => {
    if (k === 'slices') {
      // key slices are a BSV Wallet backup: no use with a wallet here
      if (here) setError(t(OWN_BACKUP))
      else setStep('scan')
      return
    }
    // shown in the watermark only: a made-up example is never put in the field
    // (and what you've typed stays)
    if (!text) example.show(KINDS.findIndex(x => x.id === k))
  }

  const run = async (s: { secret: WalletSecret; medium: 'phrase' | 'shares' }) => {
    setResult(null)
    setBurst(false)
    setStep('restoring')
    const outcome = await restoreWallet(deps, s.secret, { restore: true, medium: s.medium })
    setResult(outcome)
    if (outcome.kind === 'restore-failed') {
      // the wallet did not open: keep the restore asked for, and ask what to do now
      await armHistoryRestore().catch(() => {})
      setStep('history')
      return
    }
    // a retry that worked: nothing is left to ask for
    if (outcome.kind === 'ok') await disarmHistoryRestore().catch(() => {})
    // a wallet back: the timeline finishes, then the done screen
    if (outcome.kind !== 'ok') {
      setStep('enter')
      setError(
        outcome.kind === 'biometric-refused' ? t('backup.import.biometricRefused') : t('backup.import.importFailed')
      )
    }
  }

  // the secret is already stored, so a retry runs again without `begin` (which refuses a phone that has an identity)
  const retry = async () => {
    if (!secret || busy) return
    setAgain(true)
    setStep('restoring')
    void run(secret)
  }

  const skip = async () => {
    if (!secret || busy) return
    setBusy(true)
    try {
      await disarmHistoryRestore().catch(() => {})
      setResult(null)
      setStep('restoring')
      const outcome = await restoreWallet(deps, secret.secret, { restore: false, medium: secret.medium })
      setResult(outcome)
      if (outcome.kind !== 'ok') {
        setStep('history')
        showToast(t('backup.import.openFailed'), { type: 'error' })
      }
    } finally {
      setBusy(false)
    }
  }

  // A restore is for a phone with no wallet. Every new restore needs an explicit
  // one-device acknowledgement, even with no backup or when Sync is unavailable.
  const begin = async (s: { secret: WalletSecret; medium: 'phrase' | 'shares' }) => {
    const id = ++runId.current
    setOneDeviceConfirmed(false)
    setError(null)
    const existing = await hasStoredIdentity().catch(() => true)
    if (id !== runId.current) return
    if (existing) {
      setShares(emptyShareCollection)
      setStep('enter')
      setError(t(OWN_BACKUP))
    } else {
      setSecret(s)
      setStep('one-device')
    }
  }

  const confirmRestore = async () => {
    if (step !== 'one-device' || !oneDeviceConfirmed || !secret || startingRestore.current) return
    startingRestore.current = true
    try {
      await run(secret)
    } finally {
      startingRestore.current = false
    }
  }

  const backFromOneDevice = () => {
    setOneDeviceConfirmed(false)
    if (sweep?.route === 'restore-then-sweep') setStep('preview')
    else {
      setSecret(null)
      setShares(emptyShareCollection)
      setStep('enter')
    }
  }

  /** The core's progress for one look: dropped once another look began or the sheet closed. */
  const scanProgress = (id: number) => ({
    onProgress: (event: SweepProgressEvent) => {
      if (id === runId.current) setBoard(b => (b ? scanStep(b, event) : b))
    }
  })

  const UNRECOGNISED = t('backup.import.unrecognised')

  /** A WIF: another wallet's key. Its coins are swept into the wallet that's here. */
  const checkWif = async (wif: string) => {
    const id = ++runId.current
    const hasWallet = (await hasStoredIdentity().catch(() => false)) && !!live.current.wallet
    if (id !== runId.current) return
    if (routeImport({ input: 'wif', hasWallet }) === 'need-wallet') {
      setError(t('backup.import.needWallet'))
      return
    }
    const woc = wocConfigFor(live.current.selectedNetwork)
    if (!woc) {
      setError(t('backup.import.noNetwork'))
      return
    }
    let network: 'mainnet' | 'testnet'
    try {
      network = parseWif(wif).network
    } catch {
      setError(UNRECOGNISED)
      return
    }
    if (network !== woc.network) {
      setError(t('backup.import.wrongNetwork', { key: NET_NAME[network], wallet: NET_NAME[woc.network] }))
      return
    }
    setBoard(null)
    setStep('checking')
    try {
      const plan = await planWifSweep({ wif, woc })
      if (id !== runId.current) return
      if (plan.inputs.length === 0) {
        setStep('enter')
        setError(plan.skipped.length ? t('backup.import.keyOnlyUnmovable') : t('backup.import.keyNoCoins'))
        return
      }
      setSweep({ source: 'wif', secretText: wif, plan, route: 'sweep' })
      setStep('preview')
    } catch {
      if (id !== runId.current) return
      setStep('enter')
      setError(t('backup.import.keyCheckFailed'))
    }
  }

  /**
   * A phrase: this wallet's own (restore) or an old wallet's (sweep). The core
   * decides; a check that fails is never taken for "nothing found".
   */
  const checkPhrase = async () => {
    const mnemonic = normalizeMnemonic(text)
    const s = classifyImportInput(mnemonic)
    if (!s) {
      setError(isElectrumSeed(mnemonic) ? t(ELECTRUM_SEED) : UNRECOGNISED)
      return
    }
    const id = ++runId.current
    const backupUrl = process.env.EXPO_PUBLIC_BACKUP_URL
    // unknown counts as a wallet: nothing is replaced on a guess
    let hasWallet = true
    setSweep(null)
    setBoard(newScanBoard(SWEEP_PATHS, !!backupUrl))
    setStep('checking')
    try {
      hasWallet = await hasStoredIdentity()
      const chain = live.current.selectedNetwork
      const decision = await decideMnemonicImport({
        mnemonic,
        chain,
        probe: backupUrl ? backupProbe(backupUrl) : undefined,
        // the E2E build restores the public test phrase, whose old-wallet
        // addresses anyone may have paid: it is restored, never scanned
        woc: isE2E ? undefined : wocConfigFor(chain),
        paths: SWEEP_PATHS,
        ...scanProgress(id)
      })
      if (id !== runId.current) return
      const route = routeImport({ input: 'phrase', hasWallet, decision: decision.kind })
      if (route === 'own-backup') {
        setStep('enter')
        setError(t(OWN_BACKUP))
        return
      }
      if (route === 'nothing') {
        setSwept(null)
        setNothing({
          title: t('backup.import.noCoinsFound'),
          note:
            decision.kind === 'empty' && decision.plan?.skipped.length
              ? t('backup.import.wordsOnlyUnmovable')
              : t('backup.import.wordsNoCoins'),
          paths: true
        })
        setStep('swept')
        return
      }
      if (route === 'restore' || decision.kind !== 'sweep') {
        void begin({ secret: s, medium: 'phrase' })
        return
      }
      setSecret({ secret: s, medium: 'phrase' })
      setSweep({
        source: 'phrase',
        secretText: mnemonic,
        plan: decision.plan,
        route: route === 'sweep' ? 'sweep' : 'restore-then-sweep'
      })
      setStep('preview')
    } catch (e) {
      if (id !== runId.current) return
      setStep('enter')
      // with a wallet here there is nothing to restore into: the words can only be tried again
      if (!hasWallet) setUnchecked({ secret: s, medium: 'phrase' })
      // a development build says why (the core's messages carry no secret)
      const why = __DEV__ ? ` [${e instanceof Error ? e.message : String(e)}]` : ''
      setError(t('backup.import.wordsCheckFailed') + why)
    }
  }

  const fromText = () => {
    setError(null)
    setUnchecked(null)
    // key slices, typed or pasted: a BSV Wallet backup, so only for a phone with no wallet
    const slices = slicesFromText(text)
    if (slices) {
      if (here) return void setError(t(OWN_BACKUP))
      return addSlices(slices)
    }
    const kind = inputKind(text, isWif)
    if (kind === 'wif') return void checkWif(text.trim())
    if (kind === 'phrase') return void checkPhrase()
    const s = classifyImportInput(text)
    if (!s) {
      setError(UNRECOGNISED)
      return
    }
    void begin({ secret: s, medium: 'phrase' })
  }

  /** The wallet to sweep into: at once when it's here, or once a restore has built it. */
  const walletReady = async (): Promise<SweepWallet> => {
    const until = Date.now() + WALLET_WAIT_MS
    while (Date.now() < until) {
      const { wallet, built } = live.current
      if (wallet && built) return wallet
      await new Promise(r => setTimeout(r, 250))
    }
    throw new Error('The wallet did not open in time')
  }

  /** Spend the plan the person just confirmed. A plan is used once: a retry builds a new one. */
  const doSweep = async (pending: PendingSweep) => {
    if (spending.current) return
    spending.current = true
    const planned = pending.plan.batchCount
    setBatches(newBatchBoard(planned))
    setStep('sweeping')
    const progress = { onProgress: (event: SweepProgressEvent) => setBatches(b => batchStep(b, event)) }
    let end: SweepEnd = { planned }
    try {
      const wallet = await walletReady()
      const { adminOriginator: originator, selectedNetwork: chain } = live.current
      const woc = wocConfigFor(chain)
      if (!woc) throw new Error('No chain lookups on this network')
      const result =
        pending.source === 'wif'
          ? await sweepWif({
              wallet,
              adminOriginator: originator,
              woc,
              wif: pending.secretText,
              plan: pending.plan,
              ...progress
            })
          : await sweepMnemonic({
              wallet,
              adminOriginator: originator,
              woc,
              mnemonic: pending.secretText,
              plan: pending.plan as MnemonicScanPlan,
              ...progress
            })
      end = { result, planned }
    } catch {
      // told as "nothing moved": the coins are still on the old key
    }
    setSwept(end)
    setStep('swept')
    spending.current = false
  }

  /** Settings › Money from an old wallet: this wallet's own words, on the older wallets' paths. */
  const lookForOldCoins = async () => {
    const id = ++runId.current
    setBoard(newScanBoard(SWEEP_PATHS, false))
    setStep('checking')
    const end = (title: string, note: string | null, paths?: boolean) => {
      if (id !== runId.current) return
      setSwept(null)
      setNothing({ title, note, paths })
      setStep('swept')
    }
    try {
      const woc = wocConfigFor(live.current.selectedNetwork)
      const words = await getMnemonic()
      if (!words) return end(t('backup.import.nowhere'), t('backup.import.oldFromKey'))
      if (!woc) return end(t('backup.import.nowhere'), t('backup.import.oldNoNetwork'))
      const mnemonic = normalizeMnemonic(words)
      const plan = await scanMnemonic({ mnemonic, woc, paths: SWEEP_PATHS, ...scanProgress(id) })
      if (id !== runId.current) return
      if (plan.inputs.length === 0) {
        return end(
          t('backup.import.nothingFound'),
          plan.skipped.length ? t('backup.import.oldOnlyUnmovable') : t('backup.import.oldNoCoins'),
          true
        )
      }
      setSweep({ source: 'phrase', secretText: mnemonic, plan, route: 'sweep' })
      setStep('preview')
    } catch {
      end(t('backup.import.didntFinish'), t('backup.import.lookFailed'))
    }
  }

  const confirmSweep = () => {
    if (!sweep || spending.current || step !== 'preview') return
    // no wallet here: the words become this phone's wallet first, then their old coins move in
    if (sweep.route === 'restore-then-sweep' && secret) {
      void begin(secret)
    } else void doSweep(sweep)
  }

  /** After a sweep that left coins behind: look again and ask again, with a new plan. */
  const retrySweep = async () => {
    if (!sweep) return
    const id = ++runId.current
    const woc = wocConfigFor(live.current.selectedNetwork)
    if (!woc) return
    setBoard(sweep.source === 'wif' ? null : newScanBoard(SWEEP_PATHS, false))
    setStep('checking')
    try {
      const plan =
        sweep.source === 'wif'
          ? await planWifSweep({ wif: sweep.secretText, woc })
          : await scanMnemonic({ mnemonic: sweep.secretText, woc, paths: SWEEP_PATHS, ...scanProgress(id) })
      if (id !== runId.current) return
      if (plan.inputs.length === 0) {
        setSwept(null)
        setNothing({ title: t('backup.import.nothingLeft'), note: null })
        setStep('swept')
        return
      }
      // the wallet is here by now, whichever way the first try went
      setSweep({ ...sweep, plan, route: 'sweep' })
      setStep('preview')
    } catch {
      if (id !== runId.current) return
      setStep('swept')
      showToast(t('backup.import.recheckFailed'), { type: 'error' })
    }
  }

  /**
   * Slices into the collection, one by one: scanned in the app, typed or pasted, or brought by a link. Each may be
   * the link in a slice's QR code or the bare slice printed before links. Enough of them make the key, which goes
   * on to the same one-device step as any restore; fewer leave the scanner open for the next.
   */
  const addSlices = (raws: string[]) => {
    let c = sharesRef.current
    for (const raw of raws) {
      // the bare slice, never the link: a slice scanned both ways is the same slice
      const { collection, event } = collectShare(c, sliceFromText(raw) ?? raw)
      c = collection
      if (event.kind === 'invalid' || event.kind === 'incompatible') {
        setShares(c)
        showToast(event.kind === 'invalid' ? t('backup.import.notSlice') : sliceIssueCopy(event.issue), {
          type: 'error'
        })
        return
      }
      if (event.kind === 'complete') {
        setShares(c)
        try {
          const { secret: s } = secretFromShares(event.shareStrings)
          void begin({ secret: s, medium: 'shares' })
        } catch {
          setStep('enter')
          setShares(emptyShareCollection)
          setError(SLICE_COPY.mixedSet)
        }
        return
      }
    }
    setShares(c)
    if (c.shares.length > 0) setStep('scan')
  }

  // The same scanner reads key slices and a WIF. A WIF leaves the scanner and
  // goes to the sweep preview; the key is not stored. Slices stay on the
  // collector, and a wallet already here still refuses a slice.
  const onScan = (raw: string) => {
    const scanned = raw.trim()
    if (isWif(scanned)) {
      setShares(emptyShareCollection)
      setStep('enter')
      setError(null)
      void checkWif(scanned)
      return
    }
    if (here) {
      showToast(sliceFromText(raw) ? SLICE_COPY.walletHere : t('backup.import.notSlice'), { type: 'error' })
      return
    }
    addSlices([raw])
  }

  if (open && step === 'scan') {
    const scanned = Array.from({ length: shares.shares.length }, (_, i) => i + 1)
    return (
      <QRScanner
        multiScan
        onScan={onScan}
        onClose={() => {
          setShares(emptyShareCollection)
          setStep('enter')
        }}
        hintText={
          here
            ? t('backup.import.scanKeyHere')
            : shares.threshold
              ? t('backup.import.sliceScanned', {
                  n: shares.shares.length,
                  total: shares.threshold,
                  hint: SLICE_COPY.scanHint
                })
              : t('backup.import.scanOne', { hint: SLICE_COPY.scanHint })
        }
        renderBottom={() => (
          <View style={styles.scanPuzzle}>
            <SlicePuzzle scanned={scanned} width={240} caption={false} />
          </View>
        )}
      />
    )
  }

  const history = describeHistory(result)

  const walletName = who.name ?? (who.handle ? `@${who.handle}` : t('backup.import.yourWallet'))
  // a sweep that threw before any result is told as nothing moved
  const told = swept
    ? tellSweep(swept.result ?? { importedSatoshis: 0, feeSatoshis: 0, batches: [], skipped: [] }, swept.planned)
    : null

  return (
    <BottomSheet
      open={open}
      onOpenChange={o => step !== 'restoring' && step !== 'sweeping' && step !== 'history' && onOpenChange(o)}
      title={
        oldCoins
          ? t('backup.import.titleOld')
          : step === 'done'
            ? t('backup.import.titleDone')
            : t('backup.import.title')
      }
      onBack={
        oldCoins
          ? undefined
          : step === 'one-device'
            ? backFromOneDevice
            : step === 'preview'
              ? () => {
                  runId.current++
                  setSweep(null)
                  setSecret(null)
                  setStep('enter')
                }
              : step === 'checking'
                ? () => {
                    runId.current++
                    setStep('enter')
                  }
                : undefined
      }
      fullScreen
    >
      {step === 'enter' && (
        <>
          <View style={styles.head}>
            <Text style={[font(700), styles.h2, { color: palette.foreground }]}>
              {here ? t('backup.import.headHere') : t('backup.import.head')}
            </Text>
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {here ? t('backup.import.introHere') : t('backup.import.intro')}
            </BalancedText>
          </View>
          {/* the kinds, as icons: what you paste lights its own; the one the example shows stands out */}
          <View style={styles.kinds}>
            <Text style={[font(600), styles.xs, { color: palette.mutedForeground }]}>
              {t('backup.import.whatHave')}
            </Text>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t('backup.import.kindOfBackup')}
              style={styles.kindRow}
            >
              {KINDS.map((k, n) => {
                const on = detected === k.id
                const showing = !detected && text === '' && example.i === n
                return (
                  <Pressable
                    key={k.id}
                    onPress={() => tryKind(k.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={t(`backup.import.kind.${k.id}`)}
                  >
                    <Animated.View
                      style={[
                        styles.kind,
                        {
                          backgroundColor: on ? palette.ink : palette.card,
                          boxShadow: on
                            ? `0 0 0 1px ${palette.ink}`
                            : showing
                              ? `0 0 0 1.5px ${palette.foreground}99`
                              : `0 0 0 1px ${palette.border}`
                        },
                        // transition-[color,background-color,box-shadow] duration-500
                        {
                          transitionProperty: ['backgroundColor', 'boxShadow'],
                          transitionDuration: 500,
                          transitionTimingFunction: EASE
                        }
                      ]}
                    >
                      {k.id === 'w12' || k.id === 'w24' ? (
                        <Animated.Text
                          // inside a 44pt circle: it stops at CHROME_SCALE, as a badge does
                          maxFontSizeMultiplier={CHROME_SCALE}
                          style={[
                            font(800),
                            styles.kindText,
                            { color: on ? palette.inkForeground : palette.foreground },
                            { transitionProperty: 'color', transitionDuration: 500, transitionTimingFunction: EASE }
                          ]}
                        >
                          {k.id === 'w12' ? '12' : '24'}
                        </Animated.Text>
                      ) : k.id === 'key' ? (
                        <KeyRound size={18} color={on ? palette.inkForeground : palette.foreground} />
                      ) : (
                        <Puzzle size={18} color={on ? palette.inkForeground : palette.foreground} />
                      )}
                    </Animated.View>
                  </Pressable>
                )
              })}
            </View>
          </View>
          <View>
            {/* the outline is on a wrapper: Android draws no box shadow on a text field */}
            <View
              style={[styles.fieldBox, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}
            >
              <TextInput
                value={text}
                onChangeText={v => {
                  setText(v)
                  setError(null)
                }}
                multiline
                autoCapitalize="none"
                autoCorrect={false}
                spellCheck={false}
                autoComplete="off"
                // no suggestions bar holding the key
                keyboardType={Platform.OS === 'android' ? 'visible-password' : 'default'}
                textContentType="none"
                // while empty, what it takes and an example, typed in and out
                placeholder={t('backup.import.placeholder', { what: example.what, typed: example.typed })}
                placeholderTextColor={palette.mutedForeground}
                accessibilityLabel={t('backup.import.fieldLabel')}
                // a key: its characters drawn as dots over the field (one field
                // throughout: swapping to a masked one mid-typing loses keys)
                style={[font(400), styles.field, { color: asKey && !reveal ? 'transparent' : palette.foreground }]}
              />
              {asKey && !reveal && (
                <View pointerEvents="none" style={styles.dots}>
                  <Text style={[font(700), styles.dotsText, { color: palette.foreground }]} numberOfLines={3}>
                    {'•'.repeat(text.trim().length)}
                  </Text>
                </View>
              )}
              {asKey && (
                <Pressable
                  onPress={() => setReveal(r => !r)}
                  accessibilityRole="button"
                  accessibilityLabel={reveal ? t('backup.import.hideKey') : t('backup.import.showKey')}
                  hitSlop={8}
                  style={styles.eye}
                >
                  {reveal ? (
                    <EyeOff size={18} color={palette.mutedForeground} />
                  ) : (
                    <Eye size={18} color={palette.mutedForeground} />
                  )}
                </Pressable>
              )}
            </View>
            {hint ? (
              <Text style={[font(600), styles.xs, styles.hint, { color: palette.positive }]}>
                {t(hint.key, { n: hint.n })}
              </Text>
            ) : (
              asKey && (
                <Text style={[font(500), styles.xs, styles.hint, { color: palette.mutedForeground }]}>
                  {hexish ? t('backup.import.keepGoingHex') : t('backup.import.keepGoingKey')}
                </Text>
              )
            )}
          </View>
          {text === '' && <FieldLoop i={example.i} still={still} onTry={tryKind} />}
          {error && (
            <View style={[styles.error, { backgroundColor: palette.destructive + '14' }]}>
              <CircleAlert size={16} color={palette.destructive} />
              <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>{error}</Text>
            </View>
          )}
          {unchecked && (
            <Pressable onPress={() => void begin(unchecked)} accessibilityRole="button" style={styles.link}>
              <Text style={[font(600), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {t('backup.import.restoreAnyway')}
              </Text>
            </Pressable>
          )}
          <View style={styles.footer}>
            {/* only once it's something the app can bring back */}
            <GlassButton size="lg" label={t('common.continue')} disabled={!hint} onPress={fromText} />
            {/* the slice scanner also reads a WIF, which sweeps into the wallet that's here */}
            <Pressable
              onPress={() => setStep('scan')}
              accessibilityRole="button"
              style={[styles.plain, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}
            >
              {here ? (
                <KeyRound size={16} color={palette.foreground} />
              ) : (
                <Puzzle size={16} color={palette.foreground} />
              )}
              <Text style={[font(600), styles.body15, { color: palette.foreground }]}>
                {here ? t('backup.import.scanQr') : t('backup.import.scanSlices')}
              </Text>
            </Pressable>
          </View>
        </>
      )}

      {step === 'checking' && board && (
        <>
          <View style={styles.head}>
            {/* on Money from an old wallet the sheet's own title says this already */}
            {!oldCoins && (
              <Text style={[font(700), styles.h2, { color: palette.foreground }]}>{t('backup.import.looking')}</Text>
            )}
            <BalancedText style={[font(400), styles.lead, styles.center, { color: palette.foreground }]}>
              {t('backup.import.checkingOld')}
            </BalancedText>
          </View>
          <ScanList board={board} />
          {scanFound(board).coins > 0 && (
            <Text
              style={[font(600), styles.small, styles.center, { color: palette.positive }]}
              accessibilityLiveRegion="polite"
            >
              {t('backup.import.foundSoFar', { amount: amount(scanFound(board).satoshis) })}
            </Text>
          )}
        </>
      )}

      {step === 'checking' && !board && (
        <View style={styles.restoring}>
          <Spinner size={28} strokeWidth={3} color={palette.foreground} />
          {!oldCoins && (
            <Text style={[font(700), styles.h2, { color: palette.foreground }]}>{t('backup.import.looking')}</Text>
          )}
          <BalancedText style={[font(400), styles.lead, styles.center, { color: palette.foreground }]}>
            {t('backup.import.takesMinute')}
          </BalancedText>
        </View>
      )}

      {step === 'preview' && sweep && (
        <>
          <View style={styles.head}>
            <View style={[styles.emblem, { backgroundColor: palette.secondary }]}>
              <KeyRound size={28} color={palette.foreground} />
            </View>
            <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
              {t('backup.import.found', { amount: amount(sweep.plan.totalSatoshis) })}
            </BalancedText>
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {sweep.route === 'restore-then-sweep'
                ? t('backup.import.previewRestore')
                : sweep.source === 'wif'
                  ? t('backup.import.previewKey', { name: walletName })
                  : oldCoins
                    ? t('backup.import.previewOld', { name: walletName })
                    : t('backup.import.previewWords', { name: walletName })}
            </BalancedText>
          </View>
          <View style={[styles.card, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}>
            {'paths' in sweep.plan &&
              sweep.plan.paths
                .filter(p => p.satoshis > 0)
                .map(p => (
                  <Line key={p.name} label={t('backup.import.from', { name: p.name })} value={amount(p.satoshis)} />
                ))}
            <Line label={t('backup.import.coinsFound')} value={amount(sweep.plan.totalSatoshis)} />
            <Line label={t('backup.import.feeAbout')} value={amount(sweep.plan.estimatedFeeSatoshis)} />
            <Line
              label={t('backup.import.into')}
              value={sweep.route === 'restore-then-sweep' ? t('backup.import.yourPhoneWallet') : walletName}
            />
            <Line label={t('backup.import.youGet')} value={amount(sweep.plan.estimatedImportSatoshis)} strong />
          </View>
          {sweep.plan.skipped.length > 0 && (
            <BalancedText style={[font(400), styles.xs, styles.center, { color: palette.mutedForeground }]}>
              {t(sweep.source === 'wif' ? 'backup.import.staysKey' : 'backup.import.staysWords', {
                count: sweep.plan.skipped.length
              })}
            </BalancedText>
          )}
          {/* another wallet's key, emptied: it must not be paid again */}
          {sweep.route === 'sweep' && !oldCoins && (
            <View style={[styles.error, { backgroundColor: palette.destructive + '14' }]}>
              <CircleAlert size={16} color={palette.destructive} />
              <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>
                {sweep.source === 'wif' ? t('backup.import.spendsKey') : t('backup.import.spendsWords')}
              </Text>
            </View>
          )}
          <View style={styles.footer}>
            <GlassButton size="lg" label={t('backup.import.bringIn')} onPress={confirmSweep} />
          </View>
        </>
      )}

      {step === 'one-device' && secret && (
        <>
          <View style={styles.head}>
            <View style={[styles.emblem, { backgroundColor: palette.warning + '1a' }]}>
              <CircleAlert size={28} color={palette.warning} />
            </View>
            <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
              {t('backup.import.oneDevice')}
            </BalancedText>
            <BalancedText style={[font(400), styles.lead, styles.center, { color: palette.foreground }]}>
              {secret.secret.kind === 'mnemonic' ? t('backup.import.stopPhrase') : t('backup.import.stopWallet')}
            </BalancedText>
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {t('backup.import.multiDevice')}
            </BalancedText>
          </View>
          <View style={styles.footer}>
            <Pressable
              onPress={() => setOneDeviceConfirmed(c => !c)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: oneDeviceConfirmed }}
              testID="restore-one-device-acknowledgement"
              style={[
                styles.acknowledgement,
                { boxShadow: `0 0 0 1px ${palette.border}` },
                oneDeviceConfirmed && { backgroundColor: palette.secondary }
              ]}
            >
              <View
                style={[
                  styles.checkbox,
                  { borderColor: oneDeviceConfirmed ? palette.ink : palette.foreground + '4d' },
                  oneDeviceConfirmed && { backgroundColor: palette.ink }
                ]}
              >
                {oneDeviceConfirmed && <Check size={14} color={palette.inkForeground} strokeWidth={3} />}
              </View>
              <Text style={[font(400), styles.small, styles.flex, { color: palette.foreground }]}>
                {secret.secret.kind === 'mnemonic'
                  ? t('backup.import.promisePhrase')
                  : t('backup.import.promiseWallet')}
              </Text>
            </Pressable>
            <GlassButton
              size="lg"
              label={t('backup.import.restore')}
              disabled={!oneDeviceConfirmed}
              onPress={() => void confirmRestore()}
            />
            <GlassButton size="lg" variant="outline" label={t('common.cancel')} onPress={() => onOpenChange(false)} />
          </View>
        </>
      )}

      {step === 'sweeping' && (
        <View style={styles.restoring}>
          <Text style={[font(700), styles.h2, { color: palette.foreground }]}>{t('backup.import.moving')}</Text>
          <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
            {t('backup.import.keepOpen')}
          </BalancedText>
          <BatchList batches={batches} />
        </View>
      )}

      {step === 'swept' && (
        <>
          <View style={styles.restoring}>
            <View style={styles.doneCopy}>
              <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
                {!told
                  ? nothing.title
                  : told.kind === 'none'
                    ? t('backup.import.didntFinish')
                    : told.kind === 'partial'
                      ? t('backup.import.movedSoFar', { amount: amount(swept?.result?.importedSatoshis ?? 0) })
                      : t('backup.import.onItsWay', { amount: amount(swept?.result?.importedSatoshis ?? 0) })}
              </BalancedText>
              {told && told.kind !== 'none' && (
                <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                  {t('backup.import.sweptNote', { name: walletName, fee: amount(swept?.result?.feeSatoshis ?? 0) })}
                </Text>
              )}
              {!told && nothing.note && (
                <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                  {nothing.note}
                </BalancedText>
              )}
              {/* what was looked at, so "nothing" isn't taken on trust */}
              {!told && nothing.paths && board && <ScanList board={board} />}
              {(told?.notes ?? []).map(n => (
                <BalancedText
                  key={n}
                  style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}
                >
                  {n}
                </BalancedText>
              ))}
            </View>
          </View>
          <View style={styles.footer}>
            <GlassButton
              size="lg"
              label={t('common.done')}
              onPress={() => {
                onOpenChange(false)
                onDone()
              }}
            />
            {told && told.kind !== 'all' && sweep && (
              <GlassButton
                size="lg"
                variant="outline"
                label={t('backup.import.lookAgain')}
                onPress={() => void retrySweep()}
              />
            )}
          </View>
        </>
      )}

      {step === 'restoring' && (
        <View style={styles.restoring}>
          <Text style={[font(700), styles.h2, { color: palette.foreground }]}>{t('backup.import.restoring')}</Text>
          <TransferTimeline
            steps={[
              secret?.medium === 'shares'
                ? t('backup.import.stepSlices')
                : secret?.secret.kind === 'mnemonic'
                  ? t('backup.import.stepWords', { n: secret.secret.mnemonic.trim().split(/\s+/).length })
                  : t('backup.import.stepKey'),
              t('backup.import.stepFinding'),
              t('backup.import.stepHistory'),
              t('backup.import.stepReady')
            ]}
            // what's really done: the wallet is found once its history is looked for
            reached={result ? 4 : backupRestore?.phase === 'checking' || backupRestore?.phase === 'restoring' ? 2 : 1}
            // an old wallet's words, now this wallet's: their coins move in next
            onSettled={() => (sweep?.route === 'restore-then-sweep' ? void doSweep(sweep) : setStep('done'))}
          />
          {backupRestore?.phase === 'restoring' && !!backupRestore.total && (
            <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
              {t('backup.import.historyOf', { n: backupRestore.chunks ?? 0, total: backupRestore.total })}
            </Text>
          )}
        </View>
      )}

      {step === 'history' && (
        <>
          <View style={styles.restoring}>
            <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
              {HISTORY_COPY.failedTitle}
            </BalancedText>
            <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
              {HISTORY_COPY.failedBody}
            </BalancedText>
            {again && (
              <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {HISTORY_COPY.stillFailed}
              </BalancedText>
            )}
          </View>
          <View style={styles.footer}>
            <GlassButton size="lg" label={HISTORY_COPY.retry} disabled={busy} onPress={() => void retry()} />
            <GlassButton
              size="lg"
              variant="outline"
              label={HISTORY_COPY.skip}
              disabled={busy}
              onPress={() => void skip()}
            />
          </View>
        </>
      )}

      {step === 'done' && (
        <>
          <View style={styles.restoring}>
            <View>
              {/* the wallet that's back, ringed in the background colour */}
              <View style={[styles.avatarRing, { boxShadow: `0 0 0 4px ${palette.background}` }]}>
                <Avatar
                  bg={(prefs.avatarBg as AvatarBg) ?? 'mint'}
                  portrait={(prefs.avatarPortrait as Portrait) ?? 'dragon'}
                  uri={prefs.avatarUri}
                  size={96}
                />
              </View>
              {burst && (
                <View pointerEvents="none" style={styles.burst}>
                  <ConfettiBurst />
                </View>
              )}
            </View>
            <View style={styles.doneCopy}>
              <BalancedText style={[font(700), styles.h2, { color: palette.foreground }]}>
                {t('backup.import.isBack', {
                  name: who.name ?? (who.handle ? `@${who.handle}` : t('backup.import.yourWalletCap'))
                })}
              </BalancedText>
              {who.handle && (
                <Text style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                  @{who.handle}
                </Text>
              )}
              <BalancedText style={[font(400), styles.small, styles.center, { color: palette.mutedForeground }]}>
                {history}
              </BalancedText>
            </View>
          </View>
          <View style={styles.footer}>
            <GlassButton
              size="lg"
              label={t('common.done')}
              onPress={() => {
                onOpenChange(false)
                onDone()
              }}
            />
          </View>
        </>
      )}
    </BottomSheet>
  )
}

/**
 * The wallets whose paths are looked at, by the name the scan gives them
 * (DEFAULT_SWEEP_PATHS). A path with no wallet of its own -- the plain BIP-44
 * one, which many wallets share -- falls back to a generic mark.
 */
const WALLET_MARKS: Record<string, number> = {
  'Simply Cash': require('../../assets/wallets/simplycash.png'),
  Centbee: require('../../assets/wallets/centbee.png'),
  RockWallet: require('../../assets/wallets/rock.png'),
  ElectrumSV: require('../../assets/wallets/electrumsv.png')
}

/** Which wallet a row is about, before how that row is going. */
function WalletMark({ name }: { name: string }) {
  const palette = usePalette()
  const source = WALLET_MARKS[name]
  if (!source) {
    return (
      <View style={[styles.walletMark, styles.walletMarkPlain, { backgroundColor: palette.secondary }]}>
        <Wallet size={16} color={palette.mutedForeground} />
      </View>
    )
  }
  // the logos are app icons, drawn to their own edges, so they fill the circle
  return <Image source={source} style={styles.walletMark} contentFit="cover" />
}

/** Where a row stands: waiting, under way, or finished (and how). */
function Mark({ state, failed }: { state: RowState; failed?: boolean }) {
  const palette = usePalette()
  if (state === 'checking') return <Spinner size={16} strokeWidth={2} color={palette.foreground} />
  if (state === 'done')
    return failed ? <X size={16} color={palette.destructive} /> : <Check size={16} color={palette.positive} />
  return <Circle size={16} color={palette.mutedForeground + '66'} />
}

/**
 * The look, path by path: the old wallet a path belongs to, the derivation
 * path (down to the address in check), and what it held.
 */
function ScanList({ board }: { board: ScanBoard }) {
  const palette = usePalette()
  const t = useAppT()
  const muted = { color: palette.mutedForeground }
  return (
    <View
      style={[styles.card, styles.stretch, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}
    >
      {board.backup !== 'none' && (
        <View
          style={styles.row}
          accessible
          accessibilityLabel={t('backup.import.syncBackupState', {
            state: t(`backup.import.state.${board.backup === 'done' ? 'notBackup' : board.backup}`)
          })}
        >
          <Mark state={board.backup} />
          <View style={styles.flex}>
            <Text style={[font(600), styles.small, { color: palette.foreground }]}>
              {t('backup.import.syncBackup')}
            </Text>
          </View>
          <Text style={[font(400), styles.xs, styles.rowValue, muted]}>
            {board.backup === 'done'
              ? t('backup.import.notBackup')
              : board.backup === 'checking'
                ? t('backup.import.checking')
                : ''}
          </Text>
        </View>
      )}
      {board.rows.map(r => {
        const path = r.state === 'checking' && r.chainPath !== undefined ? `${r.chainPath}/${r.index}` : r.path
        const value =
          r.state === 'done'
            ? r.satoshis > 0
              ? amount(r.satoshis)
              : t('backup.import.nothing')
            : r.state === 'checking'
              ? t('backup.import.checking')
              : ''
        return (
          <View
            key={r.name}
            style={styles.row}
            accessible
            accessibilityLabel={t('backup.import.rowState', {
              name: r.name,
              path,
              value: value || t('backup.import.state.waiting')
            })}
          >
            <WalletMark name={r.name} />
            <Mark state={r.state} />
            <View style={styles.flex}>
              <Text
                style={[
                  font(600),
                  styles.small,
                  { color: r.state === 'waiting' ? palette.mutedForeground : palette.foreground }
                ]}
              >
                {r.name}
              </Text>
              <Text style={[styles.path, muted]}>{path}</Text>
              {r.state === 'checking' && r.coins > 0 && (
                <Text style={[font(600), styles.xs, { color: palette.positive }]}>
                  {t('backup.import.foundCoins', { count: r.coins, amount: amount(r.satoshis) })}
                </Text>
              )}
            </View>
            <Text
              style={[
                font(r.state === 'done' && r.satoshis > 0 ? 700 : 400),
                styles.xs,
                styles.rowValue,
                r.state === 'done' && r.satoshis > 0 ? { color: palette.foreground } : muted
              ]}
            >
              {value}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

/** The sweep, transaction by transaction. */
function BatchList({ batches }: { batches: BatchRow[] }) {
  const palette = usePalette()
  const t = useAppT()
  return (
    <View
      style={[styles.card, styles.stretch, { backgroundColor: palette.card, boxShadow: `0 0 0 1px ${palette.border}` }]}
    >
      {batches.map((b, n) => {
        const value =
          b.state === 'checking'
            ? t('backup.import.sweeping')
            : b.end === 'sent'
              ? t('backup.import.sent')
              : b.end === 'failed'
                ? t('backup.import.failed')
                : b.end === 'empty'
                  ? t('backup.import.nothingToMove')
                  : ''
        const label =
          batches.length === 1
            ? t('backup.import.transaction')
            : t('backup.import.transactionOf', { n: n + 1, total: batches.length })
        return (
          <View
            key={n}
            style={styles.row}
            accessible
            accessibilityLabel={t('backup.import.lineLabel', {
              label,
              value: value || t('backup.import.state.waiting')
            })}
          >
            <Mark state={b.state} failed={b.end === 'failed'} />
            <View style={styles.flex}>
              <Text
                style={[
                  font(600),
                  styles.small,
                  { color: b.state === 'waiting' ? palette.mutedForeground : palette.foreground }
                ]}
              >
                {label}
              </Text>
              {b.coins !== undefined && (
                <Text style={[font(400), styles.xs, { color: palette.mutedForeground }]}>
                  {t('backup.import.coinCount', { count: b.coins })}
                </Text>
              )}
            </View>
            <Text style={[font(400), styles.xs, styles.rowValue, { color: palette.mutedForeground }]}>{value}</Text>
          </View>
        )
      })}
    </View>
  )
}

/** One row of the sweep preview: what, and how much. */
function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  const palette = usePalette()
  const t = useAppT()
  // label and figure side by side run out of width at large text: the figure goes under
  const large = useLargeText()
  return (
    <View
      style={[styles.line, large && styles.lineStacked]}
      accessible
      accessibilityLabel={t('backup.import.lineLabel', { label, value })}
    >
      <Text
        style={[
          font(strong ? 700 : 400),
          styles.small,
          styles.lineLabel,
          { color: strong ? palette.foreground : palette.mutedForeground }
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          font(strong ? 700 : 600),
          styles.small,
          styles.lineValue,
          large && styles.lineValueStacked,
          { color: palette.foreground }
        ]}
      >
        {value}
      </Text>
    </View>
  )
}

/** The wireframes' grid, w-64 with gap-1.5. */
const LOOP_W = 256
const cell = (cols: number) => (LOOP_W - 6 * (cols - 1)) / cols

/**
 * Under the empty field (the prototype's FieldLoop): a wireframe of each
 * kind it takes, one after another with the example above. Tapping one
 * shows its example in full (or, for slices, opens the scanner).
 */
function FieldLoop({ i, still, onTry }: { i: number; still: boolean; onTry: (k: Kind) => void }) {
  const palette = usePalette()
  const t = useAppT()
  const k = KINDS[i]
  const bar = { borderRadius: 999, backgroundColor: palette.mutedForeground + '33' }
  const bars = (count: number, cols: number, height: number) => (
    <View style={styles.loopGrid}>
      {Array.from({ length: count }, (_, n) => (
        <Animated.View
          key={n}
          style={[bar, { width: cell(cols), height }, still ? null : enter({ opacity: 0, delay: n * 30 })]}
        />
      ))}
    </View>
  )
  return (
    <View style={styles.loop}>
      <Text style={[font(600), styles.xs, { color: palette.mutedForeground }]}>
        {t('backup.import.tapToTry', { label: t(`backup.import.kind.${k.id}`) })}
      </Text>
      <View style={styles.pills}>
        {KINDS.map((x, n) => (
          <Animated.View
            key={x.id}
            style={[
              styles.pill,
              { width: n === i ? 16 : 6, backgroundColor: n === i ? palette.foreground : palette.foreground + '40' },
              {
                transitionProperty: ['width', 'backgroundColor'],
                transitionDuration: 150,
                transitionTimingFunction: EASE
              }
            ]}
          />
        ))}
      </View>
      {/* animate-in fade-in zoom-in-95 duration-500, again for each kind */}
      <Animated.View key={k.id} style={still ? null : enter({ opacity: 0, scale: 0.95, duration: 500 })}>
        <PressScale
          scale={0.98}
          onPress={() => onTry(k.id)}
          accessibilityRole="button"
          accessibilityLabel={
            k.id === 'slices' ? t('backup.import.scanYourSlices') : t(`backup.import.example.${k.id}`)
          }
          style={styles.loopBox}
        >
          {k.id === 'w12' && bars(12, 3, 16)}
          {k.id === 'w24' && bars(24, 4, 12)}
          {k.id === 'key' && (
            <View style={[styles.loopKey, { boxShadow: `0 0 0 1px ${palette.border}` }]}>
              <KeyRound size={16} color={palette.mutedForeground} />
              <View style={[bar, styles.flex, { height: 12 }]} />
              <View style={styles.loopDots}>
                {[0, 1, 2, 3].map(d => (
                  <View key={d} style={[styles.loopDot, { backgroundColor: palette.mutedForeground + '66' }]} />
                ))}
              </View>
            </View>
          )}
          {k.id === 'slices' && (
            <View style={styles.loopSlices}>
              {[0, 1].map(r => (
                <View key={r} style={[styles.loopSlice, { boxShadow: `0 0 0 1px ${palette.border}` }]}>
                  {[0, 1, 2, 3, 4].map(g => (
                    <View key={g} style={[bar, { width: 32, height: 12 }]} />
                  ))}
                </View>
              ))}
            </View>
          )}
        </PressScale>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  head: { alignItems: 'center', gap: 8, paddingTop: 8 },
  emblem: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  kinds: { alignItems: 'center', gap: 8 },
  kindRow: { flexDirection: 'row', gap: 8 },
  kind: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  kindText: { fontSize: 13, lineHeight: 16 },
  loop: { alignItems: 'center', gap: 12, paddingTop: 8 },
  pills: { flexDirection: 'row', gap: 6 },
  pill: { height: 6, borderRadius: 3 },
  loopBox: { width: LOOP_W, height: 128, borderRadius: radii['2xl'], alignItems: 'center', justifyContent: 'center' },
  loopGrid: { width: LOOP_W, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  loopKey: {
    width: LOOP_W,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: radii['2xl'],
    paddingHorizontal: 12,
    paddingVertical: 12
  },
  loopDots: { flexDirection: 'row', gap: 2 },
  loopDot: { width: 6, height: 6, borderRadius: 3 },
  loopSlices: { width: LOOP_W, gap: 8 },
  loopSlice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: radii['2xl'],
    paddingVertical: 10
  },
  avatarRing: { borderRadius: 999 },
  doneCopy: { alignSelf: 'stretch', alignItems: 'center', gap: 4 },
  h2: { alignSelf: 'stretch', textAlign: 'center', fontSize: 22, lineHeight: 30, letterSpacing: -0.5 },
  small: { fontSize: 14, lineHeight: 22 },
  xs: { fontSize: 12, lineHeight: 16 },
  body15: { fontSize: 15, lineHeight: 20 },
  // what a step explains, read before anything else on it: full contrast, not small print
  lead: { fontSize: 15, lineHeight: 23 },
  center: { textAlign: 'center', alignSelf: 'stretch' },
  fieldBox: { borderRadius: 16 },
  field: { minHeight: 132, padding: 16, fontSize: 15, lineHeight: 22, textAlignVertical: 'top', textAlign: 'center' },
  hint: { paddingTop: 8, textAlign: 'center' },
  // the key's dots, where its characters would be; the eye in the corner
  dots: { ...StyleSheet.absoluteFill, padding: 16, paddingHorizontal: 44, alignItems: 'center' },
  dotsText: { fontSize: 15, lineHeight: 22, letterSpacing: 2, textAlign: 'center' },
  eye: {
    position: 'absolute',
    right: 6,
    bottom: 6,
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center'
  },
  error: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, borderRadius: 16, padding: 14 },
  footer: { marginTop: 'auto', paddingTop: 16, gap: 8, ...column },
  acknowledgement: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderRadius: radii['2xl'], padding: 12 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1
  },
  plain: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 16
  },
  restoring: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, paddingHorizontal: 8 },
  burst: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  scanPuzzle: { paddingTop: 16, alignItems: 'center' },
  link: { alignSelf: 'center', padding: 8 },
  card: { borderRadius: 16, paddingHorizontal: 16, paddingVertical: 8, marginTop: 16 },
  line: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 8 },
  lineLabel: { flexShrink: 1 },
  lineValue: { flexShrink: 1, textAlign: 'right' },
  lineStacked: { flexDirection: 'column', gap: 2 },
  lineValueStacked: { textAlign: 'left' },
  stretch: { alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  // the state or amount at a row's end gives way to the name and wraps
  rowValue: { flexShrink: 1, maxWidth: '40%', textAlign: 'right' },
  // the wallet a path belonged to, ahead of how its look is going
  walletMark: { width: 30, height: 30, borderRadius: 15 },
  walletMarkPlain: { alignItems: 'center', justifyContent: 'center' },
  path: { fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace', fontSize: 12, lineHeight: 16 }
})
