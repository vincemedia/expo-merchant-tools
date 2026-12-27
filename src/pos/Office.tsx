import { lowStock, stockList } from './inventory'
import { Scan } from './Counter'
import { chain } from './gateway'
import { receiptPrefix, receiptFor, filters, searchSales, type Filter } from './receipts'
import { catalogueCode } from './passport'
import { TenderMark, Mark, ProductMark } from './marks'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Share } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import {
  Search,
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
function Stock({ t }: { t: Till }) {
  const [item, I] = useState<Item>(),
    [original, remember] = useState<Item>(),
    [filter, filterBy] = useState<keyof ReturnType<typeof stockList>>('All'),
    [price, P] = useState(''),
    [qty, Q] = useState(''),
    [search, S] = useState('')
  const c = useColors()
  const groups = stockList(t.s.items, search)
  const products = groups[filter]
  const keys = Object.keys(groups) as (keyof typeof groups)[]
  const labels = keys.map(k => k + ' (' + groups[k].length + ')')
  const count = /^\d+$/.test(qty) ? Number(qty) : NaN
  const stale = t.error.startsWith('Product changed')
  function edit(i: Item, existing = true) {
    t.fail('')
    remember(existing ? i : undefined)
    I(i)
    P((i.price / 100).toFixed(2))
    Q(String(i.stock))
  }
  return (
    <Page>
      <B
        label={copy('stock')}
        on={() => edit({ name: '', price: 0, stock: 0, category: 'Coffee', barcode: '', id: randomId() }, false)}
      />
      <Field label={copy('searchProducts')} value={search} set={S} />
      <Seg values={labels} value={labels[keys.indexOf(filter)]} set={v => filterBy(keys[labels.indexOf(v)])} />
      {filter === 'Low' && products.length > 0 && (
        <T muted size={14}>
          Products with 1 to {lowStock} units left
        </T>
      )}
      {!products.length ? (
        <Box>
          <T muted center>
            {search
              ? copy('emptyStock')
              : filter === 'Low'
                ? 'No products are running low.'
                : filter === 'Out'
                  ? 'Nothing is sold out.'
                  : 'Add your first product to start selling.'}
          </T>
          {(!!search || filter !== 'All') && (
            <B
              label={copy('clearFilter')}
              soft
              on={() => {
                S('')
                filterBy('All')
              }}
            />
          )}
        </Box>
      ) : null}
      {products.map(i => (
        <B
          key={i.id}
          quiet
          label={i.name}
          hint={i.stock + ' in stock'}
          style={{ backgroundColor: c.card, borderRadius: 18 }}
          on={() => edit(i)}
        >
          <ProductMark name={i.name} category={i.category} />
          <View style={{ flex: 1, gap: 3 }}>
            <T bold>{i.name}</T>
            <T size={14} color={i.stock <= lowStock ? c.red : c.muted}>
              {i.stock ? i.stock + ' left' : 'Sold out'} · {i.category}
            </T>
          </View>
          <T>{money(i.price, t.s.config.currency)}</T>
        </B>
      ))}
      {item && (
        <Sheet
          title={original ? 'Edit product' : 'Add product'}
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
          <Field label="Price" numeric value={price} set={P} />
          <Field label="Stock" numeric value={qty} set={Q} />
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
          {original && Number.isFinite(count) && count !== original.stock && (
            <T muted>
              Stock after saving · {original.stock} → {count}
            </T>
          )}
          <B
            label="Save product"
            disabled={!item.name.trim() || !item.category.trim() || t.busy || stale}
            on={() =>
              void t.run(async () => {
                check(count <= 100000000 && parseAmount(price) > 0, 'Enter whole units and a positive price')
                await t.submit({
                  type: 'item',
                  expected: original,
                  item: { ...item, barcode: catalogueCode(item.barcode), price: parseAmount(price), stock: count }
                })
                I(undefined)
              })
            }
          />
          {!!t.error && <T color={c.red}>{t.error}</T>}
          {stale && (
            <B
              soft
              icon={RefreshCw}
              label="Reload product"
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
  const { s, shift, owner, go, page, run } = t,
    c = useColors(),
    [raw, V] = useState(''),
    [reason, D] = useState(''),
    [period, Per] = useState('Today'),
    [filter, filterBy] = useState<Filter>('All sales'),
    [scanning, scan] = useState(false)
  const m = (n: number) => money(n, s.config.currency),
    paid = s.sales.filter(x => x.paid)
  const today = paid.filter(x => new Date(x.at).toDateString() === new Date().toDateString()),
    sales =
      period === 'Today'
        ? today
        : period === 'All sales'
          ? paid
          : paid.filter(x => {
              const start = new Date()
              start.setHours(0, 0, 0, 0)
              if (period === 'This month') start.setDate(1)
              else start.setDate(start.getDate() - (period === 'Last 7 days' ? 6 : 29))
              return x.at >= start.getTime()
            })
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
    ['Settings', Settings]
  ]
  if (page === 'Stock') return <Stock t={t} />
  if (page === 'Team') return <Team t={t} />
  if (page === 'Settings')
    return (
      <Page>
        <Box>
          <Pick label="Appearance" value={theme} values={['System', 'Light', 'Dark']} set={setTheme} />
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
            {shift ? 'Count the drawer' : 'Start your shift'}
          </T>
          {shift ? (
            <>
              <T>Count all the notes and coins, including the cash you started with.</T>
              <T muted>Expected drawer · {m(expected)}</T>
            </>
          ) : (
            <T>Enter the cash in the drawer before your first sale. Leave it at zero if the drawer is empty.</T>
          )}
          <Field label={shift ? 'Counted cash' : 'Starting cash'} numeric value={raw} set={V} placeholder="0.00" />
          {count === undefined ? (
            <T color={c.red}>{copy('invalidAmount')}</T>
          ) : (
            shift &&
            !!raw && (
              <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
                <T bold color={difference ? c.red : c.green}>
                  {difference ? m(Math.abs(difference)) + (difference < 0 ? ' short' : ' extra') : 'Your count matches'}
                </T>
                <T muted>
                  {difference
                    ? 'Count again. If it’s still different, let the owner know. Save the amount you actually counted.'
                    : 'Closing your shift saves the count and locks this till.'}
                </T>
              </View>
            )
          )}
          <B
            label={shift ? 'Close and lock' : 'Open shift'}
            disabled={t.busy || count === undefined || (!!shift && !raw)}
            on={() =>
              void run(async () => {
                if (count === undefined) return
                await t.submit(shift ? { type: 'close', count } : { type: 'open', float: count })
                if (shift) t.lock()
                else go('Counter')
              })
            }
          />
        </Box>
        {!!history.length && (
          <Disclosure label="Previous shifts">
            {history.map(x => (
              <Box key={x.id}>
                <T bold>{new Date(x.closed!).toLocaleString()}</T>
                <T>
                  Counted {m(x.count!)} · Difference {m(x.count! - drawer(s, x))}
                </T>
              </Box>
            ))}
          </Disclosure>
        )}
      </Page>
    )
  }
  if (page === 'Tabs')
    return (
      <Page>
        {!s.tabs.length && (
          <Box style={{ alignItems: 'center', padding: 28 }}>
            <Mark icon={Bookmark} tone={c.blue} />
            <T bold>{copy('held')}</T>
            <T muted center>
              {copy('heldHint')}
            </T>
            <B soft label="Back to counter" on={() => go('Counter')} />
          </Box>
        )}
        {s.tabs.map(x => (
          <Box key={x.id}>
            <T bold>
              {x.name} · {m(totals(x.basket, s.config).total)}
            </T>
            <T>{x.basket.lines.map(l => l.qty + ' × ' + l.name).join(', ')}</T>
            <B
              label="Resume"
              disabled={!!t.b.lines.length || !shift}
              on={() => {
                t.basket({ ...x.basket, tab: x.id })
                go('Counter')
              }}
            />
          </Box>
        ))}
        {!!t.b.lines.length && <T muted>Hold or complete your current order first.</T>}
      </Page>
    )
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
        <Box style={{ backgroundColor: c.wash }}>
          <T muted>BSV payments at the original exchange rate</T>
          <T bold size={34}>
            {m(lots.reduce((a, x) => a + x.total - x.cash, 0))}
          </T>
          <T>{(lots.reduce((a, x) => a + x.sats, 0) / 1e8).toFixed(8)} BSV</T>
          <T muted>For your current balance, check the shop’s wallet.</T>
        </Box>
        <B label="View requests" on={() => go('Requests')} />
        <B
          soft
          label="Export BSV receipts"
          on={() =>
            void run(() =>
              csv('bsv', [
                ['sale', 'received', 'transaction', 'sats', 'value minor', 'currency', 'rate minor', 'source'],
                ...rows
              ])
            )
          }
        />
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
          <Disclosure label="New withdrawal request">
            <Box>
              <T muted>This saves a note for the owner. It won’t send any money.</T>
              <Field label="Amount" numeric value={raw} set={V} />
              <Field label="Reason" value={reason} set={D} />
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
            label="Export requests"
            on={() =>
              void run(() =>
                csv('requests', [
                  ['id', 'type', 'status', 'sale', 'amount minor', 'currency', 'operator', 'date', 'reason'],
                  ...s.requests.map(x => [
                    x.id,
                    x.sale ? 'refund' : 'withdrawal',
                    'requested',
                    x.sale,
                    x.amount,
                    s.config.currency,
                    x.user,
                    new Date(x.at).toISOString(),
                    x.reason
                  ])
                ])
              )
            }
          />
        )}
        {!s.requests.length && (
          <Box>
            <T bold>{copy('noRequests')}</T>
            <T muted>To ask for a refund, open a paid receipt in Sales and tap Request a refund.</T>
          </Box>
        )}
        {!!s.requests.length && <T muted>These are requests only. No money has been sent.</T>}
        {s.requests.map(x => (
          <Box key={x.id}>
            <T bold>
              {x.sale ? 'Refund' : 'Withdrawal'} requested · {m(x.amount)}
            </T>
            <T>{x.reason}</T>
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
        <B
          label="Export activity"
          on={() =>
            void run(() =>
              csv('audit', [
                ['event', 'date', 'user', 'shift', 'detail'],
                ...s.audit.map(e => [e.id, new Date(e.at).toISOString(), e.user, e.shift, e.detail])
              ])
            )
          }
        />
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
    const term = raw.trim().toLowerCase()
    const prefix = receiptPrefix(t.config!.owner, chain, t.demo)
    const matches = searchSales(s, raw, filter, prefix)
    const filtered = !!term || filter !== 'All sales'
    return (
      <Page style={{ gap: 10 }}>
        <Row>
          <View style={{ flex: 1 }}>
            <Field label={copy('receipts')} placeholder={copy('receiptHelp')} value={raw} set={V} />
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
          <Box style={{ alignItems: 'center', padding: 26 }}>
            <Mark icon={filtered ? Search : ReceiptText} tone={c.blue} />
            <T center muted>
              {filtered ? copy('emptySearch') : copy('emptySales')}
            </T>
            <B
              soft
              label={filtered ? copy('clearFilter') : copy('start')}
              on={() => {
                if (filtered) {
                  V('')
                  filterBy('All sales')
                } else go(shift ? 'Counter' : 'Shift')
              }}
            />
          </Box>
        )}
        {matches.map(x => {
          const title = x.lines.map(l => (l.qty > 1 ? l.qty + ' × ' : '') + l.name).join(', ')
          const tender = x.paid ? (x.cash > 0 && x.tender !== 'Cash' ? 'Cash + ' : '') + x.tender : 'Pending'
          return (
            <B
              key={x.id}
              quiet
              label={'Sale ' + x.id}
              hint={title + ' ' + m(x.total) + ' ' + tender}
              style={{ backgroundColor: c.card, borderRadius: 20, paddingVertical: 14, gap: 10 }}
              on={() =>
                x.paid
                  ? t.receipt(x.id)
                  : t.ticket?.id === x.id
                    ? go('Payment')
                    : t.fail('Resolve on the original till')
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
    const restock = s.items.filter(i => i.stock <= lowStock).length
    const stockAlert = restock ? restock + ' to restock' : ''
    const groups = [
      { name: 'At the counter', items: links.slice(0, 5), tone: '#2368cb' },
      { name: 'Business', items: links.slice(5, 9), tone: '#18794e' },
      { name: 'Manage', items: links.slice(9), tone: '#7843aa' }
    ]
    return (
      <Page>
        {groups.map(group => {
          const entries = group.items.filter(x => !x[2] || owner)
          return entries.length ? (
            <View key={group.name} style={{ gap: 7 }}>
              <T muted bold size={14} style={{ paddingLeft: 8 }}>
                {group.name}
              </T>
              <Box style={{ gap: 0, padding: 6 }}>
                {entries.map(([v, Icon]) => (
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
          ) : null
        })}
        {!t.demo && <B icon={RefreshCw} soft label="Sync store" on={() => void run(t.refresh)} />}
        <B icon={Lock} label={t.demo ? 'Leave demo' : 'Lock till'} on={t.lock} />
      </Page>
    )
  }
  const cash = sales.reduce((a, x) => a + Math.min(x.cash, x.total), 0)
  const tax = sales.reduce((a, x) => a + x.tax, 0),
    tips = sales.reduce((a, x) => a + x.tip, 0)
  const bands = [...new Set(sales.map(x => x.config.tax))].map(rate => {
    const orders = sales.filter(x => x.config.tax === rate)
    return { rate, net: orders.reduce((sum, x) => sum + x.subtotal, 0), tax: orders.reduce((sum, x) => sum + x.tax, 0) }
  })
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
      {page !== 'Today' && (
        <Pick
          label="Period"
          values={['Today', 'Last 7 days', 'Last 30 days', 'This month', 'All sales']}
          value={period}
          set={Per}
        />
      )}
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
      {page === 'Today' && shift && (
        <B
          quiet
          label="View shift"
          on={() => go('Shift')}
          style={{ padding: 18, backgroundColor: c.wash, borderRadius: 22 }}
        >
          <Mark icon={Wallet} tone={c.blue} />
          <View style={{ flex: 1, gap: 4 }}>
            <T bold>{m(drawer(s, shift))} in the drawer</T>
            <T size={14} muted>
              Shift opened {new Date(shift.at).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
            </T>
          </View>
          <ChevronRight color={c.blue} size={20} />
        </B>
      )}
      <View style={{ gap: 6 }}>
        <Row>
          <T style={{ flex: 1 }} bold size={19}>
            {copy('sold')}
          </T>
          {page === 'Today' && owner && (
            <B label="Reports" quiet on={() => go('Reports')}>
              <T bold color={c.blue}>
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
      <Disclosure label="Sales breakdown">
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
            label="Export tax summary"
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
        <Disclosure label="Export files">
          <B
            label="Export journal CSV"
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
            label="Export sales CSV"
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
