import { StatusCheck } from './StatusCheck'
import { copy } from '../i18n/merchant'
import React, { useEffect, useState } from 'react'
import { Disclosure, B, Box, T } from './ui'
import { chain } from './gateway'
import { summary, valuation } from './receiving'
import { money, type Quote } from './store'
import type { Till } from './useTill'

export function ReceivingWallet({ t }: { t: Till }) {
  const [snapshot, set] = useState<{ sats: number; at: number; quote?: Quote }>()
  const [reload, retry] = useState(0)
  const [failed, fail] = useState(false)
  const c = t.config!
  const last = t.s.sales.find(x => x.paid && x.tender === 'BSV' && x.txid)
  const { today, terminal, expected } = summary(t.s)
  useEffect(() => {
    let active = true
    let timeout: ReturnType<typeof setTimeout> | undefined
    set(undefined)
    fail(false)
    if (t.offline) return
    void Promise.all([t.readBalance(), t.api.quote(c).catch(() => undefined)])
      .then(([balance, quote]) => {
        if (!active) return
        set({ ...balance, quote })
        if (quote)
          timeout = setTimeout(
            () => {
              if (active) set(balance)
            },
            Math.max(1, quote.expires - Date.now())
          )
      })
      .catch(() => {
        if (active) fail(true)
      })
    return () => {
      active = false
      clearTimeout(timeout)
    }
  }, [reload, t.offline, c.owner, c.gateway, c.api])
  const value = snapshot && valuation(snapshot.sats, snapshot.quote)
  return (
    <Box>
      <T muted>Received today · {chain === 'main' ? 'Mainnet' : 'Testnet'}</T>
      <T bold size={28}>
        {today.toLocaleString()} sat
      </T>
      <T bold>
        Owner wallet · {c.owner.slice(0, 8)}…{c.owner.slice(-8)}
      </T>
      {snapshot ? (
        <>
          <T bold size={22}>
            {(snapshot.sats / 1e8).toFixed(8)} BSV
          </T>
          <T muted>
            {value === undefined
              ? copy('refreshPrice')
              : '≈ ' + money(value, t.s.config.currency) + ' · ' + snapshot.quote?.source.split('/')[0]}
          </T>
          <T muted>Spendable on this device · {new Date(snapshot.at).toLocaleString()}</T>
          <T bold>Difference from records · {(snapshot.sats - expected).toLocaleString()} sat</T>
        </>
      ) : (
        <T>{t.offline ? copy('reconnectWallet') : failed ? copy('noBalance') : copy('checkingWallet')}</T>
      )}
      {last?.txid && (
        <Disclosure label={copy('recentPayment')}>
          <T bold>
            {money(last.total - last.cash, t.s.config.currency)} · {last.sats} sat
          </T>
          <T>{new Date(last.postedAt ?? last.at).toLocaleString()}</T>
          <T muted>{last.txid}</T>
          <StatusCheck key={last.txid} id={last.txid} />
          <B quiet label={copy('viewPaidReceipt')} on={() => t.receipt(last.id)} />
        </Disclosure>
      )}
      <Disclosure label={copy('compareBalance')}>
        <T>Recorded balance · {expected.toLocaleString()} sat</T>
        <T>
          Includes {terminal.toLocaleString()} sat in external register payments. The separate accounting ledger below
          covers only this app’s own sales.
        </T>
        <T muted>{copy('balanceHelp')}</T>
        <T>Merchant identity · {c.owner}</T>
      </Disclosure>
      <B
        soft
        label={copy('refreshWallet')}
        disabled={t.offline || (!failed && !snapshot)}
        on={() => retry(x => x + 1)}
      />
    </Box>
  )
}
