import type { WalletInterface } from '@bsv/sdk'
export async function connectForPayment(
  wallet: Pick<WalletInterface, 'waitForAuthentication' | 'getNetwork'>,
  timeout = 45000
) {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      (async () => {
        await wallet.waitForAuthentication({})
        const { network } = await wallet.getNetwork({})
        if (network !== 'mainnet' && network !== 'testnet') throw Error('Unknown network')
        return network
      })(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(Error('Unlock your wallet and retry.')), timeout)
      })
    ])
  } finally {
    clearTimeout(timer)
  }
}
export function walletLink(scheme: string | undefined, href: string) {
  if (
    !scheme ||
    !/[a-z]/i.test(scheme) ||
    !/^([a-z][a-z0-9+.-]{1,39}):\/\/pay$/i.test(scheme) ||
    /^(https?|javascript|data|blob|file|intent|vbscript):/i.test(scheme)
  )
    return
  const url = new URL(href)
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/pay.html' || !url.hash) return
  return scheme + '?url=' + encodeURIComponent(url.href)
}
