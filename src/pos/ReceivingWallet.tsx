import { csv } from './Books'
import { statementRows, type reconcileWallet } from './receiving'
import { StatusCheck } from './StatusCheck'
import { copy } from '../i18n/merchant'
import React, { useEffect, useState } from 'react'
import { Disclosure, B, Box, T } from './ui'
import { chain } from './gateway'
import { useStatement } from './useStatement'
import { summary, valuation, maintenance, matchesReceipt } from './receiving'
import { money, type Quote } from './store'
import type { Till } from './useTill'

export function ReceivingWallet({ t }: { t: Till }) {
  const [snapshot, set] = useState<{ sats: number; at: number; quote?: Quote }>()
  const [reload, retry] = useState(0)
  const [failed, fail] = useState(false)
  const c = t.config!
  const last = t.s.sales.find(x => x.paid && x.tender === 'BSV' && x.txid)
  const result = useStatement(t, last?.invoice, reload)
  const statement = result?.value
  const pending = t.s.sales.filter(x => x.tender === 'BSV' && !x.paid)
  const { today, terminal, expected } = summary(t.s)
  const difference = statement ? statement.sats - expected : undefined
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
  }, [reload, t.offline, c.owner, c.gateway, c.api, last?.txid])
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
      {statement ? (
        <>
          <T bold size={22}>
            Available at gateway · {statement.sats.toLocaleString()} sat
          </T>
          <T muted>Signed wallet balance · {new Date(statement.at).toLocaleString()}</T>
          <T>Expected from sales · {expected.toLocaleString()} sat</T>
          {difference === 0 ? (
            <T bold>{copy('walletMatches')}</T>
          ) : (
            <>
              <T bold>Needs review · {difference!.toLocaleString()} sat</T>
              <T>
                {difference! > 0 ? copy('extraFunds') : copy('missingFunds')} Compare the wallet statement with your BSV
                export before adjusting records.
              </T>
            </>
          )}
          {last && <T bold>{matchesReceipt(statement, last) ? copy('latestMatch') : copy('latestMismatch')}</T>}
        </>
      ) : (
        <T>{!result ? copy('checkingGateway') : t.offline ? copy('gatewayOffline') : copy('gatewayUnavailable')}</T>
      )}
      {!!pending.length && <B soft label={'Awaiting verification · ' + pending.length} on={() => t.go('Payments')} />}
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
          {statement && statement.sats !== snapshot.sats && <T>{copy('phoneDifferent')}</T>}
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
      {!t.demo && t.owner && (
        <Comparison
          key={JSON.stringify([c.owner, c.gateway, c.api, reload, t.offline, t.s.sales[0]?.txid, t.s.sales.length])}
          t={t}
        />
      )}
      <Disclosure label={copy('walletAccess')}>
        {statement && (
          <>
            <T>
              Last encrypted snapshot ·{' '}
              {statement.health.backup ? new Date(statement.health.backup).toLocaleString() : 'Unknown'}
            </T>
            <T>
              {copy('lastDrill')} ·{' '}
              {statement.health.drill ? new Date(statement.health.drill).toLocaleString() : copy('unverifiedBackup')}
            </T>
            {maintenance(statement.health).map(x => (
              <T key={x}>{x}</T>
            ))}
          </>
        )}
        <T>{copy('operatorCheck')}</T>
        <T>{copy('protectFunds')}</T>
      </Disclosure>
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
        disabled={t.offline || !result || (!failed && !snapshot)}
        on={() => retry(x => x + 1)}
      />
    </Box>
  )
}

function Comparison({ t }: { t: Till }) {
  const [rows, set] = useState<ReturnType<typeof reconcileWallet>>()
  const issues = rows?.filter(r => r.issue !== 'Matched')
  return (
    <Disclosure label={copy('compareActivity')}>
      <T muted>{copy('statementHelp')}</T>
      <B
        quiet
        disabled={t.busy || t.offline}
        label={copy('compareActivity')}
        on={() =>
          void t.run(async () => {
            set(undefined)
            set(await t.api.compare(t.config!, t.s))
          })
        }
      />
      {rows && issues && (
        <>
          <T>
            {copy('statementCount')} · {rows.length}
          </T>
          <T bold>
            {copy('statementIssues')} · {issues.length}
          </T>
          {issues.slice(0, 8).map(x => (
            <T key={x.txid}>
              {x.issue} · {x.receipt?.reference || x.txid.slice(-12)} · {x.wallet?.sats ?? x.receipt?.sats} sat
            </T>
          ))}
          <B
            soft
            label={copy('exportActivity')}
            on={() => void t.run(() => csv('wallet', statementRows(rows), false))}
          />
        </>
      )}
    </Disclosure>
  )
}
