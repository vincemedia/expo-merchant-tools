import { copy } from '../../i18n/merchant'
import React, { useState } from 'react'
import { useWallet } from '@bsv/expo-wallet-toolbox'
import type { WalletInterface } from '@bsv/sdk'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { Scan } from '../Counter'
import { B, Box, T, Pick, Field, useColors } from '../ui'
import { PayQr } from '../../ui/PayQr'
import { check, money } from '../store'
import type { Till } from '../useTill'
import { rewards } from './wallet'
import { readProof } from './token'
export function Cards({
  t,
  color,
  preview
}: {
  t: Till
  color: string
  preview: (points?: number) => React.ReactNode
}) {
  const c = useColors()
  const { managers, adminOriginator } = useWallet()
  const w = rewards(t.config!.owner, t.user, t.demo, managers.permissionsManager as WalletInterface, adminOriginator)
  const [serial, select] = useState(''),
    [address, show] = useState(''),
    [fund, F] = useState(''),
    [recipient, R] = useState(''),
    [scan, S] = useState(''),
    [code, C] = useState(''),
    [expires, expiry] = useState(0),
    [note, N] = useState('')
  const d = w.db(),
    p = t.s.program,
    card = d.cards[serial],
    sale = t.s.sales.find(x => x.id === t.sale && x.paid && x.user === t.user)
  const earned = sale && !d.seen.includes(sale.id) ? Math.floor((sale.total - sale.tip) / p.step) : 0
  const product = t.s.items.find(i => i.id === p.reward)
  async function finish() {
    const f = w.db().fulfil
    check(f, 'No reward to collect')
    const item = t.s.items.find(i => i.id === f.reward)
    check(item, 'Check product')
    await t.submit(
      {
        type: 'checkout',
        basket: { lines: [{ ...item, qty: 1 }], discount: item.price, tip: 0 },
        tender: 'Cash',
        cash: 0
      },
      'reward-' + f.txid
    )
    w.done()
    N('Serve one free ' + item.name)
    C('')
  }
  async function update(proof?: string, redeem = false) {
    check(t.shift, 'Open a shift first')
    if (redeem && !t.demo) check(code && Date.now() < expires, 'Start a new redemption challenge')
    const x = await w.update(
      t.s,
      color,
      serial,
      recipient.trim(),
      redeem ? undefined : sale,
      proof ? readProof(proof, code, serial) : undefined,
      code
    )
    select(x.card.serial)
    N(x.points === 1 ? 'First stamp added' : 'Card updated · ' + x.points + ' stamps')
    if (redeem) await finish()
  }
  const serials = Object.keys(d.cards)
  return (
    <>
      {preview(card?.points)}
      <Box>
        <T bold size={20}>
          {copy('card')}
        </T>
        {t.demo && <T muted>{copy('practice')}</T>}
        {!!note && (
          <T color={c.green} bold>
            {note}
          </T>
        )}
        {d.pending ? (
          <B
            label="Retry saved update"
            on={() =>
              void t.run(async () => {
                const r = await w.retry()
                select(r.card.serial)
                N('Update accepted')
              })
            }
          />
        ) : d.fulfil ? (
          <B label="Record free product" on={() => void t.run(finish)} />
        ) : (
          <>
            <Pick
              label="Card"
              value={serial ? serial.slice(0, 12) : 'New card'}
              values={['New card', ...serials.map(k => k.slice(0, 12))]}
              set={v => {
                select(serials.find(k => k.startsWith(v)) || '')
                N('')
                C('')
              }}
            />
            {!t.demo && <B soft label="Scan wallet or card" on={() => S('select')} />}
            {card && product && (
              <T muted>
                {card.points >= p.goal
                  ? product.stock
                    ? 'Reward ready'
                    : 'Reward out of stock'
                  : p.goal - card.points + ' more for a free ' + product.name}
              </T>
            )}
            {!t.demo && !card && <Field label="Customer wallet identity" value={recipient} set={R} />}
            {sale && earned > 0 ? (
              <>
                <T>
                  {money(sale.total - sale.tip, sale.config.currency)} · +{earned} {earned === 1 ? 'stamp' : 'stamps'}
                </T>
                <B
                  label={card ? 'Add stamps' : 'Issue and stamp'}
                  disabled={t.busy || !product || !t.shift}
                  on={() => void t.run(() => update())}
                />
              </>
            ) : note ? (
              <B label={copy('newSale')} on={() => t.go(t.shift ? 'Counter' : 'Shift')} />
            ) : (
              <T muted>Open an eligible paid receipt to add stamps. Each sale counts once.</T>
            )}
            {card && card.points >= p.goal && (
              <B
                label={'Redeem · ' + product?.name}
                disabled={!product?.stock || !t.shift || t.busy}
                on={() =>
                  t.demo ? void t.run(() => update(undefined, true)) : (expiry(Date.now() + 180000), C(randomId()))
                }
              />
            )}
            {!!code && (
              <>
                <T>Open the holder page or enter this challenge there within 3 minutes. Scan the signed proof.</T>
                <T bold>{code}</T>
                <PayQr value={t.config!.api.replace(/\/$/, '') + '/card.html#' + code} />
                <B label="Scan holder proof" on={() => S('proof')} />
              </>
            )}
          </>
        )}
      </Box>
      {!t.demo && (
        <Box>
          <T bold>Independent loyalty wallet</T>
          <T>1,500 sat per action · 15,000 sat per UTC day. Fund only a small amount. This device holds the key.</T>
          <B soft label="Show funding address" on={() => void t.run(async () => show(await w.funding()))} />
          {!!address && (
            <>
              <T>{address}</T>
              <PayQr value={address} />
              <Field label="Funding transaction ID and output (txid.0)" value={fund} set={F} />
              <B
                label="Use funding output"
                on={() =>
                  void t.run(async () => {
                    await w.funding(fund)
                    N('Funding verified')
                    show('')
                  })
                }
              />
            </>
          )}
        </Box>
      )}
      {!!scan && (
        <Scan
          close={() => S('')}
          on={v => {
            S('')
            void t.run(async () => {
              if (scan === 'proof') {
                await update(v, true)
                return
              }
              C('')
              N('')
              if (Object.hasOwn(d.cards, v)) select(v)
              else if (/^0[23][a-f0-9]{64}$/i.test(v)) {
                select('')
                R(v)
              } else throw Error('Card not found on this till')
            })
          }}
        />
      )}
    </>
  )
}
