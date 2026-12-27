import { cardReference } from '../src/pos/rewards/reference'
import { balance, cardLock, lookup } from '../src/pos/rewards/chain'
import { WalletClient, Script, Utils, PublicKey } from '@bsv/sdk'
import QRCode from 'qrcode'
const wallet = new WalletClient('auto', location.hostname)
const el = (id: string) => document.getElementById(id)!
const button = el('redeem') as HTMLButtonElement
const challengeField = el('challenge') as HTMLInputElement
if (/^#[0-9a-f]{32}$/.test(location.hash)) challengeField.value = location.hash.slice(1)
let selection = 0
function reset() {
  selection++
  button.disabled = true
  button.onclick = null
  el('qr').hidden = true
  el('label').textContent = 'Wallet code'
}
challengeField.addEventListener('input', () => {
  if (el('label').textContent === 'Redeem at this till') el('qr').hidden = true
})
const show = async (title: string, text: string) => {
  el('label').textContent = title
  const current = selection
  const qr = document.createElement('canvas')
  qr.id = 'qr'
  await QRCode.toCanvas(qr, text, { width: 360, margin: 4 })
  if (current === selection) el('qr').replaceWith(qr)
}
function run(task: () => Promise<void>) {
  el('status').textContent = ''
  const current = selection
  void task().catch(e => {
    if (current === selection) el('status').textContent = String(e)
  })
}
el('connect').onclick = () => {
  reset()
  el('cards').replaceChildren()
  const connection = selection
  run(async () => {
    const network = (await wallet.getNetwork({})).network
    if (!['mainnet', 'testnet'].includes(network)) throw Error('Unsupported network')
    const api = lookup(network === 'mainnet' ? 'main' : 'test')
    const { publicKey: identity } = await wallet.getPublicKey({ identityKey: true })
    if (connection !== selection) return
    await show('Receive a card · ' + network, identity)
    const { outputs } = await wallet.listOutputs({
      basket: 'collectibles',
      includeCustomInstructions: true,
      include: 'locking scripts',
      limit: 1000
    })
    if (connection !== selection) return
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
      item.onclick = () => {
        reset()
        const current = selection
        run(async () => {
          const reference = 'mt-card:' + (network === 'mainnet' ? 'main' : 'test') + ':' + serial + ':' + o.outpoint
          ;(el('reference') as HTMLInputElement).value = reference
          await show('Collect stamps · ' + serial.slice(0, 8), reference)
          if (current !== selection) return
          const [id, vout] = o.outpoint.split('.')
          el('status').textContent = 'Checking the latest stamps…'
          const tx = await api.load(id)
          if (tx.outputs[Number(vout)]?.lockingScript.toHex() !== o.lockingScript!.toLowerCase())
            throw Error('Card output does not match the wallet.')
          const result = await balance({ tx, index: Number(vout) }, serial, api)
          if (current !== selection) return
          el('status').textContent = result.points + ' / ' + result.goal + ' stamps'
          button.disabled = false
          button.onclick = () =>
            run(async () => {
              const challenge = (el('challenge') as HTMLInputElement).value.trim()
              if (!/^[0-9a-f]{32}$/.test(challenge)) throw Error('Use the 32-character till challenge.')
              if (
                (await wallet.getNetwork({})).network !== network ||
                (await wallet.getPublicKey({ identityKey: true })).publicKey !== identity
              )
                throw Error('Wallet changed. Connect again.')
              await api.unspent({ tx, index: Number(vout) })
              const { protocolID, keyID, counterparty } = JSON.parse(o.customInstructions!)
              if (
                !Array.isArray(protocolID) ||
                protocolID.length !== 2 ||
                typeof keyID !== 'string' ||
                !keyID ||
                keyID.length > 800 ||
                protocolID[0] !== 2 ||
                protocolID[1] !== '1sat ordinal transfer' ||
                !/^(02|03)[a-f0-9]{64}$/i.test(counterparty)
              )
                throw Error('Unsupported key instructions')
              const params = { protocolID: [2, '1sat ordinal transfer'] as [2, string], keyID, counterparty }
              const { publicKey } = await wallet.getPublicKey({ ...params, forSelf: true })
              if (
                cardLock(Script.fromHex(o.lockingScript!)) !==
                Utils.toHex(PublicKey.fromString(publicKey).toHash() as number[])
              )
                throw Error('Wrong wallet')
              if (current !== selection || challenge !== challengeField.value.trim()) return
              const { signature } = await wallet.createSignature({
                ...params,
                data: Utils.toArray('merchant tools redeem ' + o.outpoint + ' ' + challenge, 'utf8')
              })
              if (current !== selection || challenge !== challengeField.value.trim()) return
              await show(
                'Redeem at this till',
                JSON.stringify({ origin: serial, challenge, outpoint: o.outpoint, publicKey, signature })
              )
            })
        })
      }
      el('cards').appendChild(item)
    }
  })
}

el('read').onclick = () => {
  reset()
  const current = selection
  run(async () => {
    const { network, serial, id, index } = cardReference((el('reference') as HTMLInputElement).value)
    el('status').textContent = 'Checking card history…'
    const api = lookup(network)
    const state = await balance({ tx: await api.load(id), index }, serial, api)
    if (current === selection)
      el('status').textContent =
        network +
        ' · ' +
        state.points +
        ' / ' +
        state.goal +
        ' stamps · Read only. This does not verify the shop or prove ownership.'
  })
}
