import React, { useEffect, useRef, useState } from 'react'
import { View, useWindowDimensions, Share } from 'react-native'
import { AirGapDecoder, isAirGapPart } from '@bsv/air-gap'
import { frameBytesFromQr } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import { encodePos } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { CheckCircle2 } from 'lucide-react-native'
import { PayQr } from '../ui/PayQr'
import { B, T, Box, Row, Field, Page, useColors, Pick } from './ui'
import { Scan } from './Counter'
import { totals, money, parseAmount, sats, check, type Tender, type Sale } from './store'
import type { Till } from './useTill'
export function Lines({ sale }: { sale: Sale }) {
  const m = (n: number) => money(n, sale.config.currency)
  return (
    <Box>
      {sale.lines.map((l, i) => (
        <Row key={i}>
          <T style={{ flex: 1 }}>
            {l.qty} × {l.name}
          </T>
          <T>{m(l.price * l.qty)}</T>
        </Row>
      ))}
      {Object.entries({
        Discount: -sale.discount,
        Tip: sale.tip,
        [sale.config.included ? 'Tax included' : 'Tax']: sale.tax,
        Total: sale.total
      }).map(([k, v]) => (
        <Row key={k}>
          <T bold style={{ flex: 1 }}>
            {k}
          </T>
          <T bold>{m(v)}</T>
        </Row>
      ))}
    </Box>
  )
}
export function Payment({ t }: { t: Till }) {
  const { s, b, q, demo, ticket, job, page, go, run } = t,
    c = useColors(),
    { width } = useWindowDimensions()
  const [method, M] = useState<Tender>('BSV'),
    [raw, V] = useState(''),
    [now, N] = useState(Date.now()),
    [scan, F] = useState(false),
    [progress, G] = useState(''),
    [reason, D] = useState(''),
    [refund, H] = useState('')
  const decoder = useRef(new AirGapDecoder())
  useEffect(() => {
    const timer = setInterval(() => N(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (page === 'Checkout' && !job) void run(t.quote)
  }, [page])
  const m = (n: number) => money(n, s.config.currency)
  if (page === 'Receipt') {
    const sale = s.sales.find(x => x.id === t.sale)
    if (!sale)
      return (
        <Page>
          <T>Receipt unavailable.</T>
        </Page>
      )
    const txt = [
      demo ? 'DEMO · No funds moved' : '',
      sale.config.name,
      sale.id,
      new Date(sale.at).toLocaleString(),
      ...sale.lines.map(l => l.qty + ' × ' + l.name + ' ' + m(l.qty * l.price)),
      'Discount ' + m(sale.discount),
      'Tax ' + m(sale.tax),
      'Tip ' + m(sale.tip),
      'Total ' + m(sale.total),
      sale.tender,
      sale.sats ? sale.sats + ' sat' : '',
      sale.invoice,
      sale.txid
    ]
      .filter(Boolean)
      .join('\n')
    return (
      <Page>
        <Box style={{ backgroundColor: c.green, alignItems: 'center', padding: 24 }}>
          <CheckCircle2 size={40} color={c.bg} />
          <T center bold size={34} color={c.bg}>
            {m(sale.total)}
          </T>
          <T color={c.bg} bold>
            {demo ? 'Demo · ' : ''}Paid · {sale.tender}
          </T>
        </Box>
        <B label="New sale" on={() => go('Counter')} />
        <Lines sale={sale} />
        <Box>
          <T bold>{sale.config.name}</T>
          <T muted>{new Date(sale.at).toLocaleString()}</T>
          <T size={13}>Order {sale.id}</T>
          {sale.cash > 0 && (
            <T>
              Cash {m(sale.cash)} · Change {m(Math.max(0, sale.cash - sale.total))}
            </T>
          )}
          {sale.sats > 0 && (
            <>
              <T>{sale.sats} sat · Merchant accepted</T>
              <T size={12}>Invoice {sale.invoice}</T>
              <T size={12}>Transaction {sale.txid}</T>
            </>
          )}
          <B soft label="Share receipt" on={() => void Share.share({ message: txt })} />
          <B soft label="Loyalty card" on={() => go('Loyalty')} />
        </Box>
        <Box>
          <T bold>Request a refund</T>
          <T muted>No funds will be sent.</T>
          <Field label="Amount" numeric value={refund} set={H} />
          <Field label="Reason" value={reason} set={D} />
          <B
            disabled={!reason || !refund || t.busy}
            label="Record request"
            on={() =>
              void run(async () => {
                await t.submit({ type: 'request', sale: sale.id, amount: parseAmount(refund), reason })
                go('Requests')
              })
            }
          />
        </Box>
      </Page>
    )
  }
  if (job)
    return (
      <Page>
        <Box>
          <T bold>Check previous sale</T>
          <T>The store hasn’t confirmed the update. Don’t collect cash again.</T>
          <B label="Retry same sale" on={() => void run(() => t.retry())} />
        </Box>
      </Page>
    )
  if (ticket) {
    const p = ticket.invoice?.payload,
      stored = s.sales.find(x => x.id === ticket.id),
      expired = Math.min(p?.expires ?? Infinity, ticket.action.quote!.expires) <= now
    function read(v: string) {
      try {
        let bytes: Uint8Array | null
        if (isAirGapPart(v)) {
          const r = decoder.current.accept(v)
          if (!r.ok) return
          G(r.have + ' / ' + r.total)
          if (!r.done) return
          bytes = decoder.current.message()
        } else bytes = frameBytesFromQr(v)
        if (bytes) {
          decoder.current = new AirGapDecoder()
          G('')
          F(false)
          void run(() => t.accept(bytes!))
        }
      } catch {
        decoder.current = new AirGapDecoder()
        G('Scan the customer payment code again')
      }
    }
    return (
      <Page>
        <Box style={{ alignItems: 'center' }}>
          {!stored ? (
            <>
              <T>Reservation pending</T>
              <B label="Retry reservation" on={() => void run(() => t.reserve())} />
            </>
          ) : (
            <>
              <T bold size={36}>
                {m(stored.total - stored.cash)}
              </T>
              <T muted>{(stored.sats / 1e8).toFixed(8)} BSV</T>
              {ticket.frame ? (
                <>
                  <T bold>
                    {ticket.receipt ? 'Payment received · Till update pending' : 'Awaiting merchant confirmation'}
                  </T>
                  <T>Do not ask for another payment.</T>
                  <B label="Retry confirmation" on={() => void run(() => t.accept())} />
                </>
              ) : expired ? (
                <T>Quote expired. Cancel and review a new quote.</T>
              ) : demo ? (
                <>
                  <T>Simulation · No funds move</T>
                  <B label="Simulate acceptance" on={() => void run(() => t.accept())} />
                </>
              ) : (
                <>
                  <PayQr value={encodePos(ticket.invoice)} level="Q" size={Math.min(330, width - 116)} />
                  <T muted>Ask the customer to scan, approve and show their payment code.</T>
                  <B label="Scan customer payment" on={() => F(true)} />
                </>
              )}
            </>
          )}
          {!ticket.frame && <B quiet alert label="Cancel unpaid invoice" on={() => void run(t.cancel)} />}
        </Box>
        {scan && (
          <Scan
            continuous
            progress={progress}
            close={() => {
              decoder.current = new AirGapDecoder()
              G('')
              F(false)
            }}
            on={read}
          />
        )}
      </Page>
    )
  }
  const totalsNow = totals(b, s.config),
    total = totalsNow.total
  let cash = 0
  try {
    cash = raw ? parseAmount(raw) : method === 'Cash' ? total : 0
  } catch {
    cash = -1
  }
  const remaining = total - cash,
    valid = q && q.expires > now
  return (
    <Page>
      <T size={38} center bold>
        {m(total)}
      </T>
      <Lines sale={{ ...b, ...totalsNow, config: s.config } as Sale} />
      <Box>
        <Pick
          label="Payment method"
          values={['BSV', 'Cash', ...(demo ? ['Card', 'Stablecoin', 'Other crypto'] : [])]}
          value={method}
          set={v => {
            M(v as Tender)
            V('')
          }}
        />
        <Field
          label={method === 'Cash' ? 'Cash received' : 'Cash portion (optional)'}
          numeric
          value={raw}
          set={v => {
            V(v)
          }}
          placeholder={method === 'Cash' ? (total / 100).toFixed(2) : '0.00'}
        />
        {method === 'Cash' ? (
          <T bold>{remaining > 0 ? 'Still due ' + m(remaining) : 'Change ' + m(-remaining)}</T>
        ) : (
          <>
            <T bold>Due · {m(Math.max(0, remaining))}</T>
            {method === 'BSV' &&
              (valid && q ? (
                <>
                  <T muted>{(sats(Math.max(0, remaining), q.rate) / 1e8).toFixed(8)} BSV</T>
                  <T muted size={14}>
                    {q.source.split('/')[0]} · {m(q.rate)} per BSV · rounded up to 1 sat ·{' '}
                    {Math.ceil((q.expires - now) / 1000)}s left
                  </T>
                </>
              ) : (
                <B soft label="Refresh quote" on={() => void run(t.quote)} />
              ))}
          </>
        )}
        {demo && <T color={c.blue}>Demo · No real payment</T>}
        <B
          disabled={
            t.busy || cash < 0 || (method === 'Cash' ? remaining > 0 : remaining <= 0) || (method === 'BSV' && !valid)
          }
          label={method === 'BSV' ? 'Request BSV' : method === 'Cash' ? 'Confirm cash received' : 'Simulate ' + method}
          on={() =>
            void run(() =>
              t.charge({ type: 'checkout', basket: b, cash, tender: method, quote: method === 'BSV' ? q : undefined })
            )
          }
        />
      </Box>
    </Page>
  )
}
