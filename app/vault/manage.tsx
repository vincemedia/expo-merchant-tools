// Restoring a vault now lives in app/vault/restore.tsx: a scan, a restore with a key, and a choice between
// several vaults. The core's own Vault screen is no longer mounted: its restore button ignored a scan that could
// not finish, and said "none found" for several vaults. This path stays so old links lead to the new screen.
// It never checks eligibility: restoring and taking money out must stay possible (R1).
import { Redirect } from 'expo-router'
import { HomeRedirect } from '../../src/nav/home'
import { isVaultEnabled } from '@bsv/expo-wallet-toolbox'

export default function VaultManage() {
  if (!isVaultEnabled()) return <HomeRedirect />
  return <Redirect href="/vault/restore" />
}
