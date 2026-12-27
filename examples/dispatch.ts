import { createMerchant } from '@merchant-tools/payments'
const merchant = createMerchant({ url: process.env.STORE_URL!, token: process.env.POS_API_TOKEN! })
merchant.dispatch().then(console.log)
