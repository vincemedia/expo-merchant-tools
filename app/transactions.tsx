// The shared core opens /transactions when a payment notification is tapped
// (WalletContext's push handlers); here that's Activity, on Requested when
// the push was about a request (src/notify/pushRouting.ts), or Settings → Handles for a handle_lapse push.
import { Redirect } from 'expo-router'
import { takeActivityFilter, takeHandlesRoute } from '../src/notify/pushRouting'

export default function Transactions() {
  if (takeHandlesRoute()) return <Redirect href="/handles" />
  const filter = takeActivityFilter()
  return <Redirect href={filter ? { pathname: '/activity', params: { filter } } : '/activity'} />
}
