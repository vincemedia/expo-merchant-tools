import { escapeText } from './print'
import { copy } from '../i18n/merchant'
import React from 'react'
import { Share } from 'react-native'
import QRCode from 'qrcode'
import { PayQr } from '../ui/PayQr'
import { B, T, Box, Disclosure } from './ui'
import { chain } from './gateway'
import type { Till } from './useTill'

export function WalletGuide({ t }: { t: Till }) {
  if (t.demo || !t.config?.gateway) return null
  const test = chain === 'test'
  const url = t.config.api.replace(/\/$/, '') + '/pay.html?network=' + (test ? 'testnet' : 'mainnet')
  const title = test ? copy('signTest') : copy('signMain')
  async function print() {
    const code = await QRCode.toString(url, { type: 'svg', margin: 4, width: 320 })
    const printer = await import('expo-print')
    await printer.printAsync({
      html:
        '<!doctype html><html><head><meta charset="utf-8"></head><body style="text-align:center;font:22px sans-serif;padding:9% 4%;color:#191919"><h1>' +
        escapeText(title) +
        '</h1><p>' +
        escapeText(copy('signLineCheck')) +
        '</p>' +
        code +
        '<h2>' +
        escapeText(copy('signLineFree')) +
        '</h2><p>' +
        escapeText(copy('signLineAsk')) +
        '<br>' +
        escapeText(copy('signLineConfirm')) +
        '</p></body></html>'
    })
  }
  return (
    <Box>
      <Disclosure label={copy('customerGuide')}>
        <T bold center size={22}>
          {title}
        </T>
        <T center>{copy('walletConnectionHelp')}</T>
        <PayQr value={url} size={188} level="Q" />
        <T muted>{copy('walletRouteHelp')}</T>
        <B soft label={copy('shareGuide')} on={() => void t.run(() => Share.share({ message: url }))} />
        <B soft label={copy('printGuide')} on={() => void t.run(print)} />
      </Disclosure>
    </Box>
  )
}
