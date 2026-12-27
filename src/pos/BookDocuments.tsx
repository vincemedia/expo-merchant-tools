import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { B, Box, T, Field, Disclosure, Pick } from './ui'
import { money, lineName, type Store, type Sale } from './store'
import { remainingParts, creditParts } from './accounting'
import { documentText, type Invoice, type Credit } from './documents'
import { paper } from './print'
import type { Till } from './useTill'

function DocumentButton({ t, sale, event }: { t: Till; sale: Sale; event: Credit | Invoice }) {
  const original = t.s.books?.find(e => e.type === 'invoice' && e.sale === sale.id && e.at <= event.at) as
    Invoice | undefined
  return (
    <B
      soft
      label={(event.type === 'credit' ? 'Credit note ' : 'Invoice ') + event.number + ' · PDF'}
      on={() => void t.run(() => paper(sale, documentText(sale, event, t.demo, original), 'PDF'))}
    />
  )
}
export function InvoiceTools({ t, sale }: { t: Till; sale: Sale }) {
  const [buyer, setBuyer] = useState(''),
    [address, setAddress] = useState(''),
    [registration, setRegistration] = useState('')
  const invoice = t.s.books?.find(e => e.type === 'invoice' && e.sale === sale.id)
  if (!t.owner) return null
  if (invoice?.type === 'invoice') return <DocumentButton t={t} sale={sale} event={invoice} />
  return (
    <Disclosure label={copy('booksCreateACustomerInvoice')}>
      {sale.config.legalName && sale.config.address ? (
        <Box>
          <T muted>{copy('invoiceBuyerHint')}</T>
          <Field label={copy('booksCustomerOrCompany')} value={buyer} set={setBuyer} />
          <Field label={copy('booksBillingAddress')} value={address} set={setAddress} />
          <Field label={copy('booksCustomerTaxIDOptional')} value={registration} set={setRegistration} />
          <B
            label={copy('booksIssueInvoice')}
            disabled={t.busy || !address.trim() || !buyer.trim()}
            on={() =>
              void t.run(() =>
                t.submit({
                  type: 'invoice',
                  sale: sale.id,
                  buyer,
                  address,
                  registration: registration.trim() || undefined
                })
              )
            }
          />
        </Box>
      ) : (
        <T muted>{copy('invoiceSellerRequired')}</T>
      )}
    </Disclosure>
  )
}
type Request = Store['requests'][number]
export function CreditTools({ t, request, sale }: { t: Till; request: Request; sale: Sale }) {
  const [reference, setReference] = useState(''),
    [method, setMethod] = useState('External'),
    [selected, select] = useState('Across remaining lines')
  const saved = t.s.books?.find(e => e.type === 'credit' && e.request === request.id)
  if (!t.owner) return null
  if (saved?.type === 'credit') return <DocumentButton t={t} sale={sale} event={saved} />
  const remaining = remainingParts(t.s, sale)
  const labels = remaining.map(
    p =>
      p.line +
      1 +
      '. ' +
      (sale.lines[p.line] ? lineName(sale.lines[p.line]) : p.code) +
      ' · ' +
      money(p.net + p.tax, sale.config.currency)
  )
  const index = labels.indexOf(selected)
  const line = index >= 0 ? index : undefined
  const allowed =
    selected === 'Across remaining lines' ||
    (index >= 0 && remaining[index].net + remaining[index].tax >= request.amount)
  const parts = allowed ? creditParts(t.s, sale, request.amount, line) : []
  const drawer = method === 'This drawer'
  return (
    <Disclosure label={copy('booksRecordACredit')}>
      <Box>
        <T muted>{copy('recordCreditHint')}</T>
        <Pick
          label={copy('booksApplyCreditTo')}
          values={['Across remaining lines', ...labels]}
          value={selected}
          set={select}
          disabled={labels.filter((_, i) => remaining[i].net + remaining[i].tax < request.amount)}
        />
        <Pick
          label={copy('booksHowWasItSettled')}
          value={method}
          values={['External', 'This drawer']}
          set={setMethod}
          disabled={t.shift ? [] : ['This drawer']}
        />
        <T muted>
          {drawer
            ? 'Use only for cash already handed out from your open drawer. Do not log a second cash withdrawal.'
            : 'Posts to refund clearing. Match it to the external refund in your accounts.'}
        </T>
        <Field label={copy('booksUniqueCreditReference')} value={reference} set={setReference} />
        {allowed ? (
          <T bold>
            Reduces tax by{' '}
            {money(
              parts.reduce((n, p) => n + p.tax, 0),
              sale.config.currency
            )}
          </T>
        ) : (
          <T>{copy('booksCheckTheRemainingLines')}</T>
        )}
        <B
          label={'Record credit · ' + money(request.amount, sale.config.currency)}
          disabled={t.busy || !allowed || !reference.trim() || (drawer && !t.shift)}
          on={() =>
            void t.run(() =>
              t.submit({
                type: 'credit',
                request: request.id,
                expected: t.s.books?.find(e => e.type === 'credit' && e.sale === sale.id)?.id,
                reference,
                line,
                method: drawer ? 'Drawer' : 'External',
                shift: drawer ? t.shift?.id : undefined
              })
            )
          }
        />
      </Box>
    </Disclosure>
  )
}
