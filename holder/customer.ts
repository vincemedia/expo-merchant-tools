import { P2PKH, PublicKey, Transaction, Utils, type WalletInterface } from '@bsv/sdk'
import { decodePaymentRequest } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { FRAME_VERSION, sealFrame } from '@bsv/expo-wallet-toolbox/core/localpay/codec'

type CustomerWallet = Pick<
  WalletInterface,
  'getNetwork' | 'getPublicKey' | 'createAction' | 'signAction' | 'abortAction'
>
export async function inspectInvoice(code: string) {
  if (!code.startsWith('bsvpos1:')) throw Error('Use a signed merchant invoice.')
  const s = await decodePaymentRequest(code)
  if (s.asset || !s.amount || !s.merchantExpires || s.merchantExpires <= Date.now() || s.merchantChain !== s.network)
    throw Error('Check the signed BSV invoice.')
  return { ...s, amount: s.amount, expires: s.merchantExpires }
}
// Only the customer page calls this after a separate review and explicit tap.
// The signed action must remain noSend. The merchant gateway handles submission.
export async function authorizePurchase(
  wallet: CustomerWallet,
  code: string,
  save: (frame: string) => void,
  deadline = Infinity
) {
  const s = await inspectInvoice(code)
  const expires = Math.min(deadline, s.expires)
  function checkTime() {
    if (Date.now() >= expires) throw Error('Quote expired.')
  }
  checkTime()
  const { network } = await wallet.getNetwork({})
  if (network !== (s.network === 'test' ? 'testnet' : 'mainnet')) throw Error('Wrong wallet network.')
  const { publicKey: senderIdentityKey } = await wallet.getPublicKey({ identityKey: true })
  if (senderIdentityKey === s.identityKey) throw Error('Use the customer wallet.')
  const { derivationPrefix, derivationSuffix, amount } = s
  const { publicKey } = await wallet.getPublicKey({
    protocolID: [2, '3241645161d8'],
    keyID: derivationPrefix + ' ' + derivationSuffix,
    counterparty: s.identityKey,
    forSelf: false
  })
  const lockingScript = new P2PKH().lock(PublicKey.fromString(publicKey).toAddress()).toHex()
  checkTime()
  const created = await wallet.createAction({
    description: 'BSV merchant payment',
    outputs: [
      {
        satoshis: amount,
        lockingScript,
        outputDescription: 'Merchant payment',
        customInstructions: JSON.stringify({ derivationPrefix, derivationSuffix, type: 'BRC29' })
      }
    ],
    options: { randomizeOutputs: false, signAndProcess: false, noSend: true }
  })
  const reference = created.signableTransaction?.reference
  try {
    if (!reference) throw Error('Wallet cannot defer signing.')
    checkTime()
    const { tx } = await wallet.signAction({ reference, spends: {}, options: { noSend: true } })
    if (!tx) throw Error('Signature unavailable.')
    const output = Transaction.fromAtomicBEEF(tx).outputs[0]
    if (output?.satoshis !== amount || output.lockingScript.toHex() !== lockingScript || Date.now() >= expires)
      throw Error('Check payment output and expiry.')
    const frame = Utils.toBase64(
      Array.from(
        sealFrame(
          {
            kind: 'bsv',
            version: FRAME_VERSION,
            transaction: Uint8Array.from(tx),
            outputIndex: 0,
            derivationPrefix,
            derivationSuffix,
            senderIdentityKey
          },
          s.psk
        )
      )
    )
    if (frame.length > 130000) throw Error('Use a two-way QR for large payments.')
    save(frame)
  } catch (e) {
    // No delivery can have occurred. Never release inputs after attempting upload.
    if (reference) await wallet.abortAction({ reference })
    throw e
  }
}
