// What every Vault call that reads the chain or writes a proof needs from the app: the chain lookup (with the
// app's WhatsOnChain key header) and the wallet authority that makes a key proof durable.
import { wocChainLookup, type HmacCapableWallet, type VaultChainLookup } from '@bsv/expo-wallet-toolbox'

/** The header WhatsOnChain reads a key from. */
export const WOC_KEY_HEADER = 'woc-api-key'

/** `requestInit` for the toolbox's lookup: the key header as a plain object, or undefined when there is no key. */
export function wocRequestInit(key: string | null | undefined): RequestInit | undefined {
  const trimmed = key?.trim()
  return trimmed ? { headers: { [WOC_KEY_HEADER]: trimmed } } : undefined
}

type Chain = Parameters<typeof wocChainLookup>[0]

/** The one chain lookup the Vault screens use. Vault is mainnet only, so it reads the mainnet key. */
export function vaultChainLookup(
  network: Chain,
  key: string | undefined = process.env.EXPO_PUBLIC_WOC_API_KEY
): VaultChainLookup {
  return wocChainLookup(network, wocRequestInit(key))
}

/** `{ wallet, adminOriginator }`: pass it as `authority` to adoptVaultKey so a proof lasts past a restart. */
export function vaultAuthority(permissionsManager: unknown, adminOriginator: string) {
  return { wallet: permissionsManager as HmacCapableWallet, adminOriginator }
}
