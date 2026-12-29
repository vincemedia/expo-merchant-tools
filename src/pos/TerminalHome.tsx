import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { ArrowRight, RefreshCw, QrCode, CircleCheck, AlertCircle } from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { B, Box, T, Page, Row, useColors } from './ui'
import { money, type Quote } from './store'
import type { Till } from './useTill'
import { terminalActivity, paymentRows, referenceOf } from './terminalActivity'
import { csv } from './Books'

export async function checkTerminal(t: Till) {
  const c = t.config!
  const [info, q] = await Promise.all([t.api.info(c.gateway), t.api.quote(c)])
  if (info.owner !== c.owner || info.user !== c.user || info.cashier?.state !== 'active')
    throw Error(copy('checkTerminal'))
  const delay = q.expires - Date.now()
  if (!(delay > 0 && delay <= 120000 && q.source && Number.isSafeInteger(q.rate) && q.rate > 0))
    throw Error(copy('refreshPrice'))
  return q
}

export function TerminalRate({ t }: { t: Till }) {
  const [quote, set] = useState<Quote>(),
    [retry, refresh] = useState(0),
    [checking, busy] = useState(false)
  const c = t.config
  useEffect(() => {
    set(undefined)
    if (t.demo || t.offline || !t.bsvReady || !c || !t.api?.quote) return
    let active = true,
      timeout: ReturnType<typeof setTimeout> | undefined
    busy(true)
    void checkTerminal(t)
      .then(q => {
        const delay = q.expires - Date.now()
        if (!active || delay <= 0) return
        set(q)
        timeout = setTimeout(() => set(undefined), delay)
      })
      .catch(() => {})
      .finally(() => {
        if (active) busy(false)
      })
    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [t.demo, t.offline, t.bsvReady, c?.owner, c?.api, retry])
  if (t.demo) return <T muted>{copy('practiceRate')}</T>
  if (t.offline || !t.bsvReady) return <T muted>{copy(t.offline ? 'terminalOffline' : 'checkTerminal')}</T>
  if (!quote && !checking)
    return <B quiet icon={RefreshCw} label={copy('retryTerminal')} on={() => refresh(retry + 1)} />
  return (
    <T muted>
      {quote
        ? copy('terminalConnected') +
          ' · 1 BSV ≈ ' +
          money(quote.rate, t.s.config.currency) +
          ' · ' +
          quote.source.split('/')[0]
        : copy('checkingRate')}
    </T>
  )
}
export function TerminalHome({ t }: { t: Till }) {
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000)
    return () => clearInterval(timer)
  }, [])
  const c = useColors(),
    location = t.layout.location || 'default'
  const { paid, pending, total, sats, today } = terminalActivity(t.s, location, t.owner ? undefined : t.user, now)
  const m = (n: number) => money(n, t.s.config.currency)
  return (
    <Page>
      <Box style={{ backgroundColor: c.wash }}>
        <T muted>{copy(t.owner ? 'processedToday' : 'myPayments') + ' · ' + location + ' · ' + today}</T>
        <T bold size={39}>
          {m(total)}
        </T>
        <T>
          {paid.length +
            ' ' +
            copy(paid.length === 1 ? 'paidOne' : 'paidMany') +
            ' · ' +
            (sats / 1e8).toFixed(8) +
            ' BSV'}
        </T>
        <Row>
          {pending.length || t.offline ? (
            <AlertCircle color={c.muted} size={19} />
          ) : (
            <CircleCheck color={c.green} size={19} />
          )}
          <T bold style={{ flex: 1 }}>
            {t.offline
              ? copy('terminalOffline')
              : pending.length
                ? pending.length + ' ' + copy('needReview')
                : copy(t.demo ? 'terminalPractice' : paid.length ? 'receiptsVerified' : 'noPendingTerminal')}
          </T>
        </Row>
        <TerminalRate t={t} />
      </Box>
      {!!pending.length && <B label={copy('finishPayment')} on={() => t.go('Payments')} />}
      <B
        icon={QrCode}
        label={copy(!t.shift ? 'openTerminal' : t.layout.mode === 'Integrated checkout' ? 'viewOrders' : 'takeBSV')}
        on={() => t.go(t.shift ? 'Counter' : 'Shift')}
      />
      <Box>
        <T bold size={20}>
          {copy('recentReceipts')}
        </T>
        {!paid.length && <T muted>{copy('terminalEmpty')}</T>}
        {paid.slice(0, 6).map(x => (
          <B key={x.id} quiet label={referenceOf(x) + ' · ' + m(x.total)} on={() => t.receipt(x.id)}>
            <View style={{ flex: 1 }}>
              <T bold>{referenceOf(x)}</T>
              <T muted size={14}>
                {new Date(x.at).toLocaleTimeString(undefined, {
                  timeZone: t.s.config.zone || 'UTC',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </T>
            </View>
            <T bold>{m(x.total)}</T>
            <ArrowRight size={18} color={c.muted} />
          </B>
        ))}
        <B quiet label={copy('allReceipts')} on={() => t.go('Sales')} />
        {t.owner && !!paid.length && (
          <B
            soft
            label={copy('exportTerminal')}
            on={() => void t.run(() => csv('payments-' + today, paymentRows(paid), t.demo))}
          />
        )}
      </Box>
      <B soft label={copy(t.shift ? 'reviewClose' : 'reviewTerminal')} on={() => t.go('Shift')} />
    </Page>
  )
}
