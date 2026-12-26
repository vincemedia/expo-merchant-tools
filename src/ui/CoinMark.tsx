// The prototype's CoinIcon (components/coin-icon.tsx): BitcoinSV is its own
// logo, a dollar stablecoin the silver $1 coin, anything else a tinted disc
// with its ticker.
//
// "money" is not a coin at all: it is the display currency, shown while an
// amount is being typed in it (src/state/amountUnit.ts). A quiet disc with
// the currency's own symbol, so it reads as a unit beside the figure without
// pretending to be something on the blockchain.
import React from 'react'
import { Image, Text, View } from 'react-native'
import { font, usePalette } from '../theme'
import { BsvMark } from './BsvMark'

export type Coin = { kind: 'bsv' } | { kind: 'token'; ticker: string } | { kind: 'money'; symbol: string; code: string }

export function CoinMark({ coin, size = 40 }: { coin: Coin; size?: number }) {
  if (coin.kind === 'money') return <MoneyMark symbol={coin.symbol} size={size} />
  if (coin.kind === 'bsv') return <BsvMark size={size} />
  if (/usd/i.test(coin.ticker))
    return <Image source={require('../../assets/images/usd-coin.png')} style={{ width: size, height: size, borderRadius: size / 2 }} />
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: '#2775ca', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={[font(600), { color: '#ffffff', fontSize: size * 0.28 }]}>{coin.ticker.slice(0, 4)}</Text>
    </View>
  )
}

/**
 * The display currency's symbol on a disc: "$", "€", "¥".
 *
 * Ink: dark disc with light type in light mode, light disc with dark type in
 * dark. It is the one mark here with no colour of its own — BSV has its gold,
 * a stablecoin its silver — and the quiet greys it used to wear left it
 * invisible. `secondary` was #e8e7e4 on a #f4f3f0 page and `card` was #ffffff
 * on the same: twelve and fifteen values of separation out of 255, so only
 * the hairline said a disc was there at all. Ink inverts against whatever the
 * page is, which is what makes it read as a unit you can press rather than a
 * smudge beside the figure — the same ink the swap badge on its corner wears,
 * which keeps its own 2px ring of background and so still reads as separate.
 */
function MoneyMark({ symbol, size }: { symbol: string; size: number }) {
  const palette = usePalette()
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: palette.ink,
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <Text style={[font(700), { color: palette.inkForeground, fontSize: size * (symbol.length > 1 ? 0.34 : 0.46) }]}>
        {symbol}
      </Text>
    </View>
  )
}
