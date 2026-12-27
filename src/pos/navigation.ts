import type { PageName } from './useTill'

// Return to the entry point when possible. A completed sale never goes back
// to checkout, even when the previous page was the payment request.
export function backPage(page: PageName, from: PageName, wide: boolean): PageName {
  if (from === 'Readiness' && ['Stock', 'Team', 'Shift', 'Payments', 'Receipt', 'Queue'].includes(page))
    return 'Readiness'
  switch (page) {
    case 'Checkout':
      return wide ? 'Counter' : 'Basket'
    case 'Basket':
      return 'Counter'
    case 'Tabs':
      return from === 'More' ? 'More' : 'Counter'
    case 'Receipt':
      return from === 'Treasury' || from === 'Requests' ? from : 'Sales'
    case 'Loyalty':
      return ['Receipt', 'Basket', 'Counter'].includes(from) ? from : 'More'
    case 'Shift':
    case 'Reports':
      return from === 'Today' ? 'Today' : 'More'
    case 'Stock':
      return from === 'Counter' || from === 'Loyalty' ? from : 'More'
    case 'Queue':
      return from === 'Shift' ? 'Shift' : 'Counter'
    default:
      return 'More'
  }
}
