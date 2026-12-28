import { WalletClient } from '@bsv/sdk'
import QRCode from 'qrcode'
import { balance, lookup } from '../src/pos/rewards/chain'
import { cardReference } from '../src/pos/rewards/reference'
import { mount } from './app'
import { scanQR } from './scan'
import { connect, inspect, signClaim } from './wallet'

const history = {
  read: (key: string) => localStorage.getItem(key),
  write: (key: string, value: string) => localStorage.setItem(key, value)
}
const wallet = new WalletClient('auto', location.hostname)
mount({
  connect: request => connect(wallet, request),
  inspect: (card, network) => inspect(card, lookup(network, history)),
  sign: (session, card, request, active) =>
    signClaim(wallet, session, card, request, lookup(session.network, history), active),
  async read(raw) {
    const { network, serial, id, index } = cardReference(raw)
    const api = lookup(network, history)
    return { network, state: await balance({ tx: await api.load(id), index }, serial, api) }
  },
  qr: (canvas, text) => QRCode.toCanvas(canvas, text, { width: 640, margin: 4, errorCorrectionLevel: 'M' }),
  scan: scanQR
})
