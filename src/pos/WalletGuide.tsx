import { instructions, trialLabel, publicTrials } from './compatibility'
import { escapeText } from './print'
import { copy } from '../i18n/merchant'
import React, { useEffect, useState } from 'react'
import { directory, listings, type Listing } from './walletListings'
import { Linking, Share } from 'react-native'
import QRCode from 'qrcode'
import { PayQr } from '../ui/PayQr'
import { B, T, Box, Disclosure } from './ui'
import { chain } from './gateway'
import type { Till } from './useTill'

function WalletOptions({ origin, t }: { origin: string; t: Till }) {
  const [results, set] = useState<Listing[]>()
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 7000)
    let active = true
    void listings(origin, controller.signal)
      .catch(() => [])
      .then(list => {
        if (active) set(list)
      })
    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [origin])
  const open = (url: string) => void t.run(() => Linking.openURL(url))
  return (
    <>
      {publicTrials(t.s.walletTrials ?? [], chain).map((x, i) => (
        <React.Fragment key={i}>
          <T bold>{copy('testedHere') + ' · ' + trialLabel(x)}</T>
          <T muted>{instructions(x.wallet, x.route)}</T>
        </React.Fragment>
      ))}
      <T bold>{copy('radarHeading')}</T>
      <T muted>{copy(results === undefined ? 'radarWait' : results.length ? 'radarHint' : 'radarUnavailable')}</T>
      {results?.map((row, i) => (
        <B
          key={row.slug}
          soft
          label={
            i +
            1 +
            '. ' +
            row.name +
            ' · ' +
            row.rating.toFixed(2) +
            ' / 5 (' +
            row.reviews +
            ')' +
            ' · ' +
            copy(
              t.s.walletTrials?.some(x => x.network === chain && x.wallet.toLowerCase() === row.name.toLowerCase())
                ? 'testedHere'
                : 'untestedHere'
            )
          }
          on={() => open('https://bsvradar.com/apps/' + row.slug)}
        />
      ))}
      <B quiet label={copy('radarDirectory')} on={() => open(directory)} />
      {chain === 'main' && <B quiet label={copy('buyGuide')} on={() => open('https://www.buybsv.com/')} />}
    </>
  )
}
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
        <WalletOptions t={t} origin={t.config.api.replace(/\/$/, '')} />
      </Disclosure>
    </Box>
  )
}
