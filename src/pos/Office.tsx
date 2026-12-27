import React, { useState } from 'react'
import { View, Share } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import {
  ArrowUpRight,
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
import { B, T, Box, Row, Field, Page, useColors, Pick, Sheet } from './ui'
import { drawer, money, parseAmount, check, totals, type Item } from './store'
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
    [price, P] = useState(''),
    [qty, Q] = useState(''),
    [search, S] = useState('')
  function edit(i: Item) {
    I(i)
    P((i.price / 100).toFixed(2))
    Q(String(i.stock))
  }
  return (
    <Page>
      <B
        label="Add product"
        on={() => edit({ name: '', price: 0, stock: 0, category: 'Coffee', barcode: '', id: randomId() })}
      />
      <Field label="Search products" value={search} set={S} />
      {t.s.items
        .filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
        .map(i => (
          <B key={i.id} quiet label={i.name} on={() => edit(i)}>
            <T bold style={{ flex: 1 }}>
              {i.name}
            </T>
            <T muted>{i.stock} left</T>
            <T>{money(i.price, t.s.config.currency)}</T>
          </B>
        ))}
      {item && (
        <Sheet title="Product" close={() => I(undefined)}>
          {(['name', 'category', 'barcode'] as const).map(f => (
            <Field key={f} label={f[0].toUpperCase() + f.slice(1)} value={item[f]} set={v => I({ ...item, [f]: v })} />
          ))}
          <Field label="Price" numeric value={price} set={P} />
          <Field label="Stock" numeric value={qty} set={Q} />
          <B
            label="Save product"
            disabled={!item.name.trim() || !item.category.trim() || t.busy}
            on={() =>
              void t.run(async () => {
                check(/^\d+$/.test(qty) && parseAmount(price) > 0, 'Enter stock and a positive price')
                await t.submit({ type: 'item', item: { ...item, price: parseAmount(price), stock: Number(qty) } })
                I(undefined)
              })
            }
          />
          {!!t.error && <T>{t.error}</T>}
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
    [period, Per] = useState('Today')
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
    ['Team', Users, true],
    ['Reports', BarChart3, true],
    ['Books', BookOpen, true],
    ['Audit', History, true],
    ['Settings', Settings],
    ['Treasury', Wallet, true]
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
  if (page === 'Shift')
    return (
      <Page>
        <Box>
          <T bold size={24}>
            {shift ? 'Close shift' : 'Open a shift'}
          </T>
          {shift && (
            <>
              <T>Expected drawer · {m(drawer(s, shift))}</T>
              <T muted>{new Date(shift.at).toLocaleString()}</T>
            </>
          )}
          <Field label={shift ? 'Counted cash' : 'Opening float'} numeric value={raw} set={V} placeholder="0.00" />
          <B
            label={shift ? 'Close and lock' : 'Open shift'}
            disabled={t.busy || (!!shift && !raw)}
            on={() =>
              void run(async () => {
                await t.submit(
                  shift ? { type: 'close', count: parseAmount(raw) } : { type: 'open', float: parseAmount(raw || '0') }
                )
                if (shift) t.lock()
                else go('Counter')
              })
            }
          />
        </Box>
        {s.shifts
          .filter(x => x.closed)
          .map(x => (
            <Box key={x.id}>
              <T bold>{new Date(x.closed!).toLocaleString()}</T>
              <T>
                Counted {m(x.count!)} · Difference {m(x.count! - drawer(s, x))}
              </T>
            </Box>
          ))}
      </Page>
    )
  if (page === 'Tabs')
    return (
      <Page>
        {!s.tabs.length && <T muted>No held orders</T>}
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
          <T muted>Accepted BSV · at sale rates</T>
          <T bold size={34}>
            {m(lots.reduce((a, x) => a + x.total - x.cash, 0))}
          </T>
          <T>{(lots.reduce((a, x) => a + x.sats, 0) / 1e8).toFixed(8)} BSV</T>
          <T muted>
            Sales recorded by this store. Your merchant wallet shows current holdings and confirmation status.
          </T>
        </Box>
        <B label="Withdrawal requests" on={() => go('Requests')} />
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
          <Box>
            <T bold>Withdrawal request</T>
            <T muted>No funds will move.</T>
            <Field label="Amount" numeric value={raw} set={V} />
            <Field label="Reason" value={reason} set={D} />
            <B
              label="Record request"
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
        {!s.requests.length && <T>No requests yet</T>}
        {s.requests.map(x => (
          <Box key={x.id}>
            <T bold>
              {x.sale ? 'Refund' : 'Withdrawal'} requested · {m(x.amount)}
            </T>
            <T>{x.reason}</T>
            <T size={13} muted>
              {new Date(x.at).toLocaleString()} {x.sale}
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
  if (page === 'Sales')
    return (
      <Page>
        <Field label="Find receipt" value={raw} set={V} />
        {!s.sales.length && <T muted>Completed sales will appear here.</T>}
        {s.sales
          .filter(x =>
            [x.id, x.invoice, x.txid, x.tender, ...x.lines.map(l => l.name)]
              .join(' ')
              .toLowerCase()
              .includes(raw.toLowerCase())
          )
          .map(x => (
            <B
              quiet
              key={x.id}
              label={'Sale ' + x.id}
              style={{ backgroundColor: c.card, borderRadius: 18 }}
              on={() =>
                x.paid
                  ? t.receipt(x.id)
                  : t.ticket?.id === x.id
                    ? go('Payment')
                    : t.fail('Resolve on the original till')
              }
            >
              <View style={{ flex: 1 }}>
                <T bold>
                  {m(x.total)} · {x.paid ? x.tender : 'Pending'}
                </T>
                <T size={13} muted>
                  {new Date(x.at).toLocaleString()} · {x.id.slice(-6)}
                </T>
              </View>
              <ChevronRight color={c.muted} />
            </B>
          ))}
      </Page>
    )
  if (page === 'More')
    return (
      <Page>
        <Box>
          {links
            .filter(x => !x[2] || owner)
            .map(([v, Icon]) => (
              <B key={v} label={v} quiet on={() => go(v)}>
                <Icon size={20} color={c.ink} />
                <T style={{ flex: 1 }} bold>
                  {v}
                </T>
                <ChevronRight size={17} color={c.muted} />
              </B>
            ))}
        </Box>
        <B icon={RefreshCw} soft label="Sync store" on={() => void run(t.refresh)} />
        <B icon={Lock} label={t.demo ? 'Leave demo' : 'Lock till'} on={t.lock} />
      </Page>
    )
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
      <T muted center>
        {period === 'Today' ? 'Taken today' : period}
      </T>
      <T size={44} bold center>
        {m(total)}
      </T>
      <T center muted>
        {sales.length} sales · {m(Math.round(total / (sales.length || 1)))} average
      </T>
      <B label="Take a payment" icon={Store} on={() => go(shift ? 'Counter' : 'Shift')} />
      <Box style={{ backgroundColor: c.wash }}>
        <T bold size={19}>
          How they paid
        </T>
        {[...new Set(['BSV', 'Cash', ...sales.map(x => x.tender)])].map(k => (
          <Row key={k}>
            <ArrowUpRight color={c.blue} />
            <T style={{ flex: 1 }}>{k}</T>
            <T bold>
              {m(k === 'Cash' ? cash : sales.filter(x => x.tender === k).reduce((a, x) => a + x.total - x.cash, 0))}
            </T>
          </Row>
        ))}
      </Box>
      <Box>
        {Object.entries({
          'Net revenue': m(total - tax - tips),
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
        <>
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
                    'tender'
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
                    x.tender
                  ])
                ])
              )
            }
          />
        </>
      )}
      {page === 'Books' &&
        ledger.map((r, i) => (
          <Row key={i}>
            <T style={{ flex: 1 }}>{r[6]}</T>
            <T>
              {r[7] ? 'Dr' : 'Cr'} {m(Number(r[7] || r[8]))}
            </T>
          </Row>
        ))}
    </Page>
  )
}
