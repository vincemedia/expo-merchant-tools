import QRCode from 'qrcode'
import { ownerCode } from '../src/pos/ownerSetup'
import { writeFile } from 'node:fs/promises'
async function main() {
  const { BSV_NETWORK, MERCHANT_ID, EXPO_PUBLIC_STORE_URL, MERCHANT_GATEWAY_URL } = process.env
  if (
    !MERCHANT_ID ||
    !EXPO_PUBLIC_STORE_URL ||
    !MERCHANT_GATEWAY_URL ||
    !['mainnet', 'testnet'].includes(BSV_NETWORK || '')
  )
    throw Error()
  const payload = ownerCode({
    owner: MERCHANT_ID,
    network: BSV_NETWORK === 'mainnet' ? 'main' : 'test',
    api: EXPO_PUBLIC_STORE_URL,
    gateway: MERCHANT_GATEWAY_URL
  })
  const png = await QRCode.toBuffer(payload, { width: 980, margin: 4, errorCorrectionLevel: 'M' })
  await writeFile(process.argv[2] || 'owner-setup.png', png, { flag: 'wx' })
  console.log('Owner setup code created. Verify the shop addresses with the owner before scanning.')
}
main().catch(() => {
  console.error(
    'Check BSV_NETWORK, MERCHANT_ID, EXPO_PUBLIC_STORE_URL, MERCHANT_GATEWAY_URL and choose an unused output filename.'
  )
  process.exitCode = 1
})
