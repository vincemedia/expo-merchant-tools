import { createMerchant } from '@merchant-tools/payments'
const merchant = createMerchant({ url: process.env.STORE_URL!, token: process.env.POS_API_TOKEN! })
const [externalOrderId = 'ORDER-1042', amount = '1080', currency = 'EUR', locationId = 'amsterdam-01'] =
  process.argv.slice(2)
merchant
  .createPayment({ externalOrderId, amount: Number(amount), currency, locationId })
  .then(p => console.log(JSON.stringify(p, null, 2)))
