// Whether Vault is offered here: where this build has it (isVaultEnabled) and
// only on mainnet. On testnet and teratestnet its way in (Home's Vault button,
// Profile's Vault row, Settings' Vault button switch) is hidden.
import { isVaultEnabled, useWallet } from '@bsv/expo-wallet-toolbox'

export function useVaultAvailable(): boolean {
  const { selectedNetwork } = useWallet()
  return isVaultEnabled() && selectedNetwork === 'main'
}
