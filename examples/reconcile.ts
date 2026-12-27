import { readFileSync } from 'node:fs'
import { createMerchant } from '@merchant-tools/payments'
import { reconcilePayment, statement, type Settlement } from '@merchant-tools/accounting'

async function main() {
  const merchant = createMerchant({ url: process.env.STORE_URL!, token: process.env.POS_API_TOKEN! })
  const [from, until = String(Date.now()), file] = process.argv.slice(2)
  const rows: Settlement[] = file ? JSON.parse(readFileSync(file, 'utf8')) : []
  const provider = statement(rows)
  const seen = new Set<string>()
  let after: string | undefined
  do {
    const report = await merchant.reconcile({ ...(from ? { from } : {}), until, ...(after ? { after } : {}) })
    for (const p of report.payments) {
      if (p.status !== 'accepted') continue
      if (seen.has(p.id)) throw Error('Duplicate payment')
      seen.add(p.id)
      const entry = await reconcilePayment(p, process.env.MERCHANT_ID!, provider)
      process.stdout.write(JSON.stringify(entry) + '\n')
    }
    after = report.next
  } while (after)
  if (rows.some(r => !seen.has(r.paymentId))) throw Error('Unmatched settlement in statement')
}
if (!process.env.MERCHANT_ID) throw Error('Pin the merchant public identity with MERCHANT_ID')
void main()
