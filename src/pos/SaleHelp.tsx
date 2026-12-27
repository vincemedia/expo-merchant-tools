import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View } from 'react-native'
import { CircleHelp } from 'lucide-react-native'
import { B, Box, Disclosure, Row, Sheet, T, useColors } from './ui'

export function SaleHelp({ demo, start }: { demo: boolean; start?: () => void }) {
  const [open, show] = useState(false)
  const c = useColors()
  const steps = [
    [copy('addItems'), copy('addItemsHelp')],
    [copy('checkBasket'), copy('checkBasketHelp')],
    [copy('takePayment'), demo ? copy('demoPaymentHelp') : copy('paymentHelp')]
  ]
  return (
    <>
      <B quiet label={copy('saleGuide')} on={() => show(true)}>
        <CircleHelp color={c.ink} size={22} />
      </B>
      {open && (
        <Sheet title={copy('saleGuide')} close={() => show(false)}>
          <Box>
            {steps.map(([title, detail], i) => (
              <Row key={title} style={{ alignItems: 'flex-start' }}>
                <View
                  style={{
                    backgroundColor: c.wash,
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <T color={c.blue} bold>
                    {i + 1}
                  </T>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <T bold>{title}</T>
                  <T muted>{detail}</T>
                </View>
              </Row>
            ))}
          </Box>
          <T bold>{copy('waitForPaid')}</T>
          <Disclosure label={copy('holdQuestion')}>
            <T>{copy('saveOrderHelp')}</T>
          </Disclosure>
          <Disclosure label={copy('lateQuestion')}>
            <T>{copy('lateHelp')}</T>
          </Disclosure>
          {demo && start && (
            <B
              soft
              label={copy('posGuideMeThroughASale')}
              on={() => {
                show(false)
                start()
              }}
            />
          )}
          <B label={copy('dismissHelp')} on={() => show(false)} />
        </Sheet>
      )}
    </>
  )
}

export function Guide({ t, stop }: { t: import('./useTill').Till; stop: () => void }) {
  const c = useColors()
  const step =
    t.page === 'Receipt' ? 4 : t.page === 'Payment' ? 3 : t.page === 'Checkout' ? 2 : t.b.lines.length ? 1 : 0
  const tips = [
    'Tap a product to add it.',
    'Check quantities. Open the basket if needed, then tap Review.',
    'Choose Cash and Exact, or request a practice BSV payment.',
    'Finish the practice payment.',
    'Sale complete. Start a new order or try a loyalty card.'
  ]
  return (
    <Row style={{ backgroundColor: c.wash, paddingHorizontal: 14, paddingVertical: 4 }}>
      <View style={{ flex: 1 }} accessibilityLiveRegion="polite">
        <T bold color={c.blue}>
          {step + 1 + ' / 5 · Practice'}
        </T>
        <T size={14}>{tips[step]}</T>
      </View>
      <B soft label={step === 4 ? 'Finish guide' : 'Exit guide'} on={stop} />
    </Row>
  )
}
