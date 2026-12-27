import { InvoiceTools } from './BookDocuments'
import { seller, taxText } from './documents'
import { requestedAmount } from './store'
import { Guest, CustomerPayment } from './Guest'
import { paper } from './print'
import { lineName } from './store'
import { receiptPrefix, repeatOrder } from './receipts'
import { Evidence } from './ProductLabel'
import { passportLink } from './passport'
import { copy } from '../i18n/merchant'
import React, { useEffect, useRef, useState } from 'react'
import { View, useWindowDimensions, Share, Keyboard, AppState } from 'react-native'
import { AirGapDecoder, isAirGapPart } from '@bsv/air-gap'
import { frameBytesFromQr } from '@bsv/expo-wallet-toolbox/core/localpay/codec'
import { encodePos } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { chain } from './gateway'
import { broadcasterUrl, transactionStatus, type Verdict } from './broadcaster'
import { TenderMark } from './marks'
import { splitSuggestions, cashSuggestions, tenderAmounts, validTender } from './checkout'
import {
  Monitor,
  Coffee,
  PieChart,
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
import {
  paymentMethods,
  totals,
  money,
  parseAmount,
  sats,
  check,
  type Tender,
  type Sale,
  type Basket,
  type Settings
} from './store'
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
          <T muted>{copy('booksCurrentPricesAndTaxAdd')}</T>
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
function StatusCheck({ id }: { id: string }) {
  const [state, set] = useState<Verdict | 'mined' | 'checking' | 'noStatus'>()
  const c = useColors()
  return (
    <>
      <B
        soft
        label={copy('verifyPayment')}
        disabled={state === 'checking'}
        on={async () => {
          set('checking')
          try {
            set(await transactionStatus(broadcasterUrl(chain, process.env.EXPO_PUBLIC_BSV_BROADCASTER_URL), id))
          } catch {
            set('noStatus')
          }
        }}
      />
      {!!state && (
        <T
          center
          bold
          color={
            state === 'conflict' || state === 'rejected'
              ? c.red
              : state === 'mined' || state === 'seen'
                ? c.green
                : c.muted
          }
        >
          {copy(state)}
        </T>
      )}
    </>
  )
}

const delays = [2000, 3000, 5000, 8000, 12000]
export function Payment({ t, explore }: { t: Till; explore: () => void }) {
  const { s, b, q, demo, ticket, job, page, go, run } = t,
    c = useColors(),
    { width } = useWindowDimensions()
  const localCash = t.offline || t.queue.length > 0
  const free = page === 'Checkout' && totals(b, s.config).total === 0
  const [guest, display] = useState(false),
    [chosen, M] = useState<Tender>(t.preferred),
    [raw, V] = useState(''),
    [now, N] = useState(Date.now()),
    [scan, F] = useState(false),
    [progress, G] = useState(''),
    [reason, D] = useState(''),
    [refund, H] = useState(''),
    [details, showDetails] = useState(false),
    [code, showCode] = useState(false),
    [repeat, showRepeat] = useState(false),
    [split, setSplit] = useState(false)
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
    if (page !== 'Payment' && (page !== 'Checkout' || localCash || chosen !== 'BSV' || free)) return
    N(Date.now())
    const timer = setInterval(() => N(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [page, localCash, chosen, free])
  useEffect(() => {
    if (page === 'Checkout' && !job && !free && !localCash && chosen === 'BSV' && t.bsvReady) void run(t.quote)
  }, [page, localCash, chosen, t.bsvReady])
  useEffect(() => {
    setSplit(false)
    V('')
  }, [localCash])
  const m = (n: number) => money(n, s.config.currency)
  if (page === 'Receipt') {
    const sale = s.sales.find(x => x.id === t.sale)
    if (!sale)
      return (
        <Page>
          <T>{copy('booksReceiptUnavailable')}</T>
        </Page>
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
        l.qty + ' × ' + lineName(l) + ' ' + m(l.qty * l.price),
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
      <Page>
        <Box style={{ backgroundColor: c.green, alignItems: 'center', padding: 22, gap: 6 }}>
          <CheckCircle2 size={37} color={c.onGreen} />
          <T center bold size={39} color={c.onGreen}>
            {m(sale.total)}
          </T>
          <T color={c.onGreen} bold>
            {demo ? 'Demo · ' : ''}
            {sale.total === 0
              ? 'Complete · No payment needed'
              : 'Paid · ' + (sale.cash && sale.tender !== 'Cash' ? 'Cash + ' : '') + sale.tender}
          </T>
          {!!change && (
            <T color={c.onGreen} bold size={23}>
              Give {m(change)} change
            </T>
          )}
        </Box>
        {guest && (
          <CustomerPayment
            shop={sale.config.name}
            amount={m(sale.total)}
            caption={
              (demo ? 'Practice · ' : '') +
              (sale.total ? 'Paid' : 'Order complete') +
              (change ? ' · Change ' + m(change) : '')
            }
            close={() => display(false)}
          >
            <CheckCircle2 size={92} color={c.green} />
            <T center size={24}>
              {sale.config.footer || 'Thank you!'}
            </T>
          </CustomerPayment>
        )}
        <B label={copy('newSale')} icon={Plus} on={() => go(t.shift ? 'Counter' : 'Shift')} />
        <B soft label={copy('posShowCustomerReceipt')} on={() => display(true)} />
        <Row>
          <B
            soft
            style={{ flex: 1 }}
            icon={Share2}
            label={copy('share')}
            on={() => void Share.share({ message: txt })}
          />
          <B soft style={{ flex: 1 }} icon={Gift} label={copy('loyalty')} on={() => go('Loyalty')} />
        </Row>
        <Row>
          <B quiet style={{ flex: 1 }} icon={QrCode} label={copy('receiptCode')} on={() => showCode(true)} />
          {t.shift && (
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
        </Row>
        {demo && <B soft icon={Coffee} label={copy('demoNext')} on={explore} disabled={t.busy} />}
        {repeat && <RepeatOrder t={t} sale={sale} close={() => showRepeat(false)} />}
        {code && (
          <Sheet title={copy('receiptCode')} close={() => showCode(false)}>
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
          </Sheet>
        )}
        <Lines sale={sale} />
        {t.owner && <InvoiceTools t={t} key={sale.id} sale={sale} />}
        <Disclosure label={copy('posPrintOrSavePDF')}>
          <T muted>{copy('booksUseAirPrintOrYourInstalled')}</T>
          <Row>
            {(['PDF', 'Print', '80 mm'] as const).map(x => (
              <B
                key={x}
                soft
                style={{ flex: 1 }}
                label={x}
                on={() =>
                  void run(() =>
                    paper({ ...sale, config: { ...sale.config, logo: sale.config.logo || s.config.logo } }, txt, x)
                  )
                }
              />
            ))}
          </Row>
        </Disclosure>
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
              {!!sale.txid && !demo && sale.tender === 'BSV' && <StatusCheck id={sale.txid} />}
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
          <T>{copy('booksTheStoreHasnTConfirmed')}</T>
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
                <T>{copy('expired')}</T>
              ) : demo ? (
                <>
                  <T center>{copy('demoScan')}</T>
                  <T center bold>
                    {copy('noMoney')}
                  </T>
                  <B label={copy('finishDemo')} on={() => void run(() => t.accept())} />
                </>
              ) : (
                <>
                  <T bold center>
                    {copy('showCode')}
                  </T>
                  <PayQr value={encodePos(ticket.invoice)} level="Q" size={Math.min(330, width - 116)} />
                  <T center>{copy('scanCode')}</T>
                  <T center muted>
                    {copy('waitForPaid')}
                  </T>
                  <B soft label={copy('posShowCustomerQR')} on={() => display(true)} />
                  {guest && (
                    <CustomerPayment
                      shop={stored.config.name}
                      amount={m(stored.total - stored.cash)}
                      caption={(stored.sats / 1e8).toFixed(8) + ' BSV'}
                      close={() => display(false)}
                    >
                      <PayQr value={encodePos(ticket.invoice)} level="Q" size={Math.min(360, width - 100)} />
                      <T center>
                        {'Scan with your wallet, then show your payment code to the cashier. ' + remaining + 's left.'}
                      </T>
                    </CustomerPayment>
                  )}
                  <B label={copy('scanPayment')} on={() => F(true)} />
                </>
              )}
            </>
          )}
          {!!stored?.invoice && (
            <T muted size={13}>
              Payment reference · #{stored.invoice.slice(-8)}
            </T>
          )}
          {!ticket.frame && <B quiet alert label={copy('cancelUnpaid')} on={() => void run(t.cancel)} />}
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
  const totalsNow = totals(b, s.config),
    total = totalsNow.total
  const method = free || localCash ? 'Cash' : chosen
  const cashOnly = method === 'Cash'
  let amounts: ReturnType<typeof tenderAmounts> | undefined
  try {
    amounts = tenderAmounts(total, free ? '' : raw)
  } catch {
    /* Invalid while editing. */
  }
  const { cash, due, change } = amounts ?? { cash: 0, due: total, change: 0 }
  const remainingMs = q ? Math.max(0, q.expires - Math.max(now, Date.now())) : 0
  const valid = remainingMs > 0
  const seconds = Math.ceil(remainingMs / 1000)
  const wide = width >= 760
  const lines = <Lines sale={{ ...b, ...totalsNow, config: s.config }} />
  const count = b.lines.reduce((sum, line) => sum + line.qty, 0)
  const blocked =
    (localCash && (!cashOnly || split || free || !!b.tab || b.lines.some(l => l.passport))) ||
    t.busy ||
    !amounts ||
    !validTender(total, cash, cashOnly, split) ||
    (method === 'BSV' && (!valid || !t.bsvReady))
  const customerView = !free && (
    <B
      soft
      icon={Monitor}
      label={copy('posCustomerView')}
      on={() => {
        V('')
        setSplit(false)
        display(true)
      }}
    />
  )
  const amountHeader = (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <T muted size={15}>
        {!cashOnly && split && cash > 0 && due > 0 ? 'Due in ' + method : 'Order total'}
      </T>
      <T center size={42} bold>
        {m(cashOnly || !due ? total : due)}
      </T>
      {method === 'BSV' && valid && q && due > 0 && <T muted>{(sats(due, q.rate) / 1e8).toFixed(8)} BSV</T>}
    </View>
  )
  return (
    <View style={{ flex: 1, flexDirection: 'row', width: '100%', maxWidth: 1140, alignSelf: 'center' }}>
      {wide && (
        <View style={{ flex: 1 }}>
          <Page style={{ paddingRight: 4 }}>
            {amountHeader}
            <T size={18} bold>
              {copy('orderSummary')} · {count}
            </T>
            {lines}
            {customerView}
          </Page>
        </View>
      )}
      <View style={{ flex: wide ? 1.24 : 1 }}>
        <Page fit={wide} style={{ paddingBottom: wide ? 10 : 18, gap: 12 }}>
          {!wide && amountHeader}
          {localCash && (free || !!b.tab || b.lines.some(l => l.passport)) && (
            <T>{copy('booksReconnectForFreeHeldOr')}</T>
          )}
          {free ? (
            <Box>
              <T bold center>
                {copy('freeOrder')}
              </T>
              <T center muted>
                {copy('freeHint')}
              </T>
            </Box>
          ) : (
            <Box>
              <T bold size={18}>
                {copy('paymentMethod')}
              </T>
              {localCash && <T bold>{copy('offlineCash')}</T>}
              <Row style={{ gap: 8 }}>
                {paymentMethods(demo)
                  .filter(x => !localCash || x === 'Cash')
                  .map(option => {
                    const selected = method === option
                    return (
                      <B
                        key={option}
                        selected={selected}
                        soft={!selected}
                        label={option}
                        on={() => {
                          if (selected) return
                          Keyboard.dismiss()
                          M(option)
                          V('')
                          setSplit(false)
                          t.fail('')
                        }}
                        style={{ flex: 1, paddingHorizontal: 4, flexDirection: 'column', gap: 4 }}
                      >
                        {selected ? (
                          <View style={{ height: 40, justifyContent: 'center' }}>
                            <CheckCircle2 size={26} color={c.onGold} />
                          </View>
                        ) : (
                          <TenderMark tender={option} />
                        )}
                        <T bold color={selected ? c.onGold : c.ink}>
                          {option}
                        </T>
                      </B>
                    )
                  })}
              </Row>
              {method === 'BSV' && (
                <T muted size={15}>
                  {demo
                    ? 'Try paying with Bitcoin SV (BSV). No wallet needed.'
                    : 'The customer pays with a Bitcoin SV (BSV) wallet.'}
                </T>
              )}
              {method === 'Card' && (
                <T muted size={15}>
                  {copy('booksPracticeOnlyThisWonT')}
                </T>
              )}
              {!cashOnly && total > 1 && (
                <B
                  quiet
                  style={{ backgroundColor: split ? c.well : c.wash }}
                  icon={split ? ChevronUp : PieChart}
                  label={split ? 'Remove cash portion' : 'Split with cash'}
                  on={() => {
                    Keyboard.dismiss()
                    setSplit(!split)
                    V('')
                  }}
                />
              )}
              {(cashOnly || split) && (
                <>
                  <T muted size={15}>
                    {cashOnly
                      ? copy('cashAdvice')
                      : 'Enter the cash the customer gives you. They’ll pay the rest by ' + method + '.'}
                  </T>
                  <Field
                    label={cashOnly ? copy('amountPaid') : copy('splitPart')}
                    numeric
                    value={raw}
                    set={V}
                    placeholder="0.00"
                  />
                  <Row style={{ flexWrap: 'wrap', gap: 8 }}>
                    {(cashOnly ? [total, ...cashSuggestions(total)] : splitSuggestions(total)).map((value, index) => (
                      <B
                        key={value}
                        soft
                        selected={cash === value && !!amounts}
                        label={
                          cashOnly && value === total
                            ? copy('exact')
                            : !cashOnly && index === 0
                              ? copy('splitHalf') + ' · ' + m(value)
                              : m(value)
                        }
                        style={{
                          flexGrow: 1,
                          paddingHorizontal: 8,
                          backgroundColor: cash === value && amounts ? c.wash : c.well,
                          borderWidth: 1,
                          borderColor: cash === value && amounts ? c.gold : 'transparent'
                        }}
                        on={() => {
                          V((value / 100).toFixed(2))
                          Keyboard.dismiss()
                        }}
                      />
                    ))}
                  </Row>
                  {!amounts ? (
                    <T color={c.red}>{copy('invalidAmount')}</T>
                  ) : !cashOnly && !due ? (
                    <>
                      <T color={c.red}>{copy('fullCash')}</T>
                      <B
                        soft
                        label={copy('switchToCash')}
                        on={() => {
                          Keyboard.dismiss()
                          M('Cash')
                          setSplit(false)
                          t.fail('')
                        }}
                      />
                    </>
                  ) : null}
                </>
              )}
              {method === 'BSV' &&
                (!t.bsvReady ? (
                  <>
                    <T>{copy('setupBSV')}</T>
                    {t.owner && (
                      <B
                        disabled={t.busy}
                        label={copy('posEnableBSVOnThisOwnerTill')}
                        on={() => void run(t.enableOwner)}
                      />
                    )}
                  </>
                ) : valid && q ? (
                  <Disclosure
                    label={
                      (seconds <= 20 ? copy('expiryWarning') : 'Exchange rate') +
                      ' · ' +
                      Math.floor(seconds / 60) +
                      ':' +
                      String(seconds % 60).padStart(2, '0') +
                      ' left'
                    }
                  >
                    <T>
                      1 BSV = {m(q.rate)} · {q.source.split('/')[0]}
                    </T>
                    <T muted>{copy('currencyNote')}</T>
                    <B soft label={copy('refreshQuote')} disabled={t.busy} on={() => void run(t.quote)} />
                  </Disclosure>
                ) : (
                  <>
                    <T muted>
                      {t.busy ? 'Getting the latest price in BSV…' : 'You need a current exchange rate to request BSV.'}
                    </T>
                    <B soft label={copy('refreshQuote')} disabled={t.busy} on={() => void run(t.quote)} />
                  </>
                ))}
            </Box>
          )}
          {!wide && customerView}
          {guest && <Guest t={t} close={() => display(false)} />}
          {!wide && <Disclosure label={copy('orderSummary') + ' · ' + count}>{lines}</Disclosure>}
        </Page>
        <View
          style={{
            width: '100%',
            maxWidth: 760,
            alignSelf: 'center',
            gap: 7,
            paddingHorizontal: 16,
            paddingVertical: 10,
            backgroundColor: c.card,
            borderTopWidth: wide ? 0 : 1,
            borderColor: c.edge,
            ...(wide && {
              width: 'auto',
              alignSelf: 'stretch',
              marginHorizontal: 16,
              borderRadius: 24,
              marginBottom: 12,
              paddingVertical: 16
            })
          }}
        >
          {amounts && !free && cashOnly && (
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <T bold>{copy(due ? 'dueCash' : change ? 'showChange' : 'exactCash')}</T>
              <View accessibilityLiveRegion="polite">
                <T size={24} bold color={due ? (cash ? c.red : c.ink) : c.green}>
                  {m(due || change || total)}
                </T>
              </View>
            </Row>
          )}
          {amounts && !cashOnly && split && due > 0 && (
            <View accessibilityLiveRegion="polite">
              <T bold center>
                {cash ? 'Cash ' + m(cash) + ' · ' + method + ' ' + m(due) : copy('splitInput')}
              </T>
            </View>
          )}
          {demo && (
            <T center size={14} color={c.accentText}>
              {copy('demo')}
            </T>
          )}
          <B
            disabled={blocked}
            label={
              free
                ? copy('finishFree')
                : method === 'BSV'
                  ? copy('requestBSV')
                  : cashOnly
                    ? localCash
                      ? 'Save cash on this till'
                      : copy('confirmCash')
                    : 'Finish practice card payment'
            }
            on={() =>
              void run(() =>
                t.charge({ type: 'checkout', basket: b, cash, tender: method, quote: method === 'BSV' ? q : undefined })
              )
            }
          />
        </View>
      </View>
    </View>
  )
}
