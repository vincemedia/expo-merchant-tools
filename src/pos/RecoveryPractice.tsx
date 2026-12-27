import React, { useState } from 'react'
import { CheckCircle2, CloudOff, Clock3, ReceiptText } from 'lucide-react-native'
import { apply, empty, fresh, menu, money } from './store'
import { B, Box, T, Row, useColors } from './ui'
import { copy } from '../i18n/merchant'

// Practice runs on an isolated store, even if the demo till has an open basket.
// Replaying a receipt exercises the same idempotency rule as a normal checkout.
function sample() {
  const now = Date.now()
  const shift = apply(
    fresh(undefined, true),
    'owner',
    'owner',
    { id: 'shift', action: { type: 'open', float: 0 } },
    now,
    true
  )
  return apply(
    shift,
    'owner',
    'owner',
    {
      id: 'exercise',
      action: {
        type: 'checkout',
        basket: {
          ...empty(),
          lines: [
            { ...menu[0], qty: 2 },
            { ...menu[1], qty: 1 }
          ]
        },
        tender: 'BSV',
        cash: 280,
        invoice: 'training',
        quote: { rate: 5000, source: 'Practice', expires: now + 120000 }
      }
    },
    now,
    true
  )
}
type Stage = 'start' | 'lost' | 'waiting' | 'approved' | 'paid' | 'replayed' | 'expired' | 'closed'
export function RecoveryPractice() {
  const [stage, step] = useState<Stage>('start')
  const [s, update] = useState(sample)
  const c = useColors()
  const sale = s.sales[0]
  const m = (n: number) => money(n, s.config.currency)
  function record() {
    update(old =>
      apply(
        old,
        'owner',
        'owner',
        { id: 'pay-exercise', action: { type: 'accept', sale: 'exercise', txid: 'a'.repeat(64) } },
        Date.now(),
        true
      )
    )
    step(stage === 'paid' ? 'replayed' : 'paid')
  }
  if (stage === 'start') return <B icon={CloudOff} label={copy('practiceRecovery')} on={() => step('lost')} />
  const done = stage === 'closed' || stage === 'paid' || stage === 'replayed'
  const Icon = done ? CheckCircle2 : stage === 'lost' ? CloudOff : stage === 'approved' ? ReceiptText : Clock3
  return (
    <Box>
      <Row>
        <Icon size={22} color={done ? c.green : c.muted} />
        <T bold>{copy('practiceOnlyRecovery')}</T>
      </Row>
      <T size={23} bold>
        {copy(
          (
            {
              lost: 'lostTill',
              waiting: 'waitingTill',
              approved: 'approvedTill',
              paid: 'paidTill',
              replayed: 'onceTill',
              expired: 'expiredTill',
              closed: 'closedTill'
            } as const
          )[stage]
        )}
      </T>
      {sale && (
        <T bold>{m(sale.total) + ' total · ' + m(sale.cash) + ' cash · ' + m(sale.total - sale.cash) + ' in BSV'}</T>
      )}
      {stage === 'lost' && (
        <>
          <T>{copy('lostExercise')}</T>
          <B label={copy('practicePaid')} on={() => step('waiting')} />
          <B soft label={copy('practiceUnpaid')} on={() => step('expired')} />
        </>
      )}
      {stage === 'waiting' && (
        <>
          <T>{copy('practiceWait')}</T>
          <B label={copy('practiceRecheck')} on={() => step('approved')} />
        </>
      )}
      {stage === 'approved' && (
        <>
          <T>{copy('practiceVerify')}</T>
          <B label={copy('practiceConfirm')} on={record} />
        </>
      )}
      {stage === 'expired' && (
        <>
          <T>{copy('practiceExpiry')}</T>
          <B
            label={'Return ' + m(sale.cash) + ' and close'}
            on={() => {
              update(old =>
                apply(
                  old,
                  'owner',
                  'owner',
                  {
                    id: 'release-exercise',
                    action: {
                      type: 'release',
                      invoice: 'training',
                      sale: 'exercise',
                      returned: sale.cash,
                      reason: 'Practice cash returned'
                    }
                  },
                  Date.now(),
                  true
                )
              )
              step('closed')
            }}
          />
        </>
      )}
      {done && (
        <>
          <T>{stage === 'closed' ? copy('stockBack') : copy('oneReceipt')}</T>
          <T muted>
            {'Receipts · ' + s.sales.filter(x => x.paid).length + '   /   Cappuccinos left · ' + s.items[0].stock}
          </T>
          {stage === 'paid' && <B soft label={copy('practiceReplay')} on={record} />}
        </>
      )}
      <B
        quiet
        label={copy('finishExercise')}
        on={() => {
          update(sample())
          step('start')
        }}
      />
    </Box>
  )
}
