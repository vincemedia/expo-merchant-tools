// Whether this phone holds the standard vault (the core's, YubiKey with a PIN). null until it is known.
import { useCallback, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { useVault } from '@bsv/expo-wallet-toolbox'
import { vaultStore } from '@bsv/expo-wallet-toolbox/core/services/vault/vaultStore'

export function useVaultEnrolled() {
  const { hasVaultMeta } = useVault()
  // read again on coming back from set-up: the core's context re-reads on a
  // ceremony phase, and enrolment's last write can land after its last phase
  const [enrolled, setEnrolled] = useState<boolean | null>(null)
  // a scan that finds a vault brings its record back: read again whether this phone has one
  const [round, setRound] = useState(0)
  useFocusEffect(
    useCallback(() => {
      let live = true
      vaultStore
        .isEnrolled()
        .then(e => live && setEnrolled(e))
        .catch(() => live && setEnrolled(false))
      return () => {
        live = false
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hasVaultMeta, round])
  )
  const recheck = useCallback(() => setRound(n => n + 1), [])
  return { enrolled, recheck }
}
