import React, { useState } from 'react'
import Storage from 'expo-sqlite/kv-store'
import { Archive, FileText } from 'lucide-react-native'
import { copy } from '../../i18n/merchant'
import { Box, B, Disclosure, Field, Row, T, Pick } from '../ui'
import { chain } from '../gateway'
import { calendar, offset } from '../calendar'
import { check, money } from '../store'
import type { Till } from '../useTill'
import { currencies, dailyRates, dates, parseRates, periods, settings, type Period } from './rates'
import {
  modes,
  type Mode,
  statementSummary,
  filters,
  localSnapshot,
  report,
  select,
  totals,
  type Report,
  type Snapshot,
  type Filter
} from './report'

export function Statements({ t }: { t: Till }) {
  if (!t.owner || !t.config) return null
  const id = ['statements', chain, t.demo ? 'practice' : t.config.owner, t.s.config.currency, t.s.config.zone].join('/')
  return (
    <Box>
      <Disclosure label={copy('statements')}>
        <Builder t={t} id={id} key={id} />
      </Disclosure>
    </Box>
  )
}
function Builder({ t, id }: { t: Till; id: string }) {
  const c = t.config!,
    s = t.s,
    today = calendar(s.config.zone)(Date.now()).day
  const [period, choose] = useState<Period>('This month')
  const [from, start] = useState(today.slice(0, 8) + '01'),
    [to, end] = useState(today)
  const [initial] = useState(() => {
    const stored = Storage.getItemSync(id)
    return stored ? settings.parse(JSON.parse(stored)) : { currency: s.config.currency, fiscalMonth: 1, fiscalDay: 1 }
  })
  const [currency, change] = useState<string>(initial.currency)
  const [month, setMonth] = useState(String(initial.fiscalMonth)),
    [day, setDay] = useState(String(initial.fiscalDay))
  const [raw, setRaw] = useState(() => Storage.getItemSync(id + '/rates') || '')
  const [result, set] = useState<Report>()
  const request = React.useRef(0)
  const gateway = !t.demo && !!c.gateway
  const update = (fn: (v: string) => void) => (value: string) => {
    request.current++
    set(undefined)
    fn(value)
  }
  const build = async () => {
    set(undefined)
    const attempt = ++request.current
    check(!t.queue?.length, 'Sync queued cash sales before exporting.')
    const prefs = settings.safeParse({ currency, fiscalMonth: Number(month), fiscalDay: Number(day) })
    check(prefs.success, 'Check the financial year start. Use a month and day that exist every year.')
    const [firstDay, lastDay] = dates(today, period, prefs.data, from, to)
    const samples = parseRates(raw),
      overrides = dailyRates(samples, s.config.zone)
    let rates = overrides,
      feedUnavailable = false
    let snapshot: Snapshot,
      store = s
    if (gateway) {
      store = await t.api.store(c, undefined, undefined, s)
      check(
        store.config.currency === s.config.currency && store.config.zone === s.config.zone,
        'Shop settings changed. Refresh this till.'
      )
      const first = await t.api.statement(c),
        refunds: Snapshot['refunds'] = []
      const rows = await t.api.compare(c, store, refunds)
      const { sats, at } = await t.api.statement(c)
      check(sats === first.sats && at >= first.at, 'Wallet balance changed. Preview again.')
      const latest = await t.api.store(c, undefined, undefined, store)
      check(latest.revision === store.revision, 'Shop activity changed. Preview again.')
      snapshot = { rows, refunds, balance: { sats, at }, scope: 'Gateway' }
      try {
        const history = await t.api.historical(c, {
          from: period === 'All time' ? '2009-01-01' : offset(firstDay, -1),
          to: lastDay,
          currency: prefs.data.currency,
          zone: s.config.zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
        })
        const provider = dailyRates(parseRates(JSON.stringify(history)), s.config.zone)
        rates = (date, code) => overrides(date, code) ?? provider(date, code)
      } catch {
        feedUnavailable = true
      }
    } else snapshot = localSnapshot(s, t.demo)
    if (attempt !== request.current) return
    const r = report(store, snapshot, {
      owner: c.owner,
      network: chain,
      demo: t.demo,
      period,
      from,
      to,
      prefs: prefs.data,
      rates,
      feedUnavailable,
      now: Date.now()
    })
    Storage.setItemSync(id, JSON.stringify(prefs.data))
    Storage.setItemSync(id + '/rates', samples.length ? JSON.stringify(samples) : '')
    set(r)
  }
  return (
    <>
      <T muted>{t.demo ? copy('practiceStatement') : gateway ? copy('statementHelp') : copy('tillStatement')}</T>
      <Pick
        label={copy('statementPeriod')}
        value={period}
        values={[...periods]}
        set={update(v => choose(v as Period))}
      />
      {period === 'Custom' && (
        <>
          <Field label={copy('statementFrom')} value={from} set={update(start)} />
          <Field label={copy('statementTo')} value={to} set={update(end)} />
        </>
      )}
      <Disclosure label={copy('statementSettings') + ' · ' + currency}>
        <Pick label={copy('reportCurrency')} values={[...currencies]} value={currency} set={update(change)} />
        <T muted>{copy('statementPolicy')}</T>
        <Field label={copy('yearMonth')} numeric value={month} set={update(setMonth)} />
        <Field label={copy('yearDay')} numeric value={day} set={update(setDay)} />
        <Disclosure label={copy('historicalRates')}>
          <T muted>{copy('rateFormat')}</T>
          <Field
            label={copy('pasteRates')}
            value={raw}
            set={update(setRaw)}
            placeholder='[{"at":"2026-03-01T12:00:00Z","currency":"GBP","rateMinor":1800,"source":"Ledger"}]'
          />
          {!!raw && <B quiet label={copy('clearRates')} on={() => update(setRaw)('')} />}
        </Disclosure>
      </Disclosure>
      <B
        icon={FileText}
        label={gateway && t.offline ? copy('statementOffline') : copy('previewStatement')}
        disabled={t.busy || (gateway && t.offline)}
        on={() => void t.run(build)}
      />
      {result && <Preview t={t} r={result} />}
    </>
  )
}
function Preview({ t, r }: { t: Till; r: Report }) {
  const [mode, pickMode] = useState<Mode>('Wallet')
  const [filter, choose] = useState<Filter>('All activity'),
    [count, show] = useState(6),
    [query, find] = useState('')
  const rows = select(r, filter),
    sum = totals(rows),
    c = r.base.prefs.currency
  const visible = rows.filter(x =>
    [x.txid, x.receipt?.reference, x.receipt?.invoice, x.receipt?.order]
      .join(' ')
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  )
  const share = (format: 'zip' | 'csv' | 'json' | 'pdf', x?: Report['rows'][number]) => () =>
    void t.run(async () => {
      const { shareReport } = require('./share') as typeof import('./share')
      if (mode === 'Wallet' || format === 'zip') await shareReport(r, filter, format, t.s.config.logo, x)
      else await shareReport(r, 'All activity', format, t.s.config.logo, undefined, mode)
    })
  return (
    <>
      <T bold size={18}>
        {r.base.scope + ' · ' + (r.base.period === 'All time' ? 'All time' : r.base.start + ' to ' + r.base.end)}
      </T>
      {r.base.feedUnavailable && <T muted>{copy('historyOffline')}</T>}
      <T muted>{r.base.zone + ' · ' + new Date(r.base.generated).toLocaleString()}</T>
      <T bold>
        {r.sales.length +
          ' sales · ' +
          r.rows.length +
          ' wallet entries · ' +
          select(r, 'Needs review').length +
          ' to review'}
      </T>
      <T>{r.balances.reason ?? 'Opening ' + r.balances.opening + ' sat · Closing ' + r.balances.closing + ' sat'}</T>
      {r.balances.closingEstimate !== undefined && (
        <T>{'Closing estimate · ' + money(r.balances.closingEstimate, c)}</T>
      )}
      {!!r.undated.length && <T>{r.undated.length + ' undated entries. Only All time includes these.'}</T>}
      <B icon={Archive} label={copy('shareAccountant')} on={share('zip')} disabled={t.busy} />
      <T muted>{copy('packageHelp')}</T>
      <Pick
        label={copy('statementType')}
        value={mode}
        values={[...modes]}
        set={v => {
          pickMode(v as Mode)
          show(6)
          find('')
        }}
      />
      {mode === 'Wallet' ? (
        <>
          <Pick
            label={copy('walletFilter')}
            value={filter}
            values={[...filters]}
            set={v => {
              choose(v as Filter)
              show(6)
              find('')
            }}
          />
          <T bold>{rows.length + ' entries · ' + sum.incoming + ' sat in · ' + sum.outgoing + ' sat out'}</T>
          <T>
            {'Original payments ' +
              money(sum.original, c) +
              ' · Estimates ' +
              money(sum.estimates, c) +
              ' · ' +
              sum.missing +
              ' unavailable'}
          </T>
        </>
      ) : (
        <>
          <T muted>
            {copy(
              mode === 'Payments' ? 'paymentScope' : mode === 'Settlements' ? 'conversionScope' : 'accountantScope'
            )}
          </T>
          {statementSummary(r, mode).map(x => (
            <T bold key={x.currency + x.label}>
              {x.label + ' · ' + money(x.amount, x.currency) + ' ' + x.currency}
            </T>
          ))}
          {mode !== 'Accountant' && <T>{(mode === 'Payments' ? r.sales : r.conversions).length + ' entries'}</T>}
        </>
      )}
      <Row style={{ flexWrap: 'wrap' }}>
        {(['pdf', 'csv', 'json'] as const).map(f => (
          <B key={f} soft style={{ flexGrow: 1 }} label={f.toUpperCase()} disabled={t.busy} on={share(f)} />
        ))}
      </Row>
      {mode === 'Wallet' ? (
        <>
          <Field
            label={copy('findTransaction')}
            search
            value={query}
            set={v => {
              find(v)
              show(6)
            }}
          />
          {!visible.length && <T muted>{copy('noStatementRows')}</T>}
          {visible.slice(0, count).map(x => (
            <Disclosure
              key={x.txid}
              label={
                (x.receipt?.reference || x.txid.slice(-10)) +
                ' · ' +
                (x.movement ?? x.receipt?.sats) +
                ' sat · ' +
                x.issue
              }
            >
              <T>{(x.day || 'Undated') + ' · ' + (x.status || 'Unverified') + ' · ' + x.direction}</T>
              <T bold>{x.method + (x.value !== undefined ? ' · ' + money(x.value, c) : '')}</T>
              {!!x.receipt?.currency && x.receipt.amount !== undefined && (
                <T>{'At checkout · ' + money(x.receipt.amount, x.receipt.currency)}</T>
              )}
              {!!x.rate && (
                <T muted>{money(x.rate, c) + ' per BSV · ' + (x.source?.split('/')[0] || 'Unknown source')}</T>
              )}
              <T muted>{x.txid}</T>
              <B soft label={copy('transactionPDF')} on={share('pdf', x)} disabled={t.busy} />
            </Disclosure>
          ))}
          {visible.length > count && <B quiet label={copy('moreTransactions')} on={() => show(count + 12)} />}
        </>
      ) : mode === 'Accountant' ? null : (
        <>
          {mode === 'Payments'
            ? r.sales
                .slice(0, count)
                .map(x => (
                  <T key={x.channel + ':' + x.id}>
                    {(x.receipt || x.id) +
                      ' · ' +
                      x.tender +
                      ' · ' +
                      money(x.total ?? 0, x.currency || r.books.currency)}
                  </T>
                ))
            : r.conversions
                .slice(0, count)
                .map((x, i) => (
                  <T key={i}>
                    {x.reference + ' · Net ' + money(x.net, x.currency) + ' · Result ' + money(x.gain, x.currency)}
                  </T>
                ))}
          {(mode === 'Payments' ? r.sales : r.conversions).length > count && (
            <B quiet label={copy('moreTransactions')} on={() => show(count + 12)} />
          )}
        </>
      )}
    </>
  )
}
