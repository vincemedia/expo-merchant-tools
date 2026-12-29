import { showGuide } from './walletGuide'
import QRCode from 'qrcode'
import { connectForPayment, providerVersion, walletLink } from './handoff'
import { WalletClient } from '@bsv/sdk'
import { authorizePurchase, inspectInvoice } from './customer'
const wallet = new WalletClient('auto', location.hostname)
const key = location.hash.slice(1)
const hosted = key.includes('.')
let invoice: string | undefined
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
  const res = await fetch(hosted ? '/api/v1/checkout' : '/api/v1/present', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ key, frame, invoice }),
    redirect: 'error',
    signal: AbortSignal.timeout(hosted ? 28000 : 12000)
  })
  if (!res.ok) throw Error('Check invoice.')
  return res.json()
}
let checks = 0
let finished = false
let poll: ReturnType<typeof setTimeout> | undefined
async function showResult(r: Awaited<ReturnType<typeof send>>) {
  if (finished) return true
  if (!hosted || !(r.submitted || r.status === 'expired' || r.status === 'cancelled')) return false
  clearTimeout(poll)
  button.hidden = true
  $('handoff')?.remove()
  const paid = r.status === 'accepted'
  if (paid || !r.submitted) {
    finished = true
    $('name').textContent = paid ? 'Payment verified' : r.status === 'expired' ? 'Quote expired' : 'Checkout cancelled'
    status(paid ? 'The shop has received your payment.' : 'Return to the shop to check this order before trying again.')
    if (r.returnUrl) action('Return to shop', async () => location.assign(r.returnUrl))
  } else {
    status('Payment submitted. Waiting for verification. Do not pay again.')
    const update = async () => {
      await showResult(await send())
    }
    action('Check payment', update)
    if (++checks <= 12)
      poll = setTimeout(
        () => void update().catch(() => status('Check the original payment again. Do not pay twice.')),
        5000
      )
  }
  return true
}
async function start() {
  if (!key) {
    const requested = new URLSearchParams(location.search).get('network')
    const expected = requested === 'mainnet' || requested === 'testnet' ? requested : null
    showGuide(expected)
    $('name').textContent = 'Check your BSV wallet'
    status('Check your BRC-100 wallet connection and network. No payment or signature is requested.')
    action('Check wallet', async () => {
      try {
        const network = await connectForPayment(wallet)
        const version = await providerVersion(wallet)
        status(
          expected && network !== expected
            ? 'This till uses ' + expected + '. Your wallet is on ' + network + '. Switch networks and check again.'
            : 'Connected to ' +
                network +
                (version ? ' · Wallet provider ' + version : '') +
                '. To pay, scan the payment QR at the till.'
        )
      } catch {
        status('Unlock your BRC-100 wallet and open this page in its browser, then try again.')
      }
    })
    return
  }
  if (!hosted && !/^[a-f0-9]{64}$/.test(key)) throw Error()
  const r = await send()
  invoice = r.invoice
  $('help').textContent = 'Use your own BRC-100 wallet. Keep this link private and never share your recovery words.'

  $('amount').textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: r.currency }).format(
    r.amount / 100
  )
  if (await showResult(r)) return
  const s = await inspectInvoice(r.code)
  $('name').textContent = s.merchantName || 'BSV payment'
  $('network').textContent = s.network === 'main' ? 'Mainnet' : 'Testnet'
  $('detail').textContent = (s.amount / 1e8).toFixed(8) + ' BSV · ' + s.identityKey.slice(-10)
  const guide = document.createElement('a')
  guide.href = '/pay.html?network=' + (s.network === 'main' ? 'mainnet' : 'testnet')
  guide.target = '_blank'
  guide.rel = 'noopener noreferrer'
  guide.textContent = 'Wallet help'
  $('help').append(' ', guide)
  const store = 'mt.response.' + key + (invoice || '')
  function submitted() {
    button.hidden = true
    $('handoff')?.remove()
    status('Response sent. Wait for the cashier to confirm payment. Do not pay again.')
    sessionStorage.removeItem(store)
  }
  async function retry() {
    const frame = sessionStorage.getItem(store)
    if (!frame) throw Error()
    action('Retry the same response', retry)
    status('Sending your response…')
    const result = await send(frame)
    if (await showResult(result)) {
      sessionStorage.removeItem(store)
      return
    }
    if (result.received) submitted()
  }
  if (r.submitted) return submitted()
  if (sessionStorage.getItem(store)) {
    status('You already signed this invoice. Retry only the saved response.')
    return action('Retry the same response', retry)
  }
  const handoff = $('handoff')
  handoff.hidden = false
  const alternate = $('other') as HTMLButtonElement
  const link = walletLink(
    document.querySelector<HTMLMetaElement>('meta[name="mt-wallet-link"]')?.content,
    location.href
  )
  if (link) {
    const open = document.createElement('a')
    open.textContent = 'Open in wallet'
    open.href = link
    handoff.prepend(open)
  }
  async function toggleLink() {
    const panel = $('phone')
    if (!panel.hidden) {
      alternate.textContent = 'Scan or copy this payment link'
      panel.hidden = true
      alternate.setAttribute('aria-expanded', 'false')
      clearTimeout(poll)
      button.hidden = false
      return
    }
    alternate.textContent = 'Use the wallet on this device'
    panel.hidden = false
    alternate.setAttribute('aria-expanded', 'true')
    button.hidden = true
    const copy = $('copy-link')
    copy.textContent = 'Copy private link'
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(location.href)
        copy.textContent = 'Copied · keep this link private'
      } catch {
        copy.textContent = 'Copy this page’s address into your wallet'
      }
    }
    const watch = async () => {
      if (panel.hidden || !handoff.isConnected || finished) return
      try {
        const result = await send()
        if (await showResult(result)) return
        if (result.submitted) return submitted()
        if (result.code !== r.code || Date.now() >= r.expires) throw Error()
        if (!panel.hidden) poll = setTimeout(() => void watch(), 4000)
      } catch {
        status('Check the original order in your wallet before retrying.')
      }
    }
    if (hosted) poll = setTimeout(() => void watch(), 4000)
    try {
      await QRCode.toCanvas($('phone-qr') as HTMLCanvasElement, location.href, {
        width: 480,
        margin: 4,
        errorCorrectionLevel: 'M'
      })
    } catch {
      $('phone-qr').hidden = true
    }
  }
  alternate.onclick = toggleLink
  status(
    hosted
      ? 'Check the shop and total. Your wallet may charge a network fee.'
      : 'Compare the shop and both amounts with the till. Your wallet may charge a network fee.'
  )
  action('Connect wallet', async () => {
    let network
    status('Unlock your BSV wallet to continue. No payment is requested yet.')
    alternate.disabled = true
    try {
      network = await connectForPayment(wallet)
    } catch {
      status('Unlock your wallet and try again, or open this same payment link in your wallet browser.')
      await toggleLink()
      alternate.focus()
      return
    } finally {
      alternate.disabled = false
    }
    if (network !== (s.network === 'test' ? 'testnet' : 'mainnet'))
      return status('Use a wallet on the same network as the till.')
    status('Review the amount and fee in your wallet before approving.')
    action('Approve ' + s.amount + ' sat in wallet', async () => {
      handoff.hidden = true
      const fresh = await send()
      if (await showResult(fresh)) return
      if (fresh.submitted) return submitted()
      if (fresh.code !== r.code || Date.now() + 10000 >= r.expires || sessionStorage.getItem(store)) throw Error()
      await authorizePurchase(wallet, r.code, frame => sessionStorage.setItem(store, frame))
      await retry()
    })
  })
}
void start().catch(() => status('This link is unavailable or has expired. Ask the cashier to check your payment.'))
