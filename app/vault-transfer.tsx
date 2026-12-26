// The core's own vault transfer screen is no longer mounted: moving money in and out is the Move money sheet on
// Vault (app/vault/index.tsx, src/vault/VaultMoveSheet.tsx), which knows which keys are checked on this phone and
// warns before a partial withdrawal leaves unchecked keys out. This path stays so old links lead to Vault.
import { Redirect } from 'expo-router'
import { HomeRedirect } from '../src/nav/home'
import { isVaultEnabled } from '@bsv/expo-wallet-toolbox'

export default function VaultTransfer() {
  if (!isVaultEnabled()) return <HomeRedirect />
  return <Redirect href="/vault" />
}
