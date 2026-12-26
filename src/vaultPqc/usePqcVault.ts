// This phone's Post-quantum Vault, read again each time the screen comes back and after each move.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useWallet, vaultPqcStoreReader, type VaultPqcDepositWallet } from '@bsv/expo-wallet-toolbox'
import { pqcAccess, readPqcBalance, readPqcStored, type PqcStored } from './pqcVault'

export function usePqcVault() {
  const { managers, adminOriginator, selectedNetwork, activeProfile, txStatusVersion } = useWallet()
  const wallet = managers?.permissionsManager as unknown as VaultPqcDepositWallet | undefined
  /** null while it isn't known yet */
  const [stored, setStored] = useState<PqcStored | null>(null)
  const [balance, setBalance] = useState<number | null>(null)
  const [round, setRound] = useState(0)
  const reload = useCallback(() => setRound(n => n + 1), [])
  // the balance belongs to the wallet it was read from
  const readFrom = useRef<unknown>(null)

  useFocusEffect(
    useCallback(() => {
      let live = true
      void readPqcStored().then(s => live && setStored(s))
      return () => {
        live = false
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [round, wallet, selectedNetwork, activeProfile])
  )
  useEffect(() => vaultPqcStoreReader.onScopeChange(reload), [reload])

  const holds = stored?.kind === 'ready' || stored?.kind === 'damaged'
  useEffect(() => {
    if (readFrom.current !== wallet) {
      readFrom.current = wallet
      setBalance(null)
    }
    if (!wallet || !holds) return
    let live = true
    readPqcBalance(wallet, adminOriginator)
      .then(b => live && setBalance(b))
      // the last figure stays up; with none, the screen says it doesn't know
      .catch(e => console.warn('[vault-pqc] balance not read:', (e as Error)?.message))
    return () => {
      live = false
    }
  }, [wallet, adminOriginator, holds, round, txStatusVersion])

  return {
    wallet,
    admin: adminOriginator,
    chain: selectedNetwork,
    stored,
    balance,
    reload,
    ...pqcAccess(selectedNetwork, activeProfile, stored?.kind ?? null)
  }
}
