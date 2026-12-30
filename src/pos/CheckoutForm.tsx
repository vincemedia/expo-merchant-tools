import { basketWidth } from './counterLayout'
import React, { useEffect, useState, type ReactNode } from 'react'
import { Keyboard, View, useWindowDimensions } from 'react-native'
import { Check, ChevronDown, Coins, Monitor, PieChart, ReceiptText } from 'lucide-react-native'
import { copy } from '../i18n/merchant'
import { cashSuggestions, splitSuggestions, tenderAmounts, validTender } from './checkout'
import { Guest } from './Guest'
import { TenderArt } from './TenderArt'
import { money, paymentMethods, sats, totals, type Tender } from './store'
import { B, Box, Field, Page, Row, Sheet, T, useColors } from './ui'
import type { Till } from './useTill'

type Props = {
  t: Till
  splitOpen: boolean
  editSplit: (open: boolean) => void
  children: ReactNode
}

function PaymentChoices({ demo, method, choose }: { demo: boolean; method: Tender; choose: (option: Tender) => void }) {
  const c = useColors()
  return (
    <Row style={{ gap: 10, alignItems: 'stretch' }}>
      {paymentMethods(demo).map(option => {
        const selected = method === option
        return (
          <B
            key={option}
            selected={selected}
            soft
            label={option}
            on={() => choose(option)}
            style={{
              flex: 1,
              paddingHorizontal: 2,
              paddingTop: 16,
              paddingBottom: 10,
              flexDirection: 'column',
              gap: 6,
              borderRadius: 19,
              backgroundColor: selected ? c.wash : c.bg,
              borderWidth: 2,
              borderColor: selected ? c.gold : 'transparent'
            }}
          >
            <TenderArt tender={option} />
            <T center bold size={17}>
              {option}
            </T>
            {selected && (
              <View
                style={{
                  position: 'absolute',
                  top: 5,
                  right: 5,
                  width: 18,
                  height: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 9,
                  backgroundColor: c.gold
                }}
              >
                <Check color={c.onGold} size={13} strokeWidth={3} />
              </View>
            )}
          </B>
        )
      })}
    </Row>
  )
}

function PaymentShortcut({
  icon: Icon,
  title,
  detail,
  label,
  on
}: {
  icon: typeof Coins
  title: string
  detail: string
  label?: string
  on: () => void
}) {
  const c = useColors()
  return (
    <B
      quiet
      style={{
        flexGrow: 1,
        flexBasis: 140,
        paddingHorizontal: 6,
        borderRadius: 16,
        backgroundColor: c.surface,
        borderColor: c.edge,
        borderWidth: 1
      }}
      label={label ?? title}
      hint={label ? undefined : detail}
      on={on}
    >
      <Icon color={c.ink} size={20} />
      <View style={{ flexShrink: 1 }}>
        <T bold size={15}>
          {title}
        </T>
        <T muted size={14}>
          {detail}
        </T>
      </View>
    </B>
  )
}

export function CheckoutForm({ t, splitOpen, editSplit, children }: Props) {
  const { s, b, q, demo, run } = t
  const c = useColors()
  const { width } = useWindowDimensions()
  const [previous, remember] = useState(q && q.expires <= Date.now() ? q : undefined)
  const [chosen, select] = useState<Tender>(previous ? 'BSV' : t.preferred)
  const [raw, enter] = useState('')
  const [panel, show] = useState<'customer' | 'order' | 'rate'>()
  const [now, tick] = useState(Date.now)
  const close = () => show(undefined)
  const currency = s.config.currency
  const m = (n: number) => money(n, currency)
  const total = totals(b, s.config).total
  const count = b.lines.reduce((sum, line) => sum + line.qty, 0)
  const free = total === 0
  const localCash = t.offline || t.queue.length > 0
  const reconnect = localCash && (free || !!b.tab || b.lines.some(line => line.passport))
  const storeOnly = !demo && t.config?.gateway === ''
  const method = free || localCash || storeOnly ? 'Cash' : chosen
  const cashOnly = method === 'Cash'
  const split = splitOpen && !cashOnly
  const tablet = width >= 760
  const sideBySide = tablet && !split
  // Back returns to the method picker with a draft. It cannot submit a full
  // payment over a partial cash amount, even if the customer changes their tip.
  const resume = !split && !cashOnly && raw !== ''
  const bsv = method === 'BSV'
  const unfinished = s.sales.some(x => x.user === t.user && !x.paid)
  const quoteNeeded = !unfinished && bsv && t.bsvReady
  useEffect(() => {
    if (!quoteNeeded) return
    void run(t.quote)
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [quoteNeeded])
  const seconds = q ? Math.max(0, Math.ceil((q.expires - Math.max(now, Date.now())) / 1000)) : 0
  const timer = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
  let amounts: ReturnType<typeof tenderAmounts> | undefined
  try {
    amounts = tenderAmounts(total, free ? '' : raw)
  } catch {
    /* Keep the editable input and show an inline validation error. */
  }
  const { cash, due, change } = amounts ?? { cash: 0, due: total, change: 0 }
  const valid = !!amounts && validTender(total, cash, cashOnly, split)
  const fullCash = split && !!amounts && due === 0
  const rateExpired = quoteNeeded && seconds <= 30
  const canCharge = !unfinished && valid && !reconnect && !resume && (!bsv || (t.bsvReady && seconds > 30))
  function choose(option: Tender) {
    if (method === option) return
    Keyboard.dismiss()
    select(option)
    editSplit(false)
    t.fail('')
  }
  function removeCash() {
    Keyboard.dismiss()
    enter('')
    editSplit(false)
    t.fail('')
  }
  function refresh() {
    if (q) remember(q)
    close()
    void run(t.quote)
  }
  function submit() {
    Keyboard.dismiss()
    if (t.busy) return
    if (resume) return editSplit(true)
    if (fullCash) return choose('Cash')
    if (!canCharge) return
    if (bsv && (!q || Date.now() + 30000 >= q.expires)) {
      tick(Date.now())
      return
    }
    void run(() => t.charge({ type: 'checkout', basket: b, cash, tender: method, quote: bsv ? q : undefined }))
  }

  const bsvAmount =
    quoteNeeded && q && seconds > 0 && due > 0 && amounts ? (sats(due, q.rate) / 1e8).toFixed(8) + ' BSV' : undefined
  const rate = bsvAmount && (
    <B
      quiet
      label={copy('checkoutRate') + ' · ' + bsvAmount}
      on={() => show('rate')}
      style={{ minHeight: 44, paddingVertical: 4, paddingHorizontal: 0, alignSelf: split ? 'flex-end' : 'center' }}
    >
      <T size={15} muted>
        {bsvAmount}
      </T>
      <ChevronDown size={16} color={c.muted} />
    </B>
  )
  const customer = !free && (
    <B
      quiet
      label={copy('posCustomerView')}
      icon={Monitor}
      on={() => show('customer')}
      style={{ flexShrink: 1, paddingHorizontal: 8 }}
    />
  )
  const order = (
    <Box style={{ gap: 0 }}>
      <T muted center>
        {copy('splitTotal')}
      </T>
      <T center size={40} bold>
        {m(total)}
      </T>
      {!resume && rate}
      {sideBySide ? (
        <>
          {children}
          {customer}
        </>
      ) : (
        <Row
          style={{
            justifyContent: 'space-evenly',
            marginTop: 8,
            borderTopWidth: 1,
            borderColor: c.edge,
            paddingTop: 6,
            flexWrap: 'wrap',
            gap: 0
          }}
        >
          <B
            quiet
            icon={ReceiptText}
            label={count + ' ' + copy(count === 1 ? 'checkoutItem' : 'checkoutItems')}
            hint={copy('orderSummary')}
            on={() => show('order')}
            style={{ paddingHorizontal: 8 }}
          />
          {customer}
        </Row>
      )}
    </Box>
  )
  const cashInput = (
    <>
      <Field
        label={split ? copy('splitPart') : copy('amountPaid')}
        numeric
        currency={currency}
        value={raw}
        set={enter}
        placeholder="0.00"
      />
      <Row style={{ flexWrap: 'wrap', gap: 8 }}>
        {(cashOnly ? [total, ...cashSuggestions(total)] : splitSuggestions(total)).map((value, index) => {
          const selected = !!amounts && cash === value
          return (
            <B
              key={value}
              soft
              selected={selected}
              label={
                cashOnly && value === total
                  ? copy('exact')
                  : split && index === 0
                    ? copy('splitHalf') + ' · ' + m(value)
                    : m(value)
              }
              style={{
                flexGrow: 1,
                paddingHorizontal: 8,
                backgroundColor: selected ? c.wash : c.well,
                borderWidth: 1,
                borderColor: selected ? c.gold : 'transparent'
              }}
              on={() => {
                enter((value / 100).toFixed(2))
                Keyboard.dismiss()
              }}
            />
          )
        })}
      </Row>
      {!amounts && <T color={c.red}>{copy('invalidAmount')}</T>}
    </>
  )
  const splitForm = (
    <>
      <Box style={{ gap: 16 }}>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <T muted>{copy('splitTotal')}</T>
          <T bold size={21}>
            {m(total)}
          </T>
        </Row>
        <View style={{ height: 1, backgroundColor: c.edge }} />
        {cashInput}
        {amounts && (
          <View accessibilityLiveRegion="polite" style={{ borderTopWidth: 1, borderColor: c.edge, paddingTop: 14 }}>
            {fullCash ? (
              <T bold>{copy('fullCash')}</T>
            ) : (
              <>
                <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <T bold>{copy('splitRemaining') + ' ' + method}</T>
                  <T bold size={30}>
                    {m(due)}
                  </T>
                </Row>
                {rate}
              </>
            )}
          </View>
        )}
      </Box>
      <B quiet label={copy(bsv ? 'splitOnlyBSV' : 'splitOnlyCard')} on={removeCash} />
    </>
  )
  const paymentPicker = (
    <Box>
      {localCash ? (
        <T bold>{copy('offlineCash')}</T>
      ) : storeOnly ? (
        <T>{copy('cashSetup')}</T>
      ) : (
        <>
          <T bold size={18}>
            {copy('paymentMethod')}
          </T>
          <PaymentChoices demo={demo} method={method} choose={choose} />
        </>
      )}
      {cashOnly ? (
        cashInput
      ) : resume ? (
        <View style={{ gap: 4 }}>
          <T bold center>
            {amounts ? copy('amountPaid') + ' · ' + m(cash) : copy('invalidAmount')}
          </T>
          <B quiet label={copy('splitRemove')} on={removeCash} />
        </View>
      ) : (
        <Row style={{ gap: 10, alignItems: 'stretch', flexWrap: 'wrap', marginTop: 3 }}>
          <PaymentShortcut
            icon={Coins}
            title={copy('exactCash')}
            detail={m(total)}
            label={copy('exactCash') + ' · ' + m(total)}
            on={() => {
              choose('Cash')
              enter((total / 100).toFixed(2))
            }}
          />
          {total > 1 && (
            <PaymentShortcut
              icon={PieChart}
              title={copy('splitStart')}
              detail={'Cash + ' + method}
              on={() => editSplit(true)}
            />
          )}
        </Row>
      )}
    </Box>
  )
  function actionLabel() {
    if (resume) return copy('splitReturn')
    if (fullCash) return copy('switchToCash')
    if (free) return copy('finishFree')
    if (split && !valid) return copy('splitEnter')
    if (bsv) return copy('requestBSV').replace('{{amount}}', m(due))
    if (cashOnly) return copy(localCash ? 'checkoutLocal' : 'confirmCash')
    return copy('checkoutCard') + ' · ' + m(due)
  }
  if (unfinished || t.conflict)
    return (
      <Page>
        <Box>
          <T bold>{unfinished ? 'Check the previous payment first' : 'Review the saved cash sale first'}</T>
          <T>{'Keep this basket. Do not collect another payment yet.'}</T>
          <B
            label={unfinished ? 'Review payment' : 'Review saved cash'}
            on={() => t.go(unfinished ? 'Payments' : 'Queue')}
          />
        </Box>
      </Page>
    )
  return (
    <View
      style={{
        flex: 1,
        flexDirection: sideBySide && !t.layout?.left ? 'row-reverse' : 'row',
        width: '100%',
        maxWidth: split ? 540 : undefined,
        alignSelf: 'center'
      }}
    >
      {sideBySide && (
        <View style={{ width: basketWidth(width, t.layout) }}>
          <Page style={{ paddingHorizontal: 14 }}>{order}</Page>
        </View>
      )}
      <View style={{ flex: sideBySide ? 1.24 : 1 }}>
        <Page key={split ? 'split' : 'review'} fit={tablet} style={{ paddingBottom: tablet ? 10 : 18, gap: 12 }}>
          {!tablet && !split && order}
          {reconnect && <T>{copy('reconnectOrderHint')}</T>}
          {free ? (
            <Box>
              <T bold center>
                {copy('freeOrder')}
              </T>
              <T center muted>
                {copy('freeHint')}
              </T>
            </Box>
          ) : split ? (
            splitForm
          ) : (
            paymentPicker
          )}
          {bsv && !t.bsvReady && (
            <>
              <T>{copy('setupBSV')}</T>
              {t.owner && (
                <B disabled={t.busy} label={copy('posEnableBSVOnThisOwnerTill')} on={() => void run(t.enableOwner)} />
              )}
            </>
          )}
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
            borderTopWidth: tablet ? 0 : 1,
            borderColor: c.edge,
            ...(tablet && {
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
          {!resume &&
            !fullCash &&
            quoteNeeded &&
            seconds <= 30 &&
            (!seconds ? (
              <T center muted>
                {copy(t.busy ? 'checkoutRateLoading' : 'checkoutRateRequired')}
              </T>
            ) : (
              <B quiet label={copy('expiryWarning') + ' · ' + timer} on={() => show('rate')} />
            ))}
          {previous && q && canCharge && bsv && due > 0 && sats(due, previous.rate) !== sats(due, q.rate) && (
            <T center>
              {copy('changedQuote')} · {sats(due, previous.rate)} sat
            </T>
          )}
          {demo && (
            <T center size={14} color={c.accentText}>
              {copy('demo')}
            </T>
          )}
          {!resume && !fullCash && rateExpired ? (
            <B label={copy('refreshQuote')} disabled={t.busy} on={refresh} />
          ) : (
            <B label={actionLabel()} disabled={t.busy || (!resume && !fullCash && !canCharge)} on={submit} />
          )}
        </View>
      </View>
      {panel === 'customer' && (
        <Guest
          t={t}
          close={close}
          pay={
            !split && bsv && canCharge && !cash
              ? () => {
                  close()
                  t.present(true)
                  submit()
                }
              : undefined
          }
        />
      )}
      {panel === 'order' && (
        <Sheet title={copy('orderSummary')} close={close}>
          {children}
        </Sheet>
      )}
      {panel === 'rate' && q && (
        <Sheet title={copy('checkoutRate')} close={close}>
          <Box>
            <T bold>{'1 BSV = ' + m(q.rate) + ' · ' + q.source.split('/')[0]}</T>
            <T>{seconds ? copy('expiresIn') + ' ' + timer : copy('checkoutRateRequired')}</T>
            <T muted>{copy('currencyNote')}</T>
          </Box>
          <B label={copy('refreshQuote')} disabled={t.busy} on={refresh} />
        </Sheet>
      )}
    </View>
  )
}
