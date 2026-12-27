import { productPhoto } from './productPhoto'
import { ShiftReport } from './ShiftReport'
import { withExtra } from './catalogue'
import { Kitchen, CashLog, Review, Overview, Health } from './Operations'
import { calendar, periodSales, taxSummary, validDay } from './reports'
import { lineName } from './store'
import { Details, ImportProducts } from './CatalogueEditor'
import { lowStock, stockList } from './inventory'
import { EmptyState, orderAction } from './EmptyState'
import { Scan } from './Counter'
import { chain } from './gateway'
import { receiptPrefix, receiptFor, filters, searchSales, type Filter } from './receipts'
import { catalogueCode } from './passport'
import { TenderMark, Mark, ProductMark } from './marks'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Image, Share, Keyboard, useWindowDimensions } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import {
  ChefHat,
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
export async function csv(name: string, rows: unknown[][]) {
  const text = rows
    .map(row =>
      row
        .map(
          v =>
            '"' +
            String(v ?? '')
              .replace(/^([\s]*[=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"'
        )
        .join(',')
    )
    .join('\r\n')
  const file = new File(Paths.cache, 'merchant-' + name + '.csv')
  file.create({ overwrite: true })
  file.write(text)
  if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri, { mimeType: 'text/csv' })
  else await Share.share({ message: text })
}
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
export function Office({ t, theme, setTheme }: { t: Till; theme: string; setTheme: (s: string) => void }) {
  const { width, fontScale } = useWindowDimensions()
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
  const range = periodSales(s, period, from, to),
    { sales } = range
  if (page === 'Queue')
    return (
      <Page>
        <T bold size={21}>
          {t.queue.length + ' cash sales to sync'}
        </T>
        <T>Cash already collected. These sales are saved on this till. Sync before closing or switching staff.</T>
        <B
          label={copy('posSyncCashSales')}
          disabled={t.busy || t.offline || !t.queue.length}
          on={() => void run(t.flush)}
        />
        <B soft label={copy('posBackToCounter')} on={() => go('Counter')} />
        {[...t.queue].reverse().map(x => (
          <Box key={x.id}>
            <T bold>{'#' + x.id.slice(-6) + ' · ' + m(x.action.offline!.total)}</T>
            <T>{x.action.basket.lines.map(l => l.qty + ' × ' + lineName(l)).join(', ')}</T>
            <T bold>{'Change · ' + m(x.action.cash - x.action.offline!.total)}</T>
            {t.conflict === x.id && (
              <Disclosure label={copy('posStoreRejectedThisOrder')}>
                <T>Check with the owner. Retry after fixing stock or return the cash before removing it.</T>
                <B alert label={copy('posIReturnedTheCashLogCancellation')} on={() => void run(t.returnRejected)} />
              </Disclosure>
            )}
          </Box>
        ))}
      </Page>
    )
  if (page === 'Kitchen') return <Kitchen t={t} />
  if (page === 'Payments' && owner) return <Health t={t} />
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
    ['Payments', Activity, true]
  ]
  if (page === 'Stock') return <Stock t={t} />
  if (page === 'Team') return <Team t={t} />
  if (page === 'Settings')
    return (
      <Page>
        <Box>
          <Pick
            mark={v => <TenderMark tender={v as Tender} />}
            label={copy('posDefaultPayment')}
            value={t.preferred}
            values={['BSV', 'Cash']}
            set={t.rememberTender}
          />
          {t.demo && (
            <Disclosure label={copy('posResetDemo')}>
              <T>This deletes practice orders, cards and stock changes on this device.</T>
              <B alert label={copy('posDeletePracticeData')} on={t.resetDemo} />
            </Disclosure>
          )}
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
    const history = s.shifts.filter(x => x.closed)
    const others = s.shifts.filter(x => !x.closed && x.user !== t.user)
    const pending = shift && s.sales.some(x => x.shift === shift.id && !x.paid)
    const blocked = !!shift && (t.queue.length > 0 || !!pending || !!t.b.lines.length)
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
                  {difference ? m(Math.abs(difference)) + (difference < 0 ? ' short' : ' extra') : copy('countMatches')}
                </T>
                <T muted>{difference ? copy('countAgain') : copy('closeShiftHint')}</T>
              </View>
            )
          )}
          {!!shift && !!raw && count !== undefined && !!difference && (
            <Field label={copy('differenceNote')} value={reason} set={v => D(v.slice(0, 80))} />
          )}
          {blocked && (
            <B
              soft
              label={copy(t.queue.length ? 'syncBeforeClose' : pending ? 'pendingBeforeClose' : 'basketBeforeClose')}
              on={() => go(blockedPage)}
            />
          )}
          <B
            label={shift ? 'Close and lock' : 'Open shift'}
            disabled={
              t.busy || count === undefined || blocked || (!!shift && (!raw || (!!difference && !reason.trim())))
            }
            on={() =>
              void run(async () => {
                if (count === undefined) return
                await t.submit(
                  shift
                    ? { type: 'close', count, expected, shift: shift.id, note: difference ? reason : undefined }
                    : { type: 'open', float: count }
                )
                if (shift) t.lock()
                else go('Counter')
              })
            }
          />
        </Box>
        {shift && <ShiftReport t={t} x={shift} current />}
        {shift && <CashLog t={t} />}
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
      x.quote?.source
    ])
    return (
      <Page>
        {!lots.length ? (
          <EmptyState scene="bsv" title={copy('emptyBsv')} hint={copy('bsvHint')} action={orderAction(t)} />
        ) : (
          <>
            <Box style={{ backgroundColor: c.wash }}>
              <T muted>BSV payments at the original exchange rate</T>
              <T bold size={34}>
                {m(lots.reduce((a, x) => a + x.total - x.cash, 0))}
              </T>
              <T>{(lots.reduce((a, x) => a + x.sats, 0) / 1e8).toFixed(8)} BSV</T>
              <T muted>For your current balance, check the shop’s wallet.</T>
            </Box>
            <B
              soft
              label={copy('posExportBSVReceipts')}
              on={() =>
                void run(() =>
                  csv('bsv', [
                    ['sale', 'received', 'transaction', 'sats', 'value minor', 'currency', 'rate minor', 'source'],
                    ...rows
                  ])
                )
              }
            />
          </>
        )}
        <B soft={!lots.length} label={copy('posViewRequests')} on={() => go('Requests')} />
        {lots.map(x => (
          <B key={x.id} label={'Receipt ' + x.id} soft on={() => t.receipt(x.id)}>
            <View style={{ flex: 1 }}>
              <T bold>
                {m(x.total - x.cash)} · {x.sats} sat
              </T>
              <T muted size={14}>
                {new Date(x.at).toLocaleString()}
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
              <T muted>This saves a note for the owner. It won’t send any money.</T>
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
    if (!s.sales.length)
      return (
        <Page>
          <EmptyState scene="receipts" title={copy('emptySales')} hint={copy('salesHint')} action={orderAction(t)} />
        </Page>
      )
    const prefix = receiptPrefix(t.config!.owner, chain, t.demo)
    const matches = searchSales(s, raw, filter, prefix)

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
              const match = receiptFor(s.sales, prefix, v)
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
              on={() =>
                x.paid ? t.receipt(x.id) : t.ticket?.id === x.id ? go('Payment') : t.fail(copy('pendingTill'))
              }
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
      Treasury: 'BSV sales',
      Audit: 'Activity'
    }
    const restock = s.items.filter(i => !i.archived && i.stock <= lowStock).length
    const stockAlert = restock ? restock + ' to restock' : ''
    const tasks: [PageName, string, boolean][] = [
      ['Shift', 'Open your shift', !!shift],
      ['Counter', 'Complete a sale', s.sales.some(x => x.paid && x.user === t.user)]
    ]
    if (owner)
      tasks.unshift(
        ['Settings', 'Confirm shop details', !!s.config.zone],
        ['Stock', 'Add products', s.items.some(i => !i.archived)],
        ['Team', 'Approve a cashier', Object.keys(s.staff).length > 0],
        ['Loyalty', 'Choose a reward', s.items.some(x => x.id === s.program.reward)]
      )
    const term = raw.trim().toLowerCase()
    const aliases: Partial<Record<PageName, string>> = {
      Shift: 'drawer cash count float close money',
      Requests: 'refunds returns withdrawals',
      Stock: 'products prices inventory catalogue restock barcode',
      Team: 'staff cashiers permissions pairing',
      Books: 'exports tax csv',
      Treasury: 'bitcoin payments',
      Settings: 'appearance dark light theme shop currency tax receipts default',
      Loyalty: 'cards rewards stamps',
      Audit: 'log history',
      Kitchen: 'preparing tickets',
      Reports: 'sales totals',
      Tabs: 'hold saved'
    }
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
        {!term && tasks.some(x => !x[2]) && (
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
        {!groups.length && (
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
        <T muted>Enter two dates in order, for example 2026-01-31.</T>
      </Page>
    )
  if (!sales.length) {
    const canExpand = page !== 'Today' && paid.length > 0
    const pending = s.sales.some(x => !x.paid)
    return (
      <Page>
        {periodPicker}
        <EmptyState
          scene="report"
          title={copy(period === 'Today' ? 'emptyToday' : 'emptyPeriod')}
          hint={copy(
            canExpand ? 'otherPeriod' : pending ? 'pendingHint' : page === 'Books' ? 'accountsHint' : 'reportHint'
          )}
          action={
            canExpand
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
  const tax = sales.reduce((a, x) => a + x.tax, 0),
    tips = sales.reduce((a, x) => a + x.tip, 0)
  const bands = taxSummary(sales)
  const ledger = sales.flatMap(x =>
    [
      ['Cash', Math.min(x.cash, x.total), 0],
      [x.tender, x.total - Math.min(x.cash, x.total), 0],
      ['Revenue', 0, x.subtotal],
      ['Tips', 0, x.tip],
      ['Tax', 0, x.tax]
    ]
      .filter(r => r[1] || r[2])
      .map(r => [x.id, x.invoice, x.txid, x.at, x.user, x.shift, ...r])
  )
  return (
    <Page>
      {periodPicker}
      <View style={{ gap: 5 }}>
        <T muted center>
          {period === 'Today' ? 'Taken today' : period}
        </T>
        <T size={46} bold center>
          {m(total)}
        </T>
        <T center muted>
          {sales.length} {sales.length === 1 ? 'sale' : 'sales'} · {m(Math.round(total / (sales.length || 1)))} average
        </T>
      </View>
      <B label={copy('start')} icon={Store} on={() => go(shift ? 'Counter' : 'Shift')} />
      {shiftCard}
      <View style={{ gap: 6 }}>
        <Row>
          <T style={{ flex: 1 }} bold size={19}>
            {copy('sold')}
          </T>
          {page === 'Today' && owner && (
            <B label={copy('posReports')} quiet on={() => go('Reports')}>
              <T bold color={c.accentText}>
                Reports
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
      {page === 'Reports' && owner && <Overview t={t} range={range} />}
      <Disclosure label={copy('breakdown')}>
        <Box>
          {Object.entries({
            'Sales before tax and tips': m(total - tax - tips),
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
            Tax by rate
          </T>
          {bands.map(b => (
            <Row key={b.rate}>
              <T style={{ flex: 1 }}>
                {b.rate / 100}% · {m(b.net)} net
              </T>
              <T bold>{m(b.tax)}</T>
            </Row>
          ))}
          <B
            soft
            label={copy('posExportTaxSummary')}
            on={() =>
              void run(() =>
                csv('tax', [
                  ['period', 'currency', 'rate bps', 'net minor', 'tax minor'],
                  ...bands.map(b => [period, s.config.currency, b.rate, b.net, b.tax])
                ])
              )
            }
          />
        </Box>
      )}
      {owner && (
        <Disclosure label={copy('exportFiles')}>
          <B
            label={copy('posExportJournalCSV')}
            soft
            on={() =>
              void run(() =>
                csv('journal', [
                  [
                    'order',
                    'invoice',
                    'transaction',
                    'time',
                    'operator',
                    'shift',
                    'account',
                    'debit minor',
                    'credit minor'
                  ],
                  ...ledger
                ])
              )
            }
          />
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
                    'labelled units'
                  ],
                  ...sales.map(x => [
                    x.id,
                    x.invoice,
                    x.txid,
                    new Date(x.at).toISOString(),
                    x.config.currency,
                    x.gross,
                    x.discount,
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
                      .join(' | ')
                  ])
                ])
              )
            }
          />
        </Disclosure>
      )}
      {page === 'Books' &&
        ledger.map((r, i) => (
          <Row key={i}>
            <T style={{ flex: 1 }}>{r[6]}</T>
            <T>
              {r[7] ? 'Debit' : 'Credit'} {m(Number(r[7] || r[8]))}
            </T>
          </Row>
        ))}
    </Page>
  )
}
