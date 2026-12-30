import { Statements } from './statements/Statements'
import { ReceivingWallet } from './ReceivingWallet'
import { WalletGuide } from './WalletGuide'
import { cashConflict } from './offline'
import { Readiness } from './Readiness'
import { Payments } from './Payments'
import { tipTax } from './tax'
import { csv as saveCSV, Exports, CloseTools, Ledger, TreasuryTools } from './Books'
import { accountingExport } from './exports'
import { ResetDemo } from './Demo'
import { productPhoto } from './productPhoto'
import { ShiftReport } from './ShiftReport'
import { withExtra } from './catalogue'
import { Kitchen, CashLog, Review, Overview } from './Operations'
import { calendar, periodSales, validDay } from './reports'
import { lineName, discounts } from './store'
import { Details, ImportProducts } from './CatalogueEditor'
import { lowStock, stockList } from './inventory'
import { EmptyState, orderAction } from './EmptyState'
import { TerminalRate, checkTerminal } from './TerminalHome'
import { cashlessEligible, paymentRows, isTerminal } from './terminalActivity'
import { Mode } from './Terminal'
import { Scan } from './Counter'
import { chain } from './gateway'
import { receiptPrefix, receiptFor, filters, searchSales, type Filter } from './receipts'
import { catalogueCode } from './passport'
import { TenderMark, Mark, ProductMark } from './marks'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Image, Keyboard, useWindowDimensions } from 'react-native'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import {
  ChefHat,
  Coffee,
  Monitor,
  Moon,
  Sun,
  Activity,
  ListRestart,
  Plus,
  ScanLine,
  ReceiptText,
  Landmark,
  Package,
  Users,
  History,
  Settings,
  BookOpen,
  BarChart3,
  Bookmark,
  Wallet,
  Store,
  ClipboardList,
  Gift,
  Lock,
  ChevronRight,
  RefreshCw
} from 'lucide-react-native'
import { B, T, Box, Row, Field, Page, useColors, Pick, Sheet, Seg, Disclosure } from './ui'
import { drawer, money, parseAmount, check, totals, type Item, type Tender } from './store'
import { Business, Team } from './Setup'
import type { Till, PageName } from './useTill'
function StockPhoto({ item, demo }: { item: Item; demo: boolean }) {
  const photo = productPhoto(item, demo)
  return photo ? (
    <Image accessible={false} source={photo} style={{ width: 56, height: 48, borderRadius: 13 }} />
  ) : (
    <ProductMark name={item.name} category={item.category} />
  )
}
function Stock({ t }: { t: Till }) {
  const [scanning, scan] = useState(false),
    [movement, move] = useState<'Delivery' | 'Damage' | 'Waste' | 'Correction'>('Correction')
  const [draft, editDraft] = useState({ name: '', price: '' })
  const [item, I] = useState<Item>(),
    [original, remember] = useState<Item>(),
    [filter, filterBy] = useState<keyof ReturnType<typeof stockList>>('All'),
    [price, P] = useState(''),
    [qty, Q] = useState(''),
    [search, S] = useState('')
  const c = useColors()
  const groups = stockList(t.s.items, search)
  const products = groups[filter]
  const keys = ['All', 'Low', 'Out'] as const
  const labels = keys.map(k => k + ' (' + groups[k].length + ')')
  const count = /^\d+$/.test(qty) ? Number(qty) : NaN
  const stale = t.error.startsWith('Product changed')
  function edit(i: Item, existing = true) {
    t.fail('')
    editDraft({ name: '', price: '' })
    move('Correction')
    remember(existing ? i : undefined)
    I(i)
    P((i.price / 100).toFixed(2))
    Q(String(i.stock))
  }
  function addProduct() {
    edit({ name: '', price: 0, stock: 0, category: 'Coffee', barcode: '', id: randomId() }, false)
  }
  function clearFilter() {
    Keyboard.dismiss()
    S('')
    filterBy('All')
  }
  return (
    <Page>
      {!t.s.items.length ? (
        <EmptyState
          scene="stock"
          title={copy('noStock')}
          hint={copy('stockHelp')}
          action={{ label: copy('stock'), icon: Plus, on: addProduct }}
        />
      ) : (
        <>
          <B label={copy('stock')} icon={Plus} on={addProduct} />
          <Field search placeholder={copy('stockSearch')} label={copy('searchProducts')} value={search} set={S} />
          <Seg
            values={labels}
            value={filter === 'Archived' ? '' : labels[keys.indexOf(filter)]}
            set={v => filterBy(keys[labels.indexOf(v)])}
          />
          {(filter === 'Archived' || !!groups.Archived.length) && (
            <B
              soft
              label={
                filter === 'Archived'
                  ? copy('showActive')
                  : copy('archivedProducts') + ' (' + groups.Archived.length + ')'
              }
              on={() => filterBy(filter === 'Archived' ? 'All' : 'Archived')}
            />
          )}
          {filter === 'Low' && products.length > 0 && (
            <T muted size={14}>
              Products with 1 to {lowStock} units left
            </T>
          )}
          {!products.length && (
            <EmptyState
              compact={!!search.trim()}
              scene={search.trim() ? 'search' : 'stockOk'}
              title={copy(
                search.trim()
                  ? 'emptyStock'
                  : filter === 'Archived'
                    ? 'noArchive'
                    : filter === 'Low'
                      ? 'stockHealthy'
                      : 'allAvailable'
              )}
              action={{ label: copy('clearFilter'), icon: ListRestart, on: clearFilter }}
            />
          )}
        </>
      )}
      {products.map(i => (
        <B
          key={i.id}
          quiet
          label={i.name}
          hint={i.stock + ' in stock'}
          style={{ backgroundColor: c.card, borderRadius: 18 }}
          on={() => edit(i)}
        >
          <StockPhoto item={i} demo={t.demo} />
          <View style={{ flex: 1, gap: 3 }}>
            <T bold>{i.name}</T>
            <T size={14} color={i.stock <= lowStock ? c.red : c.muted}>
              {i.archived ? copy('archived') + ' · ' : ''}
              {i.stock ? i.stock + ' left' : 'Sold out'} · {i.category}
            </T>
          </View>
          <T>{money(i.price, t.s.config.currency)}</T>
        </B>
      ))}
      <ImportProducts t={t} />
      {scanning && item && (
        <Scan
          close={() => scan(false)}
          on={v => {
            scan(false)
            I({ ...item, barcode: v })
          }}
        />
      )}
      {item && !scanning && (
        <Sheet
          title={original ? 'Edit product' : 'Add product'}
          footer={
            <>
              {!!t.error && <T color={c.red}>{t.error}</T>}
              <B
                label={copy('posSaveProduct')}
                disabled={!item.name.trim() || !item.category.trim() || t.busy || stale}
                on={() =>
                  void t.run(async () => {
                    check(
                      (!item.made || validDay(item.made)) &&
                        (!item.expiry || validDay(item.expiry)) &&
                        (!item.made || !item.expiry || item.made <= item.expiry),
                      'Use dates like 2026-03-31. Expiry must follow production.'
                    )
                    check(count <= 100000000 && parseAmount(price) > 0, 'Enter whole units and a positive price')
                    await t.submit({
                      type: 'item',
                      expected: original,
                      movement,
                      item: {
                        ...withExtra(item, draft),
                        barcode: catalogueCode(item.barcode),
                        price: parseAmount(price),
                        stock: count
                      }
                    })
                    if (original && !!original.archived !== !!item.archived)
                      filterBy(item.archived ? 'Archived' : 'All')
                    I(undefined)
                  })
                }
              />
            </>
          }
          close={() => {
            I(undefined)
            t.fail('')
          }}
        >
          {(['name', 'category', 'barcode'] as const).map(f => (
            <Field
              key={f}
              placeholder={f === 'barcode' ? copy('barcodeHint') : undefined}
              label={f[0].toUpperCase() + f.slice(1)}
              value={item[f]}
              set={v => I({ ...item, [f]: v })}
            />
          ))}
          <Field label={copy('posPrice')} numeric value={price} set={P} />
          <Field label={copy('posStock')} numeric value={qty} set={Q} />
          {original && (
            <Row>
              {[1, 5, 10].map(n => (
                <B
                  key={n}
                  soft
                  style={{ flex: 1 }}
                  label={'+' + n}
                  hint={'Add ' + n + ' to stock'}
                  disabled={!(count + n <= 100000000) || t.busy || stale}
                  on={() => Q(String(count + n))}
                />
              ))}
            </Row>
          )}
          {original && count !== original.stock && (
            <Pick
              label={copy('posStockMovement')}
              value={movement}
              values={['Correction', 'Delivery', 'Waste', 'Damage']}
              set={v => move(v as typeof movement)}
            />
          )}
          {original && Number.isFinite(count) && count !== original.stock && (
            <T muted>
              Stock after saving · {original.stock} → {count}
            </T>
          )}
          <B soft icon={ScanLine} label={copy('posScanProductBarcode')} on={() => scan(true)} />
          <Details item={item} set={I} t={t} draft={draft} editDraft={editDraft} />

          {original && (
            <Box>
              <T bold>{copy(item.archived ? 'hiddenProduct' : 'visibleProduct')}</T>
              <T muted>{copy('archiveHelp')}</T>
              <B
                soft
                label={copy(item.archived ? 'restoreProduct' : 'archiveProduct')}
                on={() => I({ ...item, archived: !item.archived })}
              />
            </Box>
          )}
          {stale && (
            <B
              soft
              icon={RefreshCw}
              label={copy('posReloadProduct')}
              disabled={t.busy}
              on={() =>
                void t.run(async () => {
                  const state = await t.refresh()
                  const latest = state?.items.find(i => i.id === item.id)
                  if (latest) edit(latest)
                  else I(undefined)
                })
              }
            />
          )}
        </Sheet>
      )}
    </Page>
  )
}
export function Office({
  t,
  theme,
  setTheme,
  explore
}: {
  t: Till
  explore: () => void
  theme: string
  setTheme: (s: string) => void
}) {
  const { width, fontScale } = useWindowDimensions()
  const terminal = isTerminal(t.layout)
  const [allTools, showAll] = useState(false)
  const { s, shift, owner, go, page, run } = t,
    c = useColors(),
    [raw, V] = useState(''),
    [reason, D] = useState(''),
    [period, Per] = useState('Today'),
    [filter, filterBy] = useState<Filter>('All sales'),
    [scanning, scan] = useState(false)
  const m = (n: number) => money(n, s.config.currency),
    paid = s.sales.filter(x => x.paid)
  const [from, F] = useState(() => calendar(s.config.zone)(Date.now()).day),
    [to, U] = useState(from)
  const csv = (name: string, rows: unknown[][]) => saveCSV(name, rows, t.demo)
  const range = periodSales(s, period, from, to),
    { sales } = range
  if (page === 'Queue')
    return (
      <Page>
        <T bold size={21}>
          {t.queue.length + ' cash sales to sync'}
        </T>
        <T>{copy('offlineCashHint')}</T>
        {!!t.queue.length && (
          <T bold>
            {'Unrecorded sales · ' + m(t.queue.reduce((sum, x) => sum + (x.returned ? 0 : x.action.offline!.total), 0))}
          </T>
        )}
        <B
          label={copy('posSyncCashSales')}
          disabled={t.busy || t.offline || !t.queue.length}
          on={() => void run(t.flush)}
        />
        <B soft label={copy('posBackToCounter')} on={() => go('Counter')} />
        {t.queue.map(x => (
          <Box key={x.id}>
            <T bold>{'#' + x.id.slice(-6) + ' · ' + m(x.action.offline!.total)}</T>
            <T>{x.action.basket.lines.map(l => l.qty + ' × ' + lineName(l)).join(', ')}</T>
            <T muted>{new Date(x.at).toLocaleString()}</T>
            <T bold>
              {x.returned
                ? 'Cash returned · sync the cancellation only'
                : 'Change · ' + m(x.action.cash - x.action.offline!.total)}
            </T>
            {t.conflict === x.id && (
              <Disclosure label={copy('posStoreRejectedThisOrder')}>
                <T bold>{cashConflict(s, x)}</T>
                <T>{copy('cashRetryHint')}</T>
                <B
                  alert
                  disabled={t.busy || t.offline}
                  label={'I returned ' + m(x.action.offline!.total) + ' · log cancellation'}
                  on={() => void run(t.returnRejected)}
                />
              </Disclosure>
            )}
          </Box>
        ))}
      </Page>
    )
  if (page === 'Readiness' && owner && !t.demo) return <Readiness t={t} />
  if (page === 'Kitchen') return <Kitchen t={t} />
  if (page === 'Payments') return <Payments t={t} />
  const total = sales.reduce((a, x) => a + x.total, 0)
  const links: [PageName, typeof Store, boolean?][] = [
    ['Shift', Wallet],
    ['Tabs', Bookmark],
    ['Stock', Package, true],
    ['Loyalty', Gift],
    ['Requests', ClipboardList],
    ['Reports', BarChart3, true],
    ['Books', BookOpen, true],
    ['Audit', History, true],
    ['Treasury', Landmark, true],
    ['Team', Users, true],
    ['Settings', Settings],
    ['Kitchen', ChefHat],
    ['Payments', Activity]
  ]
  if (page === 'Stock') return <Stock t={t} />
  if (page === 'Team') return <Team t={t} />
  if (page === 'Settings')
    return (
      <Page>
        <WalletGuide t={t} />
        <Box>
          {!t.b.lines.length && !t.ticket && !t.job && !t.queue.length && <Mode value={t.layout} set={t.setCounter} />}
          <Pick
            mark={v => <TenderMark tender={v as Tender} />}
            label={copy('posDefaultPayment')}
            value={t.preferred}
            values={['BSV', 'Cash']}
            set={t.rememberTender}
          />
          <Disclosure label={copy('counterSettings')}>
            <Pick
              label={copy('initialCategory')}
              values={['All', 'Favourites']}
              value={t.layout.favourites ? 'Favourites' : 'All'}
              set={v => t.setCounter({ favourites: v === 'Favourites' })}
            />
            <Pick
              label={copy('saleReturn')}
              values={['Stay on receipt', 'After 10 seconds']}
              value={t.layout.autoReturn ? 'After 10 seconds' : 'Stay on receipt'}
              set={v => t.setCounter({ autoReturn: v === 'After 10 seconds' })}
            />
            <T muted>{copy('saleReturnHint')}</T>
            <Pick
              label={copy('basketSide')}
              values={['Right', 'Left']}
              value={t.layout.left ? 'Left' : 'Right'}
              set={v => t.setCounter({ left: v === 'Left' })}
            />
            <Pick
              label={copy('basketSize')}
              values={['Standard', 'Wide']}
              value={t.layout.roomy ? 'Wide' : 'Standard'}
              set={v => t.setCounter({ roomy: v === 'Wide' })}
            />
            <Pick
              label={copy('landscapeNavigation')}
              values={['Bottom tabs', 'Side rail']}
              value={t.layout.rail ? 'Side rail' : 'Bottom tabs'}
              set={v => t.setCounter({ rail: v === 'Side rail' })}
            />
            <T muted>{copy('shortcutHelp')}</T>
          </Disclosure>
          {t.demo && <ResetDemo t={t} />}
          <Pick
            mark={v => {
              const Icon = v === 'Light' ? Sun : v === 'Dark' ? Moon : Monitor
              return <Icon color={c.ink} size={19} />
            }}
            label={copy('posAppearance')}
            value={theme}
            values={['System', 'Light', 'Dark']}
            set={setTheme}
          />
        </Box>
        {owner && (
          <Business
            locked
            config={s.config}
            save={settings =>
              void run(async () => {
                await t.submit({ type: 'settings', settings })
                go('More')
              })
            }
          />
        )}
      </Page>
    )
  if (page === 'Shift') {
    const expected = shift ? drawer(s, shift) : 0
    const cashless = terminal && (!shift || cashlessEligible(s, shift))
    const processed = shift ? paid.filter(x => x.shift === shift.id && x.payment) : []
    const total = processed.reduce((n, x) => n + x.total, 0)
    const sats = processed.reduce((n, x) => n + x.sats, 0)
    const history = s.shifts.filter(x => x.closed)
    const others = s.shifts.filter(x => !x.closed && x.user !== t.user)
    const pending = shift && s.sales.some(x => x.shift === shift.id && !x.paid)
    const blocked = (!!shift || cashless) && (t.queue.length > 0 || !!pending || !!t.b.lines.length || !!t.b.tab)
    const blockedPage = t.queue.length ? 'Queue' : pending ? 'Payments' : 'Basket'
    let count: number | undefined
    try {
      count = parseAmount(raw || '0')
    } catch {
      /* Let staff finish entering the amount. */
    }
    const difference = (count ?? 0) - expected
    return (
      <Page>
        <Box>
          {!shift && !t.b.lines.length && !t.queue.length && <Mode value={t.layout} set={t.setCounter} />}
          {cashless ? (
            <>
              <T bold size={24}>
                {copy(shift ? 'endTerminal' : 'startTerminal')}
              </T>
              {shift && (
                <>
                  <T bold size={30}>
                    {m(total)}
                  </T>
                  <T>
                    {processed.length +
                      ' ' +
                      copy(processed.length === 1 ? 'paidOne' : 'paidMany') +
                      ' · ' +
                      (sats / 1e8).toFixed(8) +
                      ' BSV'}
                  </T>
                  {processed.length > 0 && (
                    <B
                      soft
                      label={copy('exportShiftPayments')}
                      on={() => void run(() => csv('payments-shift-' + shift.id, paymentRows(processed)))}
                    />
                  )}
                  {paid.some(x => x.shift === shift.id && !x.payment) && <T muted>{copy('alsoStandalone')}</T>}
                </>
              )}
              <T muted>{copy('noDrawer')}</T>
              <TerminalRate t={t} />
            </>
          ) : (
            <>
              <T bold size={24}>
                {shift ? copy('countDrawer') : copy('startShift')}
              </T>
              {shift ? (
                <>
                  <T>{copy('countHint')}</T>
                  <T muted>Expected drawer · {m(expected)}</T>
                </>
              ) : (
                <T>{copy('startingHint')}</T>
              )}
              <Field label={shift ? 'Counted cash' : 'Starting cash'} numeric value={raw} set={V} placeholder="0.00" />
              {count === undefined ? (
                <T color={c.red}>{copy('invalidAmount')}</T>
              ) : (
                shift &&
                !!raw && (
                  <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
                    <T bold color={difference ? c.red : c.green}>
                      {difference
                        ? m(Math.abs(difference)) + (difference < 0 ? ' short' : ' extra')
                        : copy('countMatches')}
                    </T>
                    <T muted>{difference ? copy('countAgain') : copy('closeShiftHint')}</T>
                  </View>
                )
              )}
              {!!shift && !!raw && count !== undefined && !!difference && (
                <Field label={copy('differenceNote')} value={reason} set={v => D(v.slice(0, 80))} />
              )}
            </>
          )}
          {blocked && (
            <B
              soft
              label={copy(t.queue.length ? 'syncBeforeClose' : pending ? 'pendingBeforeClose' : 'basketBeforeClose')}
              on={() => go(blockedPage)}
            />
          )}
          <B
            label={cashless ? copy(shift ? 'lockTerminal' : 'openTerminal') : shift ? 'Close and lock' : 'Open shift'}
            disabled={
              t.busy ||
              blocked ||
              (cashless
                ? t.offline || (!shift && !t.bsvReady)
                : count === undefined || (!!shift && (!raw || (!!difference && !reason.trim()))))
            }
            on={() =>
              void run(async () => {
                if (cashless) {
                  if (!shift && !t.demo) await checkTerminal(t)
                  await t.submit(
                    shift
                      ? { type: 'close', count: 0, expected: 0, shift: shift.id, cashless: true }
                      : { type: 'open', float: 0, cashless: true }
                  )
                } else {
                  if (count === undefined) return
                  await t.submit(
                    shift
                      ? { type: 'close', count, expected, shift: shift.id, note: difference ? reason : undefined }
                      : { type: 'open', float: count }
                  )
                }
                if (shift) t.lock()
                else go(t.from === 'Readiness' ? 'Readiness' : 'Counter')
              })
            }
          />
        </Box>
        {shift && <ShiftReport t={t} x={shift} current />}
        {shift && !cashless && <CashLog t={t} />}
        {cashless && owner && !t.demo && <B quiet label={copy('checkShop')} on={() => go('Readiness')} />}
        <Disclosure label={copy('widgetTitle')}>
          <T muted>{copy('widgetHint')}</T>
          <Pick
            label={copy('widgetPrivacy')}
            values={['Shortcut only', 'Payment count', 'Count and total']}
            value={t.layout.widget || 'Payment count'}
            set={v => t.setCounter({ widget: v as typeof t.layout.widget })}
          />
          {t.layout.widget === 'Count and total' && <T muted>{copy('widgetTotals')}</T>}
        </Disclosure>
        {owner && !!others.length && (
          <>
            <T bold>{copy('otherShifts')}</T>
            {others.map(x => (
              <ShiftReport t={t} key={x.id} x={x} />
            ))}
          </>
        )}
        {!!history.length && (
          <Disclosure label={copy('previousShifts')}>
            {history.map(x => (
              <ShiftReport key={x.id} t={t} x={x} />
            ))}
          </Disclosure>
        )}
      </Page>
    )
  }
  if (page === 'Tabs') {
    const term = raw.trim().toLowerCase()
    const matches = s.tabs.filter(
      x => !term || [x.name, ...x.basket.lines.map(lineName)].join(' ').toLowerCase().includes(term)
    )
    const blocked = !shift || !!t.b.lines.length
    return (
      <Page>
        {!s.tabs.length && (
          <EmptyState scene="held" title={copy('held')} hint={copy('heldHint')} action={orderAction(t)} />
        )}
        {s.tabs.length > 0 && blocked && (
          <Box>
            <T>{copy(!shift ? 'shiftNeeded' : 'basketBusy')}</T>
            <B {...orderAction(t)} />
          </Box>
        )}
        {(s.tabs.length > 3 || !!raw) && (
          <Field search label={copy('searchHeld')} placeholder={copy('searchHeldHint')} value={raw} set={V} />
        )}
        {s.tabs.length > 0 && matches.length === 0 && (
          <EmptyState
            compact
            scene="search"
            title={copy('heldMissing')}
            action={{
              label: copy('clear'),
              icon: ListRestart,
              on: () => {
                Keyboard.dismiss()
                V('')
              }
            }}
          />
        )}
        {matches.map(x => (
          <Box key={x.id}>
            <T bold>
              {x.name} · {m(totals(x.basket, s.config).total)}
            </T>
            <T>{x.basket.lines.map(l => l.qty + ' × ' + lineName(l)).join(', ')}</T>
            <B
              label={copy('posResume')}
              disabled={blocked}
              on={() => {
                t.basket({ ...x.basket, tab: x.id })
                go('Counter')
              }}
            />
          </Box>
        ))}
      </Page>
    )
  }
  if (page === 'Treasury' && owner) {
    const lots = paid.filter(x => x.tender === 'BSV')
    const rows = lots.map(x => [
      x.id,
      new Date(x.at).toISOString(),
      x.txid,
      x.sats,
      x.total - x.cash,
      x.config.currency,
      x.quote?.rate,
      x.quote?.source,
      x.payment?.locationId,
      x.payment?.registerReference ?? x.payment?.externalOrderId
    ])
    return (
      <Page>
        <Statements t={t} />
        {!t.demo && t.config?.gateway && <ReceivingWallet t={t} key={t.config.owner} />}
        {!lots.length ? (
          <EmptyState scene="bsv" title={copy('emptyBsv')} hint={copy('bsvHint')} action={orderAction(t)} />
        ) : (
          <>
            <Box style={{ backgroundColor: c.wash }}>
              <T muted>{copy('bsvOriginalRate')}</T>
              <T bold size={34}>
                {m(lots.reduce((a, x) => a + x.total - x.cash, 0))}
              </T>
              <T>{(lots.reduce((a, x) => a + x.sats, 0) / 1e8).toFixed(8)} BSV</T>
              <T muted>{copy('originalSalesHelp')}</T>
            </Box>
            <B
              soft
              label={copy('posExportBSVReceipts')}
              on={() =>
                void run(() =>
                  csv('bsv', [
                    [
                      'sale',
                      'received',
                      'transaction',
                      'sats',
                      'value minor',
                      'currency',
                      'rate minor',
                      'source',
                      'location',
                      'register reference'
                    ],
                    ...rows
                  ])
                )
              }
            />
          </>
        )}
        {!!lots.length && <TreasuryTools t={t} />}
        <B soft={!lots.length} label={copy('posViewRequests')} on={() => go('Requests')} />
        {lots.map(x => (
          <B key={x.id} label={'Receipt ' + x.id} soft on={() => t.receipt(x.id)}>
            <View style={{ flex: 1 }}>
              <T bold>
                {m(x.total - x.cash)} · {x.sats} sat
              </T>
              <T muted size={14}>
                {[new Date(x.at).toLocaleString(), x.payment?.registerReference ?? x.payment?.externalOrderId]
                  .filter(Boolean)
                  .join(' · ')}
              </T>
            </View>
            <ChevronRight size={20} color={c.muted} />
          </B>
        ))}
      </Page>
    )
  }
  if (page === 'Requests')
    return (
      <Page>
        {owner && (
          <Disclosure label={copy('newWithdrawal')}>
            <Box>
              <T muted>{copy('requestOnlyHint')}</T>
              <Field label={copy('posAmount')} numeric value={raw} set={V} />
              <Field label={copy('posReason')} value={reason} set={D} />
              <B
                label={copy('request')}
                disabled={!raw || !reason || t.busy}
                on={() =>
                  void run(async () => {
                    await t.submit({ type: 'request', reason, amount: parseAmount(raw) })
                    V('')
                    D('')
                  })
                }
              />
            </Box>
          </Disclosure>
        )}
        {owner && s.requests.length > 0 && (
          <B
            soft
            label={copy('posExportRequests')}
            on={() =>
              void run(() =>
                csv('requests', [
                  [
                    'id',
                    'type',
                    'status',
                    'sale',
                    'amount minor',
                    'currency',
                    'operator',
                    'date',
                    'reason',
                    'decision note',
                    'reviewed at',
                    'returned goods'
                  ],
                  ...s.requests.map(x => [
                    x.id,
                    x.sale ? 'refund' : 'withdrawal',
                    x.status || 'requested',
                    x.sale,
                    x.amount,
                    s.config.currency,
                    x.user,
                    new Date(x.at).toISOString(),
                    x.reason,
                    x.note,
                    x.updated ? new Date(x.updated).toISOString() : '',
                    x.returns
                      ?.map(r =>
                        [
                          new Date(r.at).toISOString(),
                          'line ' + (r.line + 1),
                          r.qty,
                          r.restock ? 'restocked' : 'held out'
                        ].join(' ')
                      )
                      .join(' / ')
                  ])
                ])
              )
            }
          />
        )}
        {!s.requests.length && (
          <EmptyState
            scene="requests"
            title={copy('noRequests')}
            hint={copy(paid.length ? 'requestHelp' : 'requestStart')}
            action={
              paid.length ? { label: copy('findPaid'), icon: ReceiptText, on: () => go('Sales') } : orderAction(t)
            }
          />
        )}
        {!!s.requests.length && <T muted>{copy('aboutRequests')}</T>}
        {s.requests.map(x => (
          <Box key={x.id}>
            <T bold>
              {x.sale ? 'Refund' : 'Withdrawal'} requested · {m(x.amount)}
            </T>
            <T>{x.reason}</T>
            <Review key={x.status} t={t} x={x} />
            <T size={13} muted>
              {new Date(x.at).toLocaleString()} {x.sale && '· #' + x.sale.slice(-6)}
            </T>
          </Box>
        ))}
      </Page>
    )
  if (page === 'Audit')
    return (
      <Page>
        {!s.audit.length ? (
          <EmptyState scene="receipts" title={copy('emptyAudit')} hint={copy('auditHint')} action={orderAction(t)} />
        ) : (
          <B
            label={copy('posExportActivity')}
            on={() =>
              void run(() =>
                csv('audit', [
                  [
                    'event',
                    'date',
                    'user',
                    'shift',
                    'detail',
                    'device',
                    'order',
                    'discount',
                    'product',
                    'before',
                    'after',
                    'movement'
                  ],
                  ...s.audit.map(e => [
                    e.id,
                    new Date(e.at).toISOString(),
                    e.user,
                    e.shift,
                    e.detail,
                    e.device,
                    e.order,
                    e.discount,
                    e.product,
                    e.before,
                    e.after,
                    e.movement
                  ])
                ])
              )
            }
          />
        )}
        {s.audit.map(x => (
          <Box key={x.id}>
            <T>{x.detail}</T>
            <T muted size={13}>
              {s.staff[x.user] ?? x.user} · {new Date(x.at).toLocaleString()}
            </T>
          </Box>
        ))}
      </Page>
    )
  if (page === 'Sales') {
    const visible = terminal
      ? s.sales.filter(x => x.payment?.locationId === (t.layout.location || 'default') && (owner || x.user === t.user))
      : s.sales
    if (!visible.length)
      return (
        <Page>
          <EmptyState scene="receipts" title={copy('emptySales')} hint={copy('salesHint')} action={orderAction(t)} />
        </Page>
      )
    const prefix = receiptPrefix(t.config!.owner, chain, t.demo)
    const matches = searchSales({ ...s, sales: visible }, raw, filter, prefix)

    return (
      <Page style={{ gap: 10 }}>
        <Row>
          <View style={{ flex: 1 }}>
            <Field search label={copy('receipts')} placeholder={copy('receiptHelp')} value={raw} set={V} />
          </View>
          <B soft label={copy('scanReceipt')} style={{ alignSelf: 'flex-end' }} on={() => scan(true)}>
            <ScanLine color={c.ink} size={22} />
          </B>
        </Row>
        <Pick label={copy('filterSales')} value={filter} values={[...filters]} set={v => filterBy(v as Filter)} />
        {scanning && (
          <Scan
            close={() => scan(false)}
            on={v => {
              scan(false)
              const match = receiptFor(visible, prefix, v)
              if (match) t.receipt(match.id)
              else t.fail(copy('noReceipt'))
            }}
          />
        )}
        {!matches.length && (
          <EmptyState
            compact={!!raw.trim()}
            scene="search"
            title={copy('emptySearch')}
            action={{
              label: copy('clearFilter'),
              icon: ListRestart,
              on: () => {
                Keyboard.dismiss()
                V('')
                filterBy('All sales')
              }
            }}
          />
        )}
        {matches.map(x => {
          const title = x.lines.map(l => (l.qty > 1 ? l.qty + ' × ' : '') + lineName(l)).join(', ')
          const tender = x.paid ? (x.cash > 0 && x.tender !== 'Cash' ? 'Cash + ' : '') + x.tender : 'Pending'
          return (
            <B
              key={x.id}
              quiet
              label={'Sale ' + x.id}
              hint={title + ' ' + m(x.total) + ' ' + tender}
              style={{ backgroundColor: c.card, borderRadius: 20, paddingVertical: 14, gap: 10 }}
              on={() => (x.paid ? t.receipt(x.id) : t.ticket?.id === x.id ? go('Payment') : go('Payments'))}
            >
              <TenderMark tender={x.tender} />
              <View style={{ flex: 1, gap: 5 }}>
                <Row>
                  <T bold style={{ flex: 1 }} lines={1}>
                    {title}
                  </T>
                  <T bold>{m(x.total)}</T>
                </Row>
                <Row>
                  <T style={{ flex: 1 }} size={13} muted>
                    {new Date(x.at).toLocaleString(undefined, {
                      timeZone: x.config.zone,
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}{' '}
                    · #{x.id.slice(-6)}
                  </T>
                  <T bold size={13} color={x.paid ? c.muted : c.red}>
                    {tender}
                  </T>
                </Row>
              </View>
            </B>
          )
        })}
      </Page>
    )
  }
  if (page === 'More') {
    const names: Partial<Record<PageName, string>> = {
      Tabs: 'Held orders',
      Books: 'Accounts',
      Treasury: copy('moneyScreen'),
      Audit: 'Activity'
    }
    const restock = s.items.filter(i => !i.archived && i.stock <= lowStock).length
    const stockAlert = restock ? restock + ' to restock' : ''
    const tasks: [PageName, string, boolean][] = [
      ['Shift', 'Open your shift', !!shift],
      ['Counter', 'Complete a sale', s.sales.some(x => x.paid && x.user === t.user)]
    ]
    const term = raw.trim().toLowerCase()
    const aliases: Partial<Record<PageName, string>> = {
      Shift: 'drawer cash count float close money',
      Requests: 'refunds returns withdrawals',
      Stock: 'products prices inventory catalogue restock barcode',
      Team: 'staff cashiers permissions pairing',
      Books: 'exports tax csv',
      Treasury:
        'bsv sales bitcoin payments receiving wallet balance reconciliation rate statements accountant zip csv pdf settlement',
      Payments: 'recover lost missing unpaid pending receipt payment',
      Settings: 'appearance dark light theme shop currency tax receipts default wallet guide print sign',
      Loyalty: 'cards rewards points stamps',
      Audit: 'log history',
      Kitchen: 'preparing tickets',
      Reports: 'sales totals',
      Tabs: 'hold saved'
    }
    const showChecks = !t.demo && owner && (!term || 'go-live checks setup test network payment gateway'.includes(term))
    const columns = width >= 760 && fontScale <= 1.2
    const groups = [
      { name: 'At the counter', items: [...links.slice(0, 5), links[11]], tone: c.goldDeep },
      { name: 'Business', items: [...links.slice(5, 9), links[12]], tone: c.green },
      { name: 'Manage', items: links.slice(9, 11), tone: c.purple }
    ]
      .map(group => ({
        ...group,
        items: group.items.filter(
          ([page, , ownerOnly]) =>
            (!ownerOnly || owner) &&
            (!terminal ||
              allTools ||
              !!term ||
              ['Shift', 'Settings', 'Team', 'Audit', 'Treasury', 'Payments', 'Requests'].includes(page)) &&
            (page !== 'Kitchen' ||
              s.config.kitchen ||
              s.kitchen?.length ||
              s.sales.some(x => x.stage && x.stage !== 'Collected')) &&
            (!term || [names[page] ?? page, aliases[page], group.name].join(' ').toLowerCase().includes(term))
        )
      }))
      .filter(group => group.items.length)
    return (
      <Page style={{ gap: 12, maxWidth: columns ? 1060 : 760 }}>
        <Field search label={copy('setupCounter')} placeholder={copy('toolsHint')} value={raw} set={V} />
        {terminal && !term && (
          <B quiet label={copy(allTools ? 'fewerTools' : 'otherTools')} on={() => showAll(!allTools)} />
        )}
        {!term && t.demo && <B icon={Coffee} label={copy('exploreDemo')} on={explore} />}
        {showChecks && <B soft icon={Activity} label={copy('launchChecks')} on={() => go('Readiness')} />}
        {!term && !t.demo && !owner && tasks.some(x => !x[2]) && (
          <Disclosure label={'Getting started · ' + tasks.filter(x => x[2]).length + ' of ' + tasks.length}>
            {tasks.map(([target, title, done]) => (
              <B
                key={target}
                soft
                label={(done ? '✓ ' : '') + title}
                on={() => go(target === 'Counter' && !shift ? 'Shift' : target)}
              />
            ))}
          </Disclosure>
        )}
        {!showChecks && !groups.length && (
          <EmptyState
            compact
            scene="search"
            title={copy('noTools')}
            action={{
              label: copy('showTools'),
              icon: ListRestart,
              on: () => {
                V('')
                Keyboard.dismiss()
              }
            }}
          />
        )}
        <View
          style={{ gap: 16, flexDirection: columns ? 'row' : 'column', flexWrap: 'wrap', alignItems: 'flex-start' }}
        >
          {groups.map(group => (
            <View key={group.name} style={{ gap: 7, width: columns ? '48%' : '100%' }}>
              <T muted bold size={14} style={{ paddingLeft: 8 }}>
                {group.name}
              </T>
              <Box style={{ gap: 0, padding: 6 }}>
                {group.items.map(([v, Icon]) => (
                  <B
                    key={v}
                    label={v === 'Stock' && stockAlert ? v + ', ' + stockAlert : (names[v] ?? v)}
                    quiet
                    style={{ paddingVertical: 6 }}
                    on={() => go(v)}
                  >
                    <Mark icon={Icon} tone={group.tone} size={34} />
                    <T style={{ flex: 1 }} bold>
                      {names[v] ?? v}
                    </T>
                    {v === 'Shift' && (
                      <T size={14} color={shift ? c.green : c.muted}>
                        {shift ? 'Open' : 'Closed'}
                      </T>
                    )}
                    {v === 'Tabs' && s.tabs.length > 0 && <T muted>{s.tabs.length}</T>}
                    {v === 'Stock' && !!stockAlert && (
                      <T bold size={14} color={c.red}>
                        {stockAlert}
                      </T>
                    )}
                    {v === 'Settings' && (
                      <T size={14} muted>
                        {theme}
                      </T>
                    )}
                    <ChevronRight size={17} color={c.muted} />
                  </B>
                ))}
              </Box>
            </View>
          ))}
        </View>
        {!t.demo && <B icon={RefreshCw} soft label={copy('posSyncStore')} on={() => void run(t.refresh)} />}
        <B icon={Lock} label={t.demo ? 'Leave demo' : 'Lock till'} on={t.lock} />
      </Page>
    )
  }
  const periodPicker = page !== 'Today' && (
    <>
      <Pick
        label={copy('posPeriod')}
        values={['Today', 'Last 7 days', 'Last 30 days', 'This month', 'All sales', 'Custom']}
        value={period}
        set={Per}
      />
      {period === 'Custom' && (
        <Box>
          <Field label={copy('posFromYYYYMMDD')} value={from} set={F} />
          <Field label={copy('posToYYYYMMDD')} value={to} set={U} />
        </Box>
      )}
    </>
  )
  const shiftCard = page === 'Today' && shift && (
    <B
      quiet
      label={copy('posViewShift')}
      on={() => go('Shift')}
      style={{ padding: 18, backgroundColor: c.wash, borderRadius: 22 }}
    >
      <Mark icon={Wallet} tone={c.accentText} />
      <View style={{ flex: 1, gap: 4 }}>
        <T bold>{m(drawer(s, shift))} in the drawer</T>
        <T size={14} muted>
          Shift opened {new Date(shift.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
        </T>
      </View>
      <ChevronRight color={c.accentText} size={20} />
    </B>
  )
  if (!range.valid)
    return (
      <Page>
        {periodPicker}
        <T muted>{copy('booksEnterTwoDatesInOrder')}</T>
      </Page>
    )
  const data =
    owner && page !== 'Today'
      ? accountingExport(s, range, { demo: t.demo, network: chain, owner: t.config!.owner })
      : undefined
  if (!sales.length && page !== 'Books' && !data?.entries.length && !data?.events.length) {
    const canExpand = page !== 'Today' && paid.some(x => !x.payment)
    const pending = s.sales.some(x => !x.paid)
    return (
      <Page>
        {periodPicker}
        <EmptyState
          scene="report"
          title={terminal ? copy('externalBooks') : copy(period === 'Today' ? 'emptyToday' : 'emptyPeriod')}
          hint={
            terminal ? copy('processedToday') : copy(canExpand ? 'otherPeriod' : pending ? 'pendingHint' : 'reportHint')
          }
          action={
            terminal
              ? { label: copy('processedToday'), icon: BarChart3, on: () => go('Today') }
              : canExpand
                ? { label: copy('allSales'), icon: BarChart3, on: () => Per('All sales') }
                : pending
                  ? { label: copy('checkSales'), icon: ReceiptText, on: () => go('Sales') }
                  : orderAction(t)
          }
        />
        {shiftCard}
        {page === 'Today' && owner && <B soft icon={BarChart3} label={copy('posReports')} on={() => go('Reports')} />}
      </Page>
    )
  }
  const cash = sales.reduce((a, x) => a + Math.min(x.cash, x.total), 0)
  const tax = data?.tax ?? sales.reduce((a, x) => a + x.tax, 0)
  const tips = data?.tips ?? sales.reduce((a, x) => a + (x.config.tipRate === undefined ? x.tip : 0), 0)
  const bands = data?.bands ?? []
  return (
    <Page>
      {periodPicker}
      <View style={{ gap: 5 }}>
        <T muted center>
          {data ? 'Sales after credits' : period === 'Today' ? 'Taken today' : period}
        </T>
        <T size={46} bold center>
          {m(data?.total ?? total)}
        </T>
        {sales.length > 0 && (
          <T center muted>
            {sales.length} {sales.length === 1 ? 'sale' : 'sales'} · {m(Math.round(total / sales.length))} average
            before credits
          </T>
        )}
        {!!data?.refunds && (
          <T center muted>
            {m(data.gross)} received · {m(data.refunds)} credited
          </T>
        )}
      </View>
      <B label={copy('start')} icon={Store} on={() => go(shift ? 'Counter' : 'Shift')} />
      {shiftCard}
      {page === 'Books' && data && <CloseTools t={t} data={data} />}
      {sales.length > 0 && (
        <View style={{ gap: 6 }}>
          <Row>
            <T style={{ flex: 1 }} bold size={19}>
              {data ? 'Payments before credits' : copy('sold')}
            </T>
            {page === 'Today' && owner && (
              <B label={copy('posReports')} quiet on={() => go('Reports')}>
                <T bold color={c.accentText}>
                  {copy('posReports')}
                </T>
              </B>
            )}
          </Row>
          <Box style={{ gap: 18, padding: 20 }}>
            {[...new Set<Tender>(['BSV', 'Cash', ...sales.map(x => x.tender)])].map(k => {
              const part =
                k === 'Cash' ? cash : sales.filter(x => x.tender === k).reduce((a, x) => a + x.total - x.cash, 0)
              const count = sales.filter(x => (k === 'Cash' ? x.cash > 0 : x.tender === k)).length
              return (
                <Row key={k}>
                  <TenderMark tender={k} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <T bold>{k === 'BSV' ? 'Bitcoin SV' : k}</T>
                    <T muted size={14}>
                      {count} {count === 1 ? 'sale' : 'sales'} · {total ? Math.round((part / total) * 100) : 0}%
                    </T>
                  </View>
                  <T bold size={18}>
                    {m(part)}
                  </T>
                </Row>
              )
            })}
          </Box>
        </View>
      )}
      {page === 'Reports' && owner && sales.length > 0 && <Overview t={t} range={range} />}
      <Disclosure label={copy('breakdown')}>
        <Box>
          {Object.entries({
            'Revenue before tax': m(data?.net ?? total - tax - tips),
            Tax: m(tax),
            Tips: m(tips),
            'Open payments': s.sales.filter(x => !x.paid).length,
            'BSV received': sales.reduce((a, x) => a + x.sats, 0) + ' sat'
          }).map(([k, v]) => (
            <Row key={k}>
              <T muted style={{ flex: 1 }}>
                {k}
              </T>
              <T bold>{v}</T>
            </Row>
          ))}
        </Box>
      </Disclosure>
      {page === 'Reports' && owner && (
        <Box>
          <T bold size={20}>
            {copy('booksTaxByRate')}
          </T>
          {bands.map(b => (
            <Row key={JSON.stringify([b.code, b.rate, b.jurisdiction, b.registration])}>
              <T style={{ flex: 1 }}>
                {b.code} · {b.rate / 100}% · {m(b.net)} net
              </T>
              <T bold>{m(b.tax)}</T>
            </Row>
          ))}
        </Box>
      )}
      {data && (
        <Disclosure label={copy('exportFiles')}>
          <B soft label={copy('statements')} on={() => t.go('Treasury')} />
          <Exports t={t} data={data} />
          <B
            label={copy('posExportSalesCSV')}
            soft
            on={() =>
              void run(() =>
                csv('sales', [
                  [
                    'id',
                    'invoice',
                    'transaction',
                    'date',
                    'currency',
                    'gross',
                    'discount',
                    'tax',
                    'tip',
                    'total',
                    'sats',
                    'rate',
                    'source',
                    'cash received',
                    'tender',
                    'labelled units',
                    'receipt',
                    'posted',
                    'scope',
                    'net revenue',
                    'business extra net',
                    'tax on extra'
                  ],
                  ...sales.map(x => [
                    x.id,
                    x.invoice,
                    x.txid,
                    new Date(x.at).toISOString(),
                    x.config.currency,
                    x.gross + discounts(x) - x.discount,
                    discounts(x),
                    x.tax,
                    x.tip,
                    x.total,
                    x.sats,
                    x.quote?.rate,
                    x.quote?.source,
                    x.cash,
                    x.tender,
                    x.lines
                      .filter(l => l.passport)
                      .map(l => [l.passport!.gtin, l.passport!.serial].filter(Boolean).join('/'))
                      .join(' | '),
                    x.receiptNo,
                    new Date(x.postedAt ?? x.at).toISOString(),
                    data.scope,
                    x.subtotal,
                    x.config.tipRate === undefined ? 0 : x.tip - tipTax(x, x.config),
                    tipTax(x, x.config)
                  ])
                ])
              )
            }
          />
        </Disclosure>
      )}
      {page === 'Books' && data && <Ledger data={data} />}
    </Page>
  )
}
