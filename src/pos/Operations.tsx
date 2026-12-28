import { Returns } from './Returns'
import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View } from 'react-native'
import { B, T, Box, Field, Page, Row, Disclosure, Pick, useColors } from './ui'
import { money, parseAmount, lineName, type Store } from './store'
import { insights, type periodSales } from './reports'
import type { Till } from './useTill'
import { EmptyState, orderAction } from './EmptyState'
import { chain } from './gateway'
import Storage from 'expo-sqlite/kv-store'
export function Kitchen({ t }: { t: Till }) {
  const tickets = [...t.s.sales.filter(x => x.paid && x.stage && x.stage !== 'Collected'), ...(t.s.kitchen || [])].sort(
    (a, b) => a.at - b.at
  )
  return (
    <Page>
      {!tickets.length && (
        <EmptyState
          scene="held"
          title={copy('posNoKitchenTickets')}
          hint={
            t.s.config.kitchen
              ? 'Paid orders appear here until collected.'
              : 'The owner can turn on kitchen tickets in Settings.'
          }
          action={orderAction(t)}
        />
      )}
      {tickets.map(x => (
        <Box key={x.id}>
          <T bold size={21}>
            {'#' + x.id.slice(-6) + ' · ' + x.stage}
          </T>
          <T muted>
            {new Date(x.at).toLocaleTimeString()} · {x.service || 'Order'}
          </T>
          {x.lines.map((l, i) => (
            <T bold key={i}>
              {l.qty} × {lineName(l)}
            </T>
          ))}
          {!!x.note && <T>{x.note}</T>}
          <B
            label={x.stage === 'Preparing' ? 'Mark ready' : 'Collected'}
            disabled={t.busy}
            on={() =>
              void t.run(() =>
                t.submit({ type: 'kitchen', sale: x.id, stage: x.stage === 'Preparing' ? 'Ready' : 'Collected' })
              )
            }
          />
        </Box>
      ))}
    </Page>
  )
}
export function CashLog({ t }: { t: Till }) {
  const [amount, A] = useState(''),
    [reason, R] = useState(''),
    [direction, D] = useState<'In' | 'Out' | 'Petty cash'>('In')
  return (
    <Disclosure label={copy('posCashInOrOut')}>
      <Pick
        label={copy('posMovement')}
        value={direction}
        values={['In', 'Out', 'Petty cash']}
        set={v => D(v as typeof direction)}
      />
      <Field label={copy('posCashAmount')} numeric value={amount} set={A} />
      <Field label={copy('posReason')} value={reason} set={R} />
      <B
        label={copy('posRecordMovement')}
        disabled={t.busy || !reason.trim() || !amount}
        on={() =>
          void t.run(async () => {
            await t.submit({ type: 'cash', direction, amount: parseAmount(amount), reason })
            A('')
            R('')
          })
        }
      />
      {t.s.movements
        ?.filter(x => x.shift === t.shift?.id)
        .map(x => (
          <T key={x.id}>
            {x.direction} · {money(x.amount, t.s.config.currency)} · {x.reason}
          </T>
        ))}
    </Disclosure>
  )
}
export function Review({ t, x }: { t: Till; x: Store['requests'][number] }) {
  const [note, N] = useState(''),
    [status, S] = useState<'Approved' | 'Declined' | 'Resolved'>(x.status === 'Approved' ? 'Resolved' : 'Approved')
  return (
    <>
      {!!x.status && (
        <T bold>
          {x.status} · {x.note}
        </T>
      )}
      {!!x.sale && <B quiet label={copy('originalSale')} on={() => t.receipt(x.sale!)} />}
      {x.sale && (x.status === 'Approved' || x.status === 'Resolved') && <Returns t={t} request={x} />}
      {t.owner && x.status !== 'Resolved' && x.status !== 'Declined' && (
        <Disclosure label={copy('posReviewRequest')}>
          <T muted>This records a decision only. No money moves.</T>
          <Pick
            label={copy('posDecision')}
            value={status}
            values={x.returns?.length ? ['Resolved'] : ['Approved', 'Declined', 'Resolved']}
            set={v => S(v as typeof status)}
          />
          <Field label={copy('posReviewNote')} value={note} set={N} />
          <B
            label={copy('posSaveDecision')}
            disabled={t.busy || !note.trim() || x.status === status}
            on={() =>
              void t.run(async () => {
                await t.submit({ type: 'resolve', request: x.id, note, status })
                N('')
              })
            }
          />
        </Disclosure>
      )}
    </>
  )
}
export function Overview({ t, range }: { t: Till; range: ReturnType<typeof periodSales> }) {
  const { s } = t,
    c = useColors(),
    m = (n: number) => money(n, s.config.currency)
  const { hours, staff, count, discount, rewards, products, voids } = insights(s, range),
    peak = Math.max(...hours)
  const days =
    range.start === '0001-01-01' ? undefined : 1 + (Date.parse(range.end) - Date.parse(range.start)) / 86400000
  const ledger = Storage.getItemSync(['mt', chain, t.config?.owner, t.user].join('.'))
  const vouchers = s.vouchers ?? []
  const issued = vouchers.filter(v => range.inRange(v.at)).length
  const redeemed = vouchers.filter(v => v.used && range.inRange(v.used)).length
  const seen = new Set<string>(ledger ? JSON.parse(ledger).seen : [])
  return (
    <Box>
      <T bold size={19}>
        Sales by hour
      </T>
      {range.previous !== undefined && (
        <T muted>{'Previous ' + days + ' ' + (days === 1 ? 'day' : 'days') + ' · ' + m(range.previous)}</T>
      )}
      <Row style={{ gap: 3, alignItems: 'flex-end', height: 84 }}>
        {hours.map((n, i) => (
          <View
            key={i}
            accessible
            accessibilityLabel={i + 'h ' + m(n)}
            style={{
              flex: 1,
              borderRadius: 6,
              height: 4 + (80 * n) / (peak || 1),
              backgroundColor: n ? c.gold : c.well
            }}
          />
        ))}
      </Row>
      <Row style={{ justifyContent: 'space-between' }}>
        {['00', '06', '12', '18', '23'].map(h => (
          <T key={h} muted size={12}>
            {h}
          </T>
        ))}
      </Row>
      {!!peak && <T bold>{'Highest sales · ' + hours.indexOf(peak) + ':00 · ' + m(peak)}</T>}
      <T>{(count / range.sales.length).toFixed(1) + ' items per order · ' + m(discount) + ' in discounts'}</T>
      <T>{voids + ' cancellations · ' + rewards + ' rewards redeemed'}</T>
      <T>{range.sales.filter(x => seen.has(x.id)).length + ' receipts that earned points on this till'}</T>
      {t.owner && (issued > 0 || redeemed > 0) && (
        <T>{issued + ' product vouchers issued · ' + redeemed + ' redeemed'}</T>
      )}
      <Disclosure label={copy('posProductsAndStockCover')}>
        <T muted>Most to least sold. Days left use the selected period’s sales pace.</T>
        {products.map(x => (
          <Row key={x.id}>
            <T style={{ flex: 1 }}>{x.name}</T>
            <T bold>{x.qty + ' sold'}</T>
            <T color={x.stock <= 3 ? c.red : c.muted}>
              {x.archived
                ? copy('archived')
                : x.stock + ' left' + (days && x.qty ? ' · ' + Math.floor((x.stock * days) / x.qty) + 'd' : '')}
            </T>
          </Row>
        ))}
      </Disclosure>
      <Disclosure label={copy('posSalesByCashier')}>
        {[...staff].map(([user, v]) => (
          <T key={user}>
            {user === t.config?.owner ? 'Owner' : s.staff[user] || user.slice(-8)} · {v.count} · {m(v.total)}
          </T>
        ))}
      </Disclosure>
    </Box>
  )
}
