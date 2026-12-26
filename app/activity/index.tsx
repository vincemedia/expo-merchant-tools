// Activity (the prototype's app/(wallet)/activity/page.tsx): every payment
// in and out, newest first, grouped by day, searchable (a name, a note, an
// amount, part of a key, address or transaction id) and filtered by
// direction, and in a sheet by when, currency and whether it's settled. A
// search also finds people and settings. The header's menu exports this
// wallet's activity or opens help. Rows open their detail. The rows come from
// the shared core (src/activity/useActivity.ts).
//
// Payment requests (src/requests) are in the timeline too, on the day they
// were made, as the prototype has them: found by a search, and in the filter
// sheet's Show list as unpaid and paid. With nothing narrowing the list, those
// still waiting sit above the payments instead; the Requested chip lists every
// request alone.
//
// Not here, unlike the prototype: Deposited, Withdrawn and Swapped (Later),
// and the support agent (Later).
import React, { useEffect, useMemo, useState } from 'react'
import {
  Pressable,
  RefreshControl,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
  type SectionListProps
} from 'react-native'
import { TextInput } from '../../src/ui/TextInput'
import { FieldBox } from '../../src/ui/FieldBox'
import Animated, { cubicBezier } from 'react-native-reanimated'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Search, Settings as SettingsIcon, SlidersHorizontal } from 'lucide-react-native'
import { CHROME_SCALE, font, radii, usePalette } from '../../src/theme'
import { COLUMN_MAX, column, useExpanded, useListPane } from '../../src/ui/layout'
import { ColumnEdges, PAGE_LIFT } from '../../src/ui/ColumnEdges'
import { usePageCard } from '../../src/ui/pageCard'
import { Coin } from '../../src/ui/Coin'
import { GlassButton } from '../../src/ui/GlassButton'
import { HeaderButton, PageHeader } from '../../src/ui/PageHeader'
import { ViewInfo } from '../../src/ui/ViewInfo'
import { SoftEllipse } from '../../src/ui/Soft'
import { coinBob, enter, useReducedMotion } from '../../src/ui/motion'
import { useFocusRing } from '../../src/ui/focusRing'
import { BalancedText } from '../../src/ui/BalancedText'
import { TxRow, TxRowSkeleton, txAmount } from '../../src/activity/TxRow'
import { OpenPaymentProvider } from '../../src/activity/openPayment'
import { TransactionDetail } from './[id]'
import { groupByDay } from '../../src/activity/format'
import { useActivity, type ActivityItem } from '../../src/activity/useActivity'
import {
  ActivityMenu,
  FilterSheet,
  MoreResults,
  NO_MORE_FILTERS,
  moreCount,
  moreResults,
  passes,
  type MoreFilters
} from '../../src/activity/ActivityExtras'
import { requestPasses } from '../../src/activity/filters'
import { useContacts } from '../../src/contacts/useContacts'
import { useWalletList } from '../../src/home/useWalletList'
import { usePullToRefresh } from '../../src/ui/usePullToRefresh'
import { ExportSheet } from '../../src/settings/ExportSheet'
import { HelpSheet } from '../../src/settings/HelpSheet'
import { RequestRow, requestSubtitle, requestTitle } from '../../src/requests/RequestRow'
import { amountText, useRequests } from '../../src/requests/useRequests'
import type { PaymentRequest } from '../../src/requests/requests'
import { useAppT } from '../../src/i18n'

/** transition-colors' / transition-all's curve */
const EASE = cubicBezier(0.4, 0, 0.2, 1)

/**
 * The timeline, virtualized.
 *
 * It used to be a ScrollView with every row mapped into it, and it pages in
 * thirty more each time you near the bottom — so a long scroll ended with
 * every row it had ever loaded still mounted, each one an SVG sigil and a
 * formatted figure. A SectionList builds the dozen or so on screen and drops
 * the rest. Animated, because the list itself carries the rise that plays
 * when the view changes (src/ui/motion.ts `enter` needs an Animated host).
 *
 * `createAnimatedComponent` erases the generics, so they are put back: the
 * row and section types are what make renderItem and keyExtractor checked.
 */
const AnimatedSectionList = Animated.createAnimatedComponent(SectionList) as unknown as React.ComponentType<
  SectionListProps<Row, { title: string; data: Row[]; open?: boolean }> & {
    style?: React.ComponentProps<typeof Animated.View>['style']
  }
>

/** The chips, labelled when drawn so they follow the language. */
const filtersFor = (t: ReturnType<typeof useAppT>) =>
  [
    { id: 'all', label: t('activity.list.all') },
    { id: 'received', label: t('activity.list.received') },
    { id: 'sent', label: t('activity.list.sent') },
    { id: 'pending', label: t('activity.list.pending') },
    { id: 'requested', label: t('activity.list.requested') }
  ] as const
type Filter = ReturnType<typeof filtersFor>[number]['id']

/** Everything a search can hit. */
function searchText(tx: ActivityItem) {
  return [tx.title, tx.note, txAmount(tx), tx.txid, tx.counterparty?.value, tx.statusText]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

type Row = ActivityItem | PaymentRequest
const isRequest = (row: Row): row is PaymentRequest => 'direction' in row
/** Newest first, payments and requests together (groupByDay keeps the order it's given) */
const byNewest = <T extends { createdAt?: string }>(rows: T[]) =>
  [...rows].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''))

function requestText(r: PaymentRequest, name?: string) {
  return [requestTitle(r, name), r.note, amountText(r), r.counterparty, requestSubtitle(r)]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

function matches(tx: ActivityItem, f: Filter) {
  if (f === 'received') return tx.incoming
  if (f === 'sent') return !tx.incoming
  if (f === 'pending') return tx.pending
  return true
}

export default function ActivityScreen() {
  const t = useAppT()
  const FILTERS = filtersFor(t)
  const palette = usePalette()
  const insets = useSafeAreaInsets()
  const { items, more: hasMore, loadMore, loadingMore, error, reload } = useActivity()
  const pull = usePullToRefresh(reload)
  const ring = useFocusRing(palette)
  const still = useReducedMotion()
  // arriving from Home's search bar: straight into the field
  // ?filter=requested: a tapped request notification (app/transactions.tsx)
  const { search, filter: initialFilter } = useLocalSearchParams<{ search?: string; filter?: string }>()
  const [filter, setFilter] = useState<Filter>(
    FILTERS.some(f => f.id === initialFilter) ? (initialFilter as Filter) : 'all'
  )
  const [query, setQuery] = useState('')
  const [more, setMore] = useState<MoreFilters>(NO_MORE_FILTERS)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const contacts = useContacts()
  const { requests } = useRequests()
  // room for the timeline and a payment side by side (src/ui/layout.ts)
  const wide = useExpanded()
  const listPane = useListPane()
  const [selected, setSelected] = useState<string | null>(null)
  const nameOf = (r: PaymentRequest) => contacts.byKey.get(r.counterparty.toLowerCase())?.name
  const wallets = useWalletList()
  const found = useMemo(() => moreResults(query, contacts.list ?? [], wallets), [query, contacts.list, wallets])
  // the currencies with payments, for the sheet
  const coins = useMemo(() => [...new Set((items ?? []).map(tx => (tx.token ? tx.token.unit : 'BSV')))], [items])
  const extra = moreCount(more)

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (items ?? []).filter(tx => matches(tx, filter) && passes(tx, more) && (!q || searchText(tx).includes(q)))
  }, [items, filter, more, query])
  const sections = useMemo((): { title: string; data: Row[]; open?: boolean }[] => {
    const q = query.trim().toLowerCase()
    // the requests a search and the sheet's filters let through
    const asked = requests.filter(
      r =>
        requestPasses(r, more) &&
        (!q || requestText(r, contacts.byKey.get(r.counterparty.toLowerCase())?.name).includes(q))
    )
    if (filter === 'requested') return groupByDay(byNewest(asked)).map(g => ({ title: g.label, data: g.items }))
    if (filter !== 'all') return groupByDay(shown).map(g => ({ title: g.label, data: g.items as Row[] }))
    // nothing narrowing the list: those still waiting above everything, the rest on their day
    const calm = !q && !extra
    const waiting = calm ? asked.filter(r => r.status === 'pending') : []
    // payments come a page at a time: a request older than the oldest loaded waits for its day
    const oldest = hasMore && shown.length ? shown[shown.length - 1].createdAt : undefined
    const dated = asked.filter(r => !(calm && r.status === 'pending') && (!oldest || r.createdAt >= oldest))
    const days = groupByDay(byNewest<Row>([...shown, ...dated])).map(g => ({ title: g.label, data: g.items }))
    return waiting.length ? [{ title: '', data: waiting, open: true }, ...days] : days
  }, [shown, filter, query, extra, more, hasMore, requests, contacts.byKey])
  // what the filters let through, requests too, for the sheet's "Show N payments"
  const rowCount = sections.reduce((n, s) => n + s.data.length, 0)
  /**
   * Two columns, or one. A master–detail with an empty master is not a
   * master–detail: with nothing to pick from, the divider marks off a blank
   * column and the second one's empty state floats in the middle of it
   * looking lost. So the panes wait until there is a timeline to be the
   * master of — and only once that is known (`items` is null while the
   * first page is on its way), so a wallet with history does not open in
   * one column and jump into two.
   */
  const nothingToList = items?.length === 0 && requests.length === 0
  const panes = wide && !nothingToList
  // One column or two decides how wide the page that slides in is, and it is
  // not known until the list is read, so this screen tells the stack rather
  // than the other way round (src/ui/pageCard.ts).
  usePageCard(palette.background, panes ? undefined : COLUMN_MAX)
  // Two panes open on the newest payment rather than on an empty half of the
  // screen; narrowing the window hands the selection back to the router.
  const first = sections[0]?.data.find(r => !isRequest(r))?.id
  useEffect(() => {
    if (!panes) setSelected(null)
    else if (!selected && first) setSelected(first)
  }, [panes, selected, first])
  const reason: 'none' | 'search' | 'filter' =
    (items ?? []).length === 0 && !requests.length ? 'none' : query.trim() ? 'search' : 'filter'

  /**
   * What an empty list says, and what to do about it.
   *
   * Named once because it is drawn in two places: down the list on a phone,
   * and in the second column on a tablet. It used to be drawn in the list
   * either way, squeezed into a row's width, while the column beside it
   * asked you to pick a payment from a list that had none.
   */
  const emptyState = (
    <EmptyActivity
      reason={reason}
      query={query.trim()}
      filterLabel={extra ? t('activity.list.theseFilters') : (FILTERS.find(f => f.id === filter)?.label ?? '')}
      error={error}
      onClear={() => {
        setQuery('')
        setFilter('all')
        setMore(NO_MORE_FILTERS)
      }}
    />
  )

  const list = (
    <AnimatedSectionList
      // Remounted when the view changes, which replays the rise and puts a
      // freshly filtered list back at its top. Deliberately not keyed on the
      // search text: that would tear down the field being typed into.
      key={`${filter}-${JSON.stringify(more)}`}
      style={still ? undefined : enter({ translateY: 4, duration: 300 })}
      sections={sections}
      keyExtractor={row => (isRequest(row) ? `request:${row.id}` : row.id)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 24 }]}
      refreshControl={
        <RefreshControl
          refreshing={pull.refreshing}
          onRefresh={pull.onRefresh}
          tintColor={palette.mutedForeground}
          colors={[palette.gold]}
          progressBackgroundColor={palette.card}
        />
      }
      // the day labels are part of the timeline, not a bar that follows you
      stickySectionHeadersEnabled={false}
      onEndReached={() => {
        if (hasMore) void loadMore()
      }}
      onEndReachedThreshold={0.6}
      // a screen of rows to start; the rest are built as they are reached
      initialNumToRender={12}
      windowSize={9}
      ListHeaderComponent={
        <View style={styles.head}>
          <PageHeader
            title={t('activity.list.title')}
            action={
              <View style={styles.headerActions}>
                {/* ghost icon button: this wallet's activity out, or help */}
                <HeaderButton onPress={() => setMenuOpen(true)} accessibilityLabel={t('activity.list.menu')}>
                  <SettingsIcon size={18} color={palette.foreground} />
                </HeaderButton>
                <ViewInfo about={t('activity.list.title')} text={t('activity.list.info')} />
              </View>
            }
          />
          <FieldBox style={[styles.search, { backgroundColor: palette.card }, ring.style]}>
            <Search size={16} color={palette.mutedForeground} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              {...ring.handlers}
              placeholder={t('activity.list.searchPlaceholder')}
              placeholderTextColor={palette.mutedForeground}
              returnKeyType="search"
              autoFocus={search === '1'}
              accessibilityLabel={t('activity.list.search')}
              style={[font(400), styles.searchInput, { color: palette.foreground }]}
            />
          </FieldBox>
          {/* scrolls sideways, edge to edge: the finer filters first, then the chips */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={styles.chipStrip}
            contentContainerStyle={styles.chips}
          >
            <Pressable
              onPress={() => setFiltersOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={extra ? t('activity.list.filtersOn', { count: extra }) : t('activity.list.filters')}
            >
              <Animated.View
                style={[
                  styles.filterChip,
                  { backgroundColor: extra ? palette.ink : palette.secondary },
                  { transitionProperty: 'backgroundColor', transitionDuration: 150, transitionTimingFunction: EASE }
                ]}
              >
                <SlidersHorizontal size={16} color={extra ? palette.inkForeground : palette.secondaryForeground} />
                {extra > 0 && (
                  <View style={[styles.badge, { backgroundColor: palette.gold }]}>
                    <Text
                      maxFontSizeMultiplier={CHROME_SCALE}
                      style={[font(700), styles.badgeText, { color: palette.goldForeground }]}
                    >
                      {extra}
                    </Text>
                  </View>
                )}
              </Animated.View>
            </Pressable>
            {FILTERS.map(f => {
              const on = filter === f.id
              return (
                <Pressable
                  key={f.id}
                  onPress={() => setFilter(f.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                >
                  {/* transition-all duration-300 */}
                  <Animated.View
                    style={[
                      styles.chip,
                      { backgroundColor: on ? palette.ink : palette.secondary },
                      { transitionProperty: 'backgroundColor', transitionDuration: 300, transitionTimingFunction: EASE }
                    ]}
                  >
                    <Animated.Text
                      style={[
                        font(600),
                        styles.chipText,
                        { color: on ? palette.inkForeground : palette.secondaryForeground },
                        { transitionProperty: 'color', transitionDuration: 300, transitionTimingFunction: EASE }
                      ]}
                    >
                      {f.label}
                    </Animated.Text>
                  </Animated.View>
                </Pressable>
              )
            })}
          </ScrollView>
          {/* search finds more than payments: people, your wallets, settings */}
          <MoreResults found={found} />
        </View>
      }
      renderSectionHeader={({ section }) => (
        <Text style={[font(600), styles.day, { color: palette.mutedForeground }]}>
          {(section.open ? t('activity.list.openRequests') : section.title).toUpperCase()}
        </Text>
      )}
      // no card: rows sit on the page, pulled out so their content lines up
      // with the day label while the press wash bleeds past it
      renderItem={({ item }) => (
        <View style={styles.bleed}>
          {isRequest(item) ? <RequestRow r={item} contactName={nameOf(item)} /> : <TxRow tx={item} />}
        </View>
      )}
      ListEmptyComponent={
        items === null ? (
          // the first page on its way
          <View style={[styles.bleed, styles.afterHead]}>
            <TxRowSkeleton />
          </View>
        ) : found.any ? (
          <Text style={[font(400), styles.noPayments, styles.afterHead, { color: palette.mutedForeground }]}>
            {t('activity.list.noMatch', { query: query.trim() })}
          </Text>
        ) : // on two panes the empty state is the column's, not the list's
        panes ? null : (
          <View style={styles.afterHead}>{emptyState}</View>
        )
      }
      ListFooterComponent={
        loadingMore && filter !== 'requested' ? (
          <View style={[styles.bleed, styles.afterHead]}>
            <TxRowSkeleton />
          </View>
        ) : null
      }
    />
  )

  return (
    <View style={[styles.root, { backgroundColor: palette.background, paddingTop: insets.top }]}>
      {/* One column and no divider: the glass either side of it gets the same
          page treatment as Home, so a tablet too narrow for two panes does
          not look like a phone screenshot pasted onto it. With two panes
          there is no glass to dress (src/ui/ColumnEdges.tsx). */}
      {!panes && <ColumnEdges />}
      {/* Wide enough for two: the timeline keeps its place on the left and
          the payment opens beside it instead of on top of it. A row asks
          `useOpenPayment` what opening means here, so nothing below this
          knows which arrangement it is in (src/activity/openPayment.tsx). */}
      {panes ? (
        <View style={styles.panes}>
          <OpenPaymentProvider open={setSelected}>
            <View style={{ width: listPane }}>{list}</View>
          </OpenPaymentProvider>
          {/* The second column is the page and the first is the desk it lies
              on: the same lift ColumnEdges gives a column over its gutters,
              turned ninety degrees. A hairline alone left two columns
              reading as one screen with a scratch down it. */}
          <View
            style={[
              styles.detailPane,
              { borderLeftColor: palette.border, backgroundColor: palette.surfaceRaised + PAGE_LIFT }
            ]}
          >
            {selected ? (
              <TransactionDetail key={selected} id={selected} inPane />
            ) : (
              <View style={styles.paneEmpty}>{emptyState}</View>
            )}
          </View>
        </View>
      ) : (
        list
      )}
      <FilterSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        value={more}
        onChange={setMore}
        coins={coins}
        results={rowCount}
      />
      <ActivityMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        onExport={() => setExportOpen(true)}
        onHelp={() => setHelpOpen(true)}
      />
      <HelpSheet open={helpOpen} onOpenChange={setHelpOpen} />
      <ExportSheet open={exportOpen} onOpenChange={setExportOpen} />
    </View>
  )
}

/**
 * When the list is empty: the floating BSV coin on a soft gold glow, and what
 * to do next. A brand-new wallet gets a start; a search or filter with no
 * hits gets a way back.
 */
function EmptyActivity({
  reason,
  query,
  filterLabel,
  error,
  onClear
}: {
  reason: 'none' | 'search' | 'filter'
  query: string
  filterLabel: string
  error: boolean
  onClear: () => void
}) {
  const t = useAppT()
  const palette = usePalette()
  const router = useRouter()
  const still = useReducedMotion()
  const copy = error
    ? { title: t('activity.list.errorTitle'), body: t('activity.list.errorBody') }
    : {
        none: { title: t('activity.list.noneTitle'), body: t('activity.list.noneBody') },
        search: { title: t('activity.list.searchTitle', { query }), body: t('activity.list.searchBody') },
        filter: { title: t('activity.list.filterTitle', { filter: filterLabel }), body: t('activity.list.filterBody') }
      }[reason]
  return (
    <View style={styles.empty}>
      <View style={styles.emptyArt}>
        <SoftEllipse
          frame={{ left: -32, top: -32, width: 176, height: 176 }}
          color={palette.gold}
          opacity={0.25}
          blur={64}
        />
        <Animated.View
          style={
            still
              ? null
              : {
                  animationName: coinBob,
                  animationDuration: 5000,
                  animationIterationCount: 'infinite',
                  animationTimingFunction: 'ease-in-out'
                }
          }
        >
          <Coin />
        </Animated.View>
      </View>
      <View style={styles.emptyCopy}>
        <BalancedText style={[font(700), styles.emptyTitle, { color: palette.foreground }]}>{copy.title}</BalancedText>
        <BalancedText style={[font(400), styles.emptyBody, { color: palette.mutedForeground }]}>
          {copy.body}
        </BalancedText>
      </View>
      {reason === 'none' ? (
        <View style={styles.emptyCta}>
          <GlassButton label={t('activity.getPaid')} onPress={() => router.push('/receive')} />
        </View>
      ) : (
        <GlassButton
          variant="outline"
          label={reason === 'search' ? t('activity.list.clearSearch') : t('activity.list.showAll')}
          onPress={onClear}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  // never reached on a phone: it cannot be 840pt wide and cannot rotate
  panes: { flex: 1, flexDirection: 'row' },
  detailPane: { flex: 1, minWidth: 0, borderLeftWidth: StyleSheet.hairlineWidth },
  // the empty state, at the column's scale rather than a row's
  paneEmpty: { flex: 1, justifyContent: 'center' },
  center: { textAlign: 'center' },
  // flex flex-col gap-4
  // flexGrow, so an empty list can take the rest of the screen and centre in it
  // no `gap` here: a SectionList's content container holds the cells, so a
  // gap would push every row apart. The header spaces itself, and each day
  // label carries the space above it.
  page: { ...column, flexGrow: 1, paddingHorizontal: 16 },
  head: { gap: 16 },
  // h-11 rounded-2xl, the icon at left-3.5
  search: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: radii['2xl'],
    paddingHorizontal: 14
  },
  searchInput: { flex: 1, fontSize: 15, padding: 0 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  // -mx-4 px-4 pb-1: the first day label sits 20 under the chips
  chipStrip: { marginHorizontal: -16, flexGrow: 0 },
  chips: { flexDirection: 'row', gap: 8, paddingBottom: 4, paddingHorizontal: 16 },
  filterChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6
  },
  badge: { width: 16, height: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 10, lineHeight: 12, fontVariant: ['tabular-nums'] },
  chip: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 6 },
  chipText: { fontSize: 13, lineHeight: 18 },
  bleed: { marginHorizontal: -8 },
  noPayments: { paddingHorizontal: 4, paddingBottom: 16, fontSize: 14, lineHeight: 20 },
  day: { paddingTop: 16, paddingBottom: 6, paddingLeft: 4, fontSize: 11, lineHeight: 16, letterSpacing: 1.6 },
  // what a day label would have given it, for the states that replace the list
  afterHead: { marginTop: 16 },
  // the coin sits clear of the filters above it, rather than just under them
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    paddingVertical: 48,
    paddingHorizontal: 16
  },
  emptyArt: { width: 112, height: 112, alignItems: 'center', justifyContent: 'center' },
  emptyCopy: { maxWidth: 320, alignItems: 'center', gap: 6, paddingTop: 8 },
  emptyTitle: { alignSelf: 'stretch', textAlign: 'center', fontSize: 20, lineHeight: 28, letterSpacing: -0.5 },
  emptyBody: { alignSelf: 'stretch', textAlign: 'center', fontSize: 14, lineHeight: 23 },
  emptyCta: { width: '100%', maxWidth: 320 }
})
