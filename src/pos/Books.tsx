import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View, Share } from 'react-native'
import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'
import { B, Box, T, Field, Row, Disclosure, Pick } from './ui'
import { money, parseAmount, check, drawer } from './store'
import { calendar, validDay, offset } from './calendar'
import { roles, bookBalance, lots, type Role } from './accounting'
import { encodeCSV, layouts, lineRows, journalRows, taxRows, type AccountingExport, type Layout } from './exports'
import type { Till } from './useTill'

async function share(name: string, text: string, format: 'csv' | 'json') {
  const file = new File(Paths.cache, 'merchant-' + name + '.' + format)
  file.create({ overwrite: true })
  file.write(text)
  if (await Sharing.isAvailableAsync())
    await Sharing.shareAsync(file.uri, { mimeType: format === 'csv' ? 'text/csv' : 'application/json' })
  else await Share.share({ message: text })
}
export function csv(name: string, rows: unknown[][], demo: boolean) {
  return share((demo ? 'practice-' : '') + name, encodeCSV(rows), 'csv')
}
export function Exports({ t, data }: { t: Till; data: AccountingExport }) {
  const [layout, set] = useState<Layout>('Journal')
  const missing = [...new Set(data.entries.filter(e => !e.code).map(e => e.account))]
  const run = (name: string, rows: () => unknown[][]) => () => void t.run(() => csv(name, rows(), t.demo))
  const practice = t.demo ? 'practice-' : ''
  return (
    <>
      <T muted>
        {t.demo ? 'Practice records only. ' : ''}
        {data.start + ' to ' + data.end + ' · ' + data.currency + ' · ' + data.zone}
      </T>
      <Pick label={copy('booksJournalLayout')} value={layout} set={v => set(v as Layout)} values={[...layouts]} />
      {layout !== 'Journal' && (
        <T muted>
          {missing.length
            ? 'Map these roles in Accounts first · ' + missing.join(', ')
            : 'Check dates, account codes and tax treatment against your import template. Tax is already posted.'}
        </T>
      )}
      <B
        soft
        label={copy('posExportJournalCSV')}
        disabled={layout !== 'Journal' && !!missing.length}
        on={run('journal', () => journalRows(data, layout))}
      />
      <B soft label={copy('booksExportSalesAndCreditLines')} on={run('lines', () => lineRows(data))} />
      <B soft label={copy('posExportTaxSummary')} on={run('tax', () => taxRows(data))} />
      <Disclosure label={copy('booksAccountingArchive')}>
        <T muted>{copy('archivePrivacyHint')}</T>
        <B
          soft
          label={copy('booksSaveAccountingJSON')}
          on={() =>
            void t.run(() => share(practice + 'accounts-' + data.start + '-' + data.end, JSON.stringify(data), 'json'))
          }
        />
      </Disclosure>
    </>
  )
}

function AccountMap({ t }: { t: Till }) {
  const mapping = t.s.books?.find(e => e.type === 'mapping')
  const saved = mapping?.accounts ?? []
  const [role, setRole] = useState<Role>('Revenue')
  const current = saved.find(r => r.role === role)
  const [code, C] = useState(current?.code ?? ''),
    [name, N] = useState(current?.name ?? role)
  return (
    <Disclosure label={'Account mapping · ' + saved.length + ' of ' + roles.length}>
      <T muted>{copy('accountMappingHint')}</T>
      <Pick
        label={copy('booksWhatToPost')}
        values={[...roles]}
        value={role}
        set={v => {
          const row = saved.find(r => r.role === v)
          setRole(v as Role)
          C(row?.code ?? '')
          N(row?.name ?? v)
        }}
      />
      <Field label={copy('booksAccountCode')} value={code} set={C} />
      <Field label={copy('booksAccountName')} value={name} set={N} />
      <B
        label={copy('booksSaveAccount')}
        disabled={t.busy || !code.trim() || !name.trim()}
        on={() =>
          void t.run(() =>
            t.submit({
              type: 'mapping',
              expected: mapping?.id,
              accounts: [...saved.filter(r => r.role !== role), { role, code, name }]
            })
          )
        }
      />
      {saved.map(r => (
        <T key={r.role}>{r.role + ' → ' + r.code + ' · ' + r.name}</T>
      ))}
    </Disclosure>
  )
}

export function CloseTools({ t, data }: { t: Till; data: AccountingExport }) {
  const s = t.s,
    m = (v: number) => money(v, s.config.currency)
  const today = calendar(s.config.zone)(Date.now()).day
  const [through, set] = useState(offset(today, -1)),
    [reviewed, review] = useState<string>()
  const confirm = !!reviewed && reviewed === s.audit[0]?.id
  const pending = s.sales.filter(x => !x.paid).length
  const unresolved = s.requests.filter(
    x => x.sale && x.status !== 'Declined' && !s.books?.some(e => e.type === 'credit' && e.request === x.id)
  ).length
  const variance = data.closedShifts.reduce((n, x) => n + (x.count ?? 0) - drawer(s, x), 0)
  const fees = data.entries.filter(e => e.account === 'Fees').reduce((n, e) => n + e.debit, 0)
  return (
    <Box>
      <T bold size={20}>
        {copy('booksCheckTheBooks')}
      </T>
      <T muted>{data.start + ' to ' + data.end + ' · ' + data.zone}</T>
      {Object.entries({
        'Sales received': m(data.gross),
        Credits: m(-data.refunds),
        'Revenue after credits': m(data.net),
        'Tax after credits': m(data.tax),
        'Staff tips': m(data.tips),
        'Drawer difference': m(variance),
        'Conversion fees': m(fees)
      }).map(([k, v]) => (
        <Row key={k}>
          <T style={{ flex: 1 }}>{k}</T>
          <T bold>{v}</T>
        </Row>
      ))}
      {!!unresolved && <B soft label={unresolved + ' refund requests to check'} on={() => t.go('Requests')} />}
      {!!pending && <B soft label={pending + ' open payments'} on={() => t.go('Payments')} />}
      <Disclosure label={copy('booksDrawerCounts')}>
        {!data.closedShifts.length && <T muted>{copy('noClosedShifts')}</T>}
        {data.closedShifts.map(x => (
          <T key={x.id}>
            {(x.operator ?? x.user) +
              ' · Expected ' +
              m(drawer(s, x)) +
              ' · Counted ' +
              m(x.count ?? 0) +
              ' · ' +
              (x.note ?? '')}
          </T>
        ))}
      </Disclosure>
      <AccountMap key={s.books?.find(e => e.type === 'mapping')?.id ?? 'new'} t={t} />
      <Disclosure label={copy('booksCloseAnAccountingPeriod')}>
        <T muted>
          {s.closedThrough ? 'Closed through ' + s.closedThrough + '. ' : ''}This closes all earlier days too. Sync
          every till, check unresolved refunds and save an archive first. Later credits post in the open period.
        </T>
        {!s.config.zone && <T muted>{copy('booksSaveYourShopTimeZone')}</T>}
        <Field
          label={copy('booksCloseThroughYYYYMMDD')}
          value={through}
          set={v => {
            review(undefined)
            set(v)
          }}
        />
        {confirm && <T bold>This cannot be undone. Confirm all tills are synced through {through}.</T>}
        <B
          label={confirm ? 'Confirm close through ' + through : 'Review close'}
          disabled={
            t.busy ||
            !s.config.zone ||
            !s.audit.length ||
            !validDay(through) ||
            through >= today ||
            through <= (s.closedThrough ?? '')
          }
          on={() =>
            confirm
              ? void t.run(async () => {
                  await t.submit({ type: 'closeBooks', through, expected: s.audit[0].id })
                  review(undefined)
                })
              : review(s.audit[0].id)
          }
        />
        {confirm && <B quiet label={copy('booksCancel')} on={() => review(undefined)} />}
      </Disclosure>
    </Box>
  )
}
export function Ledger({ data }: { data: AccountingExport }) {
  const m = (n: number) => money(n, data.currency)
  return (
    <Disclosure label={'Journal · ' + data.entries.length + ' lines'}>
      {data.entries.map((e, i) => (
        <View key={e.key + e.account} style={{ gap: 6 }}>
          {data.entries[i - 1]?.key !== e.key && (
            <T bold>{e.day + ' · ' + e.source + ' · ' + (e.document ?? e.reference ?? e.key.slice(-8))}</T>
          )}
          <Row>
            <T style={{ flex: 1 }}>{(e.code ? e.code + ' · ' : '') + e.name}</T>
            <T>
              {e.debit ? 'Debit' : 'Credit'} {m(e.debit || e.credit)}
            </T>
          </Row>
        </View>
      ))}
    </Disclosure>
  )
}
export function TreasuryTools({ t }: { t: Till }) {
  const s = t.s,
    m = (v: number) => money(v, s.config.currency)
  const balances = lots(s).filter(x => x.sats)
  const [id, select] = useState(''),
    [units, U] = useState(''),
    [proceeds, P] = useState(''),
    [fee, F] = useState('0'),
    [reference, R] = useState('')
  const [statement, S] = useState(''),
    [actual, A] = useState('')
  const expected = bookBalance(s)
  const lot = balances.find(x => x.sale.id === id) ?? balances[0]
  const label = (x: typeof lot) => (x.sale.receiptNo ?? x.sale.id) + ' · ' + x.sats + ' sat'
  const observed = Number(actual)
  const valid = /^\d+$/.test(actual) && Number.isSafeInteger(observed)
  return (
    <Box>
      <T bold size={20}>
        {copy('booksBSVReconciliation')}
      </T>
      <T>
        {expected} sat · {m(balances.reduce((a, l) => a + l.basis, 0))} remaining cost
      </T>
      <T muted>{copy('reconcileScope')}</T>
      <Disclosure label={copy('booksCompareAStatement')}>
        <Field label={copy('booksStatementReference')} value={statement} set={S} />
        <Field numeric label={copy('booksBalanceInSatoshis')} value={actual} set={A} />
        {valid && <T bold>Difference · {observed - expected} sat</T>}
        <B
          label={copy('booksSaveComparison')}
          disabled={t.busy || !valid || !statement.trim()}
          on={() =>
            void t.run(async () => {
              await t.submit({ type: 'reconcile', reference: statement, sats: observed, expected })
              S('')
              A('')
            })
          }
        />
      </Disclosure>
      {!!lot && (
        <Disclosure label={copy('booksRecordAnExternalConversion')}>
          <T muted>{copy('conversionAllocationHint')}</T>
          <Pick
            label={copy('booksPayment')}
            values={balances.map(label)}
            value={label(lot)}
            set={v => {
              select(balances.find(x => label(x) === v)!.sale.id)
              U('')
            }}
          />
          <Field label={copy('booksSatoshisConverted')} numeric value={units} set={U} />
          <Field label={'Proceeds before fees · ' + s.config.currency} numeric value={proceeds} set={P} />
          <Field label={'Fee · ' + s.config.currency} numeric value={fee} set={F} />
          <Field label={copy('booksConversionReference')} value={reference} set={R} />
          <B
            label={copy('booksRecordCompletedConversion')}
            disabled={
              t.busy ||
              !reference.trim() ||
              !proceeds ||
              !/^\d+$/.test(units) ||
              !Number(units) ||
              Number(units) > lot.sats
            }
            on={() =>
              void t.run(async () => {
                check(lot, 'Check the original payment')
                await t.submit({
                  type: 'disposal',
                  sale: lot.sale.id,
                  sats: Number(units),
                  proceeds: parseAmount(proceeds),
                  fee: parseAmount(fee),
                  reference
                })
                P('')
                F('0')
                R('')
                U('')
              })
            }
          />
        </Disclosure>
      )}
      <Disclosure label={copy('booksComparisonsAndConversions')}>
        {s.books?.map(e =>
          e.type === 'reconcile' ? (
            <T key={e.id}>{e.reference + ' · ' + (e.sats - e.expected) + ' sat difference'}</T>
          ) : e.type === 'disposal' ? (
            <T key={e.id}>
              {e.reference +
                ' · ' +
                e.sats +
                ' sat · ' +
                m(e.proceeds - e.basis) +
                ' gain/loss before ' +
                m(e.fee) +
                ' fees'}
            </T>
          ) : null
        )}
      </Disclosure>
    </Box>
  )
}
