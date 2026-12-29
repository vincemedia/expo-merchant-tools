import { useStatement } from './useStatement'
import { matchesReceipt, maintenance, summary } from './receiving'
import { WalletTrials } from './WalletTrials'
import { matchesMode } from './compatibility'
import { Share } from 'react-native'
import { WalletGuide } from './WalletGuide'
import React, { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { diagnostics, inspectShop, rehearsal, type Checks } from './shopChecks'
import { empty, money, totals } from './store'
import { chain } from './gateway'
import { Page, T, Box, B, Row, Disclosure, useColors } from './ui'
import type { Till } from './useTill'

function Task({ done, label, hint }: { done?: boolean; label: string; hint: string }) {
  const c = useColors(),
    Icon = done === undefined ? Circle : done ? CheckCircle2 : AlertCircle
  return (
    <>
      <Row>
        <Icon size={20} color={done ? c.green : c.muted} />
        <T bold style={{ flex: 1 }}>
          {label}
        </T>
      </Row>
      {done === false && <T muted>{hint}</T>}
    </>
  )
}
export function Readiness({ t }: { t: Till }) {
  const [funds, setFunds] = useState<number>()
  const [checks, set] = useState<Checks>(),
    started = useRef(false)
  const [now, tick] = useState(Date.now)
  const c = t.config!,
    test = chain === 'test'
  const pending = t.s.sales.some(x => !x.paid)
  const terminal = t.layout?.mode && t.layout.mode !== 'Standalone POS'
  const paid = t.s.sales.find(x => x.paid && x.tender === 'BSV' && x.txid && matchesMode(x, t.layout ?? {}))
  const result = useStatement(t, paid?.invoice, checks?.quoteUntil ?? 0)
  const wallet = result?.value
  const matched = matchesReceipt(wallet, paid)
  const quote = checks && checks.quoteUntil > now
  const connected = checks?.gateway && checks.store && checks.cashier && quote && !t.offline
  const ready = connected && checks.recovery && !pending && !t.queue.length
  const blocked = !!t.b.lines.length || !!t.b.tab
  function runChecks() {
    void t.run(async () => {
      set(undefined)
      const current = await t.refresh().catch(() => undefined)
      const result = await inspectShop(t.api, c, current ?? t.s)
      if (!current) {
        result.store = false
        result.issues.store ??= 'Could not sync this till. Check access and retry.'
      }
      if (result.gateway) t.setOwnerReady(result.cashier)
      tick(Date.now())
      set(result)
      if (!t.demo && t.loyalty && t.s.items.some(x => x.id === t.s.program.reward && !x.archived))
        setFunds(
          await t
            .loyalty()
            .checkBalance()
            .catch(() => -1)
        )
    })
  }
  useEffect(() => {
    if (!started.current && !t.busy && !t.offline) {
      started.current = true
      runChecks()
    }
  }, [t.busy, t.offline])
  useEffect(() => {
    if (!checks?.quoteUntil) return
    const timeout = setTimeout(() => tick(Date.now()), Math.max(1, checks.quoteUntil - Date.now() + 1))
    return () => clearTimeout(timeout)
  }, [checks])
  const testAmount = test ? money(totals(rehearsal('test', empty()), t.s.config).total, t.s.config.currency) : ''
  return (
    <Page>
      <Box>
        <T muted>{t.s.config.name + ' · ' + (test ? 'Testnet' : 'Mainnet')}</T>
        <T bold size={24}>
          {t.offline
            ? 'Reconnect to run checks'
            : !checks
              ? t.busy
                ? 'Checking your till…'
                : 'Check your connections'
              : ready
                ? 'Service checks passed'
                : 'Review your setup'}
        </T>
        <T>{copy(test ? 'testShopHint' : 'mainShopHint')}</T>
        <Task
          done={checks?.gateway}
          label={copy('launchGateway')}
          hint={checks?.issues.gateway ?? copy('launchGatewayHelp')}
        />
        <Task done={checks?.store} label={copy('launchStore')} hint={checks?.issues.store ?? copy('launchStoreHelp')} />
        <Task done={checks?.recovery} label={copy('launchRecovery')} hint={copy('launchRecoveryHelp')} />
        <Task
          done={quote}
          label={copy('launchRate') + ' · ' + t.s.config.currency}
          hint={checks?.issues.rate ?? copy('launchRateHelp')}
        />
        {quote && checks?.price && (
          <T bold>{'1 BSV ≈ ' + money(checks.price, t.s.config.currency) + ' · ' + checks.provider}</T>
        )}
        <Task done={checks?.cashier} label={copy('launchTill')} hint={copy('launchTillHelp')} />
        {checks?.gateway && !checks.cashier && (
          <B
            disabled={t.busy || t.offline}
            label={copy('posEnableBSVOnThisOwnerTill')}
            on={() =>
              void t.run(async () => {
                await t.enableOwner()
                started.current = false
              })
            }
          />
        )}
        <B soft disabled={t.busy || t.offline} label={copy('launchCheck')} on={runChecks} />
        {checks && (
          <B
            quiet
            label={copy('shareChecks')}
            on={() =>
              void t.run(() =>
                Share.share({
                  message: diagnostics(checks, chain, !!paid) + '\nGateway receipt matched ' + (matched ? 'yes' : 'no')
                })
              )
            }
          />
        )}
        <Disclosure label={copy('serviceDetails')}>
          <T>{c.api}</T>
          <T>{c.gateway}</T>
          <T>{'Merchant · ' + c.owner}</T>
        </Disclosure>
      </Box>
      <Box>
        <T bold size={21}>
          {matched
            ? 'First payment verified'
            : test
              ? 'Try a payment with a second wallet'
              : 'Check your first receipt'}
        </T>
        {!paid && (
          <T>
            {test
              ? 'Use a separate funded testnet wallet. Open the payment link, check the amount and approve once. Wait for Payment verified on the till.'
              : 'After a real sale, return here to compare the paid receipt with the receiving wallet.'}
          </T>
        )}
        {paid && (
          <T>
            {matched
              ? 'The signed gateway receipt matches the invoice, transaction and amount.'
              : !result
                ? 'Checking your receipt…'
                : 'Receipt on file. Check the original payment with the gateway before relying on this setup. Do not charge again.'}
          </T>
        )}
        {wallet ? (
          <>
            <T>Available at gateway · {wallet.sats.toLocaleString()} sat</T>
            <T>
              {wallet.sats === summary(t.s).expected
                ? 'Balance matches sales records.'
                : 'Review the difference from recorded sales in Money.'}
            </T>
            {maintenance(wallet.health).map(issue => (
              <T muted key={issue}>
                {issue}
              </T>
            ))}
          </>
        ) : (
          result && <T muted>Gateway balance unavailable. Check wallet storage or use your operator’s statement.</T>
        )}
        <B soft label="Review money and backups" on={() => t.go('Treasury')} />
      </Box>
      <Box>
        {test ? (
          <>
            <Task
              done={matched}
              label={copy('launchTrial')}
              hint={copy(
                !terminal ? 'trialHelp' : t.layout.mode === 'Integrated checkout' ? 'trialLinked' : 'trialTerminal'
              )}
            />
            {paid ? (
              <B label={copy('launchReceipt')} on={() => t.receipt(paid.id)} />
            ) : pending || t.queue.length ? null : !t.shift ? (
              <B label={copy('launchShift')} on={() => t.go('Shift')} />
            ) : blocked ? (
              <B label={copy('currentOrder')} on={() => t.go('Counter')} />
            ) : terminal ? (
              <B
                disabled={!connected || !t.bsvReady || t.busy}
                label={copy(t.layout.mode === 'Integrated checkout' ? 'testLinked' : 'testTerminal')}
                on={() => t.go('Counter')}
              />
            ) : (
              <B
                disabled={!connected || !t.bsvReady || t.busy}
                label={'Review ' + testAmount + ' test sale'}
                on={() => {
                  t.basket(rehearsal(chain, t.b))
                  t.go('Checkout')
                }}
              />
            )}
          </>
        ) : (
          <>
            <Task done={matched} label={copy('firstReceived')} hint={copy('firstWalletHint')} />
            {paid && <B soft label={copy('viewPaidReceipt')} on={() => t.receipt(paid.id)} />}
            <T bold>{copy('liveReview')}</T>
            <T>{copy('liveReviewHint')}</T>
          </>
        )}
        <T muted>{copy('lastChecks')}</T>
      </Box>
      {funds !== undefined && (
        <Box>
          <Task done={funds >= 1502} label={copy('fundCheck')} hint={copy(funds < 0 ? 'fundUnavailable' : 'fundLow')} />
          <B soft label={copy('loyalty')} on={() => t.go('Loyalty')} />
        </Box>
      )}
      {(pending || !!t.queue.length) && (
        <B
          label={pending ? 'Review unfinished payments' : 'Review saved cash'}
          on={() => t.go(pending ? 'Payments' : 'Queue')}
        />
      )}
      <Box>
        {(!t.layout?.mode || t.layout?.mode === 'Standalone POS') && (
          <>
            <Task
              done={t.s.items.some(x => !x.archived)}
              label={copy('launchProducts')}
              hint={copy('launchStockHelp')}
            />
            <B soft label={copy('launchStock')} on={() => t.go('Stock')} />
          </>
        )}
        <Task
          done={checks?.team ?? false}
          label={copy('launchTeam')}
          hint={checks?.issues.team ?? copy('launchTeamHelp')}
        />
        <B soft label={checks?.team ? 'Review team' : 'Pair a cashier'} on={() => t.go('Team')} />
      </Box>
      <B soft label={t.shift ? 'Go to counter' : 'Open shift'} on={() => t.go(t.shift ? 'Counter' : 'Shift')} />
      <WalletGuide t={t} />
      <WalletTrials t={t} paid={paid} />
    </Page>
  )
}
