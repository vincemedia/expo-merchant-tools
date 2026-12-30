import { finishName, loyaltyColors } from './rewards/finish'
import { pointCount } from '../i18n/points'
import { TenderMark } from './marks'
import { Confirmation } from './Terminal'
import { stampsDue } from './rewards/wallet'
import { InvoiceTools } from './BookDocuments'
import { seller, taxText } from './documents'
import { requestedAmount } from './store'
import { CheckoutForm } from './CheckoutForm'
import { CustomerPayment } from './Guest'
import { paper } from './print'
import { lineName } from './store'
import { receiptPrefix, repeatOrder } from './receipts'
import { Evidence } from './ProductLabel'
import { passportLink } from './passport'
import { copy } from '../i18n/merchant'
import React, { useEffect, useRef, useState } from 'react'
import { typeStyle } from './theme'
import { Text, View, useWindowDimensions, Share, AppState } from 'react-native'
import { AirGapDecoder, isAirGapPart } from '@bsv/air-gap'
import { frameBytesFromQr } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import { encodePos } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { chain } from './gateway'
import { StatusCheck } from './StatusCheck'
import {
  Coffee,
  Repeat2,
  QrCode,
  CheckCircle2,
  Gift,
  Share2,
  ChevronDown,
  ChevronUp,
  Clock3,
  Plus
} from 'lucide-react-native'
import { PayQr } from '../ui/PayQr'
import { B, T, Box, Row, Field, Page, useColors, Disclosure, Sheet } from './ui'
import { Scan } from './Counter'
import { totals, money, parseAmount, check, type Sale, type Basket, type Settings } from './store'
import type { Till } from './useTill'
export function Lines({ sale }: { sale: Basket & ReturnType<typeof totals> & { config: Settings } }) {
  const m = (n: number) => money(n, sale.config.currency)
  const c = useColors()
  return (
    <Box>
      {(sale.service || sale.note) && <T muted>{[sale.service, sale.note].filter(Boolean).join(' · ')}</T>}
      {sale.lines.map((l, i) => (
        <View key={i} style={{ gap: 4 }}>
          <Row>
            <T style={{ flex: 1 }}>
              {l.qty} × {lineName(l)}
            </T>
            <T>{m(l.price * l.qty)}</T>
          </Row>
          {!!l.unitDiscount && <T muted>{'Item discount −' + m(l.unitDiscount * l.qty)}</T>}
          {l.passport && (
            <T muted size={13}>
              GTIN {l.passport.gtin}
              {l.passport.serial && ' · ' + l.passport.serial}
            </T>
          )}
        </View>
      ))}
      <View style={{ height: 1, backgroundColor: c.edge }} />
      {Object.entries({
        ...(sale.discount ? { Discount: -sale.discount } : {}),
        ...(sale.tip ? { [sale.config.tipRate === undefined ? 'Tip' : 'Extra incl. tax']: sale.tip } : {}),
        [sale.config.included ? 'Tax included' : 'Tax']: sale.tax,
        Total: sale.total
      }).map(([k, v]) => (
        <Row key={k}>
          <T muted={k !== 'Total'} bold={k === 'Total'} style={{ flex: 1 }}>
            {k}
          </T>
          <T bold={k === 'Total'} color={v < 0 ? c.green : c.ink}>
            {m(v)}
          </T>
        </Row>
      ))}
    </Box>
  )
}
function RepeatOrder({ t, sale, close }: { t: Till; sale: Sale; close: () => void }) {
  const { s, b } = t
  const c = useColors()
  let draft: ReturnType<typeof repeatOrder> | undefined
  let reason = ''
  try {
    draft = repeatOrder(sale, s, b)
  } catch (error) {
    reason = error instanceof Error ? error.message : 'Unable to repeat this order.'
  }
  return (
    <Sheet title={copy('repeat')} close={close}>
      {draft ? (
        <>
          <T muted>{copy('repeatPricingHint')}</T>
          <Lines sale={{ ...draft.basket, ...draft.summary, config: s.config }} />
          <B
            label={copy('reviewBasket')}
            icon={Repeat2}
            disabled={t.busy || !t.shift}
            on={() => {
              if (!draft || !t.shift || b.lines.length) return
              t.basket(draft.basket)
              t.go('Basket')
            }}
          />
        </>
      ) : (
        <>
          <T color={c.ink}>{reason}</T>
          <B label={copy('posBackToCounter')} on={() => t.go('Counter')} />
        </>
      )}
    </Sheet>
  )
}
const delays = [2000, 3000, 5000, 8000, 12000]
export function Payment({
  t,
  explore,
  splitOpen,
  editSplit
}: {
  t: Till
  explore: () => void
  splitOpen: boolean
  editSplit: (open: boolean) => void
}) {
  const { s, b, demo, ticket, job, page, go, run } = t,
    c = useColors(),
    { width } = useWindowDimensions()
  const [twoWayTicket, setTwoWayTicket] = useState<string>(),
    [linkFailed, failed] = useState(false)
  const link =
    !demo && ticket?.capability && t.config?.api
      ? t.config.api.replace(/\/$/, '') + '/pay.html#' + ticket.capability
      : ''
  const oneScan = !!link && twoWayTicket !== ticket?.id
  const qr = oneScan ? link : ticket?.invoice ? encodePos(ticket.invoice) : ''
  const reserved = !!ticket && s.sales.some(x => x.id === ticket.id && !x.paid)
  const [guest, display] = useState(!!t.presenting),
    [now, N] = useState(Date.now()),
    [scan, F] = useState(false),
    [progress, G] = useState(''),
    [reason, D] = useState(''),
    [refund, H] = useState(''),
    [details, showDetails] = useState(false),
    [code, showCode] = useState(false),
    [repeat, showRepeat] = useState(false)
  useEffect(() => {
    if (
      !link ||
      !reserved ||
      !ticket ||
      ticket.frame ||
      t.busy ||
      t.offline ||
      scan ||
      !ticket.action.invoice ||
      Date.now() > ticket.invoice.payload.expires
    )
      return
    let active = true
    let timer: ReturnType<typeof setTimeout>
    const poll = async () => {
      if (!active || Date.now() > ticket!.invoice.payload.expires) return
      try {
        const data = await t.api.collect(t.config!, ticket.action.invoice!)
        if (!active) return
        failed(false)
        if (data) {
          await run(() => t.accept(data))
          return
        }
      } catch {
        if (active) failed(true)
      }
      if (active) timer = setTimeout(poll, 2600)
    }
    timer = setTimeout(poll, 1400)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [reserved, link, ticket, t.busy, t.offline, scan])
  const [paperError, setPaperError] = useState(false)
  const [paused, stay] = useState(false),
    [countdown, count] = useState(10)
  const current = page === 'Receipt' ? s.sales.find(x => x.id === t.sale) : undefined
  const freshReceipt = t.from === 'Checkout' || t.from === 'Payment'
  const earned = current && t.config ? stampsDue(t.config.owner, t.user, t.device, s, current) : 0
  const attempted = useRef('')
  const [delivery, setDelivery] = useState('')
  useEffect(() => {
    const m = t.membership
    if (
      !current ||
      !m?.automatic ||
      m.receipt !== current.id ||
      !earned ||
      !freshReceipt ||
      t.busy ||
      demo ||
      t.offline ||
      attempted.current === current.id
    )
      return
    attempted.current = current.id
    void run(async () => {
      setDelivery(copy('stampPending'))
      try {
        const w = t.loyalty()
        const linked = w.db().cards[m.serial]
        check(m.serial ? linked : m.identity, 'Check the selected wallet.')
        if (m.serial) await t.api.grant(t.config!, { target: m.serial, device: t.device, sale: current.id })
        const updated = await w.update(
          s,
          loyaltyColors[finishName(s.program.color)],
          m.serial,
          m.identity ?? '',
          current
        )
        t.attach({ ...m, serial: updated.card.serial, points: updated.points, automatic: false })
        setDelivery(
          updated.undelivered
            ? 'Points saved · retry Collectibles delivery in Loyalty'
            : copy('stampSent') + ' · ' + updated.points + ' / ' + s.program.goal
        )
      } catch (e) {
        setDelivery(copy('checkStamps'))
        throw e
      }
    })
  }, [current, earned, t.busy, t.offline, t.membership])
  const returning = !!(
    freshReceipt &&
    t.layout?.autoReturn &&
    current?.paid &&
    current.total > 0 &&
    current.cash <= current.total &&
    !earned &&
    !t.membership &&
    !t.busy &&
    !t.error &&
    !paused &&
    !guest &&
    !code &&
    !details &&
    !refund &&
    !reason &&
    !t.ticket &&
    !t.job
  )
  useEffect(() => {
    if (!returning) return
    if (!countdown) {
      go('Counter')
      return
    }
    const timer = setTimeout(() => count(n => n - 1), 1000)
    const listener = AppState.addEventListener('change', () => stay(true))
    return () => {
      clearTimeout(timer)
      listener.remove()
    }
  }, [returning, countdown])
  const [attempt, setAttempt] = useState(0)
  const delay = delays[attempt]
  const auto = !!ticket?.frame && !demo && !!delay && !/mismatch|invalid|owner|wrong|refused|competing/i.test(t.error)
  useEffect(() => {
    if (!auto || t.busy) return
    const timer = setTimeout(() => {
      if (AppState.currentState !== 'active') {
        setAttempt(delays.length)
        return
      }
      setAttempt(n => n + 1)
      void run(() => t.accept(undefined, true))
    }, delay)
    return () => clearTimeout(timer)
  }, [auto, t.busy, delay, ticket?.id, ticket?.txid])
  const decoder = useRef(new AirGapDecoder())
  useEffect(() => {
    if (page !== 'Payment') return
    N(Date.now())
    const timer = setInterval(() => N(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [page])
  const m = (n: number) => money(n, s.config.currency)
  if (page === 'Receipt') {
    const sale = s.sales.find(x => x.id === t.sale)
    if (!sale)
      return (
        <Page>
          <T>{copy('booksReceiptUnavailable')}</T>
        </Page>
      )
    if (sale.payment)
      return (
        <Confirmation t={t} sale={sale}>
          {!demo && !!sale.txid && <StatusCheck key={sale.txid} id={sale.txid} />}
        </Confirmation>
      )
    const change = Math.max(sale.cash - sale.total, 0)
    const refundable = sale.total - requestedAmount(s, sale.id)
    const requests = s.requests.filter(r => r.sale === sale.id)
    let requested = 0
    try {
      if (refund) requested = parseAmount(refund)
    } catch {
      /* Show the permitted amount while the cashier edits. */
    }
    const canRequest = requested > 0 && requested <= refundable
    const reference = receiptPrefix(t.config!.owner, chain, demo) + sale.id
    const txt = [
      demo ? 'DEMO · No funds moved' : '',
      ...seller(sale),
      sale.receiptNo,
      sale.id,
      sale.service,
      new Date(sale.at).toLocaleString(undefined, { timeZone: sale.config.zone }),
      ...sale.lines.flatMap(l => [
        l.qty +
          ' × ' +
          lineName(l) +
          ' ' +
          m(l.qty * l.price) +
          (l.unitDiscount ? ' (discount ' + m(l.qty * l.unitDiscount) + ')' : ''),
        l.passport && passportLink(l.passport)
      ]),
      'Discount ' + m(sale.discount),
      ...taxText(sale),
      'Tax ' + m(sale.tax),
      (sale.config.tipRate === undefined ? 'Tip ' : 'Extra including tax ') + m(sale.tip),
      'Total ' + m(sale.total),
      sale.tender === 'BSV' ? 'BSV · ' + m(sale.total - sale.cash) : sale.tender,
      sale.cash ? 'Cash received ' + m(sale.cash) : '',
      change ? 'Change ' + m(change) : '',
      sale.sats ? sale.sats + ' sat' : '',
      sale.invoice,
      sale.txid,
      sale.config.footer,
      reference
    ]
      .filter(Boolean)
      .join('\n')
    return (
      <Page onTouch={() => stay(true)}>
        <Box style={{ gap: 14, padding: 20, overflow: 'hidden' }}>
          <Row style={{ gap: 14 }}>
            <View style={{ backgroundColor: c.green + '16', borderRadius: 28, padding: 9 }}>
              <CheckCircle2 size={32} color={c.green} strokeWidth={2.25} />
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T bold size={16} muted>
                {sale.total === 0
                  ? 'Complete · No payment needed'
                  : 'Paid · ' + (sale.cash && sale.tender !== 'Cash' ? 'Cash + ' : '') + sale.tender}
              </T>
              <Text
                adjustsFontSizeToFit
                maxFontSizeMultiplier={1.5}
                numberOfLines={1}
                style={{ ...typeStyle(38, true), color: c.ink, letterSpacing: -1 }}
              >
                {m(sale.total)}
              </Text>
            </View>
            {demo && (
              <View
                style={{
                  alignSelf: 'flex-start',
                  borderRadius: 12,
                  paddingVertical: 3,
                  paddingHorizontal: 10,
                  backgroundColor: c.wash
                }}
              >
                <T bold size={13} color={c.accentText}>
                  Demo
                </T>
              </View>
            )}
          </Row>
          {sale.cash > 0 && sale.tender !== 'Cash' && sale.total > sale.cash && (
            <Row style={{ borderTopWidth: 1, borderColor: c.edge, paddingTop: 14, flexWrap: 'wrap' }}>
              {(['Cash', sale.tender] as const).map(method => (
                <Row key={method} style={{ flexGrow: 1, gap: 8 }}>
                  <TenderMark tender={method} />
                  <View>
                    <T muted size={13}>
                      {method}
                    </T>
                    <T bold size={17}>
                      {m(method === 'Cash' ? sale.cash : sale.total - sale.cash)}
                    </T>
                  </View>
                </Row>
              ))}
            </Row>
          )}
          {!!change && (
            <View style={{ padding: 12, borderRadius: 14, backgroundColor: c.wash }}>
              <T bold center size={21} color={c.accentText}>
                Give {m(change)} change
              </T>
            </View>
          )}
        </Box>
        {guest && (
          <CustomerPayment
            stamps={earned}
            shop={sale.config.name}
            amount={m(sale.total)}
            caption={
              (demo ? 'Practice · ' : '') +
              (sale.total ? 'Paid' : 'Order complete') +
              (change ? ' · Change ' + m(change) : '')
            }
            close={() => {
              display(false)
              t.present(false)
            }}
          >
            <CheckCircle2 size={92} color={c.green} />
            <T center size={24}>
              {sale.config.footer || 'Thank you!'}
            </T>
            {!!earned && (
              <T center bold>
                {'+' + pointCount(earned) + ' · ' + copy('loyalty')}
              </T>
            )}
          </CustomerPayment>
        )}
        <B label={copy('newSale')} icon={Plus} on={() => go(t.shift ? 'Counter' : 'Shift')} />
        {returning && <B quiet label={copy('keepOpen') + ' · ' + countdown + 's'} on={() => stay(true)} />}
        <Row>
          <B
            soft
            style={{ flex: 1 }}
            label={copy('receiptTools')}
            icon={QrCode}
            on={() => {
              stay(true)
              showCode(true)
            }}
          />
          {!!earned && (
            <B soft style={{ flex: 1 }} icon={Gift} label={copy('loyalty')} on={() => go('Loyalty')}>
              <Gift color={c.ink} size={19} />
              <T bold>{'+' + pointCount(earned)}</T>
            </B>
          )}
        </Row>
        {!!delivery && (
          <T center bold>
            {delivery}
          </T>
        )}
        {!!earned && (
          <T center muted>
            {t.membership?.receipt === sale.id
              ? 'Selected card · ' +
                t.membership.points +
                ' / ' +
                s.program.goal +
                ' points' +
                (t.membership.points + earned >= s.program.goal ? ' · Reward ready after adding points' : '')
              : copy('loyalty')}
          </T>
        )}
        {t.shift && !freshReceipt && (
          <B
            quiet
            style={{ flex: 1 }}
            icon={Repeat2}
            label={copy('repeat')}
            disabled={t.busy}
            on={() =>
              void run(async () => {
                if (!demo && !(await t.refresh())) return
                showRepeat(true)
              })
            }
          />
        )}

        {demo && <B soft icon={Coffee} label={copy('demoNext')} on={explore} disabled={t.busy} />}
        {repeat && <RepeatOrder t={t} sale={sale} close={() => showRepeat(false)} />}
        {code && (
          <Sheet title={copy('receiptTools')} close={() => showCode(false)}>
            <B
              soft
              label={copy('posShowCustomerReceipt')}
              on={() => {
                showCode(false)
                display(true)
              }}
            />
            <T center bold>
              {copy('receiptCode')}
            </T>
            <View style={{ alignSelf: 'center' }}>
              <PayQr value={reference} size={Math.min(290, width - 112)} />
            </View>
            <Box>
              <Row>
                <View style={{ flex: 1, gap: 4 }}>
                  <T bold>{sale.config.name}</T>
                  <T muted size={14}>
                    {sale.receiptNo ?? '#' + sale.id.slice(-6)}
                  </T>
                </View>
                <T bold size={20}>
                  {m(sale.total)}
                </T>
              </Row>
              <T center size={14} muted>
                {copy('receiptHint')}
              </T>
            </Box>
            <B label={copy('share')} icon={Share2} on={() => void Share.share({ message: txt })} />
            {paperError && <T color={c.red}>{copy('paperFallback')}</T>}
            <Disclosure label={copy('posPrintOrSavePDF')}>
              <T muted>{copy('receiptPrinterHint')}</T>
              <Row>
                {(['PDF', 'Print', '80 mm'] as const).map(x => (
                  <B
                    key={x}
                    soft
                    style={{ flex: 1 }}
                    label={x}
                    on={() =>
                      void run(async () => {
                        try {
                          await paper(
                            { ...sale, config: { ...sale.config, logo: sale.config.logo || s.config.logo } },
                            txt,
                            x
                          )
                        } catch {
                          setPaperError(true)
                        }
                      })
                    }
                  />
                ))}
              </Row>
            </Disclosure>
          </Sheet>
        )}
        <Lines sale={sale} />
        {t.owner && <InvoiceTools t={t} key={sale.id} sale={sale} />}
        <Box>
          <Row>
            <T bold style={{ flex: 1 }}>
              {sale.config.name}
            </T>
            <T muted size={14}>
              {sale.receiptNo ?? '#' + sale.id.slice(-6)}
            </T>
          </Row>
          <T muted size={14}>
            {new Date(sale.at).toLocaleString(undefined, { timeZone: sale.config.zone })}
          </T>
          {sale.cash > 0 && (
            <T>
              Cash {m(sale.cash)} · Change {m(change)}
            </T>
          )}
          {sale.sats > 0 && <T>Paid in BSV · {m(sale.total - sale.cash)}</T>}
          <B
            soft
            label={details ? 'Hide payment details' : 'Payment details'}
            icon={details ? ChevronUp : ChevronDown}
            on={() => showDetails(!details)}
          />
          {details && (
            <>
              {sale.lines.map(
                (l, i) =>
                  l.passport && (
                    <View key={i} style={{ gap: 6 }}>
                      <T bold>
                        {lineName(l)} · {l.passport.serial ?? l.passport.gtin}
                      </T>
                      <Evidence label={l.passport} />
                    </View>
                  )
              )}
              {sale.sats > 0 && (
                <T>
                  {(sale.sats / 1e8).toFixed(8)} BSV · {sale.sats} sat
                </T>
              )}
              {taxText(sale).map(row => (
                <T key={row} size={13}>
                  {row}
                </T>
              ))}
              <T size={13}>Order {sale.id}</T>
              {!!sale.invoice && <T size={13}>Gateway invoice {sale.invoice}</T>}
              {!!sale.txid && <T size={13}>Transaction {sale.txid}</T>}
              {!!sale.txid && !demo && sale.tender === 'BSV' && <StatusCheck key={sale.txid} id={sale.txid} />}
            </>
          )}
        </Box>
        {!!requests.length && (
          <Box>
            <T bold>{copy('refundHistory')}</T>
            {requests.map(r => (
              <T key={r.id}>
                {m(r.amount)} · {r.status || copy('awaitReview')}
              </T>
            ))}
            <B soft label={copy('posViewRequests')} on={() => go('Requests')} />
          </Box>
        )}
        {refundable > 0 ? (
          <Disclosure label={copy('requestRefund')}>
            <Box>
              <T bold>Up to {m(refundable)}</T>
              <T muted>{copy('noFunds')}</T>
              <Field label={copy('posAmount')} numeric value={refund} set={H} placeholder={m(refundable)} />
              {!!refund && !canRequest && (
                <T color={c.red}>
                  Enter an amount from {m(1)} to {m(refundable)}.
                </T>
              )}
              <Field label={copy('posReason')} value={reason} set={D} placeholder={copy('refundHint')} />
              <B
                disabled={!reason.trim() || !canRequest || t.busy}
                label={copy('saveRefund')}
                on={() =>
                  void run(async () => {
                    await t.submit({ type: 'request', sale: sale.id, amount: requested, reason })
                    go('Requests')
                  })
                }
              />
            </Box>
          </Disclosure>
        ) : sale.total > 0 && !requests.length ? (
          <T center muted>
            {copy('refundRequested')}
          </T>
        ) : null}
      </Page>
    )
  }
  if (job)
    return (
      <Page>
        <Box>
          <T bold>{copy('booksCheckPreviousSale')}</T>
          <T>{copy('cashConfirmationPending')}</T>
          <B label={copy('posRetrySameSale')} on={() => void run(() => t.retry())} />
        </Box>
      </Page>
    )
  if (ticket) {
    const p = ticket.invoice?.payload,
      stored = s.sales.find(x => x.id === ticket.id),
      remaining = Math.max(0, Math.ceil((Math.min(p?.expires ?? Infinity, ticket.action.quote!.expires) - now) / 1000)),
      expired = remaining === 0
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
              <T bold>{copy('updateNeeded')}</T>
              <T center>{copy('beforeScan')}</T>
              <B label={copy('retrySave')} on={() => void run(() => t.reserve())} />
            </>
          ) : (
            <>
              <T bold size={36}>
                {m(stored.total - stored.cash)}
              </T>
              <T muted>{(stored.sats / 1e8).toFixed(8)} BSV</T>
              {stored.cash > 0 && <T>Cash portion · {m(stored.cash)}</T>}
              {!ticket.frame && !expired && (
                <Row>
                  <Clock3 size={17} color={remaining <= 15 ? c.red : c.muted} />
                  <T color={remaining <= 15 ? c.red : c.muted}>
                    {copy('expires')} · {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
                  </T>
                </Row>
              )}
              {ticket.frame ? (
                <>
                  <T bold>
                    {ticket.receipt
                      ? 'Receipt received. Checking the network and updating the till.'
                      : 'Checking the payment'}
                  </T>
                  <T center muted>
                    {copy(auto || t.busy ? 'autoCheck' : 'manualCheck')}
                  </T>
                  <T center>{copy('doNotCollect')}</T>
                  <B
                    label={copy('posRetryConfirmation')}
                    disabled={t.busy}
                    on={() => {
                      setAttempt(0)
                      void run(() => t.accept())
                    }}
                  />
                </>
              ) : expired ? (
                <>
                  <T>{copy('expired')}</T>
                  {!demo && !stored.cash && !ticket.action.basket?.payment && !ticket.txid && !ticket.receipt && (
                    <B
                      soft
                      disabled={t.busy || t.offline}
                      label={copy('reviewNewPrice')}
                      on={() => void run(() => t.cancel(true))}
                    />
                  )}
                </>
              ) : demo ? (
                <>
                  <T center>{copy('demoScan')}</T>
                  <T center bold>
                    {copy('noMoney')}
                  </T>
                  {guest && (
                    <CustomerPayment
                      shop={stored.config.name}
                      amount={m(stored.total - stored.cash)}
                      caption={copy('noMoney')}
                      close={() => display(false)}
                    />
                  )}
                  <B label={copy('finishDemo')} on={() => void run(() => t.accept())} />
                </>
              ) : (
                <>
                  <T bold center>
                    {copy(oneScan ? 'linkTitle' : 'showCode')}
                  </T>
                  <PayQr value={qr} level="Q" size={Math.min(330, width - 116)} />
                  <T center>{copy(oneScan ? 'oneScan' : 'scanCode')}</T>
                  {linkFailed && <T>{copy('linkFailed')}</T>}
                  <T center muted>
                    {copy('waitForPaid')}
                  </T>
                  <B
                    soft
                    label={copy('posShowCustomerQR')}
                    on={() => {
                      t.present(true)
                      display(true)
                    }}
                  />
                  {oneScan ? (
                    <>
                      <B
                        quiet
                        icon={Share2}
                        label={copy('sharePayment')}
                        on={() => void run(() => Share.share({ message: link }))}
                      />
                      <Disclosure key={ticket.id} label={copy('linkHelp')}>
                        <T muted>{copy('fallbackHint')}</T>
                        <B
                          soft
                          disabled={t.busy || t.offline || linkFailed}
                          label={copy('responseQr')}
                          on={() => setTwoWayTicket(ticket.id)}
                        />
                      </Disclosure>
                    </>
                  ) : (
                    <>
                      <B label={copy('scanPayment')} on={() => F(true)} />
                      {!!link && <B quiet label={copy('linkQr')} on={() => setTwoWayTicket(undefined)} />}
                    </>
                  )}
                  {guest && (
                    <CustomerPayment
                      shop={stored.config.name}
                      amount={m(stored.total - stored.cash)}
                      request={{
                        qr,
                        expires: Math.min(p?.expires ?? Infinity, ticket.action.quote!.expires)
                      }}
                      caption={(stored.sats / 1e8).toFixed(8) + ' BSV'}
                      close={() => display(false)}
                    >
                      <PayQr value={qr} level="Q" size={Math.min(360, width - 100)} />
                      <T center>{copy(oneScan ? 'oneScan' : 'twoWayGuest')}</T>
                    </CustomerPayment>
                  )}
                </>
              )}
            </>
          )}
          {!!stored?.invoice && (
            <T muted size={13}>
              Payment reference · #{stored.invoice.slice(-8)}
            </T>
          )}
          {!demo && stored && (
            <B
              quiet
              label="Check shared store"
              disabled={t.busy || t.offline}
              on={() =>
                void run(async () => {
                  if (!(await t.checkOriginal())) t.fail('The store has no final result yet. Keep this order open.')
                })
              }
            />
          )}
          {!ticket.frame &&
            (ticket.action.cash > 0 ? (
              <Disclosure label={copy('cancelUnpaid')}>
                <T>
                  {'Check that the customer did not pay. Return ' +
                    m(ticket.action.cash) +
                    ' in cash once before cancelling. If unsure, keep the order open.'}
                </T>
                <B
                  alert
                  disabled={t.busy}
                  label={'I returned ' + m(ticket.action.cash) + ' · cancel request'}
                  on={() => void run(t.cancel)}
                />
              </Disclosure>
            ) : (
              <B quiet alert disabled={t.busy} label={copy('cancelUnpaid')} on={() => void run(t.cancel)} />
            ))}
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
  return (
    <CheckoutForm t={t} splitOpen={splitOpen} editSplit={editSplit}>
      <Lines sale={{ ...b, ...totals(b, s.config), config: s.config }} />
    </CheckoutForm>
  )
}
