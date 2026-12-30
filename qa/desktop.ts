import { loyaltyColors } from '../src/pos/rewards/finish'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { PrivateKey } from '@bsv/sdk'
import assert from 'node:assert/strict'
import { ordinal } from '../src/pos/rewards/token'
async function main() {
  const model = await import(
    pathToFileURL(resolve(process.argv[2], 'src/lib/pages/Dashboard/Collectibles/collectiblesModel.ts')).href
  )
  const pub = PrivateKey.fromRandom().toPublicKey().toString()
  const script = ordinal(pub, {
    shop: 'Caffeine Corner',
    title: 'Roast Rewards',
    reward: 'Coffee',
    color: loyaltyColors.Black,
    finish: 'metal-v1',
    goal: 10,
    serial: '1234567890'
  })
  const item = model.toCollectible(
    {
      outpoint: 'a'.repeat(64) + '.1',
      satoshis: 1,
      spendable: true,
      lockingScript: script.toHex(),
      customInstructions: JSON.stringify({
        protocolID: [2, '1sat ordinal transfer'],
        keyID: 'sample',
        counterparty: 'self'
      })
    },
    'collectibles'
  )
  assert.equal(item.name, 'Roast Rewards #12345678')
  assert.equal(item.picture.kind, 'inline')
  assert.equal(item.picture.contentType, 'image/svg+xml')
  assert.ok(item.unlock)
  console.log('Desktop accepted', item.name, item.collectionName, item.picture.contentType)
}
void main()
