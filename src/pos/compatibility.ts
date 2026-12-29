import type { Sale } from './store'
import type { CounterLayout } from './counterLayout'
export type Trial = {
  sale: string
  wallet: string
  version: string
  network: 'main' | 'test'
  route: 'Payment link' | 'Two-way QR'
  loyalty: boolean
  date: string
}
export function matchesMode(sale: Sale, layout: CounterLayout) {
  if (!layout.mode || layout.mode === 'Standalone POS') return !sale.payment
  return (
    sale.payment?.locationId === (layout.location || 'default') &&
    !!sale.payment.paymentId === (layout.mode === 'Integrated checkout')
  )
}
export function publicTrials(trials: Trial[], network: Trial['network']) {
  return trials
    .filter(t => t.network === network)
    .map(({ wallet, version, route, date, loyalty }) => ({ wallet, version, route, date, loyalty, network }))
}
export function instructions(wallet: string, route: Trial['route']) {
  if (route === 'Two-way QR')
    return 'Ask for the two-way code, scan it in your wallet and show the signed response to the cashier.'
  if (/bsv browser/i.test(wallet)) return 'Open the payment link inside BSV Browser, check the amount and approve once.'
  if (/bsv desktop/i.test(wallet)) return 'Unlock BSV Desktop, open the payment link on that computer and approve once.'
  return 'Open the payment link in your wallet browser. Check the shop and total before approving once.'
}
export function trialLabel(t: Omit<Trial, 'sale'>) {
  return [
    t.wallet + ' ' + t.version,
    t.route,
    t.network === 'main' ? 'Mainnet' : 'Testnet',
    t.date,
    t.loyalty ? 'Loyalty tested' : 'Loyalty untested'
  ].join(' · ')
}
