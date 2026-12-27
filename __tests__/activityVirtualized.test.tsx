// Activity builds the rows you can see, not every row it has ever loaded.
//
// It was a ScrollView with `sections.map(... data.map(<TxRow/>))` and it pages
// in thirty more whenever you near the bottom, so a long scroll ended with
// hundreds of rows mounted — each an SVG sigil and a formatted figure. This
// is the guard on that not coming back.
import React from 'react'
import { render, screen } from '@testing-library/react-native'
import type { ActivityItem } from '../src/activity/items'

const mockLoadMore = jest.fn()
const mockItems: ActivityItem[] = Array.from({ length: 60 }, (_, i) => ({
  id: `tx${i}`,
  title: `Payment ${i}`,
  counterparty: null,
  statusText: '',
  pending: false,
  rawStatus: 'completed',
  status: { tone: 'ok', key: 'tx_status_sent' },
  labels: [],
  incoming: i % 2 === 0,
  sats: 1000 + i,
  createdAt: new Date(Date.parse('2026-11-27T12:00:00Z') - i * 86_400_000).toISOString()
})) as unknown as ActivityItem[]

jest.mock('expo-router', () => ({ useNavigation: () => ({ setOptions: () => {} }), useLocalSearchParams: () => ({}), useRouter: () => ({ push: jest.fn() }) }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }))
jest.mock('../src/activity/useActivity', () => ({
  useActivity: () => ({ items: mockItems, more: true, loadMore: mockLoadMore, loadingMore: false, error: false, reload: jest.fn() })
}))
jest.mock('../src/requests/useRequests', () => ({ useRequests: () => ({ requests: [] }), amountText: () => '' }))
jest.mock('../src/contacts/useContacts', () => ({ useContacts: () => ({ list: [], byKey: new Map() }) }))
jest.mock('../src/home/useWalletList', () => ({ useWalletList: () => [] }))
jest.mock('../src/ui/usePullToRefresh', () => ({ usePullToRefresh: () => ({ refreshing: false, onRefresh: jest.fn() }) }))
jest.mock('../src/ui/focusRing', () => ({ useFocusRing: () => ({ style: null, handlers: {} }) }))
jest.mock('../src/ui/motion', () => ({
  enter: () => null,
  coinBob: () => null,
  useReducedMotion: () => true,
  cubicBezier: () => 'ease'
}))
jest.mock('../src/ui/Face', () => ({ Face: () => null }))
// a row now asks what the wallet counts in; the rate lives behind the toolbox
jest.mock('../src/state/displayCurrency', () => ({
  useDisplayCurrency: () => ({ currency: { code: 'BSV' }, fromSats: () => null })
}))
// the pane beside the list is its own screen, with its own test surface
jest.mock('../wallet-routes/activity/[id]', () => ({ TransactionDetail: () => null }))
jest.mock('../src/settings/ExportSheet', () => ({ ExportSheet: () => null }))
jest.mock('../src/settings/HelpSheet', () => ({ HelpSheet: () => null }))
jest.mock('../src/activity/ActivityExtras', () => ({
  ActivityMenu: () => null,
  FilterSheet: () => null,
  MoreResults: () => null,
  NO_MORE_FILTERS: { range: 'all', from: '', to: '', hiddenCoins: [], states: ['completed', 'pending', 'unpaid', 'paid'] },
  moreCount: () => 0,
  moreResults: () => ({ any: false }),
  passes: () => true
}))

// eslint-disable-next-line import/first
import ActivityScreen from '../wallet-routes/activity/index'

const rows = () => screen.queryAllByText(/^Payment \d+$/).length

it('mounts a window of rows, not all sixty', () => {
  render(<ActivityScreen />)
  expect(rows()).toBeGreaterThan(0)
  // it builds a windowful (four here, with no layout to measure against) and
  // leaves the other fifty-odd unbuilt until they are scrolled to
  expect(rows()).toBeLessThanOrEqual(20)
})

it('still shows the newest first, so the window is the top of the list', () => {
  render(<ActivityScreen />)
  expect(screen.getByText('Payment 0')).toBeTruthy()
  expect(screen.queryByText('Payment 59')).toBeNull()
})

it('keeps the day grouping the timeline is read by', () => {
  render(<ActivityScreen />)
  // groupByDay labels each day; they are upper-cased on screen
  const headers = screen.queryAllByText(/^[A-Z0-9 ,]+$/)
  expect(headers.length).toBeGreaterThan(0)
})
