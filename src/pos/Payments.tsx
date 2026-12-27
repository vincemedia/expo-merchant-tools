import { RecoveryPractice } from './RecoveryPractice'
import React, { useEffect, useRef, useState } from 'react'
import { AppState } from 'react-native'
import { B, Box, Disclosure, Field, Page, T } from './ui'
import { EmptyState, orderAction } from './EmptyState'
import { transactionStatus, broadcasterUrl } from './broadcaster'
import { chain } from './gateway'
import { money, type Sale } from './store'
import type { Till } from './useTill'
import type { Outcome } from './recovery'

export function outcomeText(result?: Outcome) {
  switch (result?.state) {
    case 'open':
      return 'Waiting for payment · check again after ' + new Date(result.after).toLocaleTimeString()
    case 'pending':
      return 'Payment submitted · waiting for the gateway'
    case 'accepted':
    case 'confirming':
      return 'Signed receipt found · waiting for network and store confirmation'
    case 'unpaid':
      return 'Unpaid · the invoice expired without a submission'
    case 'recorded':
      return 'Paid · recorded in the store'
    default:
      return 'Unknown · keep this order open'
  }
}

function Unfinished({ t, x }: { t: Till; x: Sale }) {
  const [reason, change] = useState('')
  const result = t.outcomes[x.id]
  const m = (n: number) => money(n, x.config.currency)
  return (
    <Box>
      <T muted>
        {'#' +
          x.id.slice(-6) +
          ' · ' +
          (t.s.staff[x.user] ?? (x.user === t.config?.owner ? 'Owner' : 'Cashier')) +
          ' · ' +
          new Date(x.at).toLocaleString()}
      </T>
      <T size={24} bold>
        {m(x.total - x.cash) + ' in BSV'}
      </T>
      {x.cash > 0 && <T bold>{m(x.cash) + ' cash received · ' + m(x.total) + ' total'}</T>}
      <T bold>{outcomeText(result)}</T>
      <T muted>{'Invoice #' + x.invoice?.slice(-8) + ' · ' + x.lines.map(l => l.qty + ' × ' + l.name).join(', ')}</T>
      {result?.state === 'unpaid' &&
        (t.owner ? (
          <Disclosure label="Review unpaid order">
            <T>
              Confirm the customer did not pay in their wallet. If unsure, leave this open. Closing restores stock and
              records your reason.
            </T>
            {x.cash > 0 && <T bold>{'Return ' + m(x.cash) + ' in cash before closing. Only return it once.'}</T>}
            <Field label="Reason for closing" value={reason} set={text => change(text.slice(0, 80))} />
            <B
              alert
              disabled={t.offline || t.busy || !!t.queue.length || !reason.trim() || reason.trim().length > 80}
              label={x.cash ? 'I returned ' + m(x.cash) + ' · close unpaid' : 'Confirm unpaid and restore stock'}
              on={() => void t.run(() => t.release(x, reason.trim()))}
            />
          </Disclosure>
        ) : (
          <T>Ask the owner to review this order in Payments.</T>
        ))}
    </Box>
  )
}
function Paid({ t, x }: { t: Till; x: Sale }) {
  const [status, set] = useState('')
  return (
    <Box>
      <T bold>{'#' + x.id.slice(-6) + ' · ' + money(x.total - x.cash, x.config.currency) + ' in BSV'}</T>
      <T>{status || (t.demo ? 'Practice payment · no funds moved' : 'Paid · network verified at checkout')}</T>
      <B soft label="View receipt" on={() => t.receipt(x.id)} />
      {!t.demo && (
        <B
          quiet
          disabled={t.busy || t.offline}
          label="Check network"
          on={() =>
            void t.run(async () => {
              const v = await transactionStatus(
                broadcasterUrl(chain, process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL),
                x.txid!
              )
              set(
                {
                  mined: 'Mined',
                  seen: 'Network verified',
                  unknown: 'No result · check the merchant wallet',
                  pending: 'Waiting for the network',
                  rejected: 'Rejected · needs review',
                  conflict: 'Conflict · needs review'
                }[v]
              )
            })
          }
        />
      )}
    </Box>
  )
}

export function Payments({ t }: { t: Till }) {
  const sales = t.s.sales.filter(x => x.tender === 'BSV'),
    open = sales.filter(x => !x.paid),
    paid = sales.filter(x => x.paid)
  const latest = useRef(t)
  latest.current = t
  useEffect(() => {
    if (t.demo || t.offline) return
    function sync() {
      const till = latest.current
      if (AppState.currentState !== 'active' || till.busy) return
      if (till.s.sales.some(x => !x.paid)) void till.run(till.recover)
      else void till.run(till.refresh)
    }
    const first = setTimeout(sync, 350)
    const timer = setInterval(sync, 30000)
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') sync()
    })
    return () => {
      clearTimeout(first)
      clearInterval(timer)
      sub.remove()
    }
  }, [t.demo, t.offline])
  return (
    <Page>
      {t.demo && <RecoveryPractice />}
      {!!t.releasedOrder && (
        <Box>
          <T bold>{'Closed unpaid · #' + t.releasedOrder.slice(-6)}</T>
          <T>{'Stock restored. The owner confirmed any cash was returned. Do not collect or return it again.'}</T>
        </Box>
      )}
      {!t.demo && (
        <Box>
          <T bold size={21}>
            {open.length ? open.length + ' to review' : 'No unfinished payments'}
          </T>
          {open.length > 0 && (
            <T>Do not collect again. We check for signed receipts every 30 seconds while this screen is open.</T>
          )}
          {t.offline && <T>Reconnect to check the latest payment status.</T>}
          <B soft disabled={t.busy || t.offline} label="Check payments now" on={() => void t.run(t.recover)} />
        </Box>
      )}
      {paid
        .filter(x => t.outcomes[x.id]?.state === 'recorded')
        .map(x => (
          <B
            key={x.id}
            soft
            label={'Paid · ' + money(x.total, x.config.currency) + ' · view receipt #' + x.id.slice(-6)}
            on={() => t.receipt(x.id)}
          />
        ))}
      {open.map(x => (
        <Unfinished key={x.id} t={t} x={x} />
      ))}
      {!sales.length && <EmptyState scene="bsv" title="No BSV sales yet" action={orderAction(t)} />}
      {!!paid.length && (
        <Disclosure label={'Paid · ' + paid.length}>
          {paid.map(x => (
            <Paid key={x.id} t={t} x={x} />
          ))}
        </Disclosure>
      )}
    </Page>
  )
}
