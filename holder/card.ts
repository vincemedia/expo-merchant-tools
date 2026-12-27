import { balance, cardLock, lookup } from '../src/pos/rewards/chain'
import { WalletClient, Script, Utils, PublicKey } from '@bsv/sdk'
import QRCode from 'qrcode'
const wallet = new WalletClient('auto', location.hostname)
const el = (id: string) => document.getElementById(id)!
const button = el('redeem') as HTMLButtonElement
const challengeField = el('challenge') as HTMLInputElement
if (/^#[0-9a-f]{32}$/.test(location.hash)) challengeField.value = location.hash.slice(1)
let selection = 0
const show = async (title: string, text: string) => {
  el('label').textContent = title
  const qr = el('qr') as HTMLCanvasElement
  await QRCode.toCanvas(qr, text, { width: 360, margin: 4 })
  qr.hidden = false
}
function run(task: () => Promise<void>) {
  el('status').textContent = ''
  void task().catch(e => {
    el('status').textContent = String(e)
  })
}
el('connect').onclick = () =>
  run(async () => {
    const network = (await wallet.getNetwork({})).network
    if (!['mainnet', 'testnet'].includes(network)) throw Error('Unsupported network')
    const api = lookup(network === 'mainnet' ? 'main' : 'test')
    const { publicKey } = await wallet.getPublicKey({ identityKey: true })
    await show('Receive a card · ' + network, publicKey)
    const { outputs } = await wallet.listOutputs({
      basket: 'collectibles',
      includeCustomInstructions: true,
      include: 'locking scripts',
      limit: 1000
    })
    el('cards').replaceChildren()
    button.disabled = true
    for (const o of outputs) {
      if (!o.spendable || o.satoshis !== 1 || !o.customInstructions || !o.lockingScript) continue
      const chunks = Script.fromHex(o.lockingScript).chunks
      const fields = chunks.map(x => {
        try {
          return x.data && x.data.length < 150 ? Utils.toUTF8(x.data) : ''
        } catch {
          return ''
        }
      })
      const index = fields.indexOf('card')
      if (index < 0 || !fields.includes('Merchant Tools')) continue
      const serial = fields[index + 1]
      if (!/^[a-f0-9]{32}$/.test(serial)) continue
      const item = document.createElement('button')
      item.textContent = fields[fields.indexOf('name') + 1] + ' · ' + serial.slice(0, 8)
      item.onclick = () =>
        run(async () => {
          await show('Collect stamps · ' + serial.slice(0, 8), serial)
          const current = ++selection
          const [id, vout] = o.outpoint.split('.')
          el('status').textContent = 'Checking the latest stamps…'
          void api
            .load(id)
            .then(tx => balance({ tx, index: Number(vout) }, serial, api))
            .then(
              result => {
                if (current === selection) el('status').textContent = result.points + ' / ' + result.goal + ' stamps'
              },
              () => {
                if (current === selection)
                  el('status').textContent = 'Balance unavailable. Ask the till to check your card.'
              }
            )
          button.disabled = false
          button.onclick = () =>
            run(async () => {
              const challenge = (el('challenge') as HTMLInputElement).value.trim()
              if (!/^[0-9a-f]{32}$/.test(challenge)) throw Error('Use the 32-character till challenge.')
              const { protocolID, keyID, counterparty } = JSON.parse(o.customInstructions!)
              if (
                protocolID[0] !== 2 ||
                protocolID[1] !== '1sat ordinal transfer' ||
                !/^(02|03)[a-f0-9]{64}$/i.test(counterparty)
              )
                throw Error('Unsupported key instructions')
              const params = { protocolID, keyID, counterparty }
              const { publicKey } = await wallet.getPublicKey({ ...params, forSelf: true })
              if (
                cardLock(Script.fromHex(o.lockingScript!)) !==
                Utils.toHex(PublicKey.fromString(publicKey).toHash() as number[])
              )
                throw Error('Wrong wallet')
              const { signature } = await wallet.createSignature({
                ...params,
                data: Utils.toArray('merchant tools redeem ' + o.outpoint + ' ' + challenge, 'utf8')
              })
              await show(
                'Redeem at this till',
                JSON.stringify({ origin: serial, challenge, outpoint: o.outpoint, publicKey, signature })
              )
            })
        })
      el('cards').appendChild(item)
    }
  })
