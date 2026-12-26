// Setting up the Post-quantum Vault, a step at a time:
//   before: what setup replaces and what losing the keys means, agreed to
//   keys:   each key is read once (nothing is written), two to five of them
//   write:  each key is tapped again and written; one gate before every tap, so the phone never asks for a key
//           the person has not picked up yet
// The secret lives in native memory for the length of `setupVaultPqc` only. Leaving the screen rejects the gate that
// is open (or the next step, when a key is being written), which ends the call, and the toolbox wipes the secret.
// There is no resume.
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  VAULT_PQC_MAX_KEYS,
  VAULT_PQC_MIN_KEYS,
  VaultError,
  previewVaultPqcKey,
  setupVaultPqc,
  type VaultPqcDepositWallet,
  type VaultPqcSetupKey
} from '@bsv/expo-wallet-toolbox'
import { vaultErrorCopy } from '@bsv/expo-wallet-toolbox/ui'
import { appT } from '../i18n'
import { pqcKeyLabel } from './pqcVault'

export type PqcSetupStep =
  | { kind: 'before' }
  | { kind: 'keys' }
  | { kind: 'checking' }
  /** `waiting`: the phone is asking for the key now; otherwise the person has yet to say they are ready */
  | { kind: 'write'; number: number; total: number; names: string; waiting: boolean }
  | { kind: 'saving' }

export function usePqcSetup(opts: {
  wallet: VaultPqcDepositWallet | undefined
  admin: string
  /** this key's second slot is in use: may setup erase it? */
  confirmSlot(): Promise<boolean>
  /** an earlier vault may hold money: true only when the person gives it up */
  confirmRisk(): Promise<boolean>
  onDone: () => void
}) {
  const [step, setStep] = useState<PqcSetupStep>({ kind: 'before' })
  const [keys, setKeys] = useState<VaultPqcSetupKey[]>([])
  const [reading, setReading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const running = useRef(false)
  const live = useRef(true)
  const gate = useRef<{ go: () => void; stop: () => void } | null>(null)
  const latest = useRef(opts)
  latest.current = opts

  const stop = useCallback(() => {
    gate.current?.stop()
    gate.current = null
  }, [])
  useEffect(() => {
    live.current = true
    return () => {
      live.current = false
      stop()
    }
  }, [stop])

  const say = (e: unknown) => {
    const code = e instanceof VaultError ? e.code : undefined
    if (code === 'user-cancelled') return
    setError(code === 'key-already-enrolled' ? appT('vaultPqc.setup.inUse') : vaultErrorCopy(code))
  }

  const readKey = useCallback(async () => {
    if (running.current || keys.length >= VAULT_PQC_MAX_KEYS) return
    running.current = true
    setReading(true)
    setError(null)
    try {
      const { serial, slots, registered } = await previewVaultPqcKey()
      if (!live.current) return
      if (registered) return setError(appT('vaultPqc.setup.inUse'))
      if (keys.some(k => k.serial === serial)) return setError(appT('vaultPqc.setup.alreadyListed'))
      // slot 1 holds Yubico's own code on a new key, which the first step covers; slot 2 is only in use on purpose
      const overwriteSlot2 = slots.slot2.configured
      if (overwriteSlot2 && !(await latest.current.confirmSlot())) return
      if (!live.current) return
      setKeys(list => [
        ...list,
        { serial, nickname: appT('vaultPqc.setup.keyName', { number: list.length + 1 }), overwriteSlot2 }
      ])
    } catch (e) {
      if (live.current) say(e)
    } finally {
      running.current = false
      if (live.current) setReading(false)
    }
  }, [keys])

  const removeKey = useCallback((serial: string) => {
    if (running.current) return
    setError(null)
    setKeys(list =>
      list
        .filter(k => k.serial !== serial)
        .map((k, i) => ({ ...k, nickname: appT('vaultPqc.setup.keyName', { number: i + 1 }) }))
    )
  }, [])

  const write = useCallback(async () => {
    const { wallet, admin } = latest.current
    if (!wallet || running.current || keys.length < VAULT_PQC_MIN_KEYS) return
    running.current = true
    setError(null)
    const attempt = (acknowledgeFundsLoss: boolean) => {
      setStep({ kind: 'checking' })
      return setupVaultPqc(
        // the wallet types its originator as required; every call here passes it
        wallet as unknown as Parameters<typeof setupVaultPqc>[0],
        admin,
        keys,
        async event => {
          if (!live.current) throw new VaultError('user-cancelled')
          if (event.type === 'tap') {
            const names = keys
              .filter(k => event.pending.includes(k.serial))
              .map(pqcKeyLabel)
              .join(', ')
            const shown = { kind: 'write' as const, number: event.written + 1, total: event.total, names }
            setStep({ ...shown, waiting: false })
            await new Promise<void>((resolve, reject) => {
              gate.current = { go: resolve, stop: () => reject(new VaultError('user-cancelled')) }
            })
            gate.current = null
            setError(null)
            setStep({ ...shown, waiting: true })
          } else if (event.type === 'tap-failed') {
            say(event.error)
            // back to the gate for the same key: "I'm ready" tries it again
            return true
          } else if (event.type === 'saving') setStep({ kind: 'saving' })
          return undefined
        },
        acknowledgeFundsLoss ? { acknowledgeFundsLoss: true } : undefined
      )
    }
    try {
      try {
        await attempt(false)
      } catch (e) {
        if (!(e instanceof VaultError) || e.code !== 'pqc-funds-at-risk') throw e
        if (!live.current || !(await latest.current.confirmRisk())) throw new VaultError('user-cancelled')
        await attempt(true)
      }
      if (live.current) latest.current.onDone()
    } catch (e) {
      if (!live.current) return
      say(e)
      setStep({ kind: 'keys' })
    } finally {
      gate.current = null
      running.current = false
    }
  }, [keys])

  return {
    step,
    keys,
    reading,
    error,
    canRead: keys.length < VAULT_PQC_MAX_KEYS,
    canWrite: keys.length >= VAULT_PQC_MIN_KEYS && !reading,
    accept: () => setStep({ kind: 'keys' }),
    readKey,
    removeKey,
    write,
    /** the person has the key in hand */
    ready: () => gate.current?.go()
  }
}
