// The Post-quantum vault on a phone that holds both kinds: one wallet sets up one vault, but an earlier version let it
// have two, and money in either must stay in reach. With only this one, Vault itself shows it.
import React from 'react'
import { Redirect } from 'expo-router'
import { useVaultEnrolled } from '../../src/vault/useVaultEnrolled'
import { PqcOverview } from '../../src/vaultPqc/PqcOverview'
import { usePqcVault } from '../../src/vaultPqc/usePqcVault'

export default function PqcVaultPage() {
  const vault = usePqcVault()
  const { enrolled } = useVaultEnrolled()
  if (vault.stored === null || enrolled === null) return null
  if (!enrolled || !vault.holds) return <Redirect href="/vault" />
  return <PqcOverview vault={vault} />
}
