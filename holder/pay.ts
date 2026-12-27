import { WalletClient } from '@bsv/sdk'
import { authorizePurchase, inspectInvoice } from './customer'
const wallet = new WalletClient('auto', location.hostname)
const key = location.hash.slice(1)
const $ = (id: string) => document.getElementById(id)!
const button = $('proceed') as HTMLButtonElement
const status = (text: string) => {
  $('status').textContent = text
}
function action(label: string, fn: () => Promise<void>) {
  button.hidden = false
  button.textContent = label
  button.onclick = async () => {
    button.disabled = true
    try {
      await fn()
    } catch {
      status('Check your wallet and this invoice with the cashier. Do not start a second payment.')
    } finally {
      button.disabled = false
    }
  }
}
async function send(frame?: string) {
  const res = await fetch('/api/v1/present', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key, frame }),
    redirect: 'error',
    signal: AbortSignal.timeout(12000)
  })
  if (!res.ok) throw Error('Check invoice.')
  return res.json()
}
async function start() {
  if (!key) {
    $('name').textContent = 'Check your BSV wallet'
    status('Check your wallet connection and network. No payment or signature is requested.')
    action('Check wallet', async () => {
      try {
        const { network } = await wallet.getNetwork({})
        status(
          'Connected to ' +
            network +
            '. Checkout requires BRC-100 deferred signing and noSend. Your wallet will ask before payment.'
        )
      } catch {
        status('Open this page inside a BRC-100 wallet and unlock it. You can also ask for a two-way QR.')
      }
    })
    return
  }
  if (!/^[a-f0-9]{64}$/.test(key)) throw Error()
  const r = await send()
  const s = await inspectInvoice(r.code)
  $('name').textContent = s.merchantName || 'BSV payment'
  $('amount').textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: r.currency }).format(
    r.amount / 100
  )
  $('network').textContent = s.network === 'main' ? 'Mainnet' : 'Testnet'
  $('detail').textContent = (s.amount / 1e8).toFixed(8) + ' BSV · ' + s.identityKey.slice(-10)
  const store = 'mt.response.' + key
  function submitted() {
    button.hidden = true
    status('Response sent. Wait for the cashier to confirm payment. Do not pay again.')
    sessionStorage.removeItem(store)
  }
  async function retry() {
    const frame = sessionStorage.getItem(store)
    if (!frame) throw Error()
    action('Retry the same response', retry)
    status('Sending your response…')
    if ((await send(frame)).received) submitted()
  }
  if (r.submitted) return submitted()
  if (sessionStorage.getItem(store)) {
    status('You already signed this invoice. Retry only the saved response.')
    return action('Retry the same response', retry)
  }
  const scheme = document.querySelector<HTMLMetaElement>('meta[name="mt-wallet-link"]')?.content
  if (scheme && /^[a-z][a-z0-9+.-]{1,39}:\/\/pay$/i.test(scheme) && !/^https?:/i.test(scheme)) {
    const open = document.createElement('a')
    open.textContent = 'Open in wallet'
    open.href = scheme + '?url=' + encodeURIComponent(location.href)
    button.after(open)
  }
  status('Compare the shop and both amounts with the till. Your wallet may charge a network fee.')
  action('Check wallet', async () => {
    const { network } = await wallet.getNetwork({})
    if (network !== (s.network === 'test' ? 'testnet' : 'mainnet'))
      return status('Use a wallet on the same network as the till.')
    status('Review the amount and fee in your wallet before approving.')
    action('Approve ' + s.amount + ' sat in wallet', async () => {
      const fresh = await send()
      if (fresh.submitted) return submitted()
      if (fresh.code !== r.code || Date.now() + 10000 >= r.expires || sessionStorage.getItem(store)) throw Error()
      await authorizePurchase(wallet, r.code, frame => sessionStorage.setItem(store, frame))
      await retry()
    })
  })
}
void start().catch(() => status('This link is unavailable or has expired. Ask the cashier to check your payment.'))
