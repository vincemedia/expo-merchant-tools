// One registry resolver and one legacy paymail client per network. The send
// hook and the domain check share them, so a domain is classified once.
import { useMemo } from 'react'
import { getHandleRegistryConfig, useWallet } from '@bsv/expo-wallet-toolbox'
import { createRegistryResolver, type RegistryResolver } from '@bsv/expo-wallet-toolbox/core/identity/handleRegistry/resolver'
import { createLegacyPaymailClient, type LegacyPaymailClient } from '@bsv/expo-wallet-toolbox/core/pay/paymail/client'
import { ownDomains } from '../contacts/handles'

export function usePaymailTools(): { resolver: RegistryResolver; client: LegacyPaymailClient; own: string[] } {
  const { selectedNetwork } = useWallet()
  const registry = getHandleRegistryConfig(selectedNetwork)
  const domain = registry?.domain
  const url = registry?.url
  return useMemo(() => {
    const resolver = createRegistryResolver(domain && url ? { pinned: { domain, url } } : {})
    const client = createLegacyPaymailClient({ resolver })
    return { resolver, client, own: ownDomains(domain) }
  }, [domain, url])
}
