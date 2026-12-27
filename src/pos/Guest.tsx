import { useCustomerDisplay } from './customerDisplay'
import { copy } from '../i18n/merchant'
import React from 'react'
import { Image, Modal, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { B, Box, Row, T, useColors } from './ui'
import { adjustmentAmount } from './checkout'
import { lineName, money, totals } from './store'
import type { Till } from './useTill'
export function Guest({ t, close, pay }: { t: Till; close: () => void; pay?: () => void }) {
  const c = useColors(),
    { b, s, basket } = t,
    summary = totals(b, s.config),
    m = (n: number) => money(n, s.config.currency)
  useCustomerDisplay({
    stage: 'review',
    shop: s.config.name,
    total: m(summary.total),
    tip: m(b.tip),
    items: b.lines.map(l => ({
      product: lineName({ ...l, itemNote: undefined }),
      quantity: l.qty,
      amount: m(l.qty * l.price)
    }))
  })
  const options = [0, 5, 10, 15]
    .map(percent => ({ percent, amount: adjustmentAmount(summary.gross, b.discount, 'Tip', percent) }))
    .filter((option, i, all) => all.findIndex(x => x.amount === option.amount) === i)
  return (
    <Modal visible animationType="fade" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <ScrollView
          contentContainerStyle={{
            maxWidth: 620,
            width: '100%',
            alignSelf: 'center',
            padding: 24,
            gap: 14,
            flexGrow: 1,
            justifyContent: 'center'
          }}
        >
          {s.config.logo && (
            <Image
              source={{ uri: s.config.logo }}
              style={{ width: 72, height: 72, borderRadius: 18, alignSelf: 'center' }}
            />
          )}
          <T bold size={34} center>
            {s.config.name}
          </T>
          {t.demo && (
            <T center muted>
              Practice order
            </T>
          )}
          <Box>
            {b.lines.map((l, i) => (
              <Row key={i}>
                <T style={{ flex: 1 }} size={19}>
                  {l.qty} × {lineName(l)}
                </T>
                <T bold size={19}>
                  {m(l.price * l.qty)}
                </T>
              </Row>
            ))}
            {!!b.discount && <T center>{'Discount −' + m(b.discount)}</T>}
            <T muted center>
              {(s.config.included ? 'Tax included · ' : 'Tax added · ') + m(summary.tax)}
            </T>
          </Box>
          {(options.length > 1 || b.tip > 0) && (
            <Box>
              <T size={21} bold center>
                {s.config.tipRate === undefined
                  ? copy('optionalTip')
                  : 'Optional extra for the business (tax included)'}
              </T>
              <Row style={{ flexWrap: 'wrap', gap: 10 }}>
                {options.map(({ percent: p, amount: tip }) => {
                  const selected = tip === b.tip
                  const label = p ? p + '%' : copy('noGratuity')
                  return (
                    <B
                      key={p}
                      label={label}
                      hint={m(tip)}
                      soft={!selected}
                      selected={selected}
                      style={{ flexGrow: 1, flexBasis: '45%', flexDirection: 'column', gap: 2, borderRadius: 20 }}
                      disabled={summary.total - b.tip + tip > 100000000}
                      on={() => basket({ ...b, tip })}
                    >
                      <T bold color={selected ? c.onGold : c.ink} size={18}>
                        {label}
                      </T>
                      <T size={15} color={selected ? c.onGold : c.muted}>
                        {m(tip)}
                      </T>
                    </B>
                  )
                })}
              </Row>
            </Box>
          )}
          <View accessibilityLiveRegion="polite" style={{ gap: 4 }}>
            <T center muted>
              {b.tip
                ? (s.config.tipRate === undefined ? copy('tipAdded') : 'Extra added') + ' · ' + m(b.tip)
                : copy('totalWithoutTip')}
            </T>
            <T size={42} bold center>
              {m(summary.total)}
            </T>
          </View>
          {pay && <B label={copy('requestBSV').replace('{{amount}}', m(summary.total))} disabled={t.busy} on={pay} />}
          <B soft label={copy('posBackToCashier')} on={close} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

export function CustomerPayment({
  request,
  stamps,
  shop,
  amount,
  caption,
  children,
  close
}: {
  request?: { qr: string; expires: number }
  stamps?: number
  shop: string
  amount: string
  caption: string
  children?: React.ReactNode
  close: () => void
}) {
  const c = useColors()
  useCustomerDisplay(
    request
      ? { stage: 'request', shop, total: amount, caption, ...request }
      : stamps !== undefined
        ? { stage: 'complete', shop, total: amount, caption, stamps }
        : undefined
  )
  return (
    <Modal visible animationType="fade" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <ScrollView
          contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', gap: 22, flexGrow: 1, padding: 28 }}
        >
          <T bold center size={32}>
            {shop}
          </T>
          <T bold center size={48}>
            {amount}
          </T>
          <T center size={22}>
            {caption}
          </T>
          {children}
          <B label={copy('posBackToCashier')} on={close} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}
