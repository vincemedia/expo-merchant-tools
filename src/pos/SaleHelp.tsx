import { copy } from '../i18n/merchant'
import React, { useState } from 'react'
import { View } from 'react-native'
import { CircleHelp } from 'lucide-react-native'
import { B, Box, Disclosure, Row, Sheet, T, useColors } from './ui'

export function SaleHelp({ demo }: { demo: boolean }) {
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
          <B label={copy('dismissHelp')} on={() => show(false)} />
        </Sheet>
      )}
    </>
  )
}
