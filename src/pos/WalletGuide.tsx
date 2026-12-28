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
  const title = test ? 'Practice with test coins' : 'BSV accepted here'
  async function print() {
    const code = await QRCode.toString(url, { type: 'svg', margin: 4, width: 320 })
    const printer = await import('expo-print')
    await printer.printAsync({
      html:
        '<!doctype html><html><head><meta charset="utf-8"></head><body style="text-align:center;font:22px sans-serif;padding:9% 4%;color:#191919"><h1>' +
        title +
        '</h1><p>Scan inside your BSV wallet to check your connection.</p>' +
        code +
        '<h2>No payment requested</h2><p>Ask for a separate payment QR at the till.<br>Check the amount, approve once and wait for confirmation.</p></body></html>'
    })
  }
  return (
    <Box>
      <Disclosure label="Help customers pay with BSV">
        <T bold center size={22}>
          {title}
        </T>
        <T center>Scan in a wallet to check the network and see how to pay. This code never requests money.</T>
        <PayQr value={url} size={188} level="Q" />
        <T muted>
          Connection alone cannot confirm payment support. For two-way QR wallets, scan the signed response. If the
          customer already approved, check the original payment before trying again.
        </T>
        <B soft label="Share wallet guide" on={() => void t.run(() => Share.share({ message: url }))} />
        <B soft label="Print counter sign" on={() => void t.run(print)} />
      </Disclosure>
    </Box>
  )
}
