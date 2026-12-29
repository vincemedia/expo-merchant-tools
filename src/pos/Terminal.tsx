import { Share } from 'react-native'
import { registerMatch, referenceOf } from './terminalActivity'
import { WalletGuide } from './WalletGuide'
import React, { useEffect, useState } from 'react'
import { RefreshCw, QrCode, CircleCheck } from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { B, Box, Field, Page, Pick, T, useColors } from './ui'
import { registerNumber, empty, money, parseAmount, type Sale } from './store'
import type { Till } from './useTill'
import type { Payment } from '../../packages/payments'
import type { CounterLayout } from './counterLayout'
export const modes = ['Standalone POS', 'Payment terminal', 'Integrated checkout'] as const
export function Mode({
  value,
  set,
  onboarding
}: {
  onboarding?: boolean
  value: CounterLayout
  set: (v: CounterLayout) => void
}) {
  const mode = value.mode || modes[0]
  return (
    <>
      {onboarding ? (
        <>
          <T bold size={20}>
            How do you want to sell?
          </T>
          {(
            [
              ['Payment terminal', 'Accept BSV payments', 'Enter an amount and keep your register.'],
              ['Integrated checkout', 'Connect my existing system', 'Collect orders sent by your POS or website.'],
              ['Standalone POS', 'Run my entire shop', 'Manage products, cash, stock and shifts here.']
            ] as const
          ).map(([id, title, help]) => (
            <React.Fragment key={id}>
              <B
                hint={help}
                selected={mode === id}
                soft={mode !== id}
                icon={mode === id ? CircleCheck : undefined}
                label={title}
                on={() => set({ mode: id })}
              />
              <T muted>{help}</T>
            </React.Fragment>
          ))}
        </>
      ) : (
        <Pick
          label={copy('howToSell')}
          values={[...modes]}
          value={mode}
          set={v => set({ mode: v as (typeof modes)[number] })}
        />
      )}
      {!onboarding && (
        <T muted>{copy(mode === modes[0] ? 'fullTill' : mode === modes[1] ? 'amountTill' : 'linkedTill')}</T>
      )}
      {mode !== modes[0] && (
        <Field
          label={copy('branch')}
          value={value.location ?? 'default'}
          set={location => set({ location: location.replace(/[^A-Za-z0-9-]/g, '').slice(0, 80) })}
        />
      )}
    </>
  )
}
export function Terminal({ t }: { t: Till }) {
  const [raw, set] = useState(''),
    [reference, setReference] = useState(''),
    [orders, show] = useState<Payment[]>(),
    [failed, fail] = useState(false),
    [reload, retry] = useState(0)
  const location = t.layout.location || 'default',
    linked = t.layout.mode === modes[2],
    currency = t.s.config.currency
  const latest = t.s.sales.find(x => x.paid && x.payment?.locationId === location && x.user === t.user)
  const pending = t.s.sales.find(x => !x.paid && x.user === t.user)
  const disabled = t.busy || t.offline || !t.bsvReady || !!pending || !t.shift
  useEffect(() => {
    if (!linked || t.offline || !t.config) return
    let alive = true,
      timer: ReturnType<typeof setTimeout>
    async function refresh() {
      try {
        const list: Payment[] = t.demo
          ? ([
              {
                id: '00000000-0000-4000-8000-000000000042',
                status: 'requested',
                network: 'test',
                mode: 'integrated',
                externalOrderId: 'ORDER-1042',
                amount: 1080,
                currency,
                createdAt: 0,
                updatedAt: 0,
                locationId: location
              }
            ].filter(() => !t.s.sales.some(x => x.payment?.externalOrderId === 'ORDER-1042')) as Payment[])
          : await t.api.orders(t.config!, location)
        if (alive) {
          show(list)
          fail(false)
        }
      } catch {
        if (alive) fail(true)
      }
      if (alive && !t.demo) timer = setTimeout(refresh, 6000)
    }
    void refresh()
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [location, linked, reload, t.offline, t.config])
  let amount = 0
  try {
    amount = parseAmount(raw)
  } catch {
    /* Wait for a complete amount. */
  }
  const ref = linked ? '' : reference.trim()
  const invalid = !!ref && !registerNumber.safeParse(ref).success
  const match = registerMatch(t.s, location, ref, amount)
  function take(price: number, p?: Payment, duplicateOf?: string) {
    void t.run(async () => {
      const basket = {
        ...empty(),
        payment: {
          locationId: location,
          registerReference: ref || undefined,
          duplicateOf,
          paymentId: p?.id,
          externalOrderId: p?.externalOrderId
        },
        lines: [
          {
            id: 'custom',
            name: p?.externalOrderId?.slice(0, 80) || (ref ? 'Register ' + ref : 'BSV payment'),
            price,
            qty: 1
          }
        ]
      }
      await t.charge({ type: 'checkout', basket, tender: 'BSV', cash: 0, quote: await t.quote() })
    })
  }
  return (
    <Page>
      <Box>
        <T muted>{location + ' · ' + currency}</T>
        <T bold size={25}>
          {t.layout.mode}
        </T>
        {pending ? (
          <B label={copy('finishPayment')} on={() => t.go('Payments')} />
        ) : !t.shift ? (
          <B label={copy('openTerminal')} on={() => t.go('Shift')} />
        ) : t.offline || !t.bsvReady ? (
          <>
            <T>{copy('checkTerminal')}</T>
            {t.owner && !t.demo && <B soft label={copy('checkShop')} on={() => t.go('Readiness')} />}
          </>
        ) : null}
        {linked ? (
          <>
            {failed ? (
              <T>{copy('queueFailed')}</T>
            ) : (
              <T muted>{copy(!orders ? 'lookingOrders' : !orders.length ? 'noOrders' : 'confirmOrders')}</T>
            )}
            <B soft icon={RefreshCw} label={copy('refreshOrders')} on={() => retry(reload + 1)} />
          </>
        ) : (
          <>
            <Field numeric currency={currency} label={copy('finalAmount')} value={raw} set={set} />
            <Field label={copy('registerNumber')} placeholder="#10482" value={reference} set={setReference} />
            {invalid && <T>{copy('registerNumberHelp')}</T>}
            {match ? (
              <>
                <T bold>{copy(match.paid ? 'alreadyTaken' : 'unfinishedRef')}</T>
                <B
                  soft
                  label={copy(match.paid ? 'reviewPrevious' : 'finishPayment') + ' · ' + money(match.total, currency)}
                  on={() => (match.paid ? t.receipt(match.id) : t.go('Payments'))}
                />
                {match.paid && (
                  <B
                    quiet
                    disabled={disabled || invalid || !amount}
                    label={copy('separateOrder') + ' · ' + money(amount, currency)}
                    on={() => take(amount, undefined, match.id)}
                  />
                )}
              </>
            ) : (
              <B
                icon={QrCode}
                label={amount ? copy('requestPayment') + ' ' + money(amount, currency) : copy('requestPayment')}
                disabled={disabled || invalid || !amount}
                on={() => take(amount)}
              />
            )}
          </>
        )}
        <T muted size={14}>
          {copy('terminalGuide')}
        </T>
      </Box>

      {linked &&
        !failed &&
        orders?.map(p => (
          <Box key={p.id}>
            <T bold>{p.externalOrderId}</T>
            <B
              icon={QrCode}
              disabled={disabled || p.currency !== currency}
              label={copy('requestPayment') + ' ' + money(p.amount, currency)}
              on={() => take(p.amount, p)}
            />
          </Box>
        ))}
      {latest && (
        <B
          quiet
          label={copy('previousPayment') + ' · ' + referenceOf(latest) + ' · ' + money(latest.total, currency)}
          on={() => t.receipt(latest.id)}
        />
      )}
      <WalletGuide t={t} />
    </Page>
  )
}
export function Confirmation({ t, sale, children }: { t: Till; sale: Sale; children?: React.ReactNode }) {
  const c = useColors()
  return (
    <Page>
      <Box>
        <CircleCheck size={40} color={c.green} />
        <T bold size={23}>
          {copy(t.demo ? 'terminalPractice' : 'verifiedPaid')}
        </T>
        <T bold size={34}>
          {money(sale.total, sale.config.currency)}
        </T>
        <T>{sale.payment!.locationId + ' · ' + (sale.payment!.externalOrderId || sale.id)}</T>
        {sale.payment?.registerReference && <T bold>Register · {sale.payment.registerReference}</T>}
        <T muted>{new Date(sale.at).toLocaleString()}</T>
        <T muted>{sale.sats + ' sat · ' + sale.txid}</T>
        <T muted>{copy('externalBooks')}</T>
        {children}
        {!t.demo && (
          <B
            soft
            label={copy('paymentProof')}
            on={() =>
              void t.run(() =>
                Share.share({
                  message: [
                    sale.config.name,
                    copy('verifiedPaid'),
                    referenceOf(sale),
                    new Date(sale.at).toISOString(),
                    money(sale.total, sale.config.currency),
                    sale.sats + ' sat',
                    sale.txid
                  ].join('\n')
                })
              )
            }
          />
        )}
        <B label={copy('nextPayment')} on={() => t.go('Counter')} />
      </Box>
    </Page>
  )
}
