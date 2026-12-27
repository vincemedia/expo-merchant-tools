import { copy } from '../i18n/merchant'
import React from 'react'
import { Image, Modal, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { B, Row, T, useColors } from './ui'
import { adjustmentAmount } from './checkout'
import { lineName, money, totals } from './store'
import type { Till } from './useTill'
export function Guest({ t, close }: { t: Till; close: () => void }) {
  const c = useColors(),
    { b, s, basket } = t,
    summary = totals(b, s.config),
    m = (n: number) => money(n, s.config.currency)
  return (
    <Modal visible animationType="fade" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <ScrollView
          contentContainerStyle={{
            maxWidth: 620,
            width: '100%',
            alignSelf: 'center',
            padding: 24,
            gap: 20,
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
          <T script size={34} center>
            {s.config.name}
          </T>
          {t.demo && (
            <T center muted>
              Practice order
            </T>
          )}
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
          <T size={48} bold center>
            {m(summary.total)}
          </T>
          <T bold center>
            {'Tip · ' + m(b.tip)}
          </T>
          <Row style={{ flexWrap: 'wrap', justifyContent: 'center' }}>
            {[0, 5, 10, 15].map(p => {
              const tip = adjustmentAmount(summary.gross, b.discount, 'Tip', p)
              return (
                <B
                  key={p}
                  label={p ? p + '%' : 'No tip'}
                  selected={b.tip === tip}
                  soft={b.tip !== tip}
                  disabled={summary.total - b.tip + tip > 100000000}
                  on={() => basket({ ...b, tip })}
                />
              )
            })}
          </Row>
          <B label={copy('posBackToCashier')} on={close} />
        </ScrollView>
      </SafeAreaView>
    </Modal>
  )
}

export function CustomerPayment({
  shop,
  amount,
  caption,
  children,
  close
}: {
  shop: string
  amount: string
  caption: string
  children?: React.ReactNode
  close: () => void
}) {
  const c = useColors()
  return (
    <Modal visible animationType="fade" onRequestClose={close}>
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <ScrollView
          contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', gap: 22, flexGrow: 1, padding: 28 }}
        >
          <T script center size={32}>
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
