import { paymentLanguage } from '../src/pos/paymentLanguage'
import { finishName, loyaltyColors } from '../src/pos/rewards/finish'
import { showGuide } from './walletGuide'
import QRCode from 'qrcode'
import { connectForPayment, providerVersion, walletLink } from './handoff'
import { WalletClient } from '@bsv/sdk'
import { authorizePurchase, inspectInvoice } from './customer'
const copy = paymentLanguage(navigator.language)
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
let clock: ReturnType<typeof setInterval> | undefined
function displayReceipt(r: {
  amount: number
  currency: string
  receipt: { network: string; merchant: string; reference: string; txid: string; at: number; sats: number }
}) {
  const x = r.receipt
  if (!/^[a-f0-9]{64}$/.test(x.txid)) return
  const network = x.network === 'main' ? 'Mainnet' : 'Testnet'
  $('network').textContent = network
  const when = new Date(x.at)
  $('detail').textContent = x.merchant + ' · ' + x.sats.toLocaleString() + ' sat · ' + when.toLocaleString()
  const receipt = $('receipt')
  receipt.hidden = false
  const reference = document.createElement('p')
  reference.textContent = copy.reference + ' ' + x.reference
  const tx = document.createElement('a')
  tx.href = 'https://' + (network === 'Testnet' ? 'test.' : '') + 'whatsonchain.com/tx/' + x.txid
  tx.rel = 'noopener noreferrer'
  tx.target = '_blank'
  tx.textContent = copy.transaction
  const download = document.createElement('button')
  download.className = 'secondary'
  download.textContent = copy.receipt
  download.onclick = () => {
    const body = [
      copy.title,
      x.merchant,
      when.toISOString(),
      reference.textContent,
      r.currency + ' ' + (r.amount / 100).toFixed(2),
      x.sats + ' sat',
      network,
      x.txid
    ].join('\n')
    const a = document.createElement('a')
    a.download = 'receipt-' + x.txid.slice(0, 12) + '.txt'
    a.href = URL.createObjectURL(new Blob([body], { type: 'text/plain;charset=utf-8' }))
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  receipt.replaceChildren(reference, tx, download)
}
let checks = 0
let finished = false
let poll: ReturnType<typeof setTimeout> | undefined
async function showResult(r: Awaited<ReturnType<typeof send>>) {
  if (finished) return true
  if (!(r.submitted || r.status === 'expired' || r.status === 'cancelled')) return false
  clearInterval(clock)
  $('clock').hidden = true
  clearTimeout(poll)
  button.hidden = true
  $('handoff')?.remove()
  const paid = r.status === 'accepted'
  if (paid || !r.submitted) {
    finished = true
    window.ononline = null
    document.onvisibilitychange = null
    $('name').textContent = paid ? copy.verified : r.status === 'expired' ? copy.expired : copy.cancelled
    status(paid ? copy.received : copy.checkShop)
    if (paid && r.receipt) {
      displayReceipt(r)
      // Only a tab that opened the private request can return to it. Never
      // expose its key or memo through a forwarded instalment receipt.
      if (hosted)
        void remainingBalance(r.currency).catch(() => {
          status('Payment verified. Reopen the original request to check the balance.')
        })
    }
    if (r.returnUrl) action(copy.back, async () => location.assign(r.returnUrl))
  } else {
    status(copy.submitted)
    const update = async () => {
      if (finished) return
      clearTimeout(poll)
      await showResult(await send())
    }
    const resume = () => {
      if (finished || document.visibilityState === 'hidden') return
      checks = 0
      void update().catch(() => status(copy.retry))
    }
    window.ononline = resume
    document.onvisibilitychange = resume
    action(copy.check, update)
    if (++checks <= 12) poll = setTimeout(() => void update().catch(() => status(copy.retry)), 5000)
  }
  return true
}
async function resolveBill(key: string, attempt: string, amount?: number, expectedPaid?: number) {
  const res = await fetch('/api/v1/request', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    redirect: 'error',
    cache: 'no-store',
    body: JSON.stringify({ key, amount, attempt, expectedPaid })
  })
  if (!res.ok) throw Error()
  return res.json()
}

function openCheckout(url: string, parent?: string) {
  const next = new URL(url)
  if (next.origin !== location.origin || next.pathname !== '/pay.html' || !next.hash) throw Error()
  if (parent) sessionStorage.setItem('mt.balance.' + next.hash.slice(1), parent)
  history.replaceState(null, '', next.href)
  location.reload()
}
async function remainingBalance(currency: string) {
  const storage = 'mt.balance.' + key
  const parent = sessionStorage.getItem(storage)
  if (!parent?.startsWith('r.')) return
  const attempt = crypto.randomUUID()
  const bill = await resolveBill(parent, attempt)
  if (!bill.partial || bill.mode !== 'private' || bill.currency !== currency || bill.cancelled) return
  if (!bill.remaining) {
    button.hidden = true
    status('Paid in full. No balance remaining.')
    sessionStorage.removeItem(storage)
    return
  }
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(n / 100)
  const summary = money(bill.paid) + ' received · ' + money(bill.remaining) + ' remaining. '
  if (bill.submitted || bill.reserved || Date.now() >= bill.due) {
    status(
      summary +
        (bill.submitted
          ? 'Another payment is being checked. Do not pay again.'
          : bill.reserved
            ? 'A quote is already open.'
            : 'The deadline has passed. Contact the shop.')
    )
    action('Review original request', async () => openCheckout('/pay.html#' + parent))
    return
  }
  status(summary + 'You can pay the rest now or reopen your original link later.')
  action('Get BSV price for ' + money(bill.remaining), async () => {
    try {
      const result = await resolveBill(parent, attempt, bill.remaining, bill.paid)
      openCheckout(result.url, parent)
    } catch {
      status('Your payment is verified. Refresh the balance before continuing.')
      action('Refresh balance', async () => remainingBalance(currency))
    }
  })
}
async function requestPage() {
  const attempt = crypto.randomUUID()
  const resolve = (amount?: number, expectedPaid?: number) => resolveBill(key, attempt, amount, expectedPaid)
  const bill = await resolve()
  const money = (n: number) =>
    new Intl.NumberFormat(undefined, { style: 'currency', currency: bill.currency }).format(n / 100)
  $('name').textContent = bill.reference || 'Payment request'
  const reusable = bill.mode && bill.mode !== 'private'
  $('amount').textContent =
    money(bill.remaining) + (reusable ? (bill.mode === 'minimum' ? ' minimum' : '') : ' remaining')
  $('detail').textContent = [
    bill.memo,
    reusable
      ? bill.goal
        ? money(bill.paid) + ' raised toward ' + money(bill.goal)
        : ''
      : money(bill.paid) + ' received',
    'Due ' + new Date(bill.due).toLocaleString()
  ]
    .filter(Boolean)
    .join(' · ')
  if (bill.cancelled || !bill.remaining || (!bill.submitted && Date.now() >= bill.due)) {
    status(bill.cancelled ? 'Request cancelled.' : bill.remaining ? 'This request has expired.' : 'Paid in full.')
    return
  }
  const amount = document.createElement('input')
  amount.value = ((bill.reserved || bill.remaining) / 100).toFixed(2)
  if ((bill.partial || bill.mode === 'minimum') && !bill.reserved) {
    amount.type = 'number'
    amount.min = reusable ? amount.value : '0.01'
    amount.max = reusable ? '1000000' : amount.value
    amount.step = '0.01'
    amount.required = true
    const label = document.createElement('label')
    label.textContent = 'Pay now (' + bill.currency + ')'
    label.append(amount)
    button.before(label)
  }
  status(
    bill.submitted
      ? 'Payment submitted. Check it before doing anything else.'
      : 'Review the merchant and BSV amount before approving.'
  )
  action(
    bill.submitted ? copy.check : bill.reserved ? 'Continue with ' + money(bill.reserved) : 'Get BSV price',
    async () => {
      if (!amount.reportValidity()) return
      const result = await resolve(Math.round(Number(amount.value) * 100), reusable ? undefined : bill.paid).catch(
        () => null
      )
      if (!result) {
        status('The balance or quote may have changed. Check the original request before paying.')
        action('Refresh balance', async () => location.reload())
        return
      }
      openCheckout(result.url, bill.partial && !reusable ? key : undefined)
    }
  )
}
async function start() {
  if (key.startsWith('r.')) return requestPage()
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
  if (r.brand) {
    const header = document.querySelector('header')
    const color = loyaltyColors[finishName(r.brand.color)]
    if (
      typeof r.brand.logo === 'string' &&
      r.brand.logo.length <= 32000 &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(r.brand.logo)
    ) {
      const logo = document.createElement('img')
      logo.width = logo.height = 32
      logo.alt = ''
      logo.src = r.brand.logo
      logo.style.borderRadius = '10px'
      header?.querySelector('.shop-icon')?.replaceWith(logo)
    }
    button.style.backgroundColor = color
    button.style.color = '#fff'
  }
  invoice = r.invoice
  $('help').textContent = copy.privacy

  $('amount').textContent = new Intl.NumberFormat(undefined, { style: 'currency', currency: r.currency }).format(
    r.amount / 100
  )
  const store = 'mt.response.' + key + (invoice || '')
  if (await showResult(r)) {
    if (r.submitted) sessionStorage.removeItem(store)
    return
  }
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
  function submitted() {
    button.hidden = true
    $('handoff')?.remove()
    void showResult({ submitted: true, status: 'pending' })
    sessionStorage.removeItem(store)
  }
  async function retry() {
    const frame = sessionStorage.getItem(store)
    if (!frame) throw Error()
    clearInterval(clock)
    $('clock').hidden = true
    action('Retry the same response', retry)
    status('Signed response saved. Sending it to the shop. Do not pay again.')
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
    poll = setTimeout(() => void watch(), 4000)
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
    hosted ? copy.compare : 'Compare the shop and both amounts with the till. Your wallet may charge a network fee.'
  )
  const deadline = Math.min(s.expires, r.expires)
  function tick() {
    const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    $('clock').hidden = false
    $('clock').textContent =
      left > 10
        ? 'Approve within ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
        : 'Time is up. Check the original order with the shop before requesting a fresh price.'
    if (left <= 10) {
      clearInterval(clock)
      button.hidden = true
      handoff.hidden = true
      status('If you already approved, check your payment. Do not pay twice.')
      action('Check original payment', async () => {
        await showResult(await send())
      })
    }
  }
  clock = setInterval(tick, 1000)
  tick()
  if (Date.now() + 10000 >= deadline) return
  let manual = false
  action(copy.connect, async () => {
    manual = true
    let network
    status(copy.unlock)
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
    ready(network)
  })
  function ready(network: string) {
    if (finished || !handoff.isConnected || Date.now() + 10000 >= deadline) return
    if (network !== (s.network === 'test' ? 'testnet' : 'mainnet')) return status(copy.wrongNetwork)
    status(copy.review)
    action(copy.sign(s.amount), async () => {
      handoff.hidden = true
      const fresh = await send()
      if (await showResult(fresh)) return
      if (fresh.submitted) return submitted()
      if (fresh.code !== r.code || Date.now() + 10000 >= deadline || sessionStorage.getItem(store)) throw Error()
      await authorizePurchase(wallet, r.code, frame => sessionStorage.setItem(store, frame), deadline)
      await retry()
    })
  }
  // Existing sessions can skip the unlock step. Never request authentication on page load.
  try {
    if ((await wallet.isAuthenticated({})).authenticated && !manual) {
      const { network } = await wallet.getNetwork({})
      if (!manual && $('phone')?.hidden && !button.disabled) ready(network)
    }
  } catch {
    /* Connect and cross-device handoff stay available. */
  }
}
void start().catch(() => status(copy.unavailable))
