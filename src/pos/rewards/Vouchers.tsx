import React, { useState } from 'react'
import { Share, View } from 'react-native'
import { ScanLine, Ticket, Share2, Keyboard } from 'lucide-react-native'
import { randomId } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { copy } from '../../i18n/merchant'
import { PayQr } from '../../ui/PayQr'
import { B, Box, T, Pick, Field, Disclosure, useColors } from '../ui'
import { Scan } from '../Counter'
import { check } from '../store'
import type { Till } from '../useTill'
import { voucherID, voucherCode, voucherStatus, type Voucher } from './program'

export function Vouchers({ t, serial }: { t: Till; serial: string }) {
  const c = useColors()
  const [code, setCode] = useState(''),
    [issued, setIssued] = useState(''),
    [review, setReview] = useState(''),
    [scan, camera] = useState(false),
    [manual, enter] = useState(false)
  const [reward, choose] = useState(''),
    [days, change] = useState('30'),
    [cancel, revoke] = useState(''),
    [served, serve] = useState('')
  const available = t.s.items.filter(i => !i.archived && !i.serialRequired && !i.recall)
  const names = available.map(i => i.name + ' · ' + i.id.slice(-5))
  const vouchers = t.s.vouchers ?? []
  const current = vouchers.find(v => v.id === review)
  const product = (v: Voucher) => t.s.items.find(i => i.id === v.reward)
  const active = vouchers.filter(v => voucherStatus(v) === 'Available')
  const linked = (v: Voucher) => (serial ? v.serial === serial : t.owner)
  const blocked = t.busy || t.offline || !!t.queue.length
  function inspect(raw: string) {
    void t.run(() => {
      const clean = voucherCode(raw),
        id = voucherID(clean)
      const v = vouchers.find(v => v.id === id)
      check(v, 'Check the voucher code or sync this till.')
      check(voucherStatus(v) === 'Available', 'This voucher is ' + voucherStatus(v).toLowerCase() + '.')
      check(!v.serial || serial === v.serial, 'Open the linked loyalty card first.')
      setCode(clean)
      setReview(id)
      serve('')
    })
  }
  function clear() {
    setReview('')
    setCode('')
    enter(false)
    t.fail('')
  }
  const saved = issued ? vouchers.find(v => v.id === voucherID(issued)) : undefined
  if (issued && saved && voucherStatus(saved) === 'Available') {
    const pretty = issued.match(/.{4}/g)!.join('-')
    return (
      <Box>
        <T bold size={21}>
          {t.s.items.find(i => i.id === reward)?.name}
        </T>
        <T muted>{copy('voucherOnce')}</T>
        <T center>{'Expires ' + new Date(saved.expires).toLocaleString()}</T>
        <View style={{ alignItems: 'center' }}>
          <PayQr value={'mt-voucher:' + issued} size={160} />
        </View>
        <T center bold>
          {pretty}
        </T>
        <B
          icon={Share2}
          label={copy('voucherShare')}
          on={() =>
            void t.run(async () => {
              await Share.share({
                message:
                  t.s.config.name +
                  ' · ' +
                  t.s.items.find(i => i.id === reward)?.name +
                  ' · ' +
                  pretty +
                  ' · Expires ' +
                  new Date(saved.expires).toLocaleString() +
                  (saved.serial ? ' · Bring the linked card' : '')
              })
            })
          }
        />
        <B soft label={copy('closeVoucher')} on={() => setIssued('')} />
      </Box>
    )
  }
  if (current) {
    const item = product(current)
    return (
      <Box>
        <T bold size={22}>
          {item?.name}
        </T>
        <T>{voucherStatus(current) + ' · ' + new Date(current.expires).toLocaleString()}</T>
        <T muted>
          {!t.shift
            ? 'Open a shift before redeeming.'
            : !item?.stock
              ? 'Out of stock'
              : 'One free product. No stamps will be spent.'}
        </T>
        <B
          label={'Redeem voucher · ' + item?.name}
          disabled={
            blocked ||
            !t.shift ||
            !item?.stock ||
            !!item.recall ||
            !!item.archived ||
            voucherStatus(current) !== 'Available'
          }
          on={() =>
            void t.run(async () => {
              const id = randomId()
              const next = await t.submit({ type: 'useVoucher', serial: serial || undefined, code }, id)
              check(
                next.vouchers?.some(v => v.id === current.id && v.sale === id) &&
                  next.sales.some(x => x.id === id && x.paid && x.total === 0),
                'Check the voucher receipt before serving.'
              )
              clear()
              serve('Serve one free ' + item!.name + ' · Receipt ' + id.slice(-6))
            })
          }
        />
        <B quiet label={copy('backToCard')} on={clear} />
      </Box>
    )
  }
  function row(v: Voucher) {
    return (
      <Box key={v.id} style={{ backgroundColor: c.well }}>
        <T bold>{product(v)?.name}</T>
        <T muted>
          {voucherStatus(v) +
            ' · ' +
            (v.used ? 'Used ' : v.cancelled ? 'Cancelled ' : 'Expires ') +
            new Date(v.used || v.cancelled || v.expires).toLocaleString()}
        </T>
        <T muted>
          {(v.serial ? 'Card · ' + v.serial.slice(-6) : copy('voucherGeneral')) +
            (v.sale ? ' · Receipt ' + v.sale.slice(-6) : '')}
        </T>
        {t.owner && voucherStatus(v) === 'Available' && (
          <B
            quiet
            alert
            label={copy(cancel === v.id ? 'voucherConfirm' : 'voucherCancel')}
            disabled={blocked}
            on={() => {
              if (cancel !== v.id) revoke(v.id)
              else
                void t.run(async () => {
                  await t.submit({ type: 'cancelVoucher', digest: v.id })
                  revoke('')
                })
            }}
          />
        )}
      </Box>
    )
  }
  return (
    <Box>
      {served && (
        <T bold color={c.green}>
          {served}
        </T>
      )}
      <T muted>{copy('voucherHint')}</T>
      <B icon={ScanLine} label={copy('voucherScan')} on={() => camera(true)} />
      {scan && (
        <Scan
          close={() => camera(false)}
          on={v => {
            camera(false)
            inspect(v)
          }}
          manual={() => {
            camera(false)
            enter(true)
          }}
        />
      )}
      {manual ? (
        <>
          <Field value={code} label={copy('voucherNumber')} set={setCode} placeholder="AB12-CD34-EF56-7890-ABCD" />
          <B label={copy('voucherCheck')} disabled={!code.trim() || blocked} on={() => inspect(code)} />
        </>
      ) : (
        <B soft icon={Keyboard} label={copy('enterCode')} on={() => enter(true)} />
      )}
      {(!!serial || t.owner) && (
        <>
          <T bold>{copy('voucherAvailable')}</T>
          {active.filter(linked).map(row)}
          {!active.some(linked) && <T muted>{copy('voucherEmpty')}</T>}
          {vouchers.some(v => linked(v) && voucherStatus(v) !== 'Available') && (
            <Disclosure label={copy('voucherPast')}>
              {vouchers.filter(v => linked(v) && voucherStatus(v) !== 'Available').map(row)}
            </Disclosure>
          )}
        </>
      )}
      {t.owner && (
        <Disclosure label={copy('voucherIssue')}>
          <T>{serial ? copy('voucherLinked') + ' · ' + serial.slice(-6) : copy('voucherGeneral')}</T>
          <Pick
            label={copy('posFreeProduct')}
            values={names}
            value={names[available.findIndex(i => i.id === reward)] || 'Choose an item'}
            set={v => choose(available[names.indexOf(v)].id)}
          />
          <Field label={copy('voucherDays')} value={days} set={change} numeric />
          <B
            icon={Ticket}
            label={copy('voucherCreate')}
            disabled={blocked || !reward || !/^\d{1,3}$/.test(days) || Number(days) < 1 || Number(days) > 365}
            on={() =>
              void t.run(async () => {
                const raw = randomId().slice(0, 20)
                await t.submit({
                  type: 'issueVoucher',
                  digest: voucherID(raw),
                  serial: serial || undefined,
                  reward,
                  days: Number(days)
                })
                setIssued(raw)
                serve('')
              })
            }
          />
        </Disclosure>
      )}
    </Box>
  )
}
