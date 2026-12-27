import React, { useState } from 'react'
import { View } from 'react-native'
import { CircleHelp } from 'lucide-react-native'
import { B, Box, Disclosure, Row, Sheet, T, useColors } from './ui'

export function SaleHelp({ demo }: { demo: boolean }) {
  const [open, show] = useState(false)
  const c = useColors()
  const steps = [
    ['Add items', 'Tap each product. Tap it again for another. Use Keypad for a price that isn’t listed.'],
    ['Check the basket', 'Use + or − to change quantities. Add any discount or tip, then tap Review order.'],
    [
      'Take payment',
      demo
        ? 'Try Cash and choose the amount received, or choose BSV and tap Request BSV. This demo uses pretend money.'
        : 'For cash, count what the customer gives you. For Bitcoin SV (BSV), show the payment code, then scan the code on their phone.'
    ]
  ]
  return (
    <>
      <B quiet label="How to make a sale" on={() => show(true)}>
        <CircleHelp color={c.ink} size={22} />
      </B>
      {open && (
        <Sheet title="How to make a sale" close={() => show(false)}>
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
          <T bold>Wait for “Paid” on this till before handing over the order.</T>
          <Disclosure label="Customer coming back later?">
            <T>
              Tap Hold in the basket and give the order a name. When the customer returns, open Held and tap Resume.
            </T>
          </Disclosure>
          <Disclosure label="Payment taking too long?">
            <T>
              Keep the order open. Never take the same payment twice. If the till can’t confirm payment, ask the owner
              to check the sale.
            </T>
          </Disclosure>
          <B label="Got it" on={() => show(false)} />
        </Sheet>
      )}
    </>
  )
}
