import { CreditTools } from './BookDocuments'
import React, { useState } from 'react'
import { copy } from '../i18n/merchant'
import { canRestock, lineName, returned, type Sale, type Store } from './store'
import { B, Box, T, Field, Seg, Disclosure } from './ui'
import type { Till } from './useTill'
type Request = Store['requests'][number]
export function Returns({ t, request }: { t: Till; request: Request }) {
  const sale = t.s.sales.find(s => s.id === request.sale && s.paid)
  if (!sale) return null
  const lines = sale.lines
    .map((l, i) => ({ l, i, n: returned(t.s, sale.id, i) }))
    .filter(({ l, n }) => l.id !== 'custom' && l.qty > n)
  return (
    <>
      {t.owner && <CreditTools t={t} request={request} sale={sale} />}
      {request.returns?.map((row, i) => (
        <T bold key={i}>
          {row.qty} × {lineName(sale.lines[row.line])} · {row.restock ? 'Restocked' : 'Kept out of stock'}
        </T>
      ))}
      {t.owner && !!lines.length && (
        <Disclosure label={copy('returnedGoods')}>
          <T muted>{copy('returnsHint')}</T>
          {lines.map(({ i, n }) => (
            <ReturnLine key={i + '-' + n} t={t} request={request} sale={sale} index={i} previous={n} />
          ))}
        </Disclosure>
      )}
    </>
  )
}
function ReturnLine({
  t,
  request,
  sale,
  index,
  previous
}: {
  t: Till
  request: Request
  sale: Sale
  index: number
  previous: number
}) {
  const [raw, set] = useState('1'),
    [resell, choose] = useState(false)
  const line = sale.lines[index],
    remaining = line.qty - previous
  const allowed = canRestock(
    t.s.items.find(i => i.id === line.id),
    line
  )
  const qty = Number(raw)
  return (
    <Box>
      <T bold>
        {lineName(line)} · {remaining} left to return
      </T>
      {remaining > 1 && <Field label={copy('returnQty')} numeric value={raw} set={set} />}
      {allowed ? (
        <Seg
          values={[copy('quarantine'), copy('resell')]}
          value={copy(resell ? 'resell' : 'quarantine')}
          set={v => choose(v === copy('resell'))}
        />
      ) : (
        <T muted>{copy('quarantineHint')}</T>
      )}
      <B
        label={copy('recordGoods') + ' · ' + (allowed && resell ? copy('resell') : copy('quarantine'))}
        disabled={t.busy || !/^\d+$/.test(raw) || qty < 1 || qty > remaining}
        on={() =>
          void t.run(() =>
            t.submit({ type: 'return', request: request.id, line: index, previous, qty, restock: allowed && resell })
          )
        }
      />
    </Box>
  )
}
